const { test, expect } = require('@playwright/test');
const { default: AxeBuilder } = require('@axe-core/playwright');

const SITE = 'https://alexfinnarn.github.io/family-history';
const CHAPTERS = ['thomas', 'livery', 'aberdeen', 'bankson-lephart', 'family'];
const PLAIN = { version: 8, sources: {}, layers: [] };

test.beforeEach(({ page }) =>
  page.route(url => url.hostname !== '127.0.0.1', route =>
    route.request().url().includes('/styles/positron') ? route.fulfill({ json: PLAIN }) : route.abort(),
  ),
);
/** What an email link would put in a new message. */
const letter = href => {
  const [, to, query] = href.match(/^mailto:([^?]+)\?(.*)$/);
  const read = name => decodeURIComponent(query.split('&').find(p => p.startsWith(`${name}=`)).slice(name.length + 1));
  return { to, subject: read('subject'), body: read('body') };
};

test('every gap starts an email named for its chapter and passage, and links to that passage', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Help fill the gaps' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Help fill the gaps');
  const gaps = await page.locator('.gaps li').evaluateAll(all =>
    all.map(li => ({
      chapter: li.closest('section').id,
      title: li.closest('section').querySelector('h2').textContent,
      mail: li.querySelector('a[href^="mailto:"]').getAttribute('href'),
      passage: li.querySelector('span a').textContent,
      href: li.querySelector('span a').getAttribute('href'),
    })),
  );
  expect([...new Set(gaps.map(g => g.chapter))]).toEqual(CHAPTERS);
  for (const { chapter, title, mail, passage, href } of gaps) {
    const { to, subject, body } = letter(mail);
    expect(to).toBe('alex.finnarn@gmail.com');
    expect(subject).toBe(`How we got to Greenville: ${title} - ${passage}`);
    expect(body).toContain(`${SITE}${href}\r\n`);
    expect(href).toMatch(new RegExp(`^/chapters/${chapter}/#[a-z0-9-]+$`));
  }
  // Each address is a real passage with that title.
  for (const chapter of CHAPTERS) {
    await page.goto(`/chapters/${chapter}/`);
    for (const { passage, href } of gaps.filter(g => g.chapter === chapter)) {
      await expect(page.locator(`[id="${href.split('#')[1]}"] h2`)).toHaveText(passage);
    }
  }
});

test('the most wanted come first, and each is also in the full list', async ({ page }) => {
  await page.goto('/help/');
  await expect(page.locator('h2').first()).toHaveText('Most wanted');
  const mails = selector => page.locator(`${selector} a[href^="mailto:"]`).evaluateAll(all => all.map(a => a.getAttribute('href')));
  const most = await mails('.most li');
  expect(most).toHaveLength(5);
  expect(new Set(most).size).toBe(5);
  expect(await mails('.gaps li')).toEqual(expect.arrayContaining(most));
});

for (const id of CHAPTERS) {
  test(`${id}: every passage has its own address, and a link opens on it`, async ({ page }) => {
    await page.goto(`/chapters/${id}/`);
    const ids = await page.locator('.scene').evaluateAll(all => all.map(s => s.id));
    expect(ids.every(name => /^[a-z0-9-]+$/.test(name))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    await expect(page.locator(`.scene a[href="/help/#${id}"]`)).toHaveCount(1);
    for (const name of [ids[2], ids.at(-2)]) {
      await page.goto('about:blank');
      await page.goto(`/chapters/${id}/#${name}`);
      await expect(page.locator('#stage[data-ready]')).toBeVisible({ timeout: 15_000 });
      const top = () => page.locator(`[id="${name}"]`).evaluate(s => Math.abs(Math.round(s.getBoundingClientRect().top)));
      await expect.poll(top, name).toBeLessThan(3);
      await expect(page).toHaveURL(`/chapters/${id}/#${name}`);
      // On a wide screen its picture is beside it. On a phone that comes after the words.
      if (page.viewportSize().width > 960) {
        const wants = await page.locator(`[id="${name}"]`).evaluate(s => s.dataset.media ?? s.dataset.paper ?? null);
        const shown = () => page.evaluate(() => {
          const el = document.querySelector('#stage [data-shown]');
          return el?.dataset.pane ?? el?.dataset.name ?? null;
        });
        if (id !== 'livery') await expect.poll(shown, name).toBe(wants);
      }
    }
  });
}

test('the address follows the reader', async ({ page }) => {
  await page.goto('/chapters/livery/');
  await expect(page.locator('#stage[data-ready]')).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL('/chapters/livery/');
  await page.locator('#tommy').evaluate(s => scrollTo(0, s.getBoundingClientRect().top + scrollY));
  await expect(page).toHaveURL('/chapters/livery/#tommy');
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page).not.toHaveURL(/#tommy/);
  // It replaces the address, so Back still leaves the chapter.
  expect(await page.evaluate(() => history.length)).toBeLessThanOrEqual(2);
});

test('reloading keeps the passage in view, and non-scene hashes stay put', async ({ page }) => {
  await page.goto('/chapters/livery/#tommy');
  await expect(page.locator('#stage[data-ready]')).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => page.locator('#tommy').evaluate(s => Math.abs(Math.round(s.getBoundingClientRect().top)))).toBeLessThan(3);
  await page.reload();
  await expect(page.locator('#stage[data-ready]')).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => page.locator('#tommy').evaluate(s => Math.abs(Math.round(s.getBoundingClientRect().top)))).toBeLessThan(3);
  await expect(page).toHaveURL('/chapters/livery/#tommy');

  await page.goto('/chapters/livery/#how');
  await expect(page.locator('#stage[data-ready]')).toBeVisible({ timeout: 15_000 });
  await page.evaluate(() => dispatchEvent(new Event('scroll')));
  await page.waitForTimeout(450);
  await expect(page).toHaveURL('/chapters/livery/#how');
});

test('a missing photograph asks for itself, by email', async ({ page }) => {
  for (const [id, wanted] of [['livery', 1], ['aberdeen', 1], ['family', 2]]) {
    await page.goto(`/chapters/${id}/`);
    const frames = page.locator('#stage [data-wanted]');
    await expect(frames).toHaveCount(wanted);
    for (const frame of await frames.all()) {
      const link = frame.locator('a[href^="mailto:"]');
      expect(await link.evaluate(a => a.getAttribute('aria-label') ?? a.textContent)).toMatch(/^Do you have .+/);
      const { subject } = letter(await link.getAttribute('href'));
      expect(subject).toMatch(/^How we got to Greenville: /);
      expect(subject.endsWith(` - ${await frame.getAttribute('data-wanted')}`)).toBe(true);
    }
  }
});

test('the page fits small screens and passes the accessibility check', async ({ page }) => {
  await page.goto('/help/');
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 640 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} wide`).toBe(true);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
});
