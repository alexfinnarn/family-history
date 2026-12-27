const { test, expect } = require('@playwright/test');
const { default: AxeBuilder } = require('@axe-core/playwright');

const PAGE = '/chapters/bankson-lephart/';
const PASSAGES = [
  ['“A poor boy”', 'bound'],
  ['Two suits of clothes', 'trial'],
  ['For a few dollars less', 'film'],
  ['Two seven-year-olds', 'seven'],
  ['“Brazill,” three', 'brazill'],
  ['“Fifty dollars in money and a young horse”', 'history'],
  ['Sixty-six acres', 'farms'],
  ['“Dunham, alias Singletary”', 'dunham'],
  ['Roy, farm hand', 'roy'],
  ['Household 31, household 63', 'visits'],
  ['“Fire control”', 'soldier'],
  ['“Germans Give Directions”', 'letter'],
  ['Gunskirchen', 'campaigns'],
  ['Augsburg, 14 Sept 45', 'drawing'],
  ['“Ansonia Girl Wins”', 'contest'],
  ['Groceries and a waitress', 'greenville'],
  ['“I can’t furnish anything but the age”', 'century'],
  ['Two husbands, one Rachel?', 'rachels'],
  ['What we don’t know', 'township'],
];

// Keep every test offline: only the built site itself may load.
async function offline(page) {
  page.problems = [];
  page.on('pageerror', e => page.problems.push(e.message));
  page.on('console', m => m.type() === 'error' && page.problems.push(m.text()));
  await page.route(url => url.hostname !== '127.0.0.1', route => route.abort());
}
const ready = page => expect(page.locator('#stage[data-ready]')).toBeVisible({ timeout: 15_000 });
const shown = page => page.locator('#stage .paper[data-shown]');
const read = async (page, title) => {
  await page.getByRole('heading', { name: title }).evaluate(h => {
    // On a phone, stop at the passage's picture, which comes after its words.
    const phone = matchMedia('(width < 60rem)').matches;
    scrollTo(0, phone ? h.closest('.scene').getBoundingClientRect().bottom + scrollY - innerHeight : h.getBoundingClientRect().top + scrollY - innerHeight * 0.4);
  });
  // A tap that comes before the picture can take it makes Playwright scroll to another passage.
  await expect.poll(() => page.locator('#stage').evaluate(s => s.inert)).toBe(false);
};

test('the papers follow the story', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  await ready(page);
  await expect(shown(page)).toHaveAttribute('data-name', 'township');
  for (const [title, paper] of PASSAGES) {
    await read(page, title);
    await expect(shown(page)).toHaveCount(1);
    await expect(shown(page)).toHaveAttribute('data-name', paper);
  }
  expect(page.problems).toEqual([]);
});

