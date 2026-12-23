// Make the trailer video, or stills from it to check by eye.
//
//   npm run trailer
//   node web/trailer/render.mjs --stills <folder> [seconds ...]
//
// Needs Google Chrome, which can write the H.264 and AAC that phones play.
import { createServer } from 'node:http';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';

/** One to keep, and one small enough to text or email. Film grain takes a lot of room. */
const VERSIONS = [
  { out: 'web/trailer/how-we-got-to-greenville.mp4', width: 1920, height: 1080, bits: 9_000_000 },
  { out: 'web/trailer/how-we-got-to-greenville-small.mp4', width: 1280, height: 720, bits: 2_300_000 },
];
// "Watch Chimes" from For a Few Dollars More. It isn't ours, so it stays out of the published site.
const THEME = 'web/trailer/theme.mp3';

if (process.argv[2] !== '--stills') {
  try {
    await access(THEME);
  } catch {
    throw new Error(`Missing ${THEME}. Add the theme audio file before running npm run trailer.`);
  }
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };
const made = {};
const server = createServer(async (request, response) => {
  if (request.method === 'POST') {
    const parts = [];
    for await (const part of request) parts.push(part);
    made[new URL(request.url, 'http://x').searchParams.get('out')] = Buffer.concat(parts);
    return response.end();
  }
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname));
  try {
    const body = await readFile(join('.', path));
    response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise(ready => server.listen(0, '127.0.0.1', ready));
const root = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ channel: 'chrome' });
try {
  let failPage;
  const pageFailed = new Promise((_, reject) => { failPage = reject; });
  pageFailed.catch(() => {});
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    page.on('pageerror', failPage);
    await page.goto(`${root}/web/trailer/index.html`);
    await page.locator('html[data-ready]').waitFor({ state: 'attached' });
    return page;
  };
  const run = async () => {
    const page = await open();
    const { shots, length } = await page.evaluate(async () => {
      const { SHOTS, LENGTH } = await import('./trailer.js');
      return { length: LENGTH, shots: SHOTS.map(([start, , events]) => ({ start, events })) };
    });
    const known = new Set(JSON.parse(await readFile('research/archive/events.json', 'utf8')).map(event => event.id));
    const missing = shots.flatMap(shot => shot.events ?? []).filter(id => !known.has(id));
    if (missing.length) throw new Error(`Not in the archive: ${missing.join(', ')}`);

    if (process.argv[2] === '--stills') {
      const folder = process.argv[3];
      await mkdir(folder, { recursive: true });
      const times = process.argv.slice(4).map(Number);
      for (const time of times.length ? times : shots.map((shot, i) => (shots[i + 1]?.start ?? length) - 0.15)) {
        const png = await page.evaluate(async t => {
          const canvas = document.querySelector('#screen');
          (await import('./trailer.js')).draw(canvas.getContext('2d'), t);
          return canvas.toDataURL('image/png').split(',')[1];
        }, time);
        await writeFile(join(folder, `${time.toFixed(2).padStart(5, '0')}.png`), Buffer.from(png, 'base64'));
      }
    } else {
      await Promise.all(VERSIONS.map(async ({ out, ...size }) => {
        await (await open()).evaluate(async ({ url, size, out }) => {
          const file = await (await import('./encode.js')).encode(url, size);
          await fetch(`/made?out=${encodeURIComponent(out)}`, { method: 'POST', body: file });
        }, { url: `/${THEME}`, size, out });
        await writeFile(out, made[out]);
        console.log(`${out}: ${(made[out].length / 1e6).toFixed(1)} MB`);
      }));
    }
  };
  await Promise.race([run(), pageFailed]);
} finally {
  await browser.close();
  server.close();
}
