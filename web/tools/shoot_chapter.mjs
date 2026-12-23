// Photograph every passage of a chapter on desktop and phone, to look at while designing.
//
//   npm run web:build && npm run web:preview        (leave running)
//   node web/tools/shoot_chapter.mjs livery [http://localhost:4321]
//
// Saves dist/shots/<id>-desktop.png and <id>-phone.png, one sheet each.
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const [id, base = 'http://localhost:4321'] = process.argv.slice(2);
if (!id) throw new Error('Which chapter? For example: node web/tools/shoot_chapter.mjs livery');
const OUT = 'dist/shots';
const SIZES = {
  desktop: { width: 1360, height: 850, across: 2, scale: 0.6 },
  phone: { width: 390, height: 844, across: 8, scale: 0.6 },
};

await mkdir(OUT, { recursive: true });
const gpuArgs =
  process.platform === 'darwin'
    ? ['--use-angle=metal', '--enable-gpu']
    : ['--enable-unsafe-swiftshader'];
const browser = await chromium.launch({ args: gpuArgs });
try {
  await Promise.all(
    Object.entries(SIZES).map(async ([name, { width, height, across, scale }]) => {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      page.on('pageerror', e => console.log(`${name}: ${e.message}`));
      const reply = await page.goto(`${base}/chapters/${id}/`);
      if (!reply.ok()) throw new Error(`${reply.status()} for ${reply.url()}`);
      await page.waitForTimeout(2500); // Let a map draw its first picture.
      const w = Math.round(width * scale);
      const h = Math.round(height * scale);
      const passages = page.locator('.opening, .scene, .ledger');
      const shots = [];
      for (let i = 0; i < (await passages.count()); i++) {
        // On a phone each passage is two screens: its words, then its picture.
        const screens = name === 'phone' && (await passages.nth(i).evaluate(p => p.matches('.scene'))) ? [0, 'picture'] : [name === 'phone' ? 0 : -0.07];
        for (const down of screens) {
          await passages.nth(i).evaluate((p, down) => {
            const { top, bottom } = p.getBoundingClientRect();
            if (down === 'picture') scrollTo(0, bottom + scrollY - innerHeight);
            else scrollTo(0, p.matches('.opening') ? 0 : top + scrollY + innerHeight * down);
          }, down);
          await page.waitForTimeout(900);
          shots.push(await sharp(await page.screenshot()).resize(w, h).toBuffer());
        }
      }
      const file = `${OUT}/${id}-${name}.png`;
      await sharp({
        create: { width: across * (w + 8), height: Math.ceil(shots.length / across) * (h + 8), channels: 3, background: '#888' },
      })
        .composite(shots.map((input, i) => ({ input, left: (i % across) * (w + 8), top: Math.floor(i / across) * (h + 8) })))
        .png()
        .toFile(file);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      console.log(`${file}: ${shots.length} passages${wide ? ', SCROLLS SIDEWAYS' : ''}`);
    }),
  );
} finally {
  await browser.close();
}
