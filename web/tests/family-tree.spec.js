const { test, expect } = require('@playwright/test');
const { default: AxeBuilder } = require('@axe-core/playwright');
const people = require('../../research/archive/people.json');

const CHAPTERS = ['thomas', 'livery', 'aberdeen', 'bankson-lephart', 'family'];

// Keep every test offline: only the built site itself may load.
test.beforeEach(({ page }) =>
  page.route(url => url.hostname !== '127.0.0.1', route => route.abort()),
);

test('the tree lists everyone who isn’t living, once, and nobody else', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'The family tree' }).click();
  await expect(page).toHaveURL('/family/');
  const listed = await page.locator('.line a, .others a').evaluateAll(all => all.map(a => a.getAttribute('href')));
  const expected = Object.keys(people).filter(id => people[id].living !== true).map(id => `/family/${id}/`);
  expect(listed.sort()).toEqual(expected.sort());
});

test('the breadcrumb leads back down the line, and parents lead up it', async ({ page }) => {
  await page.goto('/family/theodore-lincoln-finnarn/');
  for (const [name, id] of [['William Ora Finnarn', 'ora-finnarn'], ['Theodore Finnarn', 'theodore-finnarn'], ['Thomas Finnarn', 'thomas-finnarn']]) {
    await page.locator('.parents .card').filter({ hasText: name }).click();
    await expect(page).toHaveURL(`/family/${id}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
  }
  const trail = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(trail.getByRole('listitem')).toHaveText(['Family tree', 'Theodore Lincoln', 'Ora', 'Theodore', 'Thomas']);
  await expect(trail.locator('[aria-current="page"]')).toHaveText('Thomas');
  await trail.getByRole('link', { name: 'Ora' }).click();
  await expect(page).toHaveURL('/family/ora-finnarn/');
  await page.goBack();
  await expect(page).toHaveURL('/family/thomas-finnarn/');
});

test('someone off the direct line follows the relative who connects them', async ({ page }) => {
  for (const [id, trail, relation] of [
    ['tommy-finnarn', ['Family tree', 'Theodore Lincoln', 'Ora', 'Theodore', 'Tommy'], 'Child of Theodore and Mary'],
    ['martha-harthan', ['Family tree', 'Theodore Lincoln', 'Ora', 'Theodore', 'Martha'], 'Married to Theodore Finnarn'],
  ]) {
    await page.goto(`/family/${id}/`);
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('listitem')).toHaveText(trail);
    await expect(page.locator('.lede')).toContainText(relation);
  }
});

test('two entries that may be one person say so on both pages', async ({ page }) => {
  await page.goto('/family/rachel-fisher/');
  await expect(page.locator('.same')).toContainText('Most likely the same person as Rachel (Fisher) Cole');
  await page.locator('.same a').click();
  await expect(page.locator('.same')).toContainText('Rachel (Fisher) Clawson');
});

test('every link into the story opens a real passage, and every chapter links back', async ({ page, request }) => {
  const passages = {};
  for (const id of CHAPTERS) {
    await page.goto(`/chapters/${id}/`);
    passages[id] = await page.locator('.scene').evaluateAll(all => all.map(s => s.id));
    const named = await page.locator('.people li a').evaluateAll(all => all.map(a => a.getAttribute('href')));
    expect(named.length, id).toBeGreaterThan(0);
    for (const href of named) {
      const html = await (await request.get(href)).text();
      expect(html, `${href} mentions ${id}`).toContain(`/chapters/${id}/#`);
    }
  }
  for (const id of Object.keys(people)) {
    const html = await (await request.get(`/family/${id}/`)).text();
    for (const [, chapter, passage] of html.matchAll(/href="\/chapters\/([^/]+)\/#([^"]+)"/g)) {
      expect(passages[chapter], `${id}: ${passage}`).toContain(passage);
    }
  }
});

test('the pages fit small screens and pass the accessibility check', async ({ page }) => {
  for (const path of ['/family/', '/family/thomas-finnarn/', '/family/clarissa-knowles/', '/family/rachel-fisher/']) {
    await page.goto(path);
    for (const width of [1440, 1152, 390, 320]) {
      await page.setViewportSize({ width, height: 640 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} ${width} wide`).toBe(true);
      expect((await new AxeBuilder({ page }).analyze()).violations, `${path} ${width} wide`).toEqual([]);
    }
  }
});
