// Download the Greenville map crops the livery chapter uses, from the Library of
// Congress (public domain), and save them as web/public/sheets/*.webp.
//
//   node build/fetch_sheets.mjs
//
// Only needed if the crops in web/looks/livery/sheet-crops.json change. Regions are x, y, width,
// height in the pixels of the full-size scan.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const crops = JSON.parse(await readFile(new URL('../web/looks/livery/sheet-crops.json', import.meta.url), 'utf8'));
const iiif = year =>
  `https://tile.loc.gov/image-services/iiif/service:gmd:gmd408m:g4084m:g4084gm:g4084gm_g06719${year}:06719_${year}-0003`;

const jobs = Object.entries(crops).flatMap(([year, parts]) =>
  Object.entries(parts).map(async ([part, region]) => {
    const size = part === 'sheet' ? '2210,' : 'full';
    const reply = await fetch(`${iiif(year)}/${region.join(',')}/${size}/0/default.jpg`);
    if (!reply.ok) throw new Error(`${year} ${part}: ${reply.status}`);
    const out = await sharp(Buffer.from(await reply.arrayBuffer())).webp({ quality: 76 }).toBuffer();
    await writeFile(new URL(`../web/public/sheets/${year}-${part}.webp`, import.meta.url), out);
    return `${year}-${part}.webp ${Math.round(out.length / 1024)} KB`;
  }),
);
console.log((await Promise.all(jobs)).join('\n'));
