const { test, expect } = require('@playwright/test');
const { default: AxeBuilder } = require('@axe-core/playwright');
const { readdirSync } = require('node:fs');

const CHAPTERS = readdirSync('web/content/chapters').filter(name => name.endsWith('.mdx')).map(name => name.slice(0, -4));

// Keep every test offline: only the built site itself may load.
test.beforeEach(({ page }) =>
  page.route(url => url.hostname !== '127.0.0.1', route => route.abort()),
);

test('the front page lists every chapter, in order, and each links back', async ({ page }) => {
  await page.goto('/');
  const links = page.locator('ol a');
  const hrefs = await links.evaluateAll(all => all.map(a => a.getAttribute('href')));
  expect([...hrefs].sort()).toEqual(CHAPTERS.map(id => `/chapters/${id}/`).sort());
  // The Finnarn side, then the Bankson side, then both together.
  expect(hrefs).toEqual(['thomas', 'livery', 'aberdeen', 'bankson-lephart', 'family'].map(id => `/chapters/${id}/`));

  for (const href of hrefs) {
    await page.locator(`ol a[href="${href}"]`).click();
    await expect(page).toHaveURL(href);
    await page.getByRole('link', { name: 'How we got to Greenville' }).click();
    await expect(page).toHaveURL('/');
    await page.goto(href);
    // The way on comes when the story ends, before the sources, and again at the foot.
    const ways = page.locator('.story > nav.nearby');
    await expect(ways).toHaveCount(2);
    await expect(page.locator('.scene + nav.nearby + .ledger')).toHaveCount(1);
    const at = hrefs.indexOf(href);
    const near = [hrefs[at - 1], hrefs[at + 1], '/'].filter(Boolean);
    for (const way of await ways.all()) {
      expect(await way.locator('a').evaluateAll(all => all.map(a => a.getAttribute('href')))).toEqual(near);
    }
    await ways.first().getByRole('link', { name: 'All the chapters' }).click();
    await expect(page).toHaveURL('/');
  }
});

test('the story map opens from the front page, shows its book pages, and links back', async ({ page }) => {
  const missing = [];
  page.on('response', r => r.status() >= 400 && missing.push(r.url()));
  await page.goto('/');
  await page.getByRole('link', { name: 'The story map' }).click();
  await expect(page.locator('#title')).not.toBeEmpty();
  // Every page its stories quote has to have come along with it.
  const pages = await page.evaluate(() => [
    ...new Set(window.FAMILY.stops.flatMap(s => s.items.flatMap(i => (i.crop ? [i.crop.page] : [])))),
  ]);
  expect(pages.length).toBeGreaterThan(0);
  for (const number of pages) {
    const reply = await page.request.get(`/story-map/records/1914-darke-county-p${number}.jpg`);
    expect(reply.ok(), `page ${number}`).toBe(true);
  }
  // Each stop leads to the chapter that tells it.
  const chapters = await page.evaluate(() => [...new Set(window.FAMILY.stops.map(s => s.chapter))]);
  for (const id of chapters) expect((await page.request.get(`/chapters/${id}/`)).ok(), id).toBe(true);
  await expect(page.locator('#chapter a')).toHaveAttribute('href', /^\.\.\/chapters\/[\w-]+\/$/);
  expect(missing).toEqual([]);
  await page.getByRole('link', { name: 'How we got to Greenville' }).click();
  await expect(page).toHaveURL('/');
});

test('the front page fits small screens and passes the accessibility check', async ({ page }) => {
  await page.goto('/');
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 640 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} wide`).toBe(true);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
});

test('the trailer loads Vimeo only when it is played', async ({ page }) => {
  const asked = [];
  page.on('request', r => r.url().includes('vimeo') && asked.push(r.url()));
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Watch the trailer' });
  await expect(link).toHaveAttribute('href', 'https://vimeo.com/1257689880');
  expect(asked).toEqual([]);
  await link.click();
  await expect(page.locator('iframe.trailer')).toHaveAttribute('src', /player\.vimeo\.com\/video\/1257689880\?.*dnt=1/);
});
