const { test, expect } = require('@playwright/test');
const { default: AxeBuilder } = require('@axe-core/playwright');

const { stops } = require('../story-map/stops.json');

const PAGE = '/chapters/livery/';
const PLAIN_STREETS = { version: 8, sources: {}, layers: [{ id: 'background', type: 'background', paint: {} }] };

// Keep every test offline: only the built site itself may load.
async function offline(page, streets = true) {
  page.problems = [];
  page.on('pageerror', e => page.problems.push(e.message));
  page.on('console', m => m.type() === 'error' && page.problems.push(m.text()));
  await page.route(url => url.hostname !== '127.0.0.1', route =>
    streets && route.request().url().includes('/styles/positron') ? route.fulfill({ json: PLAIN_STREETS }) : route.abort(),
  );
}
const ready = page => expect(page.locator('#stage[data-ready]')).toBeVisible({ timeout: 15_000 });
const shownYear = page => page.locator('.years [aria-pressed="true"]');
const read = async (page, title) => {
  await page.getByRole('heading', { name: title }).evaluate(h => {
    // On a phone, stop at the passage's picture, which comes after its words.
    const phone = matchMedia('(width < 60rem)').matches;
    scrollTo(0, phone ? h.closest('.scene').getBoundingClientRect().bottom + scrollY - innerHeight : h.getBoundingClientRect().top + scrollY - innerHeight * 0.4);
  });
  // A tap that comes before the picture can take it makes Playwright scroll to another passage.
  await expect.poll(() => page.locator('#stage').evaluate(s => s.inert)).toBe(false);
};

test('the map follows the story, and the reader can change its year', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  await ready(page);
  await expect(shownYear(page)).toContainText('1910');
  for (const [title, year] of [
    ['Next door to the horses', '1898'],
    ['He buys a stable of his own', '1905'],
    ['Back to the firehouse wall', '1910'],
    ['Then the cars come', '1920'],
    ['Where it stood', 'Today'],
  ]) {
    await read(page, title);
    await expect(shownYear(page)).toContainText(year);
  }
  await page.getByRole('button', { name: '1898' }).click();
  await expect(shownYear(page)).toContainText('1898');
  await expect(page.locator('#closer')).toHaveAttribute('data-zoom', /1898.*info\.json$/);
  await expect(page.locator('#closer')).toHaveAttribute('data-original', /loc\.gov\/item\/sanborn06719_003/);
  expect(page.problems).toEqual([]);
});

test('a picture or page covers the map only while its passage is read', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  await ready(page);
  const pane = page.locator('#stage .pane[data-shown]');
  const tools = page.locator('#stage .tools');
  await expect(pane).toHaveCount(0);
  for (const [title, name] of [
    ['Into town', 'broadway'],
    ['Next door to the horses', null],
    ['At the firehouse door', 'firehouse'],
    ['“GFD”', 'fireman'],
    ['Tommy', 'notice'],
    ['He buys a stable of his own', null],
    ['“My barn is kept in a sanitary condition”', 'ad'],
    ['“Theo. Finnarn, livery”', 'county'],
    ['“The most modern vehicles”', 'vehicles'],
    ['Then the cars come', null],
    ['Speed committee', 'races'],
    ['Barefoot on a pony', 'pony'],
    ['“Booker Guy Makes Good”', 'trotters'],
    ['One stone', 'stone'],
    ['Where it stood', null],
  ]) {
    await read(page, title);
    await expect(pane).toHaveCount(name ? 1 : 0);
    if (name) await expect(pane).toHaveAttribute('data-pane', name);
    // The map's buttons can't be reached by keyboard while they're covered.
    expect(await tools.evaluate(t => t.inert), title).toBe(!!name);
  }
  // Nothing but words in the story column.
  await expect(page.locator('.scene :is(img, figure):visible')).toHaveCount(0);
  expect(page.problems).toEqual([]);
});

test('pictures and pages fit the right-hand side, on short and narrow screens too', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  await ready(page);
  for (const [width, height] of [[1280, 800], [1000, 560], [390, 844], [360, 640], [320, 640], [740, 360], [568, 320]]) {
    await page.setViewportSize({ width, height });
    const cut = await page.evaluate(() => {
      const stage = document.querySelector('#stage').getBoundingClientRect();
      return [...document.querySelectorAll('#stage .pane')].flatMap(pane =>
        [...pane.querySelectorAll('figure, figcaption, .column, .line, .plate, .crop, .excerpt, .empty, .empty p')]
          .filter(el => el.offsetParent)
          .filter(el => {
            const box = el.getBoundingClientRect();
            return box.left < stage.left - 1 || box.right > stage.right + 1 || box.top < stage.top - 1 || box.bottom > stage.bottom + 1;
          })
          .map(el => `${pane.dataset.pane}: ${el.className || el.tagName}`),
      );
    });
    expect(cut, `${width} by ${height}`).toEqual([]);
    const plates = await page.locator('#stage .plate').evaluateAll(all => all.map(p => p.offsetWidth));
    expect(Math.min(...plates), `${width} by ${height}`).toBeGreaterThan(110);
  }
});

