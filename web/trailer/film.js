// The look of an old print: worn ink on the lettering, and haze, grain, dust and a little wobble
// over the whole picture. The same frame always comes out the same way.
const random = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Blotches about `cell` pixels across, from 0 to 1. */
const blotches = (cell, seed) => {
  const N = 256;
  const next = random(seed);
  const grid = Float32Array.from({ length: N * N }, next);
  return (x, y) => {
    const gx = x / cell;
    const gy = y / cell;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const fx = gx - x0;
    const fy = gy - y0;
    const at = (i, j) => grid[((y0 + j) & 255) * N + ((x0 + i) & 255)];
    return (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy;
  };
};
const edge = blotches(4, 1);
const speck = blotches(2.2, 2);
const patch = blotches(55, 3);

const worn = new Map();
/** A line of type as if from a worn wood block: ragged edges, and ink missing in patches. */
export const wornLine = (text, font, size, color) => {
  const key = `${font}|${color}|${text}`;
  if (worn.has(key)) return worn.get(key);
  const pad = Math.ceil(size * 0.25);
  const probe = new OffscreenCanvas(1, 1).getContext('2d');
  probe.font = font;
  const canvas = new OffscreenCanvas(Math.ceil(probe.measureText(text).width) + pad * 2, Math.ceil(size * 1.6));
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.font = font;
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.filter = `blur(${Math.max(1.2, size / 75)}px)`;
  c.fillText(text, pad, canvas.height / 2);
  const image = c.getImageData(0, 0, canvas.width, canvas.height);
  const d = image.data;
  // The same line at another place on the block wears differently.
  const shift = [...text].reduce((sum, ch) => sum + ch.charCodeAt(0) * 7, 0);
  const [red, green, blue] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  for (let y = 0, i = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++, i += 4) {
      const a = d[i + 3] / 255;
      if (a < 0.02) { d[i + 3] = 0; continue; }
      const X = x + shift;
      const body = smooth(0.4, 0.6, a + (edge(X, y) - 0.5) * 0.5);
      const thin = smooth(0.35, 0.85, patch(X, y));
      const gone = smooth(0.86 - thin * 0.3, 0.96 - thin * 0.26, speck(X, y));
      d[i] = red; d[i + 1] = green; d[i + 2] = blue;
      d[i + 3] = 255 * body * (1 - gone * 0.85) * (0.9 + 0.1 * edge(X * 3, y * 3));
    }
  }
  c.putImageData(image, 0, 0);
  const line = { canvas, pad };
  worn.set(key, line);
  return line;
};

const GRAINS = 5;
const TILE = 640;
let grains;
const makeGrain = () =>
  Array.from({ length: GRAINS }, (_, n) => {
    const canvas = new OffscreenCanvas(TILE, TILE);
    const c = canvas.getContext('2d');
    const image = c.createImageData(TILE, TILE);
    const clump = blotches(2, 40 + n);
    const next = random(90 + n);
    for (let y = 0, i = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++, i += 4) {
        const v = 128 + (clump(x, y) - 0.5) * 210 + (next() - 0.5) * 70;
        image.data[i] = image.data[i + 1] = image.data[i + 2] = v;
        image.data[i + 3] = 255;
      }
    }
    c.putImageData(image, 0, 0);
    return canvas;
  });

const small = new OffscreenCanvas(192, 108);
/** Print `scene` onto `c` through an old projector. `lamp` is 0 to 1, how far the lamp is up. */
export const project = (c, scene, time, { width, height, top, band, lamp }) => {
  grains ??= makeGrain();
  const frame = Math.floor(time * 24 + 0.001);
  const next = random(frame * 7919 + 11);
  c.fillStyle = '#000';
  c.fillRect(0, 0, width, height);
  c.save();
  c.beginPath();
  c.rect(0, top, width, band);
  c.clip();

  // The gate: the picture never sits quite still.
  const dx = Math.sin(time * 2.1) * 1.3 + (next() - 0.5) * 1.1;
  const dy = Math.sin(time * 3.3 + 1) * 1.6 + (next() - 0.5) * 1.5;
  c.imageSmoothingQuality = 'high';
  c.drawImage(scene, dx - 4, dy - 3, width + 8, height + 6);

  // Haze: light spills out of the bright parts, and black is never quite black.
  const s = small.getContext('2d');
  s.imageSmoothingQuality = 'high';
  s.filter = 'blur(3px)';
  s.drawImage(scene, 0, 0, small.width, small.height);
  c.globalCompositeOperation = 'screen';
  c.globalAlpha = 0.3;
  c.drawImage(small, 0, 0, width, height);
  c.globalAlpha = lamp;
  c.fillStyle = 'rgb(38 27 17)';
  c.fillRect(0, top, width, band);

  // Grain, and a lamp that breathes a little.
  c.globalCompositeOperation = 'overlay';
  c.globalAlpha = 0.42 * lamp;
  const ox = Math.floor(next() * TILE);
  const oy = Math.floor(next() * TILE);
  const grain = grains[frame % GRAINS];
  for (let y = -oy; y < height; y += TILE) for (let x = -ox; x < width; x += TILE) c.drawImage(grain, x, y);
  c.globalCompositeOperation = 'multiply';
  c.globalAlpha = 1;
  const lampNow = 246 + Math.sin(time * 9) * 3 + (next() - 0.5) * 7;
  c.fillStyle = `rgb(${lampNow} ${lampNow * 0.965} ${lampNow * 0.88})`;
  c.fillRect(0, top, width, band);
  const corner = c.createRadialGradient(width / 2, height / 2, band * 0.55, width / 2, height / 2, width * 0.6);
  corner.addColorStop(0, '#fff');
  corner.addColorStop(1, '#7d7266');
  c.fillStyle = corner;
  c.fillRect(0, top, width, band);
  c.globalCompositeOperation = 'source-over';

  // Scratches last about a second and drift. Dust is there for one frame.
  const era = Math.floor(time / 1.1);
  const mark = random(era * 131 + 5);
  if (mark() < 0.6) {
    const x = mark() * width + Math.sin(time * 5) * 4;
    c.fillStyle = `rgb(240 226 196 / ${0.1 * lamp})`;
    c.fillRect(x, top, 1.5 + mark(), band);
  }
  for (let i = Math.floor(next() * 4); i > 0; i--) {
    const x = next() * width;
    const y = top + next() * band;
    const r = 1.5 + next() * next() * 7;
    c.fillStyle = next() < 0.55 ? `rgb(12 8 5 / ${0.7 * lamp})` : `rgb(245 232 204 / ${0.55 * lamp})`;
    c.beginPath();
    c.ellipse(x, y, r, r * (0.4 + next() * 0.5), next() * 3, 0, 7);
    c.fill();
  }
  if (next() < 0.035) {
    const x = next() * width;
    const y = top + next() * band;
    c.strokeStyle = `rgb(12 8 5 / ${0.6 * lamp})`;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + (next() - 0.5) * 90, y + next() * 60, x + (next() - 0.5) * 70, y + 40 + next() * 70);
    c.stroke();
  }
  c.restore();
};
