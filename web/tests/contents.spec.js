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
  // MapLibre is served from the site itself rather than unpkg.com.
  const mapHtml = await (await page.request.get('/story-map/index.html')).text();
  expect(mapHtml).not.toContain('unpkg.com');
  for (const asset of ['/story-map/maplibre-gl.js', '/story-map/maplibre-gl.css']) {
    expect((await page.request.get(asset)).ok(), asset).toBe(true);
  }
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

test('the front page leads to the videos, with the film first and no player of its own', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.video, iframe')).toHaveCount(0);
  await page.getByRole('link', { name: 'The videos' }).click();
  await expect(page).toHaveURL('/videos/');
  await expect(page.locator('h2')).toHaveText(['Two Suits of Clothes', 'The trailer']);
  await page.getByRole('link', { name: 'Read his story, with the records' }).click();
  await expect(page).toHaveURL('/chapters/bankson-lephart/#a-poor-boy');
  await expect(page.locator('#a-poor-boy')).toHaveCount(1);
  await page.goBack();
  await page.getByRole('link', { name: 'How we got to Greenville' }).click();
  await expect(page).toHaveURL('/');
});

test('a video loads Vimeo only when it is played', async ({ page }) => {
  const asked = [];
  page.on('request', r => r.url().includes('vimeo') && asked.push(r.url()));
  await page.route(url => url.hostname !== '127.0.0.1', route =>
    route.request().url().includes('player.vimeo.com')
      ? route.fulfill({ contentType: 'text/html', body: '<title>player</title><script>told = []; onmessage = e => told.push(e.data)</script>' })
      : route.abort(),
  );
  await page.goto('/videos/');
  const videos = [['Watch the film', '1257967335'], ['Watch the trailer', '1257689880']];
  for (const [name, id] of videos) await expect(page.getByRole('link', { name })).toHaveAttribute('href', `https://vimeo.com/${id}`);
  expect(asked).toEqual([]);
  await page.getByRole('link', { name: 'Watch the film' }).click();
  const firstFrame = page.locator('iframe.video[src*="1257967335"]');
  await expect(firstFrame).toHaveAttribute('src', /player\.vimeo\.com\/video\/1257967335\?.*dnt=1/);
  await expect(firstFrame).toHaveAttribute('tabindex', '-1');
  await expect(firstFrame).toBeFocused();
  await expect.poll(() => page.frames().length).toBe(2);
  const player = page.frames()[1];
  await player.waitForFunction(() => Array.isArray(window.told));
  await page.getByRole('link', { name: 'Watch the trailer' }).click();
  await expect(page.locator('iframe.video[src*="1257689880"]')).toHaveAttribute('src', /player\.vimeo\.com\/video\/1257689880\?.*dnt=1/);
  await expect.poll(() => player.evaluate(() => window.told)).toContain('{"method":"pause"}');
});

for (const path of ['/videos/', '/how-we-found-it/', '/names/']) {
  test(`${path} fits small screens and passes the accessibility check`, async ({ page }) => {
    await page.goto(path);
    for (const width of [1280, 390, 320]) {
      await page.setViewportSize({ width, height: 640 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} wide`).toBe(true);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }
  });
}

test('how we found it is linked from the front and from help, and its records open', async ({ page }) => {
  await page.goto('/help/');
  await page.getByRole('link', { name: 'How we found it' }).click();
  await expect(page).toHaveURL('/how-we-found-it/');
  await page.goto('/');
  await page.getByRole('link', { name: 'How we found it' }).click();
  // Wait for the page to load, or the click below can come before the viewer's script is ready.
  await page.waitForURL('/how-we-found-it/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('How we found it');
  await page.getByRole('link', { name: 'See the whole page: Greenville Township, Darke County, August 1850' }).click();
  await expect(page.locator('#viewer')).toBeVisible();
  await expect(page.locator('#viewer-original')).toHaveAttribute('href', /archive\.org/);
  await page.getByRole('button', { name: 'Close' }).click();
  // Our own copies, the excerpts and the way to help all have to be there.
  const own = await page.locator('main a[href^="/"]').evaluateAll(all => all.map(a => a.getAttribute('href')));
  const pictures = await page.locator('main img').evaluateAll(all => all.map(i => i.getAttribute('src')));
  expect(pictures.length).toBe(2);
  for (const url of new Set([...own.map(u => u.split('#')[0]), ...pictures])) expect((await page.request.get(url)).ok(), url).toBe(true);
  // Hash targets into chapters must exist on the target page.
  for (const href of own.filter(u => u.includes('#'))) {
    const [path, hash] = href.split('#');
    await page.goto(path);
    await expect(page.locator(`[id="${hash}"]`), href).toHaveCount(1);
  }
});

test('the names page has all eight, sorts them by kind, and its records open', async ({ page }) => {
  await page.goto('/');
  const ledeLinks = await page.locator('header .lede a').evaluateAll(all => all.map(a => a.getAttribute('href')));
  expect(ledeLinks).toEqual(['/names/#finnarn', '/names/#kelman', '/names/#bankson', '/names/#lephart']);
  await page.getByRole('link', { name: 'What our names mean' }).click();
  // This also waits for the page to load, so the viewer's script is ready for the click below.
  await page.waitForURL('/names/');
  for (const href of ledeLinks) await expect(page.locator(`#${href.split('#')[1]}`)).toHaveCount(1);
  const names = ['Finnarn', 'Reed', 'Kelman', 'MacDonald', 'Bankson', 'Robbins', 'Lephart', 'Clawson'];
  await expect(page.locator('h3')).toHaveText(names);
  await expect(page.locator('.means')).toHaveCount(names.length);
  // The list at the top, and the line after it, lead to every name once.
  const jumps = await page.locator('main a[href^="#"]').evaluateAll(all => all.map(a => a.getAttribute('href')));
  expect(jumps.sort()).toEqual(names.map(name => `#${name.toLowerCase()}`).sort());
  for (const jump of jumps) await expect(page.locator(jump)).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'short history of surnames' })).toHaveAttribute('href', /behindthename\.com/);
  await page.getByRole('link', { name: 'See the whole page: Page 258, A Biographical History of Darke County, 1900' }).click();
  await expect(page.locator('#viewer')).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  const own = await page.locator('main a[href^="/"]').evaluateAll(all => all.map(a => a.getAttribute('href')));
  const pictures = await page.locator('main img').evaluateAll(all => all.map(i => i.getAttribute('src')));
  expect(pictures.length).toBe(2);
  for (const url of new Set([...own, ...pictures])) expect((await page.request.get(url)).ok(), url).toBe(true);
});
