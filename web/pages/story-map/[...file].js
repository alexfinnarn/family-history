// The original story map (index.html and site/ at the top of the repo), carried along
// unchanged so readers can go between it and the chapters. Its files stay where they
// are; this only serves them under /story-map/.
import { readFile, readdir } from 'node:fs/promises';
import { stops } from '../../../narrative/stops.json';

const TYPES = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  jpg: 'image/jpeg',
};
const HEADING = '<h1>How we got to Greenville</h1>';
const BACK = '<h1><a href="../" style="color: inherit">How we got to Greenville</a></h1>';

export async function getStaticPaths() {
  // The only records it shows itself are the 1914 book pages its stops quote.
  const pages = new Set(
    stops.flatMap(stop => stop.items.flatMap(item => (item.crop ? [item.crop.page] : []))),
  );
  return [
    'index.html',
    ...(await readdir('site')).filter(name => /\.(js|css)$/.test(name)).map(name => `site/${name}`),
    ...[...pages].map(page => `records/1914-darke-county-p${page}.jpg`),
  ].map(file => ({ params: { file } }));
}

export async function GET({ params: { file } }) {
  let body = await readFile(file);
  if (file === 'index.html') {
    const page = body.toString();
    if (!page.includes(HEADING)) throw new Error('The story map’s heading changed, so it can’t link back to the chapters.');
    body = page.replace(HEADING, BACK);
  }
  return new Response(body, { headers: { 'Content-Type': TYPES[file.split('.').pop()] } });
}