test('the map years say what they are, and fit on narrow screens', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  await ready(page);
  await expect(page.getByRole('group', { name: 'Map from' })).toBeAttached();
  await expect(page.getByText('Map from', { exact: true })).toBeVisible();
  for (const [width, height] of [[1280, 800], [1000, 560], [390, 844], [320, 640], [568, 320]]) {
    await page.setViewportSize({ width, height });
    const cut = await page.evaluate(() => {
      const tools = document.querySelector('#stage .tools').getBoundingClientRect();
      const parts = [...document.querySelectorAll('#stage .tools :is(#map-from, button, .closer)')].map(el => ({ name: el.textContent.trim(), box: el.getBoundingClientRect() }));
      return parts.flatMap(({ name, box }, i) => [
        ...(box.left < tools.left - 1 || box.right > tools.right + 1 || box.top < tools.top - 1 || box.bottom > tools.bottom + 1 ? [`${name} is cut off`] : []),
        ...parts.slice(i + 1).filter(({ box: b }) => box.left < b.right - 1 && b.left < box.right - 1 && box.top < b.bottom - 1 && b.top < box.bottom - 1).map(other => `${name} is over ${other.name}`),
      ]);
    });
    expect(cut, `${width} by ${height}`).toEqual([]);
  }
});

test('a book page opens in full, and closes from the keyboard', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  await ready(page);
  await read(page, '“The most modern vehicles”');
  const crop = page.locator('#stage a.crop').first();
  await crop.click();
  const viewer = page.locator('#viewer');
  await expect(viewer).toBeVisible();
  await expect(page.locator('#viewer-title')).toContainText('Page 526');
  await expect(page.getByRole('link', { name: 'See where it came from' })).toHaveAttribute('href', /archive\.org/);
  await expect(viewer.locator('canvas').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(crop).toBeFocused();
  expect(page.problems).toEqual([]);
});

test('the old maps still work when the street map is unreachable', async ({ page }) => {
  await offline(page, false);
  await page.goto(PAGE);
  await ready(page);
  await expect(page.getByRole('button', { name: 'Today' })).toBeHidden();
  await read(page, 'Then the cars come');
  await expect(shownYear(page)).toContainText('1920');
});

test('facts, guesses and sources are all listed, and nothing overflows', async ({ page }) => {
  await offline(page);
  await page.goto(PAGE);
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('The livery on Public Square');
  const ledger = page.locator('.ledger');
  await expect(ledger.locator('.facts > li')).toHaveCount(38);
  await expect(ledger.locator('.facts')).toContainText('Documented record');
  await expect(ledger.locator('.facts')).toContainText('Family account');
  await expect(ledger.locator('.facts')).toContainText('Unconfirmed');
  await expect(ledger).toContainText('never names an owner');
  // Every map is linked, beside the fact that rests on it or under "Also used".
  for (const sheet of ['003', '004', '005', '006']) {
    await expect(ledger.locator(`a[href*="loc.gov/item/sanborn06719_${sheet}"]`).first()).toBeVisible();
  }
  await expect(page.locator('.scene a.source')).toHaveCount(45);
  const details = await ledger.locator('.facts p').allTextContents();
  expect(details.filter(t => t.trim().startsWith('.'))).toEqual([]);
  const notes = await ledger.locator('.facts .note').allTextContents();
  expect(notes.filter(t => /\bpin\b/i.test(t))).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});

test('the newspaper notice is worded as it is on file, and fits narrow screens', async ({ page }) => {
  await offline(page);
  const { clipping } = stops.flatMap(s => s.items).find(i => i.id === 'newspaper');
  await page.goto(PAGE);
  const notice = page.locator('#stage figure', { hasText: 'Died From Scarlet Fever' });
  await expect(notice.locator('blockquote')).toHaveText(`${clipping.heading} ${clipping.body}`);
  // The lines on show are the same words, with two of them broken across lines.
  const lines = (await notice.locator('.line').allTextContents()).map(l => l.trim().replace(/\s+/g, ' '));
  expect(lines).toHaveLength(12);
  expect(lines.join(' ').replaceAll('- ', '')).toBe(clipping.body);
  await ready(page);
  await page.setViewportSize({ width: 320, height: 640 });
  const [outer, column] = [await notice.boundingBox(), await notice.locator('.column').boundingBox()];
  expect(column.width).toBeLessThanOrEqual(outer.width);
  // Not innerWidth: phones widen that to fit whatever overflows.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('has no accessibility violations axe can find', async ({ page }) => {
  test.slow(); // It scans the page again at every passage, which takes GitHub's machine a while.
  await offline(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(PAGE);
  await ready(page);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(', ')}`)).toEqual([]);
  for (const [title, name] of [
    ['Into town', 'broadway'],
    ['At the firehouse door', 'firehouse'],
    ['“GFD”', 'fireman'],
    ['Tommy', 'notice'],
    ['“My barn is kept in a sanitary condition”', 'ad'],
    ['“Theo. Finnarn, livery”', 'county'],
    ['“The most modern vehicles”', 'vehicles'],
    ['Speed committee', 'races'],
    ['Barefoot on a pony', 'pony'],
    ['“Booker Guy Makes Good”', 'trotters'],
    ['One stone', 'stone'],
  ]) {
    await read(page, title);
    await expect(page.locator('#stage .pane[data-shown]')).toHaveAttribute('data-pane', name);
    const { violations: paneViolations } = await new AxeBuilder({ page }).analyze();
    expect(paneViolations.map(v => `${title}: ${v.id}: ${v.nodes.map(n => n.target).join(', ')}`)).toEqual([]);
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the story reads in full, with still maps', async ({ page }) => {
    await page.goto(PAGE);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('#stage')).toBeHidden();
    await expect(page.locator('.still img')).toHaveCount(5);
    await expect(page.locator('.still img').first()).toBeVisible();
    await expect(page.locator('a.crop').first()).toHaveAttribute('href', /\.jpg$/);
  });
});
