// Make the paper every page is printed on, out of the blank margins of a real one: page 531
// of Howe's Historical Collections of Ohio, the page with Greenville's Public Square on it.
// Run again after changing anything here:
//
//   node web/tools/cut_grain.mjs
//
// Only the fine grain is kept. Stains, creases and the shadow of the binding are taken out,
// since our page shouldn't look older than it is.
import sharp from 'sharp';

const SCAN = 'research/records/1886-howe-broadway-greenville.jpg';
// Blank paper on the scan: x, y, width, height.
const BLANK = [
  [1430, 1440, 160, 700],
  [170, 1440, 140, 700],
];
const SIZE = 512;
const PATCH = 128;
const STRENGTH = 2.1;

const patches = await Promise.all(
  BLANK.map(async ([left, top, width, height]) => {
    const cut = () => sharp(SCAN).extract({ left, top, width, height }).greyscale();
    const [fine, broad] = await Promise.all([cut().raw().toBuffer(), cut().blur(9).raw().toBuffer()]);
    return { width, height, grain: Float32Array.from(fine, (v, i) => v - broad[i]) };
  }),
);

// The same tile every time.
let seed = 531;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// Lay pieces over each other with soft edges, wrapping around, so the tile has no seams.
const sum = new Float32Array(SIZE * SIZE);
const weight = new Float32Array(SIZE * SIZE);
for (let y0 = 0; y0 < SIZE; y0 += PATCH / 2) {
  for (let x0 = 0; x0 < SIZE; x0 += PATCH / 2) {
    const from = patches[Math.floor(random() * patches.length)];
    const left = Math.floor(random() * (from.width - PATCH));
    const top = Math.floor(random() * (from.height - PATCH));
    for (let y = 0; y < PATCH; y++) {
      for (let x = 0; x < PATCH; x++) {
        const soft = Math.sin((Math.PI * (x + 0.5)) / PATCH) * Math.sin((Math.PI * (y + 0.5)) / PATCH);
        const at = ((y0 + y) % SIZE) * SIZE + ((x0 + x) % SIZE);
        const speck = Math.max(-14, Math.min(14, from.grain[(top + y) * from.width + left + x]));
        sum[at] += speck * soft;
        weight[at] += soft * soft; // Keeps the grain as strong where pieces overlap.
      }
    }
  }
}

// Brown ink, thin where the paper is light, so it tints whatever color is under it.
const pixels = Buffer.alloc(SIZE * SIZE * 4);
sum.forEach((value, i) => {
  const dark = 9 - (value / Math.sqrt(weight[i])) * STRENGTH;
  pixels.set([92, 66, 30, Math.max(0, Math.min(255, Math.round(dark)))], i * 4);
});
const { size } = await sharp(pixels, { raw: { width: SIZE, height: SIZE, channels: 4 } })
  .webp({ quality: 60, alphaQuality: 60 })
  .toFile('web/public/papers/grain.webp');
console.log(`grain: ${SIZE} × ${SIZE}, ${Math.round(size / 1024)} KB`);
