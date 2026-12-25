const { test, expect } = require('@playwright/test');

// On a phone the story and the pictures take turns: each passage is a full screen of
// words, then its picture.
const FIRST = { livery: 'broadway', 'bankson-lephart': 'bound', thomas: 'noch-crow', aberdeen: 'ora', family: 'taxi' };
for (const [id, first] of Object.entries(FIRST)) {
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
        // The stage stops being inert just after the scroll, so this can take a moment.
        await expect.poll(() => touching(page), `picture ${i}`).toBe(1);
        expect(await shown(page)).toBe(wanted[i]);
      }
    });

    test('one jump past the edge of two passages lands on the second', async ({ page }) => {
      const scenes = page.locator('.scene');
      const wanted = await scenes.evaluateAll(all => all.map(s => s.dataset.media ?? s.dataset.paper ?? null));
      // Far enough that the line readers cross touches the end of one part and the start of the next.
      for (const past of [0.021, 0.025, 0.029, 0.06]) {
        await page.evaluate(() => scrollTo(0, 0));
        await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
        await scenes.first().evaluate((s, past) => scrollTo(0, s.getBoundingClientRect().top + scrollY + innerHeight * past), past);
        await expect.poll(() => page.locator('#stage').evaluate(s => s.inert), `${past} past`).toBe(false);
        expect(await shown(page), `${past} past`).toBe(wanted[0]);
      }
    });

    test('the foot of each page says what the next one shows', async ({ page }) => {
      const scenes = page.locator('.scene');
      for (let i = 0; i < (await scenes.count()); i++) {
        const turn = scenes.nth(i).locator('.turn');
        await expect(turn).not.toBeEmpty();
        // Clear of the last line of the words above it.
        const gap = await turn.evaluate(t => {
          const words = [...t.parentElement.querySelectorAll('p:not(.turn)')].filter(p => p.offsetParent);
          return t.getBoundingClientRect().top - Math.max(...words.map(p => p.getBoundingClientRect().bottom));
        });
        expect(gap, `words ${i}`).toBeGreaterThan(8);
      }
    });

    test('a link the keyboard reaches is never left under the words', async ({ page }) => {
      const scene = page.locator(`.scene:is([data-media="${first}"], [data-paper="${first}"])`);
      await scene.evaluate(s => scrollTo(0, s.getBoundingClientRect().top + scrollY + s.clientHeight - innerHeight));
      await expect.poll(() => shown(page)).toBe(first);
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
