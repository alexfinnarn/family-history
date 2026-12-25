// The story map (web/story-map/), carried along so readers can go between it
// and the chapters. This serves its files under /story-map/, with the book pages it
// quotes from research/records/ beside them.
import { readFile, readdir } from 'node:fs/promises';
import { stops } from '../../story-map/stops.json';

const MAP = 'web/story-map/';
const TYPES = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  jpg: 'image/jpeg',
};
const HEADING = '<h1>How we got to Greenville</h1>';
// Opened from the repo, the page reads the scans where they are kept.
const RECORDS = 'data-records="../../research/records/"';
const BACK = '<h1><a href="../" style="color: inherit">How we got to Greenville</a></h1>';

export async function getStaticPaths() {
  // The only records it shows itself are the 1914 book pages its stops quote.
  const pages = new Set(
    stops.flatMap(stop => stop.items.flatMap(item => (item.crop ? [item.crop.page] : []))),
  );
  return [
    'index.html',
    ...(await readdir(MAP)).filter(name => /\.(js|css)$/.test(name)),
    ...[...pages].map(page => `records/1914-darke-county-p${page}.jpg`),
  ].map(file => ({ params: { file } }));
}

export async function GET({ params: { file } }) {
  let body = await readFile(file.startsWith('records/') ? `research/${file}` : MAP + file);
  if (file === 'index.html') {
    const page = body.toString();
    if (!page.includes(HEADING)) throw new Error('The story map’s heading changed, so it can’t link back to the chapters.');
    if (!page.includes(RECORDS)) throw new Error('The story map’s records path changed, so its book pages would go missing.');
    body = page.replace(HEADING, BACK).replace(RECORDS, 'data-records="records/" data-chapters="../chapters/"');
  }
  return new Response(body, { headers: { 'Content-Type': TYPES[file.split('.').pop()] } });
}
