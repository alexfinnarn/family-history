// Cut the excerpts and engravings the chapters show out of the full scans in research/records/.
// Run again after changing a crops.json or plates.json in web/looks/:
//
//   node web/tools/cut_papers.mjs
//
// Boxes are x, y, width, height in the scan's own pixels. "phone" is how much of that width
// a phone shows, from the left, where the rest is empty columns.
import { mkdir, readFile } from 'node:fs/promises';
import sharp from 'sharp';

const OUT = 'web/public/papers';
const crops = JSON.parse(await readFile('web/looks/bankson-lephart/crops.json', 'utf8'));
await mkdir(OUT, { recursive: true });
for (const [name, { file, box }] of Object.entries(crops)) {
  const [left, top, width, height] = box;
  const { size } = await sharp(`research/records/${file}`)
    .extract({ left, top, width, height })
    .webp({ quality: 82 })
    .toFile(`${OUT}/${name}.webp`);
  console.log(`${name}: ${width} × ${height}, ${Math.round(size / 1024)} KB`);
}

// Engravings keep their ink and lose their paper, so they print on our page as they did
// on theirs. The whole page, stains and all, opens from the caption. "ink" is contrast
// and darkness, set by eye so the paper turns white and fine lines stay.
const looks = ['bankson-lephart', 'livery'];
const plates = Object.assign({}, ...(await Promise.all(looks.map(async look => JSON.parse(await readFile(`web/looks/${look}/plates.json`, 'utf8'))))));
for (const [name, { file, box, ink }] of Object.entries(plates)) {
  const [left, top, width, height] = box;
  const { size } = await sharp(`research/records/${file}`)
    .extract({ left, top, width, height })
    .greyscale()
    .linear(...ink)
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 70 })
    .toFile(`${OUT}/${name}.webp`);
  console.log(`${name}: ${width} × ${height}, ${Math.round(size / 1024)} KB`);
}
