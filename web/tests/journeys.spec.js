const { test, expect } = require('@playwright/test');
const { default: AxeBuilder } = require('@axe-core/playwright');
const sources = require('../../research/archive/sources.json');

// The chapters that share PaneStage.astro: a map of the journey, with pages, pictures and
// our notes laid over it.
const CHAPTERS = {
  thomas: { title: 'Thomas: Ireland, the railroads, and the farm', passages: 15 },
  aberdeen: { title: 'Aberdeen and the war', passages: 12 },
  family: { title: 'One family in Darke County', passages: 17 },
};
const PLAIN = { version: 8, sources: {}, layers: [] };

for (const [id, { title, passages }] of Object.entries(CHAPTERS)) {
  test.describe(id, () => {
    const PAGE = `/chapters/${id}/`;
    let problems;
    // Keep every test offline: the map still draws its route on bare paper.
    test.beforeEach(async ({ page }) => {
      problems = [];
      page.on('pageerror', e => problems.push(e.message));
      page.on('console', m => m.type() === 'error' && problems.push(m.text()));
      await page.route(url => url.hostname !== '127.0.0.1', route =>
        route.request().url().includes('/styles/positron') ? route.fulfill({ json: PLAIN }) : route.abort(),
      );
    });
    const open = async page => {
      await page.goto(PAGE);
      await expect(page.locator('#stage[data-ready]')).toBeVisible({ timeout: 15_000 });
    };
    /** Go to a passage, and give back what it asks the stage for. */
    const read = async (page, i) => {
      const scene = page.locator('.scene').nth(i);
      await scene.evaluate(s => {
        const { top, bottom } = s.getBoundingClientRect();
        scrollTo(0, matchMedia('(width < 60rem)').matches ? bottom + scrollY - innerHeight : top + scrollY - innerHeight * 0.3);
      });
      return scene.evaluate(s => ({ ...s.dataset }));
    };
    const arrived = async (page, { media, view }) => {
      await expect(page.locator('#stage .pane[data-shown]')).toHaveCount(media ? 1 : 0);
      if (media) await expect(page.locator('#stage .pane[data-shown]')).toHaveAttribute('data-pane', media);
      else await expect(page.locator('#stage')).toHaveAttribute('data-view', view);
    };

    test('the stage follows the story', async ({ page }) => {
      await open(page);
      await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(title);
      await expect(page.locator('.scene')).toHaveCount(passages);
      for (let i = 0; i < passages; i++) {
        const wants = await read(page, i);
        await arrived(page, wants);
        if (wants.view) await expect(page.locator('#legend')).not.toBeEmpty();
        // The map's links can't be reached by keyboard while something covers them.
        expect(await page.locator('.credit').evaluate(c => c.inert)).toBe(!!wants.media);
      }
      expect(problems).toEqual([]);
    });

    test('the map goes back to where it began at the top of the page', async ({ page }) => {
      test.skip(page.viewportSize().width < 960, 'On a phone the words cover the map there.');
      await open(page);
      const first = await page.locator('.opening [data-view]').getAttribute('data-view');
      await read(page, 4);
      await page.evaluate(() => scrollTo(0, 0));
      await arrived(page, { view: first });
    });

    test('everything fits the stage, on short and narrow screens too', async ({ page }) => {
      await open(page);
      for (const [width, height] of [[1280, 800], [1000, 560], [390, 844], [360, 640], [320, 640], [740, 360], [568, 320]]) {
        await page.setViewportSize({ width, height });
        const cut = await page.evaluate(() => {
          const stage = document.querySelector('#stage').getBoundingClientRect();
          return [...document.querySelectorAll('#stage .pane')].flatMap(pane =>
            [...pane.querySelectorAll('figure, figcaption, .notes, .notes p, .empty, .empty p, .plate, .crop, .excerpt, li, table, svg')]
              .filter(el => el.offsetParent !== null || el.matches('svg'))
              .filter(el => {
                const box = el.getBoundingClientRect();
                return box.left < stage.left - 1 || box.right > stage.right + 1 || box.top < stage.top - 1 || box.bottom > stage.bottom + 1;
              })
              .map(el => `${pane.dataset.pane}: ${el.className.baseVal ?? (el.className || el.tagName)}`),
          );
        });
        expect(cut, `${width} by ${height}`).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        if (id === 'aberdeen' && width < 960 && height < 480) {
          for (const [name, second] of [['ora', '.group'], ['list', '.street']]) {
            const grouped = await page.evaluate(([paneName, sel]) => {
              const pane = document.querySelector(`#stage [data-pane="${paneName}"]`);
              const noted = pane.querySelector('.noted').getBoundingClientRect();
              const other = pane.querySelector(sel).getBoundingClientRect();
              return other.left >= noted.right - 1 && Math.abs(other.top - noted.top) < other.height;
            }, [name, second]);
            expect(grouped, `${name} pane side-by-side at ${width} by ${height}`).toBe(true);
          }
        }
      }
    });

    test('every name on the map can be read', async ({ page }) => {
      await open(page);
      for (let i = 0; i < passages; i++) {
        const wants = await read(page, i);
        if (!wants.view) continue;
        await arrived(page, wants);
        const cut = () =>
          page.evaluate(() => {
            const map = document.querySelector('#map').getBoundingClientRect();
            const legend = document.querySelector('#legend').getBoundingClientRect();
            const names = [...document.querySelectorAll('.dot b')].map(b => ({ name: b.textContent, box: b.getBoundingClientRect() }));
            const over = (a, b) => a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 4 && b.top < a.bottom - 4;
            return names.flatMap(({ name, box }, n) => [
              ...(box.left < map.left || box.right > map.right || box.top < map.top || box.bottom > map.bottom || over(box, legend) ? [`${name} is cut off`] : []),
              ...names.slice(n + 1).filter(other => over(box, other.box)).map(other => `${name} is over ${other.name}`),
            ]);
          });
        await expect.poll(cut, `passage ${i}`).toEqual([]); // The map may still be moving.
      }
    });

    test('the route is drawn even when the reader flicks straight to the map', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await open(page);
      for (let i = 0; i < passages; i++) {
        const wants = await read(page, i);
        if (!wants.view) continue;
        await arrived(page, wants);
        await expect(page.locator('#stage'), `passage ${i}`).toHaveAttribute('data-drawn', 'true');
      }
    });

    test('a record we can’t show has our notes, says they are ours, and links to the original', async ({ page }) => {
      await page.goto(PAGE);
      const notes = page.locator('#stage [data-noted]');
      await expect(notes).toHaveCount({ thomas: 3, aberdeen: 2, family: 0 }[id]);
      for (const noted of await notes.all()) {
        const source = sources[await noted.getAttribute('data-noted')];
        expect(source.files ?? [], source.title).toEqual([]); // Once a copy is saved, it is shown instead.
        await expect(noted.locator('.notes p')).toHaveText(source.note);
        await expect(noted).toContainText('Our notes, not the record’s own words');
        await expect(noted.locator('a')).toHaveAttribute('href', source.url);
      }
    });

    test('a scene we imagined says so, and never passes for a real engraving', async ({ page }) => {
      await page.goto(PAGE);
      const drawings = page.locator('#stage [data-drawing]');
      await expect(drawings).toHaveCount({ thomas: 5, aberdeen: 2, family: 4 }[id]);
      const note = page.locator('.ledger #drawn');
      await expect(note).toHaveCount((await drawings.count()) ? 1 : 0);
      if (await note.count()) await expect(note).toContainText('made with AI');
      for (const drawing of await drawings.all()) {
        const star = drawing.locator('.star');
        await expect(drawing.locator('[data-zoom]:not(.related *)')).toHaveCount(0);
        await expect(star).toHaveText('*');
        await expect(star).toHaveAttribute('aria-label', /made with AI/);
        await expect(star).toHaveAttribute('href', '#drawn');
        const picture = drawing.locator('img');
        if (await picture.count()) {
          await expect(picture).toHaveAttribute('alt', /\w/);
          expect(await picture.evaluate(img => img.decode().then(() => img.naturalWidth))).toBeGreaterThan(1000);
        }
      }
    });

    if (id === 'thomas') {
      test('the asterisk leads to its note', async ({ page }) => {
        await open(page);
        const wants = await read(page, 1);
        await arrived(page, wants);
        await page.locator('#stage .pane[data-shown] .star').click();
        await expect(page.locator('#drawn')).toBeInViewport();
      });
    }

    test('facts and guesses are all listed', async ({ page }) => {
      await page.goto(PAGE);
      const facts = page.locator('.ledger .facts');
      await expect(facts).toContainText('Documented record');
      await expect(facts).toContainText('Unconfirmed');
      expect(await page.locator('.scene a.source').count()).toBeGreaterThan(8);
      if (id === 'aberdeen') {
        for (const label of ['Documented record', 'Published account', 'Family account', 'Inferred from records', 'Unconfirmed']) {
          await expect(facts.getByText(label, { exact: true }).first()).toBeVisible();
        }
      }
      if (id === 'family') await expect(facts.getByText('Family memory', { exact: true }).first()).toBeVisible();
      const details = await facts.locator('p').allTextContents();
      expect(details.filter(t => t.trim().startsWith('.'))).toEqual([]);
      const notes = await facts.locator('.note').allTextContents();
      expect(notes.filter(t => /\bpin\b/i.test(t))).toEqual([]);
    });

    if (id === 'family') {
      test('every recording loads, links in the ledger, and pauses when scrolling away', async ({ page }) => {
        await open(page);
        for (const text of ['Met at Rosalie Childers’s birthday party', 'Both were laid off from factories here']) {
          const item = page.locator('.ledger .facts > li', { hasText: text });
          await expect(item.locator('.origins a').first()).toHaveAttribute('href', /\.mp3$/);
        }
        for (const pane of ['meeting', 'eloping', 'grocery', 'drivein']) {
          const audio = page.locator(`#stage [data-pane="${pane}"] audio`);
          await expect(audio).toHaveAttribute('preload', 'metadata');
          const src = await audio.evaluate(a => a.getAttribute('src').split('#')[0]);
          const reply = await page.request.get(src);
          expect(reply.ok(), `${pane}: ${src}`).toBe(true);

          const index = await page.locator('.scene').evaluateAll((all, p) => all.findIndex(s => s.dataset.media === p), pane);
          expect(index, pane).toBeGreaterThanOrEqual(0);
          await read(page, index);
          await arrived(page, { media: pane });
          await audio.evaluate(a => {
            window.__pausedCount = 0;
            const orig = a.pause.bind(a);
            a.pause = () => {
              window.__pausedCount++;
              return orig();
            };
          });
          await read(page, index + 1);
          await arrived(page, await page.locator('.scene').nth(index + 1).evaluate(s => ({ ...s.dataset })));
          expect(await page.evaluate(() => window.__pausedCount), pane).toBeGreaterThan(0);
        }
      });
    }

    test('has no accessibility violations axe can find', async ({ page }) => {
      test.slow(); // It scans the page again at every passage, which takes GitHub's machine a while.
      await page.emulateMedia({ reducedMotion: 'reduce' }); // No fades, so no waiting for them.
      await open(page);
      for (let i = 0; i < passages; i++) {
        await arrived(page, await read(page, i));
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map(v => `passage ${i}: ${v.id}: ${v.nodes.map(n => n.target).join(', ')}`)).toEqual([]);
      }
    });
  });

  test.describe(`${id} without JavaScript`, () => {
    test.use({ javaScriptEnabled: false });
    test('the story reads in full, with its pictures under each passage', async ({ page }) => {
      await page.goto(`/chapters/${id}/`);
      await expect(page.locator('#stage')).toBeHidden();
      await expect(page.locator('.turn:visible')).toHaveCount(0);
      for (const still of await page.locator('.still').all()) {
        await expect(still).toBeVisible();
        expect((await still.boundingBox()).height).toBeGreaterThan(40);
      }
      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll('.still svg')].flatMap(svg => {
          const box = svg.getBoundingClientRect();
          return [...svg.querySelectorAll('text')]
            .filter(t => {
              const tb = t.getBoundingClientRect();
              return tb.left < box.left - 1 || tb.right > box.right + 1 || tb.top < box.top - 1 || tb.bottom > box.bottom + 1;
            })
            .map(t => t.textContent);
        }),
      );
      expect(clipped).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    });
  });
}