test('every paper fits on the stage, on short and narrow screens too', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  await ready(page);
  for (const [width, height] of [[1280, 800], [1000, 560], [390, 844], [360, 640], [320, 640], [740, 360], [568, 320]]) {
    await page.setViewportSize({ width, height });
    const cut = await page.evaluate(() => {
      const stage = document.querySelector('#stage').getBoundingClientRect();
      return [...document.querySelectorAll('#stage .paper')].flatMap(paper =>
        [...paper.querySelectorAll('figure, figcaption, .line, li, svg, img')]
          .filter(el => !el.closest('.whole'))
          .filter(el => {
            const range = document.createRange();
            range.selectNodeContents(el);
            const box = el.matches('.line') ? range.getBoundingClientRect() : el.getBoundingClientRect();
            return box.left < stage.left - 1 || box.right > stage.right + 1 || box.top < stage.top - 1 || box.bottom > stage.bottom + 1;
          })
          .map(el => `${paper.dataset.name}: ${el.tagName} ${el.textContent.trim().slice(0, 40)}`),
      );
    });
    expect(cut, `${width} by ${height}`).toEqual([]);
    const pictures = await page.locator('#stage :is(.plate, .excerpt, .video)').evaluateAll(all => all.map(p => p.offsetWidth));
    expect(Math.min(...pictures), `${width} by ${height}`).toBeGreaterThan(110);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('the court record is quoted as the clerk wrote it, and says it is our type', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  const words = async name =>
    (await page.locator(`#stage [data-name="${name}"] .line`).allTextContents()).map(l => l.trim()).join(' ');
  expect(await words('bound')).toBe(
    'a poor boy was then and there bound an apprentice to the said Benjamin Murphy, to learn and be taught the art trade or mystery of farming',
  );
  expect(await words('trial')).toBe(
    'one new Bible and at least two suits of Common wearing apparel damages in the sum of Sixty dollars and twelve cents.',
  );
  for (const name of ['bound', 'trial']) {
    const caption = page.locator(`#stage [data-name="${name}"] figure:has(blockquote) figcaption`);
    await expect(caption).toContainText('in our type');
    await expect(caption.locator('a[href*="familysearch.org/ark:"]')).toHaveCount(2);
  }
});

test('an excerpt opens its whole page, and closes from the keyboard', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  await ready(page);
  await read(page, 'Sixty-six acres');
  await expect(shown(page)).toHaveAttribute('data-name', 'farms');
  const link = shown(page).getByRole('link', { name: /See the whole page/ });
  await link.click();
  const viewer = page.locator('#viewer');
  await expect(viewer).toBeVisible();
  await expect(page.locator('#viewer-title')).toContainText('Page 289');
  await expect(page.getByRole('link', { name: 'See where it came from' })).toHaveAttribute('href', /archive\.org/);
  await expect(viewer.locator('canvas').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(link).toBeFocused();
  expect(page.problems).toEqual([]);
});

test('facts, guesses and sources are all listed', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('The Banksons and the Lepharts');
  const ledger = page.locator('.ledger');
  await expect(ledger.locator('.facts > li')).toHaveCount(52);
  await expect(ledger.locator('.facts')).toContainText('Documented record');
  await expect(ledger.locator('.facts')).toContainText('Family account');
  await expect(ledger.locator('.facts')).toContainText('Unconfirmed');
  await expect(ledger).toContainText('No single record names both husbands');
  await expect(ledger.locator('#drawn')).toContainText('made with AI');
  const drawing = page.locator('#stage [data-drawing="directions"]');
  await expect(drawing.locator('img')).toHaveAttribute('alt', /broken bridge/);
  await expect(drawing.locator('.star')).toHaveAttribute('href', '#drawn');
  // Each fact and guess is linked to where it was found, not to a list at the end.
  await expect(ledger.locator('.facts > li:not(:has(.origins a))')).toHaveCount(0);
  // No leading period from events with empty people, and no leaked story-map pin notes.
  const details = await ledger.locator('.facts p').allTextContents();
  expect(details.filter(t => t.trim().startsWith('.'))).toEqual([]);
  const notes = await ledger.locator('.facts .note').allTextContents();
  expect(notes.filter(t => /\bpin\b/i.test(t))).toEqual([]);
});

test('words in the story open the page they rest on', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  await expect(page.locator('.scene a.source')).toHaveCount(58);
  await expect(page.getByRole('link', { name: 'he marries Sarah Ann Hendrickson' })).toHaveAttribute('href', /familysearch\.org\/ark/);
  const link = page.getByRole('link', { name: 'marry in 1863' });
  await link.click();
  await expect(page.locator('#viewer')).toBeVisible();
  await expect(page.locator('#viewer-title')).toContainText('1900');
  await expect(page.locator('#viewer canvas').first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'See where it came from' })).toHaveAttribute('href', /archive\.org/);
  await page.keyboard.press('Escape');
  await expect(link).toBeFocused();
  expect(page.problems).toEqual([]);
});

