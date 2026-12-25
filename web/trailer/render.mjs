// Make the trailer or the Bankson film, or stills from either to check by eye.
//
//   npm run trailer
//   npm run bankson
//   npm run bankson:final
//   node web/trailer/render.mjs [bankson|bankson-final] --stills <folder> [seconds ...]
//
// Needs Google Chrome, which can write the H.264 and AAC that phones play.
import { createServer } from 'node:http';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';
import { join as joinParts } from './encode.js';

const FILMS = {
  // One to keep, and one small enough to text or email. Film grain takes a lot of room.
  trailer: {
    module: './trailer.js',
    versions: [
      { out: 'web/trailer/how-we-got-to-greenville.mp4', width: 1920, height: 1080, bits: 9_000_000 },
      { out: 'web/trailer/how-we-got-to-greenville-small.mp4', width: 1280, height: 720, bits: 2_300_000 },
    ],
  },
  // A rough cut, so only one, small enough to send to a phone.
  bankson: {
    module: './bankson/shots.js',
    versions: [{ out: 'web/trailer/bankson-rough-cut.mp4', width: 1280, height: 720, bits: 700_000 }],
  },
  // The finished one, cut from the clips. Both stay out of git, because the music isn’t ours.
  'bankson-final': {
    module: './bankson/final.js',
    parts: 5,
    versions: [
      { out: 'web/trailer/bankson-final.mp4', width: 1920, height: 1080, bits: 9_000_000 },
      { out: 'web/trailer/bankson-final-small.mp4', width: 1280, height: 720, bits: 1_900_000 },
      // Under 30 MB, to send to a phone.
      { out: 'web/trailer/bankson-final-phone.mp4', width: 960, height: 540, bits: 430_000 },
    ],
  },
};
const args = process.argv.slice(2);
const { module, versions, parts } = FILMS[args[0]] ? FILMS[args.shift()] : FILMS.trailer;
const stills = args[0] === '--stills';
// "Watch Chimes" from For a Few Dollars More. It isn't ours, so it stays out of the published site.
const THEME = 'web/trailer/theme.mp3';

if (!stills) {
  try {
    await access(THEME);
  } catch {
    throw new Error(`Missing ${THEME}. Add the theme audio file before making a video.`);
  }
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };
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
    if (request.method === 'HEAD') {
      await access(join('.', path));
      return response.writeHead(200).end();
    }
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
    let last = 'loading';
    page.on('console', message => { if (message.type() === 'debug') last = message.text(); });
    page.on('crash', () => console.error(`A page crashed after ${last}`));
    page.on('console', message => { if (message.type() === 'warning') console.warn(message.text()); });
    await page.goto(`${root}/web/trailer/index.html?film=${encodeURIComponent(module)}`);
    await page.locator('html[data-ready]').waitFor({ state: 'attached' });
    return page;
  };
  const run = async () => {
    const page = await open();
    const { shots, length } = await page.evaluate(async film => {
      const { SHOTS, LENGTH } = await import(film);
      return { length: LENGTH, shots: SHOTS.map(([start, , events]) => ({ start, events })) };
    }, module);
    const known = new Set(JSON.parse(await readFile('research/archive/events.json', 'utf8')).map(event => event.id));
    const missing = shots.flatMap(shot => shot.events ?? []).filter(id => !known.has(id));
    if (missing.length) throw new Error(`Not in the archive: ${missing.join(', ')}`);

    if (stills) {
      const folder = args[1];
      await mkdir(folder, { recursive: true });
      const times = args.slice(2).map(Number);
      for (const time of times.length ? times : shots.map((shot, i) => (shots[i + 1]?.start ?? length) - 0.15)) {
        const png = await page.evaluate(async ([film, t]) => {
          const canvas = document.querySelector('#screen');
          const { draw, prepare } = await import(film);
          await prepare?.(t);
          draw(canvas.getContext('2d'), t);
          return canvas.toDataURL('image/png').split(',')[1];
        }, [module, time]);
        await writeFile(join(folder, `${time.toFixed(2).padStart(5, '0')}.png`), Buffer.from(png, 'base64'));
      }
    } else if (parts) {
      const frames = Math.floor(length * 24);
      const edges = Array.from({ length: parts + 1 }, (_, i) => Math.round((i * frames) / parts));
      const [sound, ...drawn] = await Promise.all([
        open().then(page => page.evaluate(async ({ film, url }) => {
          const { about, data } = await (await import('./encode.js')).packSound(await import(film), url);
          await fetch('/made?out=sound', { method: 'POST', body: data });
          return about;
        }, { film: module, url: `/${THEME}` }).finally(() => page.close())),
        ...edges.slice(1).map((to, n) => open().then(page => page.evaluate(async ({ film, versions, n, from, to }) => {
          const packed = await (await import('./encode.js')).encodePart(await import(film), versions, from, to);
          for (const [v, { data }] of packed.entries()) await fetch(`/made?out=${v}-${n}`, { method: 'POST', body: data });
          return packed.map(p => p.about);
        }, { film: module, versions, n, from: edges[n], to }).finally(() => page.close()))),
      ]);
      for (const [v, { out }] of versions.entries()) made[out] = joinParts(drawn.map((abouts, n) => ({ about: abouts[v], data: made[`${v}-${n}`] })), { about: sound, data: made.sound });
      for (const { out } of versions) {
        await writeFile(out, made[out]);
        console.log(`${out}: ${(made[out].length / 1e6).toFixed(1)} MB, ${Math.floor(length / 60)}:${String(Math.round(length % 60)).padStart(2, '0')}`);
      }
    } else {
      await Promise.all(versions.map(async ({ out, ...size }) => {
        await (await open()).evaluate(async ({ film, url, size, out }) => {
          const file = await (await import('./encode.js')).encode(await import(film), url, size);
          await fetch(`/made?out=${encodeURIComponent(out)}`, { method: 'POST', body: file });
        }, { film: module, url: `/${THEME}`, size, out });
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
