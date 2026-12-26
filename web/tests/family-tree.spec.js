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
    ['catherine-mcmanus', ['Family tree', 'Theodore Lincoln', 'Ora', 'Theodore', 'Thomas', 'Thomas, the elder', 'Catherine'], 'Married to Thomas Finnarn, the elder'],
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

test('shared facts name who they are about, and nicknames show in breadcrumbs', async ({ page }) => {
  await page.goto('/family/abraham-lincoln-reed/');
  await expect(page.locator('.facts > li').filter({ hasText: 'Born in Kansas' })).toContainText('Georgia (Reed) Finnarn');
  await expect(page.locator('.facts > li').filter({ hasText: 'Died in Wayne Township' }).locator('div > p').first()).not.toContainText('Abraham Lincoln Reed');
  await page.goto('/family/penina-bankson/');
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' }).locator('[aria-current="page"]')).toHaveText('Nina');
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
  for (const id of Object.keys(people).filter(pid => people[pid].living !== true)) {
    const res = await request.get(`/family/${id}/`);
    expect(res.ok(), id).toBe(true);
    const html = await res.text();
    for (const [, chapter, passage] of html.matchAll(/href="\/chapters\/([^/]+)\/#([^"]+)"/g)) {
      expect(passages[chapter], `${id}: ${passage}`).toContain(passage);
    }
  }
});

test('saved clippings open in the viewer on a person page instead of leaving for Newspapers.com', async ({ page }) => {
  await page.goto('/family/alice-clawson/');
  const link = page.locator('.facts .origins a[data-zoom]').filter({ hasText: 'Century Mark' }).first();
  await expect(link).toHaveAttribute('data-original', /newspapers\.com/);
  await link.click();
  const viewer = page.locator('#viewer');
  await expect(viewer).toBeVisible();
  await expect(page.locator('#viewer-original')).toHaveAttribute('href', /newspapers\.com/);
  await expect(viewer.locator('canvas').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
});

test('the pages fit small screens and pass the accessibility check', async ({ page }) => {
  for (const path of ['/family/', '/family/thomas-finnarn/', '/family/clarissa-knowles/', '/family/clara-knowles/', '/family/barzilia-bankson/', '/family/rachel-fisher/']) {
    await page.goto(path);
    for (const width of [1440, 1152, 390, 320]) {
      await page.setViewportSize({ width, height: 640 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} ${width} wide`).toBe(true);
      expect((await new AxeBuilder({ page }).analyze()).violations, `${path} ${width} wide`).toEqual([]);
    }
  }
});