test('each recording loads, and stops when the reader moves on', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  await ready(page);
  for (const [title, next, nextName] of [
    ['“Dunham, alias Singletary”', 'Roy, farm hand', 'roy'],
    ['“Ansonia Girl Wins”', 'Groceries and a waitress', 'greenville'],
  ]) {
    await read(page, title);
    const audio = shown(page).locator('audio');
    await expect(audio).toBeVisible();
    const src = await audio.evaluate(a => a.getAttribute('src').split('#')[0]);
    expect((await page.request.get(src)).ok(), src).toBe(true);
    await audio.evaluate(a => {
      window.__paused = false;
      a.pause = () => (window.__paused = true);
    });
    await read(page, next);
    await expect(shown(page)).toHaveAttribute('data-name', nextName);
    expect(await page.evaluate(() => window.__paused), title).toBe(true);
  }
});

test('the film loads Vimeo only when it is played, and pauses when the reader moves on', async ({ page }) => {
  const asked = [];
  page.on('request', r => r.url().includes('vimeo') && asked.push(r.url()));
  // A stand-in for Vimeo's player that keeps what it's told.
  await page.route(url => url.hostname !== '127.0.0.1', route =>
    route.request().url().includes('player.vimeo.com')
      ? route.fulfill({ contentType: 'text/html', body: '<title>player</title><script>told = []; onmessage = e => told.push(e.data)</script>' })
      : route.abort(),
  );
  await page.goto(PAGE);
  await ready(page);
  await read(page, 'For a few dollars less');
  const link = shown(page).getByRole('link', { name: 'Watch the film' });
  await expect(link).toHaveAttribute('href', 'https://vimeo.com/1257967335');
  expect(asked).toEqual([]);
  await link.click();
  await expect(page.locator('#stage iframe.video')).toHaveAttribute('src', /player\.vimeo\.com\/video\/1257967335\?.*dnt=1/);
  await expect.poll(() => page.frames().length).toBe(2);
  const player = page.frames()[1];
  await player.waitForFunction(() => Array.isArray(window.told));
  await read(page, 'Two seven-year-olds');
  await expect.poll(() => player.evaluate(() => window.told)).toContain('{"method":"pause"}');
});

test('engravings stand over the clerk’s words, dated, and open the whole page', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  await ready(page);
  for (const [title, name] of PASSAGES.slice(0, 2)) {
    await read(page, title);
    await expect(shown(page)).toHaveAttribute('data-name', name);
    const plate = shown(page).locator('a.plate');
    const [picture, words] = [await plate.boundingBox(), await shown(page).locator('blockquote').boundingBox()];
    expect(picture.y + picture.height).toBeLessThanOrEqual(words.y);
    expect(picture.width).toBeGreaterThan(150);
    expect(await plate.locator('img').evaluate(img => img.decode().then(() => img.naturalWidth))).toBe(1200);
    await expect(shown(page).locator('figure:has(blockquote) figcaption')).toContainText('engraved in 1836');
    await plate.click();
    await expect(page.locator('#viewer-title')).toContainText('1836');
    await expect(page.locator('#viewer canvas').first()).toBeVisible();
    await page.keyboard.press('Escape');
  }
  expect(page.problems).toEqual([]);
});

test('has no accessibility violations axe can find', async ({ page }) => {
  test.slow(); // It scans the page again at every passage, which takes GitHub's machine a while.
  await offline(page);
  await page.emulateMedia({ reducedMotion: 'reduce' }); // No fades, so no waiting for them.
  await page.goto(PAGE);
  await ready(page);
  for (const [title, paper] of PASSAGES) {
    await read(page, title);
    await expect(shown(page)).toHaveAttribute('data-name', paper);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(v => `${title}: ${v.id}: ${v.nodes.map(n => n.target).join(', ')}`)).toEqual([]);
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the story reads in full, with its papers beside it', async ({ page }) => {
    await page.goto(PAGE);
    await expect(page.locator('#stage')).toBeHidden();
    await expect(page.locator('.still')).toHaveCount(PASSAGES.length);
    for (const still of await page.locator('.still').all()) await expect(still).toBeVisible();
    await expect(page.locator('.still a.excerpt').first()).toHaveAttribute('href', /\.jpg$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  });
});
