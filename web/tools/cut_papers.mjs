// Cut the excerpts and engravings the chapters show out of the full scans in research/records/.
// Run again after changing a crops.json or plates.json in web/looks/, or adding a drawing:
//
//   node web/tools/cut_papers.mjs
//
// It also prints the pictures in web/drawings/.
//
// Boxes are x, y, width, height in the scan's own pixels. "phone" is how much of that width
// a phone shows, from the left, where the rest is empty columns. "ink" is for a page whose
// paper photographed dark: it keeps the print and drops the paper, as for engravings below.
import { mkdir, readdir, readFile } from 'node:fs/promises';
import sharp from 'sharp';

const OUT = 'web/public/papers';
const LOOKS = await readdir('web/looks');
/** Every look's own list, put together. Not every look has one. */
const gather = async name =>
  Object.assign({}, ...(await Promise.all(LOOKS.map(async look => JSON.parse(await readFile(`web/looks/${look}/${name}`, 'utf8').catch(() => '{}'))))));
const crops = await gather('crops.json');
await mkdir(OUT, { recursive: true });
for (const [name, { file, box, ink }] of Object.entries(crops)) {
  const [left, top, width, height] = box;
  const cut = sharp(`research/records/${file}`).extract({ left, top, width, height });
  const { size } = await (ink ? cut.greyscale().linear(...ink) : cut)
    .resize({ width: 1400, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(`${OUT}/${name}.webp`);
  console.log(`${name}: ${width} × ${height}, ${Math.round(size / 1024)} KB`);
}

// Engravings keep their ink and lose their paper, so they print on our page as they did
// on theirs. The whole page, stains and all, opens from the caption. "ink" is contrast
// and darkness, set by eye so the paper turns white and fine lines stay.
const plates = await gather('plates.json');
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

// Our own drawings, made with AI, go through the same press. One that prints too dark or
// too faint can have its own "ink" here, by name.
const DRAWINGS = 'web/drawings';
const INK = {};
for (const file of await readdir(DRAWINGS).catch(() => [])) {
  if (!file.endsWith('.png')) continue;
  const name = file.slice(0, -4);
  const { width, height, size } = await sharp(`${DRAWINGS}/${file}`)
    .flatten({ background: '#fff' })
    .greyscale()
    .linear(...(INK[name] ?? [1.4, -40]))
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 70 })
    .toFile(`${OUT}/${name}.webp`);
  console.log(`${name}: ${width} × ${height}, ${Math.round(size / 1024)} KB`);
}
