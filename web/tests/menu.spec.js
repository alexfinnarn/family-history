const { test, expect } = require('@playwright/test');
const { default: AxeBuilder } = require('@axe-core/playwright');

const PLAIN = { version: 8, sources: {}, layers: [] };
const MAP = '/story-map/index.html';
const PAGES = ['/', MAP, '/family/', '/names/', '/videos/', '/how-we-found-it/', '/help/'];
const CHAPTERS = ['thomas', 'livery', 'aberdeen', 'bankson-lephart', 'family'].map(id => `/chapters/${id}/`);

test.beforeEach(({ page }) =>
  page.route(url => url.hostname !== '127.0.0.1', route =>
    route.request().url().includes('/styles/positron') ? route.fulfill({ json: PLAIN }) : route.abort(),
  ),
);
const menu = page => page.locator('dialog.menu');
const openMenu = async page => {
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(menu(page)).toBeVisible();
};
const search = async (page, words) => {
  await menu(page).getByRole('searchbox').fill(words);
  await expect(menu(page).getByRole('status')).not.toBeEmpty();
};

for (const path of [...PAGES, '/chapters/livery/', '/family/boyce-bankson/']) {
  test(`${path} has the menu, with every page in it and this one marked`, async ({ page }) => {
    await page.goto(path);
    await openMenu(page);
    const links = menu(page).locator('.menu-lists a:not([href^="#"])');
    expect(await links.evaluateAll(all => all.map(a => a.getAttribute('href')))).toEqual([...CHAPTERS, ...PAGES]);
    const here = await menu(page).locator('[aria-current="page"]').evaluateAll(all => all.map(a => a.getAttribute('href')));
    expect(here).toEqual([...CHAPTERS, ...PAGES].filter(p => p === path));
    await page.keyboard.press('Escape');
    await expect(menu(page)).toBeHidden();
    await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused();
  });
}

test('every page the menu lists is there', async ({ page }) => {
  for (const path of [...CHAPTERS, ...PAGES]) expect((await page.request.get(path)).ok(), path).toBe(true);
});

test('in a chapter it lists the passages, marks the one being read, and goes to another', async ({ page }) => {
  await page.goto('/chapters/livery/#tommy');
  await expect(page.locator('#stage[data-ready]')).toBeVisible({ timeout: 15_000 });
  const top = id => page.locator(id).evaluate(s => Math.abs(Math.round(s.getBoundingClientRect().top)));
  await expect.poll(() => top('#tommy')).toBeLessThan(3);
  await expect(page.locator('.menu-bar')).not.toHaveClass(/away/);
  await openMenu(page);
  const passages = menu(page).locator('.menu-passages a');
  expect(await passages.allTextContents()).toEqual(await page.locator('.scene h2').allTextContents());
  await expect(menu(page).locator('[aria-current="location"]')).toHaveText('Tommy');
  await passages.filter({ hasText: 'Convenient fire' }).click();
  await expect(menu(page)).toBeHidden();
  await expect.poll(() => top('#convenient-fire')).toBeLessThan(3);
});

test('the button leaves on the way down, and comes back on the way up', async ({ page }) => {
  await page.goto('/chapters/livery/');
  await expect(page.locator('#stage[data-ready]')).toBeVisible({ timeout: 15_000 });
  const button = page.getByRole('button', { name: 'Menu', exact: true });
  await expect(button).toBeInViewport();
  await page.evaluate(() => scrollTo(0, 3000));
  await expect(button).not.toBeInViewport();
  await page.evaluate(() => scrollTo(0, 2900));
  await expect(button).toBeInViewport();
  // Slow scrolling (2px per frame) should still cross the threshold.
  await page.evaluate(() => {
    for (let i = 0; i < 10; i++) scrollBy(0, 2);
  });
  await expect(button).not.toBeInViewport();
  await page.evaluate(() => {
    for (let i = 0; i < 10; i++) scrollBy(0, -2);
  });
  await expect(button).toBeInViewport();
});

