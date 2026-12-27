// The story map (web/story-map/), carried along so readers can go between it
// and the chapters. This serves its files under /story-map/, with the book pages it
// quotes from research/records/ beside them.
import { readFile, readdir } from 'node:fs/promises';
import { menuButton, menuDialog } from '../../menu/html';
import { stops } from '../../story-map/stops.json';

const MAP = 'web/story-map/';
const MENU = 'web/menu/';
const TYPES = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  jpg: 'image/jpeg',
};
const MAPLIBRE = 'node_modules/maplibre-gl/dist/';
const MAPLIBRE_CSS_CDN = 'https://unpkg.com/maplibre-gl@5.24.2/dist/maplibre-gl.css';
const MAPLIBRE_JS_CDN = 'https://unpkg.com/maplibre-gl@5.24.2/dist/maplibre-gl.js';
const HEADING = '<h1>How we got to Greenville</h1>';
// Opened from the repo, the page reads the scans where they are kept.
const RECORDS = 'data-records="../../research/records/"';
const BACK = `<div class="heading"><h1><a href="../" style="color: inherit">How we got to Greenville</a></h1>${menuButton}</div>`;
const STYLE = '<link rel="stylesheet" href="style.css">';
const SCRIPT = '<script src="app.js"></script>';

export async function getStaticPaths() {
  // The only records it shows itself are the 1914 book pages its stops quote.
  const pages = new Set(
    stops.flatMap(stop => stop.items.flatMap(item => (item.crop ? [item.crop.page] : []))),
  );
  return [
    'index.html',
    'maplibre-gl.js',
    'maplibre-gl.css',
    'menu.js',
    'menu.css',
    ...(await readdir(MAP)).filter(name => /\.(js|css)$/.test(name)),
    ...[...pages].map(page => `records/1914-darke-county-p${page}.jpg`),
  ].map(file => ({ params: { file } }));
}

export async function GET({ params: { file } }) {
  const path = file.startsWith('records/')
    ? `research/${file}`
    : file.startsWith('maplibre-gl.')
      ? MAPLIBRE + file
      : file.startsWith('menu.')
        ? MENU + file
        : MAP + file;
  let body = await readFile(path);
  if (file === 'index.html') {
    const page = body.toString();
    if (!page.includes(HEADING)) throw new Error('The story map’s heading changed, so it can’t link back to the chapters.');
    if (!page.includes(RECORDS)) throw new Error('The story map’s records path changed, so its book pages would go missing.');
    if (!page.includes(MAPLIBRE_CSS_CDN)) throw new Error('The story map’s MapLibre CSS URL changed, so it can’t be served locally.');
    if (!page.includes(MAPLIBRE_JS_CDN)) throw new Error('The story map’s MapLibre JS URL changed, so it can’t be served locally.');
    if (!page.includes(STYLE) || !page.includes(SCRIPT)) throw new Error('The story map’s style or script tag changed, so it can’t have the menu.');
    const dialog = await menuDialog();
    body = page
      .replace(HEADING, BACK)
      .replace(STYLE, `${STYLE}\n<link rel="stylesheet" href="menu.css">`)
      .replace(SCRIPT, () => `${dialog}\n${SCRIPT}\n<script type="module" src="menu.js"></script>`)
      .replace(RECORDS, 'data-records="records/" data-chapters="../chapters/"')
      .replace(MAPLIBRE_CSS_CDN, 'maplibre-gl.css')
      .replace(MAPLIBRE_JS_CDN, 'maplibre-gl.js');
  }
  return new Response(body, { headers: { 'Content-Type': TYPES[file.split('.').pop()] } });
}
