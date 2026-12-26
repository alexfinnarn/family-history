const fs = require('node:fs');
const path = require('node:path');
const { test, expect } = require('@playwright/test');
const { default: AxeBuilder } = require('@axe-core/playwright');

const SCREENSHOT_DIR = path.join(process.cwd(), 'test-results', 'screenshots');

test.beforeEach(async ({ page }) => {
  const consoleErrors = [];
  const pageErrors = [];

  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  // Stub external hosts so CI runs offline/deterministically without flaking.
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost')) {
      return route.continue();
    }
    if (url.includes('tiles.openfreemap.org')) {
      return route.fulfill({ status: 503, contentType: 'text/plain', body: '' });
    }
    return route.fulfill({ status: 200, contentType: 'text/plain', body: '' });
  });

  page._consoleErrors = consoleErrors;
  page._pageErrors = pageErrors;
});

function assertNoRuntimeErrors(page) {
  expect(page._pageErrors, 'Expected no uncaught page errors').toEqual([]);
  expect(page._consoleErrors, 'Expected no console errors').toEqual([]);
}

test('walks every stop, opens every object dialog, and verifies images load', async ({ page }) => {
  await page.goto('./');

  const maxAttr = await page.locator('#slider').getAttribute('max');
  const stopCount = Number(maxAttr) + 1;
  expect(stopCount).toBeGreaterThanOrEqual(1);

  for (let i = 0; i < stopCount; i++) {
    await expect(page.locator('#year')).toBeVisible();
    await expect(page.locator('#year')).not.toBeEmpty();
    await expect(page.locator('#title')).toBeVisible();
    await expect(page.locator('#title')).not.toBeEmpty();
    await expect(page.locator('#text')).toBeVisible();
    await expect(page.locator('#text')).not.toBeEmpty();

    const factCount = await page.locator('#facts li').count();
    expect(factCount, `stop ${i} should have facts listed`).toBeGreaterThan(0);
    await expect(page.locator('#facts')).not.toContainText('NaN');

    const objectButtons = page.locator('#objects button');
    const objectCount = await objectButtons.count();
    for (let j = 0; j < objectCount; j++) {
      await objectButtons.nth(j).click();
      const dialog = page.locator('dialog#story');
      await expect(dialog).toBeVisible();
      await expect(page.locator('#story-title')).not.toBeEmpty();

      const svgCount = await page.locator('#story-body svg').count();
      expect(svgCount, `stop ${i} object ${j} dialog should include icon SVG`).toBeGreaterThanOrEqual(1);

      const images = page.locator('#story-body img');
      const imgCount = await images.count();
      for (let k = 0; k < imgCount; k++) {
        const img = images.nth(k);
        await expect.poll(async () => {
          return img.evaluate((el) => el.complete && el.naturalWidth > 0);
        }, { message: `stop ${i} object ${j} image ${k} should load` }).toBe(true);
      }

      await page.locator('#close').click();
      await expect(dialog).toBeHidden();
    }

    if (i < stopCount - 1) {
      await page.locator('#next').click();
    }
  }

  await expect(page.locator('#next')).toBeDisabled();
  assertNoRuntimeErrors(page);
});

test('supports hash deep-linking and keyboard navigation', async ({ page }) => {
  await page.goto('./#aberdeen');

  await expect(page).toHaveURL(/#aberdeen$/);
  await expect(page.locator('#title')).toContainText('Aberdeen');

  await page.keyboard.press('ArrowRight');
  await expect(page).not.toHaveURL(/#aberdeen$/);
  await expect(page.locator('#title')).not.toContainText('Meanwhile, in Aberdeen');

  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/#aberdeen$/);
  await expect(page.locator('#title')).toContainText('Aberdeen');

  assertNoRuntimeErrors(page);
});

test('has no horizontal overflow and captures review screenshots', async ({ page }, testInfo) => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  await page.goto('./');

  const hasOverflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > window.innerWidth;
  });
  expect(hasOverflow, 'Page should not horizontally overflow').toBe(false);

  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `${testInfo.project.name}-home.png`),
    fullPage: false,
  });

  await page.locator('#objects button').first().click();
  await expect(page.locator('dialog#story')).toBeVisible();
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, `${testInfo.project.name}-dialog.png`),
    fullPage: false,
  });

  assertNoRuntimeErrors(page);
});

test('each family has a shareable timeline with a common ending', async ({ page }) => {
  await page.goto('./');
  const branch = page.locator('#branch');
  await branch.selectOption('bankson');
  await expect(page).toHaveURL(/side=bankson#bound$/);
  await page.reload();
  await expect(branch).toHaveValue('bankson');
  await page.locator('#objects button').first().click();
  await expect(page.locator('#story-body')).toContainText('two suits of clothes');
  await page.locator('#close').click();
  const rest = ['sevens', 'suits', 'brazill', 'farms', 'juanita', 'bankson-lephart', 'brown', 'directions', 'chorus', 'contest', 'homecoming', 'century', 'wagon-years', 'together'];
  for (const id of rest) {
    await page.locator('#next').click();
    await expect(page).toHaveURL(new RegExp('#' + id + '$'));
    if (id === 'chorus') {
      await page.locator('#objects button').first().click();
      await expect(page.locator('#story-body a').first()).toHaveAttribute('href', /5th-infantry-chorus/);
      await page.locator('#close').click();
    }
  }
  await expect(page.locator('#next')).toBeDisabled();
  await branch.selectOption('finnarn');
  await expect(page).toHaveURL(/side=finnarn#roscommon$/);
  await page.locator('#slider').press('End');
  await expect(page).toHaveURL(/#together$/);
  await page.locator('#prev').click();
  await expect(page).toHaveURL(/#farmers$/);
  await branch.selectOption('all');
  await expect(page).toHaveURL(/\/#bound$/);
  assertNoRuntimeErrors(page);
});

test('has no accessibility violations axe can find', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('#title')).not.toBeEmpty();
  const initial = await new AxeBuilder({ page }).analyze();
  expect(initial.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(', ')}`)).toEqual([]);
  await page.locator('#objects button').first().click();
  await expect(page.locator('dialog#story')).toBeVisible();
  const open = await new AxeBuilder({ page }).analyze();
  expect(open.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(', ')}`)).toEqual([]);
  assertNoRuntimeErrors(page);
});
