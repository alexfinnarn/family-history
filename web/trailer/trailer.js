// The trailer, shot by shot. Every shot starts on a chime or a bell in the theme.
//
// The cards say only what the archive says. Each shot that states a fact names its events,
// and render.mjs stops if the archive doesn't have one.
import { project, wornLine } from './film.js';

const W = 1920;
const H = 1080;
/** The wide-screen band the picture sits in, 2.35 to 1. */
const TOP = 131;
const BAND = 818;
/** What is left of the band above a strip of words. */
const ABOVE = 608;
const WIDEST = 1720;
export const LENGTH = 70.5;

const INK = '#17100c';
const BONE = '#f0e2c4';
const RED = '#931a13';
const MUSTARD = '#dd9a2b';
const SEA = '#1d4a50';
const FACE = 'Superclarendon, "Libre Caslon Text", serif';

const PAPERS = '/web/public/papers';
const FILES = {
  farmer: `${PAPERS}/farmer.webp`,
  tailor: `${PAPERS}/tailor.webp`,
  square: `${PAPERS}/square-1846.webp`,
  broadway: `${PAPERS}/broadway.webp`,
  buggy: `${PAPERS}/buggy.webp`,
  crew: `${PAPERS}/ploesti-crew.webp`,
  leak: `${PAPERS}/ploesti-words.webp`,
  chic: `${PAPERS}/chic-photo.webp`,
  drawing: `${PAPERS}/chic-drawing.webp`,
  history: '/research/records/1914-darke-county-p524.jpg',
  // The headline of the notice in research/records/1897-democratic-advocate-tommy-finnarn.pdf.
  fever: '/web/trailer/scarlet-fever.webp',
  dedication: '/web/trailer/man-with-no-name-engraved.png',
};
const images = {};

/** Keep a picture's ink and lose its paper, so it prints on whatever color is behind it. */
const inkOnly = (image, black, white) => {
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

export const load = async () => {
  await Promise.all(
    Object.entries(FILES).map(async ([name, url]) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      images[name] = await createImageBitmap(await response.blob());
    }),
  );
  for (const name of ['farmer', 'tailor', 'square', 'broadway', 'buggy']) images[name] = inkOnly(images[name], 40, 235);
  for (const name of ['crew', 'leak']) images[name] = inkOnly(images[name], 70, 185);
  images.fever = inkOnly(images.fever, 60, 200);
  images.drawing = inkOnly(images.drawing, 50, 125);
  // One line of page 524, where the typesetter's hand slipped.
  images.history = await createImageBitmap(images.history, 300, 2155, 1300, 59);
  images.history = inkOnly(images.history, 60, 200);
  images.chic = inkOnly(images.chic, 35, 205);
  await document.fonts.load(`900 100px ${FACE}`);
};

const ease = t => t * t * (3 - 2 * t);
const between = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const mix = (a, b, t) => a + (b - a) * t;

const ground = (c, color) => {
  c.fillStyle = color;
  c.fillRect(0, TOP, W, BAND);
};

