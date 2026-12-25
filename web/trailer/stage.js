// The screen both films are drawn on: its size and colors, the lettering, and the ways a shot can move.
import { wornLine } from './film.js';

export const W = 1920;
export const H = 1080;
/** The wide-screen band the picture sits in, 2.35 to 1. */
export const TOP = 131;
export const BAND = 818;
/** What is left of the band above a strip of words. */
export const ABOVE = 608;
const WIDEST = 1720;

export const INK = '#17100c';
export const BONE = '#f0e2c4';
export const RED = '#931a13';
export const MUSTARD = '#dd9a2b';
export const SEA = '#1d4a50';
export const FACE = 'Superclarendon, "Libre Caslon Text", serif';

/** Keep a picture's ink and lose its paper, so it prints on whatever color is behind it. */
export const inkOnly = (image, black, white) => {
  const canvas = new OffscreenCanvas(image.width, image.height);
  const c = canvas.getContext('2d');
  c.drawImage(image, 0, 0);
  const data = c.getImageData(0, 0, image.width, image.height);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    const light = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    d[i + 3] = 255 * Math.min(1, Math.max(0, (white - light) / (white - black)));
    d[i] = 23; d[i + 1] = 16; d[i + 2] = 12;
  }
  c.putImageData(data, 0, 0);
  return canvas;
};

/**
 * Cut a picture out of its white background, and keep its own white opaque. The background is
 * whatever white can be reached from the seeds, given as shares of the width and the height.
 */
export const cutOut = (image, black, white, seeds, paper) => {
  const { width, height } = image;
  const canvas = new OffscreenCanvas(width, height);
  const c = canvas.getContext('2d');
  c.drawImage(image, 0, 0);
  const data = c.getImageData(0, 0, width, height);
  const d = data.data;
  const light = i => 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2];
  const gone = new Uint8Array(width * height);
  const next = seeds.map(([x, y]) => Math.round(y * (height - 1)) * width + Math.round(x * (width - 1)));
  while (next.length) {
    const i = next.pop();
    if (gone[i] || light(i) < 205) continue;
    gone[i] = 1;
    if (i % width) next.push(i - 1);
    if ((i + 1) % width) next.push(i + 1);
    if (i >= width) next.push(i - width);
    if (i < width * (height - 1)) next.push(i + width);
  }
  const by = i => gone[i] || gone[i - 1] || gone[i + 1] || gone[i - width] || gone[i + width];
  for (let i = 0; i < width * height; i++) {
    const ink = Math.min(1, Math.max(0, (white - light(i)) / (white - black)));
    // The edge is ink with no paper behind it, so there is no pale outline.
    const solid = !by(i);
    for (const [k, dark] of [23, 16, 12].entries()) d[i * 4 + k] = solid ? mix(paper[k], dark, ink) : dark;
    d[i * 4 + 3] = solid ? 255 : gone[i] ? 0 : 255 * ink;
  }
  c.putImageData(data, 0, 0);
  return canvas;
};

export const ease = t => t * t * (3 - 2 * t);
export const between = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
export const mix = (a, b, t) => a + (b - a) * t;

export const ground = (c, color) => {
  c.fillStyle = color;
  c.fillRect(0, TOP, W, BAND);
};

/** Lines of type, centered on x, y. A line is a string or [string, size, color]. */
export const type = (c, lines, { x = W / 2, y = TOP + BAND / 2, size = 92, color = BONE, weight = 700, lead = 1.32 } = {}) => {
  const rows = lines.map(line => (Array.isArray(line) ? { text: line[0], size: line[1] ?? size, color: line[2] ?? color } : { text: line, size, color }));
  const total = rows.reduce((sum, row) => sum + row.size * lead, 0);
  let top = y - total / 2;
  for (const row of rows) {
    if (row.color !== 'transparent') {
      // Never wider than the screen, with a margin.
      let size = row.size;
      c.font = `${weight} ${size}px ${FACE}`;
      const wide = c.measureText(row.text).width;
      if (wide > WIDEST) size *= WIDEST / wide;
      const line = wornLine(row.text, `${weight} ${size}px ${FACE}`, size, row.color);
      c.drawImage(line.canvas, x - line.canvas.width / 2, top + (row.size * lead - line.canvas.height) / 2);
    }
    top += row.size * lead;
  }
};

/** Fill the top of the band, or all of it, with part of a picture, moving from one crop to another. Crops are [center x, center y, width]. */
export const push = (c, image, from, to, p, height = ABOVE) => {
  const [x, y, w] = from.map((v, i) => mix(v, to[i], ease(p)));
  const scale = W / w;
  c.save();
  c.beginPath();
  c.rect(0, TOP, W, height);
  c.clip();
  c.imageSmoothingQuality = 'high';
  c.drawImage(image, W / 2 - x * scale, TOP + height / 2 - y * scale, image.width * scale, image.height * scale);
  c.restore();
};

/** A strip of solid color along the bottom of the band, for words over a picture. */
export const strip = (c, lines, { color = INK, ink = BONE, height = BAND - ABOVE, size = 68 } = {}) => {
  c.fillStyle = color;
  c.fillRect(0, TOP + BAND - height, W, height);
  type(c, lines, { y: TOP + BAND - height / 2, size, color: ink });
};

/** Type that lands with a thump: a little large, then still. */
export const slam = (c, t, draw) => {
  const s = 1 + 0.14 * (1 - ease(between(t, 0, 0.16)));
  c.save();
  c.beginPath();
  c.rect(0, TOP, W, BAND);
  c.clip();
  c.translate(W / 2, H / 2);
  c.scale(s, s);
  c.translate(-W / 2, -H / 2);
  draw();
  c.restore();
};

/** Draw something part way faded in. */
export const faded = (c, alpha, draw) => {
  if (alpha <= 0) return;
  c.save();
  c.globalAlpha *= alpha;
  draw();
  c.restore();
};
/** Fade a whole screen up from black, or down to it. */
export const lit = (c, alpha, draw) => {
  draw();
  c.fillStyle = `rgb(0 0 0 / ${1 - alpha})`;
  c.fillRect(0, 0, W, H);
};
/** Up over `rise` seconds, and gone again by the end over `fall`. */
export const swell = (t, p, rise, fall) => {
  if (t <= 0 || p <= 0) return 0;
  const length = t / p;
  return ease(between(t, 0, rise)) * (1 - ease(between(t, length - fall, length)));
};
/** A card of words on black that fades in and out. */
export const card = (lines, { rise = 1.2, fall = 0.9, ...look } = {}) => (c, t, p) => faded(c, swell(t, p, rise, fall), () => type(c, lines, look));

/** The words, and then the man. It takes ten and a half seconds. */
export const dedication = (c, t, image) => lit(c, ease(between(t, 0, 1.1)) * (1 - ease(between(t, 8.2, 10.2))), () => {
  ground(c, BONE);
  type(c, [['Dedicated to', 54], ['The Man', 104], ['With No Name', 104], ['1930 – 2026', 68]], { x: 1420, color: INK, weight: 700, lead: 1.35 });
  faded(c, ease(between(t, 1.4, 4)), () => {
    c.beginPath();
    c.rect(0, TOP, W, BAND);
    c.clip();
    c.imageSmoothingQuality = 'high';
    c.drawImage(image, 40, TOP - 14, image.width * 0.47, image.height * 0.47);
  });
});
