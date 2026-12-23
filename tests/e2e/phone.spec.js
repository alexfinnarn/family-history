const { test, expect } = require('@playwright/test');

// On a phone the story and the pictures take turns: each passage is a full screen of
// words, then its picture.
for (const id of ['livery', 'bankson-lephart']) {
  test.describe(id, () => {
    test.beforeEach(async ({ page }) => {
      await page.route(url => url.hostname !== '127.0.0.1', route => route.abort());
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/chapters/${id}/`);
      await expect(page.locator('#stage[data-ready]')).toBeVisible({ timeout: 15_000 });
    });

    // How many of a grid of points on the screen would touch the picture side.
    const touching = page =>
      page.evaluate(() => {
        const at = [0.02, 0.25, 0.5, 0.75, 0.98];
        const hits = at.flatMap(x => at.map(y => document.elementFromPoint(innerWidth * x, innerHeight * y)?.closest('#stage')));
        return hits.filter(Boolean).length / hits.length;
      });
    const shown = page =>
      page.evaluate(() => {
        const el = document.querySelector('#stage [data-shown]');
        return el?.dataset.pane ?? el?.dataset.name ?? null;
      });

    test('each passage has the screen to itself, then its picture does', async ({ page }) => {
      const scenes = page.locator('.scene');
      const wanted = await scenes.evaluateAll(all => all.map(s => s.dataset.media ?? s.dataset.paper ?? null));
      for (let i = 0; i < wanted.length; i++) {
        await scenes.nth(i).evaluate(s => scrollTo(0, s.getBoundingClientRect().top + scrollY));
        expect(await touching(page), `words ${i}`).toBe(0);
        // The picture has changed by the time the first of it shows under the words.
        await scenes.nth(i).evaluate(s => scrollTo(0, s.getBoundingClientRect().top + scrollY + s.clientHeight - innerHeight));
        await expect.poll(() => shown(page), `words ${i}`).toBe(wanted[i]);
        expect(await touching(page), `words ${i}`).toBe(0);
        await scenes.nth(i).evaluate(s => scrollTo(0, s.getBoundingClientRect().bottom + scrollY - innerHeight));
        expect(await touching(page), `picture ${i}`).toBe(1);
        expect(await shown(page)).toBe(wanted[i]);
      }
    });

    test('a link the keyboard reaches is never left under the words', async ({ page }) => {
      const scene = page.locator(id === 'livery' ? '[data-media="broadway"]' : '[data-paper="bound"]');
      await scene.evaluate(s => scrollTo(0, s.getBoundingClientRect().top + scrollY + s.clientHeight - innerHeight));
      await expect.poll(() => shown(page)).toBe(id === 'livery' ? 'broadway' : 'bound');
      expect(await touching(page)).toBe(0);
      await page.keyboard.press('Tab'); // So the next focus counts as the keyboard's.
      await page.locator('#stage [data-shown] a').first().focus();
      await expect.poll(() => touching(page)).toBe(1);
    });

    test('tabbing from the top skips the covered stage', async ({ page }) => {
      await expect.poll(() => page.locator('#stage').evaluate(s => s.inert)).toBe(true);
      await page.locator('.running-head a').focus();
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest('.story')))).toBe(true);
    });
  });
}