/** Lines of type, centered on x, y. A line is a string or [string, size, color]. */
const type = (c, lines, { x = W / 2, y = TOP + BAND / 2, size = 92, color = BONE, weight = 700, lead = 1.32 } = {}) => {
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
const push = (c, image, from, to, p, height = ABOVE) => {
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
const strip = (c, lines, { color = INK, ink = BONE, height = BAND - ABOVE, size = 68 } = {}) => {
  c.fillStyle = color;
  c.fillRect(0, TOP + BAND - height, W, height);
  type(c, lines, { y: TOP + BAND - height / 2, size, color: ink });
};

/** Type that lands with a thump: a little large, then still. */
const slam = (c, t, draw) => {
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
const faded = (c, alpha, draw) => {
  if (alpha <= 0) return;
  c.save();
  c.globalAlpha *= alpha;
  draw();
  c.restore();
};
/** Fade a whole screen up from black, or down to it. */
const lit = (c, alpha, draw) => {
  draw();
  c.fillStyle = `rgb(0 0 0 / ${1 - alpha})`;
  c.fillRect(0, 0, W, H);
};
/** Up over `rise` seconds, and gone again by the end over `fall`. */
const swell = (t, p, rise, fall) => {
  if (t <= 0 || p <= 0) return 0;
  const length = t / p;
  return ease(between(t, 0, rise)) * (1 - ease(between(t, length - fall, length)));
};
/** A card of words on black that fades in and out. */
const card = (lines, { rise = 1.2, fall = 0.9, ...look } = {}) => (c, t, p) => faded(c, swell(t, p, rise, fall), () => type(c, lines, look));

/** One picture in the montage: hard cut, a quick push, and the same few words held under a run of them. */
const cut = (name, from, to, words) => (c, t, p) => {
  ground(c, ['crew', 'leak'].includes(name) ? BONE : MUSTARD);
  push(c, images[name], from, to, p);
  strip(c, [words], { size: 104 });
};
const STRANGER = 'A stranger at seventeen.';
const HORSES = 'Horses on the square.';
const LEAK = 'Gas leak.';
const WAR = 'War comes.';
const BRIDE = 'A bride from Aberdeen.';

/** Between the montage and the three titles the screen goes all the way to black, haze and all. */
const BLACK = [45.05, 45.5];

/** [start, draw(context, seconds in, how far through 0 to 1), events] */
export const SHOTS = [
  // Quiet: the chimes. Everything fades, slowly.
  [0.35, card(['Christmas Day, 1833.'], { rise: 2.1, fall: 1.1 }), ['abraham-bankson-bound-out']],
  [4.3, (c, t, p) => lit(c, swell(t, p, 1.6, 1), () => {
    ground(c, MUSTARD);
    push(c, images.farmer, [600, 600, 940], [425, 640, 600], p);
    strip(c, []);
    faded(c, ease(between(t, 0.9, 2.3)), () => type(c, ['A boy, two years old, is signed over to a farmer.'], { y: TOP + BAND - 105, size: 68 }));
  }), ['abraham-bankson-bound-out']],
  [8.65, card(['He will work for him', 'until he turns 21.'], { rise: 1.4, fall: 1 }), ['abraham-bankson-bound-out']],
  [12.35, (c, t, p) => faded(c, swell(t, p, 1.3, 0.9), () => {
    type(c, ['He is promised a Bible', ['and two suits of clothes.', 92, 'transparent']]);
    faded(c, ease(between(t, 1.2, 2.5)), () => type(c, [['He is promised a Bible', 92, 'transparent'], 'and two suits of clothes.'], { color: MUSTARD }));
  }), ['abraham-bankson-lawsuit']],
  [16.5, card(['He serves his time.'], { rise: 1.3, fall: 2.6 }), ['abraham-bankson-lawsuit']],
  // The swell carries this one up, and it is all there when the music lands at 23.
  [20.63, (c, t, p) => lit(c, swell(t, p, 2.3, 0.6), () => {
    ground(c, MUSTARD);
    push(c, images.tailor, [600, 500, 900], [570, 440, 640], p);
    strip(c, []);
    faded(c, ease(between(t, 0.5, 2.1)), () => type(c, ['The clothes never come.'], { y: TOP + BAND - 105, size: 84 }));
  }), ['abraham-bankson-lawsuit']],

  // Loud: the money lands on the hits.
  [25.33, card(['So he sues.'], { rise: 0.9, fall: 0.8, size: 150, weight: 900 }), ['abraham-bankson-trial']],
  [28.35, (c, t) => {
    ground(c, RED);
    slam(c, t, () => type(c, [['$60.12', 400, BONE]], { weight: 900 }));
  }, ['abraham-bankson-trial']],
  [30.17, card(['The estate appeals.'], { rise: 0.6, fall: 0.35, size: 110 }), ['abraham-bankson-trial']],
  [31.93, (c, t) => {
    ground(c, MUSTARD);
    slam(c, t, () => type(c, [['$58.75', 400, INK]], { weight: 900 }));
  }, ['abraham-bankson-lawsuit']],
  [33.9, (c, t, p) => lit(c, swell(t, p, 2, 0.9), () => {
    ground(c, RED);
    type(c, ['For a few', 'dollars less.'], { size: 200, weight: 900, lead: 1.1 });
  }), ['abraham-bankson-trial', 'abraham-bankson-lawsuit']],

  [37.91, cut('square', [600, 330, 1130], [640, 345, 1000], STRANGER), ['thomas-darke-county']],
  [38.6, cut('square', [772, 420, 420], [772, 425, 330], STRANGER), ['thomas-darke-county']],
  [39.55, cut('broadway', [548, 600, 1040], [600, 600, 860], HORSES), ['theodore-livery-square']],
  [40.2, cut('buggy', [600, 415, 2900], [600, 415, 2640], HORSES), ['theodore-livery-square']],
  [40.89, cut('crew', [300, 165, 560], [262, 188, 380], WAR), ['theodore-lincoln-ploesti']],
  [41.5, cut('chic', [330, 420, 560], [325, 390, 460], WAR), ['chic-letter-home']],
  [42.21, cut('leak', [350, 47, 740], [350, 47, 690], LEAK), ['theodore-lincoln-ploesti']],
  // She arrives, and the montage goes out with her.
  [43.21, (c, t, p) => lit(c, swell(t, p, 0.01, 0.95), () => {
    ground(c, SEA);
    const y = TOP + 340;
    const at = mix(1500, 420, ease(between(t, 0, 0.95)));
    c.strokeStyle = BONE;
    c.lineWidth = 9;
    c.setLineDash([26, 20]);
    c.beginPath();
    c.moveTo(1500, y);
    c.lineTo(at, y);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = MUSTARD;
    c.beginPath();
    c.arc(1500, y, 17, 0, 7);
    c.arc(at, y, 17, 0, 7);
    c.fill();
    type(c, ['Aberdeen'], { x: 1500, y: y - 90, size: 84 });
    type(c, ['Greenville'], { x: 420, y: y - 90, size: 84 });
    strip(c, [BRIDE], { size: 104 });
  }), ['jeannie-ohio']],
  [BLACK[0], () => {}],

  [BLACK[1], (c, t, p) => lit(c, swell(t, p, 1.2, 0.6), () => {
    ground(c, MUSTARD);
    push(c, images.drawing, [1235, 790, 2600], [1235, 790, 2450], p, BAND);
    type(c, ['The', 'Good,'], { x: 1370, size: 230, weight: 900, color: INK, lead: 1.05 });
  }), ['chic-drawn']],
  [48.4, (c, t, p) => lit(c, swell(t, p, 1, 0.6), () => {
    ground(c, RED);
    push(c, images.fever, [765, 50, 1400], [765, 50, 1290], p, 430);
    type(c, ['The Bad,'], { y: TOP + 590, size: 230, weight: 900 });
  }), ['tommy-died']],
  [51.2, (c, t, p) => lit(c, swell(t, p, 1, 0.6), () => {
    ground(c, BONE);
    push(c, images.history, [240, 27, 540], [240, 27, 480], p, 330);
    const scale = W / mix(540, 480, ease(p));
    c.fillStyle = RED;
    c.fillRect(W / 2 + (248 - 240) * scale, TOP + 165 + 32 * scale, 122 * scale, 14);
    type(c, ['and The Ugly.'], { y: TOP + 560, size: 200, weight: 900, color: RED });
  })],
  // The title rises on the bell at 54, the last line on the one at 58.
  [54.05, (c, t, p) => lit(c, swell(t, p, 0.01, 0.9), () => {
    faded(c, ease(between(t, 0, 1.6)), () => type(c, ['How We Got', 'to Greenville'], { y: TOP + 290, size: 190, weight: 900, lead: 1.12, color: MUSTARD }));
    faded(c, ease(between(t, 1.75, 3.2)), () => type(c, ['Only in browsers.'], { y: TOP + 590, size: 76 }));
    faded(c, ease(between(t, 3.5, 4.8)), () => type(c, ['Christmas 2026.'], { y: TOP + 695, size: 76 }));
  })],
  // The words on the bell at 60, then the man, there in full while the chimes still play.
  [60, (c, t) => lit(c, ease(between(t, 0, 1.1)) * (1 - ease(between(t, 8.2, 10.2))), () => {
    ground(c, BONE);
    type(c, [['Dedicated to', 54], ['The Man', 104], ['With No Name', 104], ['1930 – 2026', 68]], { x: 1420, color: INK, weight: 700, lead: 1.35 });
    faded(c, ease(between(t, 1.4, 4)), () => {
      c.beginPath();
      c.rect(0, TOP, W, BAND);
      c.clip();
      c.imageSmoothingQuality = 'high';
      const { width, height } = images.dedication;
      c.drawImage(images.dedication, 40, TOP - 14, width * 0.47, height * 0.47);
    });
  })],
];

const scene = new OffscreenCanvas(W, H);
export const draw = (target, time) => {
  const c = scene.getContext('2d');
  c.fillStyle = '#000';
  c.fillRect(0, 0, W, H);
  const i = SHOTS.findLastIndex(([start]) => time >= start);
  if (i >= 0) {
    const [start, shot] = SHOTS[i];
    const end = SHOTS[i + 1]?.[0] ?? LENGTH;
    shot(c, time - start, (time - start) / (end - start));
  }
  const dip = Math.max(1 - ease(between(time, BLACK[0] - 0.8, BLACK[0])), ease(between(time, BLACK[1], BLACK[1] + 0.8)));
  const lamp = ease(between(time, 0, 1.5)) * dip * (1 - ease(between(time, LENGTH - 1.6, LENGTH - 0.15)));
  project(target, scene, time, { width: W, height: H, top: TOP, band: BAND, lamp });
};