test('the button never touches the title beside it, or the pictures', async ({ page }) => {
  await page.goto('/chapters/bankson-lephart/');
  await expect(page.locator('#stage[data-ready]')).toBeVisible({ timeout: 15_000 });
  for (const width of [320, 390, 700, 960, 1024, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const gaps = await page.evaluate(() => {
      const box = s => document.querySelector(s).getBoundingClientRect();
      const button = box('.menu-open');
      return { title: button.left - box('.running-head a').right, stage: innerWidth >= 960 ? box('#stage').left - button.right : 0 };
    });
    // Text is a few pixels wider on some machines, so leave some to spare.
    expect(gaps.title, `${width} wide`).toBeGreaterThan(12);
    expect(gaps.stage, `${width} wide`).toBeGreaterThanOrEqual(0);
  }
});

test('search finds a passage and a person, and goes to them', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Search names, places and words' }).click();
  await expect(menu(page).getByRole('searchbox')).toBeFocused();
  await search(page, 'Holbrook');
  await expect(menu(page).locator('.menu-lists')).toBeHidden();
  const first = menu(page).locator('.menu-results a').first();
  await expect(first).toHaveText('“Daddy” Holbrook');
  // Closing the menu clears search, even when reopening with the Search button.
  await menu(page).getByRole('button', { name: 'Close' }).click();
  await expect(menu(page)).toBeHidden();
  await page.getByRole('button', { name: 'Search names, places and words' }).click();
  await expect(menu(page).getByRole('searchbox')).toHaveValue('');
  await expect(menu(page).locator('.menu-lists')).toBeVisible();
  await search(page, 'Holbrook');
  await expect(first).toHaveText('“Daddy” Holbrook');
  await first.click();
  await expect(page).toHaveURL('/chapters/thomas/#daddy-holbrook');
  await expect(page.locator('#daddy-holbrook')).toHaveCount(1);

  await page.goto(MAP);
  await openMenu(page);
  await search(page, 'Chic');
  await menu(page).locator('.menu-results a').first().click();
  await expect(page).toHaveURL('/family/boyce-bankson/');
});

test('every result has somewhere to go', async ({ page }) => {
  await page.goto('/help/');
  await openMenu(page);
  const hrefs = new Set();
  for (const words of ['horse', 'fire', 'Queen Mary', 'Greenville']) {
    await menu(page).getByRole('searchbox').fill('');
    await search(page, words);
    for (const href of await menu(page).locator('.menu-results a').evaluateAll(all => all.map(a => a.getAttribute('href')))) hrefs.add(href);
  }
  expect(hrefs.size).toBeGreaterThan(10);
  for (const href of hrefs) {
    const [path, hash] = href.split('#');
    const reply = await page.request.get(path);
    expect(reply.ok(), href).toBe(true);
    if (hash) expect(await reply.text(), href).toContain(`id="${hash}"`);
  }
});

test('search says when it finds nothing, and when it can’t run', async ({ page }) => {
  await page.goto('/help/');
  await openMenu(page);
  await search(page, 'zzzz');
  await expect(menu(page).getByRole('status')).toContainText('Nothing here for “zzzz”');
  await menu(page).getByRole('searchbox').fill('');
  await expect(menu(page).locator('.menu-lists')).toBeVisible();

  await search(page, 'Not in a chapter yet');
  await expect(menu(page).locator('.menu-results a[href^="/family/"]')).toHaveCount(0);
  await search(page, '"Not in a chapter yet"');
  await expect(menu(page).getByRole('status')).toContainText('Nothing here for “"Not in a chapter yet"”');

  // Closing the menu clears the query and shows the lists again.
  await menu(page).getByRole('button', { name: 'Close' }).click();
  await expect(menu(page)).toBeHidden();
  await openMenu(page);
  await expect(menu(page).getByRole('searchbox')).toHaveValue('');
  await expect(menu(page).locator('.menu-lists')).toBeVisible();
  await expect(menu(page).locator('.menu-results')).toBeHidden();
  await expect(menu(page).getByRole('status')).toBeEmpty();

  await page.route('**/pagefind/**', route => route.abort());
  await page.reload();
  await openMenu(page);
  await search(page, 'horse');
  await expect(menu(page).getByRole('status')).toContainText('Search isn’t working');
  await expect(menu(page).locator('.menu-lists')).toBeVisible();
});

for (const path of ['/chapters/livery/', MAP]) {
  test(`the open menu on ${path} fits small screens and passes the accessibility check`, async ({ page }) => {
    await page.goto(path);
    await openMenu(page);
    for (const words of ['', 'horse']) {
      if (words) await search(page, words);
      for (const width of [1280, 390, 320]) {
        await page.setViewportSize({ width, height: 640 });
        expect(await menu(page).evaluate(d => d.scrollWidth <= d.clientWidth), `${width} wide`).toBe(true);
        expect((await new AxeBuilder({ page }).include('dialog.menu').analyze()).violations).toEqual([]);
      }
    }
  });
}
