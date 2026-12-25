// The rough cut of Abraham Bankson's two suits of clothes, shot by shot, from plans/bankson-film.md.
//
// Gray shapes hold the place of the drawings. A drawing saved in drawings/ under the name given in
// plans/bankson-film-prompts.md takes the place of its shapes, and the rest stay as they are. Three
// scenes also have layers, which let them move.
//
// Spoken lines are in lines.json. The court record's are captioned in quotation marks. The ones we
// made up have an asterisk, like the drawings on the site, and no quotation marks.
import { project } from '../film.js';
import { BAND, BONE, FACE, H, INK, MUSTARD, RED, TOP, W, between, card, cutOut, dedication, ease, faded, ground, inkOnly, lit, mix, slam, strip, swell, type } from '../stage.js';
import { loadLines, mixDown } from './sound.js';

export const LENGTH = 274.5;
/** When each shot starts, and when the closing card does. */
const AT = { square: 0, window: 12, table: 42, chop: 55, pegs: 85, hearing: 102, argue: 151, judge: 208, jury: 223, end: 255, dedication: 264 };
/** Seconds between blows of the axe. He is older after every second one. */
const BEAT = 1.8;
const BLOWS = 10;
/** Blows before the montage. The last of them starts it. */
const BEFORE = 6;
/** Cuts inside a shot, in seconds from its start. */
const CUTS = {
  door: 26.1,
  // Meat, drink, washing, lodging, apparel, summer, winter, and back to the block.
  montage: [10.8, 12, 13.2, 14.4, 15.6, 17.6, 19.1, 20.6],
  // Under Abraham's speech: wood, ground, harvest, hay, and then the Bible.
  work: [25, 27.2, 29.2, 31.2, 33.5],
};
/** Where the chimes start in the theme, and the places in it that the trailer cuts on. */
export const THEME = { from: 0, swell: 20.63, lands: 23, second: 25.33, last: 28.35 };
const cue = moment => THEME[moment] - THEME.from;
/**
 * What the jurors turn up, in cents, and when it lands. Like a slow clap: one, then another, then
 * everybody. The last three have to dig.
 */
const SLOW = 5;
export const COINS = [
  [8.4, 100], [10.8, 100], [13, 100], [14.3, 50], [15.1, 100],
  ...[16, 16.6, 17.15, 17.6, 18, 18.35, 18.65, 18.95, 19.2, 19.45, 19.65, 19.85, 20.05, 20.2, 20.35, 20.5].map(at => [at, 250]),
  ...[20.75, 20.95, 21.15, 21.35, 21.6].map(at => [at, 250]),
  [21.9, 100], [22.2, 50], [22.65, 25],
].map(([at, cents]) => ({ at, cents }));

const SKY = '#d3d2cc';
const PALE = '#b8b6af';
const MID = '#8e8b84';
const DARK = '#5f5c56';
const DEEP = '#38352f';
const LIGHT = '#efeee8';

let lines = [];
let man;
const count = (n, name) => Array.from({ length: n }, (_, i) => `${name}-${i + 1}`);
const DRAWINGS = [
  'square', 'window', ...count(3, 'trustee'), 'door', 'table',
  ...['05', '09', '13', '17', '21'].flatMap(age => [`chop-${age}`, `chop-${age}-down`]), 'chop-21-done',
  'meat', 'drink', 'washing', 'lodging', 'apparel', 'summer', 'winter',
  'bed', 'bed-up', 'hearing', 'hearing-up', 'widow', 'widow-up', 'widow-tear', 'justice', 'lawyer', 'hearth', 'man',
  'judge', 'judge-right', 'jury', 'jury-pockets', 'watch', 'watch-shut', 'last',
  ...count(8, 'juror').flatMap(name => [name, `${name}-down`]),
];
const drawings = {};
/** Figures and frames cut out of their white, and where that white is. */
const CORNERS = [[0, 0], [1, 0]];
const PANES = [[0.437, 0.23], [0.564, 0.23], [0.437, 0.5], [0.564, 0.5]];
const LAYERS = {
  'window-room': PANES, 'window-boy': CORNERS, 'window-horse': CORNERS, 'door-man': CORNERS,
  'trustee-2-man': CORNERS, 'trustee-2-down': CORNERS, 'trustee-2-speaks': CORNERS,
  // These two fill the frame.
  'window-snow': [], 'trustee-wall': [],
};
const layers = {};
const made = (...names) => names.every(name => layers[name]);
export const load = async () => {
  lines = await loadLines(AT);
  const response = await fetch('/web/trailer/man-with-no-name-engraved.png');
  if (!response.ok) throw new Error(`The dedication: ${response.status}`);
  man = await createImageBitmap(await response.blob());
  // One at a time, because unpacking them all at once can bring the browser down.
  const each = async (name, press) => {
    const drawing = await fetch(`/web/trailer/bankson/drawings/film-${name}.png`);
    if (!drawing.ok) return undefined;
    const image = await createImageBitmap(await drawing.blob());
    const pressed = press(image);
    image.close();
    return pressed;
  };
  for (const name of DRAWINGS) drawings[name] = await each(name, image => inkOnly(image, 40, 235));
  for (const [name, seeds] of Object.entries(LAYERS)) layers[name] = await each(name, image => cutOut(image, 40, 235, seeds, [239, 238, 232]));
  await document.fonts.load(`900 100px ${FACE}`);
};

export const sound = theme =>
  mixDown(theme, {
    length: LENGTH,
    bustle: [AT.square, AT.window, AT.table],
    door: AT.window + CUTS.door,
    pen: [AT.table + 10.9, AT.table + 12.8],
    chops: [
      ...Array.from({ length: BEFORE }, (_, i) => AT.chop + BEAT * (i + 1)),
      ...CUTS.montage.slice(1).map(at => AT.chop + at),
      ...Array.from({ length: BLOWS - BEFORE }, (_, i) => AT.chop + CUTS.montage.at(-1) + BEAT * (i + 1)),
      ...CUTS.work.slice(1).map(at => AT.argue + at),
    ],
    // The first few land alone, and louder.
    coins: COINS.map(({ at }, i) => ({ at: AT.jury + at, loud: i < SLOW ? 0.16 : 0.06 })),
    room: [[AT.pegs, AT.jury + 1]],
    music: { at: AT.jury, from: THEME.from, under: AT.jury + 6, swell: AT.jury + cue('swell'), fade: AT.end, gone: AT.dedication - 1.5 },
    coda: { at: AT.dedication, from: 60 },
  });

// ---- Gray shapes. Scenes are laid out on a sheet the size of the band, 1920 by 818.

/** Draw one layer as a camera sees it. Nearer layers, with a higher depth, move more. */
const layer = (c, [x, y, zoom], depth, draw) => {
  c.save();
  c.beginPath();
  c.rect(0, TOP, W, BAND);
  c.clip();
  c.translate(W / 2, TOP + BAND / 2);
  const s = 1 + (zoom - 1) * depth;
  c.scale(s, s);
  c.translate(-mix(W / 2, x, depth), -mix(BAND / 2, y, depth));
  draw();
  c.restore();
};
const move = (from, to, p) => from.map((v, i) => mix(v, to[i], ease(p)));
const WIDE = [W / 2, BAND / 2, 1];
const box = (c, x, y, w, h, color) => {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
};
const shape = (c, color, ...points) => {
  c.fillStyle = color;
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.fill();
};
const line = (c, color, width, ...points) => {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.beginPath();
  points.forEach(([x, y]) => c.lineTo(x, y));
  c.stroke();
};
const dot = (c, x, y, r, color) => {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
};
/**
 * Show the first of these drawings that has been made, and say if there was one. It fills the band,
 * moving from one view to another: how far across, how far down, and how close.
 */
const still = (c, names, from = [0.5, 0.5, 1], to = from, p = 0) => {
  const image = names.map(name => drawings[name]).find(Boolean);
  if (!image) return false;
  ground(c, LIGHT);
  const [x, y, close] = move(from, to, p);
  const scale = Math.max(W / image.width, BAND / image.height) * close;
  const place = (at, size, room) => Math.min(0, Math.max(room - size * scale, room / 2 - at * size * scale));
  c.save();
  c.beginPath();
  c.rect(0, TOP, W, BAND);
  c.clip();
  c.imageSmoothingQuality = 'high';
  c.drawImage(image, place(x, image.width, W), TOP + place(y, image.height, BAND), image.width * scale, image.height * scale);
  c.restore();
  return true;
};
/** Lay a whole picture over the sheet. */
const sheet = (c, image) => {
  const h = image.height * (W / image.width);
  c.imageSmoothingQuality = 'high';
  c.drawImage(image, 0, (BAND - h) / 2, W, h);
};
/** Inside a rectangle of the sheet only. */
const within = (c, [x, y, w, h], draw) => {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  draw();
  c.restore();
};
const MIDDLE = [0.5, 0.5, 1];
const CLOSER = [0.5, 0.45, 1.12];
const heads = (h, child) => h * (child ? 0.125 : 0.075);
/** Someone standing at x on the line y, h tall, from behind. */
const person = (c, x, y, h, color, { child, hat, dress, reach } = {}) => {
  const r = heads(h, child);
  const top = y - h + r * 1.9;
  const w = h * (child ? 0.17 : 0.13);
  const hem = dress ? y : y - h * 0.38;
  if (!dress) for (const side of [-0.5, 0.5]) line(c, color, h * 0.085, [x + side * w, hem - 5], [x + side * w, y - h * 0.04]);
  shape(c, color, [x - w * 0.8, top], [x + w * 0.8, top], [x + w * (dress ? 1.5 : 1.05), hem], [x - w * (dress ? 1.5 : 1.05), hem]);
  dot(c, x, y - h + r, r, color);
  if (hat) {
    box(c, x - r * 1.9, y - h + r * 0.45, r * 3.8, r * 0.35, color);
    box(c, x - r * 1.05, y - h - r * 0.7, r * 2.1, r * 1.3, color);
  }
  if (reach) line(c, color, h * 0.06, [x + w * 0.6, top + h * 0.05], reach);
};
/** Falling snow, the same every time. */
const snow = (c, t, count, size, speed, [x, y, w, h] = [0, 0, W, BAND]) => {
  const wrap = (v, n) => ((v % n) + n) % n;
  for (let i = 0; i < count; i++) {
    const own = wrap(Math.sin(i * 127.1) * 43758.5, 1);
    const drop = wrap(Math.sin(i * 311.7) * 24634.6, 1);
    dot(c, x + wrap(own * w - t * speed * 0.25 + Math.sin(t + i) * 12, w), y + wrap(drop * h + t * speed * (0.7 + own * 0.6), h), size * (0.6 + drop * 0.7), '#fff');
  }
};
const horse = (c, x, y, h, color) => {
  shape(c, color, [x - h * 0.6, y - h * 0.75], [x + h * 0.35, y - h * 0.75], [x + h * 0.55, y - h * 1.15], [x + h * 0.85, y - h * 0.95], [x + h * 0.45, y - h * 0.35], [x - h * 0.6, y - h * 0.35]);
  for (const leg of [-0.5, -0.3, 0.2, 0.38]) box(c, x + leg * h, y - h * 0.4, h * 0.09, h * 0.4, color);
};

/** Cards over a picture, on a strip that comes and goes with them: [from, to, words or lines of them]. */
export const cards = (c, t, ...list) => {
  const first = list[0][0];
  const last = list.at(-1)[1];
  faded(c, ease(between(t, first - 0.5, first)) * (1 - ease(between(t, last, last + 0.4))), () => strip(c, []));
  for (const [from, to, words] of list) {
    faded(c, ease(between(t, from, from + 0.5)) * (1 - ease(between(t, to - 0.35, to))), () => type(c, [words].flat(), { y: TOP + BAND - 105, size: Array.isArray(words) ? 60 : 72 }));
  }
};
/** A sum of money that fills the screen, and who gave it. */
export const money = (c, t, sum, color, ink, who) => {
  ground(c, color);
  slam(c, t, () => type(c, [[sum, 380, ink]], { y: TOP + BAND / 2 - (who ? 40 : 0), weight: 900 }));
  if (who) type(c, [[who, 62, ink]], { y: TOP + BAND - 120 });
};

// ---- The scenes.

const drawSquare = (c, t, p) => {
  if (still(c, ['square'], MIDDLE, [0.8, 0.6, 2], between(p, 0.35, 1))) return layer(c, WIDE, 1, () => snow(c, t, 170, 4.5, 85));
  const cam = move([900, 420, 1.02], [1560, 470, 2.1], between(p, 0.35, 1));
  ground(c, SKY);
  layer(c, cam, 0.55, () => {
    box(c, -400, 470, 2800, 700, LIGHT);
    for (const [x, w, h] of [[-60, 260, 120], [230, 200, 100], [1010, 230, 130], [1260, 190, 110]]) {
      box(c, x, 500 - h, w, h, MID);
      shape(c, LIGHT, [x - 14, 500 - h], [x + w / 2, 445 - h], [x + w + 14, 500 - h]);
    }
    // The courthouse: two stories, a hipped roof and a cupola.
    box(c, 500, 270, 400, 245, DARK);
    shape(c, LIGHT, [480, 270], [600, 175], [800, 175], [920, 270]);
    box(c, 668, 95, 64, 90, DARK);
    dot(c, 700, 95, 32, DARK);
    for (let i = 0; i < 5; i++) for (const y of [300, 410]) if (i !== 2 || y === 300) box(c, 530 + i * 74, y, 38, 62, PALE);
    box(c, 678, 420, 44, 95, DEEP);
  });
  layer(c, cam, 0.8, () => {
    const x = mix(-300, 1500, between(t, 0, 9));
    horse(c, x + 300, 640, 125, DEEP);
    shape(c, DEEP, [x - 60, 560], [x + 130, 560], [x + 110, 625], [x - 30, 625]);
    line(c, DEEP, 9, [x - 80, 642], [x + 150, 642], [x + 185, 615]);
    line(c, DEEP, 5, [x + 120, 580], [x + 250, 570]);
    person(c, x + 10, 610, 130, DEEP, { hat: true });
    person(c, x + 75, 610, 120, DEEP);
  });
  layer(c, cam, 1, () => {
    const step = Math.sin(t * 6) * 3;
    person(c, 330 + t * 16, 740 + step, 215, DARK, { dress: true });
    dot(c, 382 + t * 16, 640 + step, 24, DEEP);
    person(c, 440 + t * 16, 745 - step, 235, DARK, { hat: true });
    person(c, 1080 - t * 13, 735 + step, 230, DARK, { hat: true });
    shape(c, LIGHT, [1020 - t * 13, 650], [985 - t * 13, 635], [1000 - t * 13, 690], [1035 - t * 13, 700]);
    person(c, 820, 720, 120, DEEP, { child: true, reach: [870, 610 + step * 4] });
    person(c, 960, 725, 130, DEEP, { child: true });
    dot(c, mix(870, 950, (t * 0.7) % 1), 620 - Math.sin(((t * 0.7) % 1) * 3.14) * 40, 8, '#fff');
    // The near building, with the one lit window.
    box(c, 1330, 200, 700, 560, DARK);
    shape(c, LIGHT, [1300, 205], [1420, 90], [2060, 90], [2060, 205]);
    box(c, 1470, 370, 190, 200, MUSTARD);
    box(c, 1560, 370, 10, 200, DEEP);
    box(c, 1470, 465, 190, 10, DEEP);
    person(c, 1565, 640, 160, INK, { child: true });
    box(c, 1330, 570, 700, 230, DARK);
  });
  layer(c, cam, 1.2, () => snow(c, t, 170, 4.5, 85, [-300, -200, 2600, 1300]));
};

/** The room where he is bound out. `out` is how far the men have slid away, `toy` when the horse is passing. */
const room = (c, cam, t, { toy, turned = 0, out = 0 }) => {
  ground(c, MID);
  layer(c, cam, 0.92, () => {
    box(c, -400, -300, 2800, 1500, MID);
    for (let x = -400; x < 2400; x += 120) box(c, x, -300, 3, 1500, DARK);
    c.save();
    c.beginPath();
    c.rect(330, 180, 360, 330);
    c.clip();
    box(c, 330, 180, 360, 330, SKY);
    box(c, 330, 400, 360, 110, LIGHT);
    box(c, 350, 330, 110, 75, PALE);
    box(c, 560, 310, 130, 95, PALE);
    if (toy !== undefined) {
      const x = mix(760, 190, toy);
      person(c, x, 478, 130, DARK, { child: true });
      line(c, DARK, 3, [x + 14, 420], [x + 72, 462]);
      horse(c, x + 100, 488, 42, INK);
      box(c, x + 70, 488, 62, 6, INK);
    }
    snow(c, t, 60, 3, 45, [330, 180, 360, 330]);
    c.restore();
    c.strokeStyle = DEEP;
    c.lineWidth = 16;
    c.strokeRect(330, 180, 360, 330);
    box(c, 505, 180, 10, 330, DEEP);
    box(c, 330, 340, 360, 10, DEEP);
    box(c, 310, 512, 400, 18, DEEP);
    box(c, -400, 660, 2800, 700, DARK);
  });
  layer(c, cam, 1, () => {
    c.translate(out * 1500, 0);
    for (const x of [1130, 1300, 1470]) {
      person(c, x, 800, 480, DEEP);
    }
    box(c, 1010, 545, 590, 26, INK);
    box(c, 1040, 570, 22, 180, INK);
    box(c, 1550, 570, 22, 180, INK);
    shape(c, LIGHT, [1250, 540], [1360, 540], [1375, 553], [1235, 553]);
    box(c, 1415, 520, 22, 26, INK);
    person(c, 1730, 770, 540, INK);
    // Murphy, still in his poncho and hat.
    shape(c, INK, [1700, 310], [1760, 310], [1818, 385], [1852, 590], [1730, 632], [1608, 590], [1642, 385]);
    shape(c, INK, [1622, 262], [1730, 242], [1838, 262], [1730, 274]);
    shape(c, INK, [1688, 254], [1695, 194], [1765, 194], [1772, 254]);
  });
  layer(c, cam, 1.05, () => {
    const x = 520 + turned * 45;
    person(c, x, 735, 285, INK, { child: true, dress: true, reach: turned < 0.5 ? [575, 440] : undefined });
  });
};
const CLOSE = [520, 385, 2.1];
/** Close again in shot 7, but with the boy clear of the cards. */
const CLOSE_ABOVE = [520, 500, 1.9];

/** How far open a mouth is, while its line is spoken. */
const talking = (id, time) => {
  const spoken = lines.find(l => l.id === id);
  return spoken && time > spoken.at && time < spoken.ends - 0.15 ? Math.abs(Math.sin(time * 9)) : 0;
};
/** Someone's head and shoulders, r from chin to middle. `look` is where the eyes go, -1 to 1 each way. */
const face = (c, x, y, r, { hair = DEEP, bald, beard, glasses, hat, thin = 0.8, coat = INK, look = [0, 0], mouth = 0, sad = 0 }) => {
  shape(c, coat, [x - r * 2.5, y + r * 4], [x - r * 2, y + r * 1.75], [x - r * 0.6, y + r * 1.15], [x + r * 0.6, y + r * 1.15], [x + r * 2, y + r * 1.75], [x + r * 2.5, y + r * 4]);
  shape(c, LIGHT, [x - r * 0.45, y + r * 1.1], [x + r * 0.45, y + r * 1.1], [x, y + r * 1.9]);
  const oval = (cx, cy, w, h, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(cx, cy, w, h, 0, 0, 7);
    c.fill();
  };
  if (!bald) {
    // Hair stops at the ears.
    c.save();
    c.beginPath();
    c.rect(x - r * 2, y - r * 2, r * 4, r * 2.05);
    c.clip();
    oval(x, y - r * 0.16, r * (thin + 0.13), r * 1.02, hair);
    c.restore();
  }
  if (bald) for (const side of [-1, 1]) oval(x + side * r * thin * 0.95, y - r * 0.1, r * 0.16, r * 0.4, hair);
  if (beard) oval(x, y + r * 0.5, r * thin * 0.98, r * 0.85, hair);
  oval(x, y + (beard ? -r * 0.12 : 0), r * thin, r * (beard ? 0.78 : 0.95), PALE);
  for (const side of [-1, 1]) {
    const ex = x + side * r * 0.33;
    const ey = y - r * 0.12;
    oval(ex, ey, r * 0.15, r * (look[1] > 0.5 ? 0.05 : 0.09), LIGHT);
    dot(c, ex + look[0] * r * 0.08, ey + look[1] * r * 0.04, r * 0.06, INK);
    line(c, hair, r * 0.07, [ex - r * 0.18, ey - r * (0.2 + (side > 0 ? sad : -sad) * 0.12)], [ex + r * 0.18, ey - r * (0.22 + (side > 0 ? -sad : sad) * 0.12)]);
    if (glasses) {
      c.strokeStyle = INK;
      c.lineWidth = r * 0.04;
      c.beginPath();
      c.arc(ex, ey, r * 0.23, 0, 7);
      c.stroke();
    }
  }
  if (glasses) line(c, INK, r * 0.04, [x - r * 0.1, y - r * 0.12], [x + r * 0.1, y - r * 0.12]);
  line(c, MID, r * 0.06, [x, y - r * 0.02], [x + r * 0.09, y + r * 0.26], [x - r * 0.03, y + r * 0.28]);
  oval(x, y + r * 0.52, r * 0.24, r * (0.025 + mouth * 0.09), INK);
  if (hat) {
    box(c, x - r * 1.5, y - r * 0.72, r * 3, r * 0.16, INK);
    box(c, x - r * 0.85, y - r * 1.65, r * 1.7, r, INK);
  }
};
const TRUSTEES = [
  { bald: true, beard: true, hair: DARK },
  { thin: 0.92, glasses: true, coat: DEEP },
  { hair: LIGHT, thin: 0.74 },
];
/** The trustee in spectacles. He speaks, blinks, and looks down when he has said it. */
const drawSpectacles = (c, t, id, time) => {
  const { at, ends } = lines.find(l => l.id === id);
  const blink = [0.45, 0.8].some(share => Math.abs(time - mix(at, ends, share)) < 0.07);
  const pose = time > ends + 0.05 || blink ? 'down' : talking(id, time) > 0.5 ? 'speaks' : 'man';
  const cam = move([960, 409, 1], [960, 372, 1.1], between(t, 0, 4));
  ground(c, LIGHT);
  layer(c, cam, 0.8, () => sheet(c, layers['trustee-wall']));
  layer(c, cam, 1, () => {
    c.translate(0, Math.sin(t * 1.9) * 1.6);
    sheet(c, layers[`trustee-2-${pose}`]);
  });
  // The table, in front of him.
  layer(c, cam, 1.05, () => within(c, [-100, 734, 2200, 200], () => sheet(c, layers['trustee-wall'])));
};
const drawTrustee = (c, t, who, id, look, from) => {
  if (who === 1 && made('trustee-wall', 'trustee-2-man', 'trustee-2-down', 'trustee-2-speaks')) return drawSpectacles(c, t, id, AT.window + from + t);
  if (still(c, [`trustee-${who + 1}`], MIDDLE, CLOSER, between(t, 0, 4))) return;
  ground(c, MID);
  layer(c, move([960, 409, 1], [960, 380, 1.1], between(t, 0, 4)), 1, () => {
    for (let x = -60; x < 2000; x += 150) box(c, x, -200, 4, 1200, DARK);
    for (const [i, x] of [[(who + 1) % 3, 330], [(who + 2) % 3, 1590]]) face(c, x, 400, 125, { ...TRUSTEES[i], look: [x < 960 ? 1 : -1, 0], coat: DARK });
    face(c, 960, 330, 185, { ...TRUSTEES[who], look, mouth: talking(id, AT.window + from + t) });
    box(c, -200, 735, 2400, 300, INK);
    shape(c, LIGHT, [820, 738], [1090, 738], [1130, 775], [790, 775]);
  });
};
/** Where the end of Murphy’s cigar is. */
const EMBER = [999, 187];
/** The boy at the window. `toy` is how far the horse has gone by, and there is none without it. */
const drawBoy = (c, t, p, toy, [from, to] = [[960, 409, 1], [960, 368, 1.12]]) => {
  const cam = move(from, to, p);
  ground(c, LIGHT);
  layer(c, cam, 0.75, () => within(c, [700, 60, 520, 480], () => {
    c.drawImage(layers['window-snow'], 560, 70, 1050, 451);
    if (toy !== undefined) {
      const x = mix(215, -500, toy);
      // A step, and a bump in the snow.
      c.save();
      c.translate(x, Math.abs(Math.sin(x / 13)) * -3.5);
      sheet(c, layers['window-horse']);
      c.restore();
    }
    snow(c, t, 70, 3.2, 42, [700, 60, 520, 480]);
  }));
  layer(c, cam, 1, () => {
    sheet(c, layers['window-room']);
    // His shadow, away from the light.
    c.save();
    c.filter = 'blur(9px)';
    c.fillStyle = 'rgb(23 16 12 / 0.6)';
    c.beginPath();
    c.ellipse(868, 806, 88, 17, 0, 0, 7);
    c.fill();
    c.restore();
    // His weight goes with the horse.
    c.translate(876, 800);
    c.rotate((toy === undefined ? 0 : mix(0.012, -0.014, toy)) + Math.sin(t * 1.3) * 0.002);
    c.translate(-876, -800);
    sheet(c, layers['window-boy']);
  });
};
const boyMade = () => made('window-room', 'window-snow', 'window-boy', 'window-horse');
/** Murphy in the drawing: snow behind him and blowing past him, wind in the poncho, smoke. */
const drawMurphy = (c, t) => {
  ground(c, LIGHT);
  layer(c, move([960, 409, 1], [960, 327, 1.45], between(t, 0.3, 3.9)), 1, () => {
    sheet(c, drawings.door);
    within(c, [708, 90, 506, 618], () => snow(c, t, 90, 4, 85, [708, 90, 506, 618]));
    // Rows of him, blown sideways the most at the hem.
    const image = layers['door-man'];
    const scale = W / image.width;
    const top = (BAND - image.height * scale) / 2;
    for (let y = 0; y < image.height; y += 3) {
      const loose = Math.max(0, 1 - Math.abs(y - 470) / 190);
      const wind = loose * loose * (Math.sin(t * 2.4 - y / 60) * 5 + 2);
      c.drawImage(image, 0, y, image.width, 3, wind, top + y * scale, W, 3 * scale + 0.4);
    }
    // The end of the cigar, and its smoke.
    const [x, y] = EMBER;
    dot(c, x, y, 3.2 + Math.max(0, Math.sin(t * 2.6)) * 2, MUSTARD);
    c.save();
    for (let i = 0; i < 16; i++) {
      const age = (t * 0.32 + i / 16) % 1;
      c.globalAlpha = 0.26 * (1 - age) * between(age, 0, 0.08);
      dot(c, x + 4 + Math.sin(t * 1.4 + age * 7) * age * 20 + age * 26, y - 4 - age * 135, 3 + age * 15, DARK);
    }
    c.restore();
    // None may cross his face, where one would look like an eye.
    c.beginPath();
    c.rect(-200, -200, 2400, 1300);
    c.ellipse(952, 165, 92, 78, 0, 0, 7);
    c.clip('evenodd');
    snow(c, t + 40, 26, 3.4, 110, [640, 90, 640, 700]);
  });
};
/** Murphy, against the snow, in a poncho and a flat hat, in no hurry. We never see his face. */
const drawDoorway = (c, t) => {
  if (drawings.door && made('door-man')) return drawMurphy(c, t);
  if (still(c, ['door'], MIDDLE, [0.5, 0.4, 1.45], between(t, 0.3, 3.9))) return;
  ground(c, DEEP);
  layer(c, move([960, 409, 1], [960, 330, 1.45], between(t, 0.3, 3.9)), 1, () => {
    for (let x = -60; x < 2000; x += 150) box(c, x, -200, 4, 1000, INK);
    box(c, -200, 730, 2400, 400, INK);
    box(c, 720, 90, 480, 645, SKY);
    box(c, 720, 520, 480, 215, LIGHT);
    box(c, 755, 430, 120, 95, PALE);
    snow(c, t, 100, 5, 90, [720, 90, 480, 645]);
    shape(c, DARK, [720, 90], [540, 40], [540, 810], [720, 735]);
    shape(c, MID, [720, 735], [1200, 735], [1390, 900], [530, 900]);
    // Boots apart.
    for (const side of [-1, 1]) {
      line(c, INK, 44, [960 + side * 26, 540], [960 + side * 58, 722]);
      box(c, 960 + side * 58 - (side < 0 ? 46 : 24), 712, 70, 26, INK);
    }
    const wind = Math.sin(t * 2.2) * 14;
    shape(c, INK, [925, 262], [995, 262], [1050, 330], [1108 + wind, 545], [1000 + wind * 0.6, 585], [900 + wind * 0.4, 590], [815 + wind, 540], [870, 330]);
    for (const [y, half] of [[455, 108], [487, 116], [519, 124]]) line(c, DARK, 6, [960 - half + wind * 0.6, y], [960 + half + wind * 0.6, y + 6]);
    // He lifts his head, and the brim with it.
    const chin = (1 - ease(between(t, 0.5, 1.5))) * 14;
    dot(c, 960, 226 + chin, 35, INK);
    box(c, 944, 245, 32, 26, INK);
    shape(c, INK, [842, 212 + chin * 1.6], [960, 196 + chin], [1078, 212 + chin * 1.6], [960, 222 + chin * 1.4]);
    shape(c, INK, [918, 204 + chin], [924, 152 + chin], [996, 152 + chin], [1002, 204 + chin]);
    line(c, INK, 7, [985, 244 + chin], [1022, 241 + chin]);
    dot(c, 1025, 241 + chin, 5 + Math.max(0, Math.sin(t * 2.6)) * 3, MUSTARD);
    c.save();
    c.globalAlpha = 0.5;
    line(c, MID, 5, ...Array.from({ length: 9 }, (_, i) => [1027 + Math.sin(t * 2 + i * 0.8) * i * 2.4, 230 + chin - i * 13]));
    c.restore();
  });
};
const drawWindow = (c, t) => {
  const boy = t < 4.5 || (t >= 14.6 && t < 16.6) || (t >= 23.2 && t < CUTS.door);
  // The horse goes by, and is gone before anyone asks who speaks for him.
  if (boy && boyMade()) return drawBoy(c, t, t / 26, t < 4.5 ? between(t, 0.2, 4.5) * 0.58 : t < 16.6 ? 0.6 + 0.4 * between(t, 14.6, 16.3) : undefined);
  if (boy && still(c, ['window'], MIDDLE, CLOSER, t / 26)) return;
  if (t < 4.5) return room(c, CLOSE, t, { toy: between(t, 0.4, 4.5) * 0.55 });
  if (t < 7.8) return drawTrustee(c, t - 4.5, 0, 'left', [0, 0], 4.5);
  if (t < 10.6) return drawTrustee(c, t - 7.8, 1, 'forward', [-0.6, 0.9], 7.8);
  if (t < 14.6) return drawTrustee(c, t - 10.6, 2, 'two', [-1, 0], 10.6);
  // The toy is gone before anyone asks who speaks for him.
  if (t < 16.6) return room(c, CLOSE, t, { toy: 0.6 + 0.4 * between(t, 14.6, 16.4) });
  if (t < 20.7) return drawTrustee(c, t - 16.6, 1, 'feeding', [0, 0], 16.6);
  if (t < 23.2) return drawTrustee(c, t - 20.7, 0, 'speaks', [0, 0], 20.7);
  if (t < CUTS.door) return room(c, CLOSE, t, {});
  return drawDoorway(c, t - CUTS.door);
};

const AGES = [195, 272, 348, 416, 442];
const field = (c, age) => {
  shape(c, PALE, [0, 330], [300, 290], [700, 320], [1200, 280], [1600, 315], [1920, 290], [1920, 460], [0, 460]);
  box(c, 0, 440, W, 400, [LIGHT, MID, PALE, '#a5a29a', '#c7c5be'][age]);
  if (age === 1) for (let x = -900; x < 2900; x += 130) line(c, DARK, 7, [W / 2 + (x - W / 2) * 0.45, 440], [x, 830]);
  if (age === 2) for (const x of [260, 560, 1300, 1640]) shape(c, MID, [x - 70, 520], [x - 40, 450], [x + 40, 450], [x + 70, 520]);
  if (age === 3) for (const x of [180, 400, 620, 1280, 1500, 1720]) shape(c, DARK, [x - 34, 540], [x - 8, 430], [x + 8, 430], [x + 34, 540]);
  if (age === 4) for (let y = 470; y < 640; y += 34) line(c, MID, 5, [0, y], [W, y]);
  for (let x = 40; x < W; x += 230) box(c, x, 505, 16, 130, DARK);
  for (const y of [530, 580]) line(c, DARK, 11, [0, y], [W, y + 6]);
};
/** The chopping block at one of his ages, `u` of the way through a blow. When he is done the axe stays in the block. */
const yard = (c, age, u, { t = 0, done = false, walk = 0 } = {}) => {
  const chop = `chop-${['05', '09', '13', '17', '21'][age]}`;
  if (still(c, done ? ['chop-21-done', `${chop}-down`, chop] : u > 0.3 && u < 0.92 ? [chop] : [`${chop}-down`, chop])) return;
  ground(c, [SKY, SKY, LIGHT, SKY, LIGHT][age]);
  layer(c, WIDE, 1, () => {
    field(c, age);
    const h = AGES[age];
    const block = 1080;
    const base = 680;
    const top = base - 100;
    const shoulder = base - h * 0.76;
    const reach = h * 0.74;
    const down = Math.asin(Math.min(1, (top - shoulder) / reach));
    const x = block - Math.cos(down) * reach;
    const up = -2;
    const angle = done ? down : u < 0.62 ? mix(down, up, ease(between(u, 0.12, 0.62))) : mix(up, down, between(u, 0.7, 1) ** 2);
    box(c, block - 62, top, 124, 104, DARK);
    for (const [lx, ly] of [[1290, 655], [1350, 655], [1410, 655], [1320, 615], [1380, 615]]) dot(c, lx, ly, 29, DARK);
    if (!done) box(c, block - 14, top - 52, 30, 54, PALE);
    const swing = (length, at, color, width) => {
      const from = [x + Math.cos(angle) * at, shoulder + Math.sin(angle) * at];
      const to = [x + Math.cos(angle) * length, shoulder + Math.sin(angle) * length];
      line(c, color, width, from, to);
      return to;
    };
    const blade = swing(reach, h * 0.3, DEEP, 11);
    box(c, blade[0] - 15, blade[1] - 26, 30, 40, INK);
    if (!done) swing(h * 0.36, 0, INK, h * 0.055);
    person(c, x - walk * 1000, base + Math.abs(Math.sin(walk * 20)) * -6, h, INK, { child: age < 2, hat: age > 0 });
    if (age === 0) snow(c, t, 90, 4, 70);
  });
};

/** What Murphy owed him, one thing to a cut. */
const THINGS = [
  // Meat.
  c => {
    box(c, 0, 520, W, 300, DEEP);
    c.fillStyle = LIGHT;
    c.beginPath();
    c.ellipse(960, 560, 330, 70, 0, 0, 7);
    c.fill();
    shape(c, DARK, [760, 550], [800, 420], [930, 370], [1070, 400], [1120, 500], [1080, 560]);
    line(c, LIGHT, 30, [1090, 470], [1220, 420]);
    line(c, INK, 14, [1340, 600], [1500, 480]);
  },
  // Drink.
  c => {
    box(c, 0, 620, W, 200, DARK);
    shape(c, DEEP, [760, 330], [1160, 330], [1110, 680], [810, 680]);
    for (const y of [400, 590]) box(c, 780, y, 360, 16, MID);
    c.fillStyle = SKY;
    c.beginPath();
    c.ellipse(960, 330, 200, 42, 0, 0, 7);
    c.fill();
    line(c, INK, 16, [1010, 330], [1230, 140]);
  },
  // Washing.
  c => {
    box(c, 0, 640, W, 200, DARK);
    shape(c, DEEP, [640, 460], [1280, 460], [1210, 700], [710, 700]);
    shape(c, LIGHT, [1050, 440], [1200, 440], [1260, 600], [1170, 640], [1110, 560]);
    box(c, 800, 250, 180, 300, MID);
    for (let y = 280; y < 520; y += 28) box(c, 815, y, 150, 9, DEEP);
  },
  // Lodging.
  c => {
    box(c, 0, 0, W, BAND, DEEP);
    shape(c, DARK, [0, 600], [960, -60], [1920, 600], [1920, 820], [0, 820]);
    box(c, 890, 170, 140, 140, SKY);
    box(c, 955, 170, 10, 140, DEEP);
    box(c, 890, 235, 140, 10, DEEP);
    shape(c, PALE, [560, 610], [1330, 610], [1400, 700], [490, 700]);
    shape(c, LIGHT, [570, 575], [750, 575], [760, 625], [545, 625]);
    box(c, 490, 700, 910, 26, INK);
  },
  // Wearing apparel, mended.
  c => {
    line(c, INK, 8, [0, 190], [960, 230], [W, 190]);
    shape(c, DARK, [780, 220], [1140, 220], [1330, 420], [1240, 490], [1130, 390], [1150, 730], [770, 730], [790, 390], [680, 490], [590, 420]);
    for (const [x, y, w, h] of [[830, 560, 95, 85], [1020, 340, 75, 75], [1010, 640, 90, 60]]) {
      box(c, x, y, w, h, PALE);
      c.strokeStyle = INK;
      c.lineWidth = 5;
      c.setLineDash([12, 9]);
      c.strokeRect(x, y, w, h);
      c.setLineDash([]);
    }
  },
  // Summer.
  c => {
    dot(c, 1420, 170, 95, LIGHT);
    field(c, 2);
    person(c, 900, 700, 300, INK, { hat: true, reach: [1010, 560] });
    line(c, INK, 10, [1040, 480], [1000, 700], [1110, 715]);
  },
  // Winter, from the same place.
  (c, t) => {
    field(c, 0);
    person(c, 900, 700, 330, INK, { hat: true });
    box(c, 820, 480, 170, 34, DEEP);
    snow(c, t, 260, 6, 150);
  },
];
const drawThings = (c, t) => {
  const i = CUTS.montage.findLastIndex(at => t >= at);
  const since = t - CUTS.montage[i];
  if (still(c, [['meat', 'drink', 'washing', 'lodging', 'apparel', 'summer', 'winter'][i]], [0.5, 0.5, 1 + since * 0.05])) return;
  ground(c, i === 6 ? SKY : PALE);
  layer(c, [960, 430, 1 + since * 0.05], 1, () => THINGS[i](c, t));
};
const drawChop = (c, t) => {
  const [first] = CUTS.montage;
  const back = CUTS.montage.at(-1);
  if (t >= first && t < back) return drawThings(c, t);
  const own = t < first ? t : t - back;
  const blow = (t < first ? 0 : BEFORE) + Math.floor(own / BEAT);
  const done = blow >= BLOWS;
  return yard(c, Math.floor(Math.min(blow, BLOWS - 1) / 2), (own % BEAT) / BEAT, { t, done, walk: done ? between(own, BEAT * (BLOWS - BEFORE) + 0.4, 10.4) : 0 });
};

/** Nights: the boy at about nine, by the fire, with a book. */
const drawHearth = (c, t) => {
  if (still(c, ['hearth'], MIDDLE, CLOSER, between(t, 0, 6))) return;
  ground(c, INK);
  layer(c, move([900, 409, 1.02], [860, 440, 1.2], between(t, 0, 6)), 1, () => {
    box(c, -200, 700, 2400, 400, '#241d18');
    box(c, 330, 130, 230, 290, MID);
    box(c, 440, 130, 12, 290, INK);
    box(c, 330, 235, 230, 12, INK);
    box(c, 1180, 60, 560, 660, DEEP);
    box(c, 1270, 330, 380, 390, INK);
    const lick = n => 1 + Math.sin(t * 7 + n * 2.1) * 0.16;
    for (const [n, x, h] of [[0, 1370, 170], [1, 1460, 250], [2, 1550, 180]]) shape(c, MUSTARD, [x - 62, 712], [x - 30, 712 - h * 0.55 * lick(n + 1)], [x, 712 - h * lick(n)], [x + 34, 712 - h * 0.5 * lick(n + 2)], [x + 62, 712]);
    const glow = c.createRadialGradient(1460, 620, 60, 1460, 620, 900);
    glow.addColorStop(0, `rgb(221 154 43 / ${0.4 * lick(3)})`);
    glow.addColorStop(1, 'rgb(221 154 43 / 0)');
    c.fillStyle = glow;
    c.fillRect(-200, -200, 2400, 1300);
    person(c, 830, 760, 330, '#0b0705', { child: true, dress: true });
    shape(c, BONE, [930, 590], [1010, 565], [1085, 590], [1085, 660], [1010, 640], [930, 665]);
    line(c, INK, 5, [1010, 566], [1010, 640]);
  });
};
/** The man he is now, from behind, in the coat he worked in. */
const drawMan = (c, t, from = [960, 409, 1], to = [960, 360, 1.2]) => {
  if (still(c, ['man'], [0.5, 0.25, from[2]], [0.5, 0.25, to[2]], between(t, 0, 7))) return;
  ground(c, PALE);
  layer(c, move(from, to, between(t, 0, 7)), 1, () => {
    box(c, -200, 600, 2400, 500, MID);
    box(c, 380, 90, 180, 270, SKY);
    box(c, 465, 90, 10, 270, DARK);
    box(c, 380, 215, 180, 10, DARK);
    person(c, 1390, 660, 330, DARK);
    box(c, 1270, 480, 240, 170, DEEP);
    person(c, 960, 1130, 940, INK);
    for (const [x, y, w, h] of [[880, 470, 70, 62], [1000, 590, 62, 78], [905, 700, 80, 55]]) {
      box(c, x, y, w, h, DARK);
      c.strokeStyle = PALE;
      c.lineWidth = 4;
      c.setLineDash([10, 9]);
      c.strokeRect(x, y, w, h);
      c.setLineDash([]);
    }
  });
};

/** Where the light through the window falls: over the bed, and then on to the pegs. */
const panesAt = (t, [start, bed, pegs, down]) => {
  const x = mix(mix(start, bed, ease(between(t, 0.4, 3.4))), pegs, ease(between(t, 5.4, 7.8)));
  const going = ease(between(t, 5.4, 7.8));
  return [0, 1].flatMap(side => [[60, 135], [225, 330]].map(([y, h]) => [x - 175 + side * 190, y + going * down, 160, h]));
};
/** The room dims everywhere but in the light, and the bars of the window throw a cross. */
export const crossOfLight = (c, t) => layer(c, WIDE, 1, () => {
  c.filter = `blur(${mix(26, 3, ease(between(t, 0.8, 3.4))) + ease(between(t, 5.4, 7.8)) * 5}px)`;
  c.fillStyle = 'rgb(23 16 12 / 0.6)';
  c.beginPath();
  c.rect(-300, -300, 2600, 1500);
  for (const pane of panesAt(t, [40, 330, 1640, 70])) c.rect(...pane);
  c.fill('evenodd');
  c.filter = 'none';
});

const drawPegs = (c, t) => {
  const drawn = still(c, t > 4.4 ? ['bed-up', 'bed'] : ['bed']);
  if (!drawn) ground(c, DARK);
  layer(c, drawn ? WIDE : move([900, 409, 1.02], [1040, 400, 1.1], between(t, 0, 17)), 1, () => {
    if (!drawn) {
      box(c, -200, -200, 2400, 1300, DARK);
      for (let y = -100; y < 1000; y += 105) box(c, -200, y, 2400, 4, DEEP);
    }
    // The light through a four-pane window. The bars throw the cross. It comes over the bed, waits, and goes on to the pegs.
    const [start, bed, pegs, down] = drawn ? [40, 330, 1640, 70] : [240, 590, 1390, 0];
    const x = mix(mix(start, bed, ease(between(t, 0.4, 3.4))), pegs, ease(between(t, 5.4, 7.8)));
    const sharp = ease(between(t, 0.8, 3.4));
    const going = ease(between(t, 5.4, 7.8));
    const panes = [0, 1].flatMap(side => [[60, 135], [225, 330]].map(([y, h]) => [x - 175 + side * 190, y + going * down, 160, h]));
    if (drawn) {
      // The room is dim everywhere but in the light.
      c.filter = `blur(${mix(26, 3, sharp) + going * 5}px)`;
      c.fillStyle = 'rgb(23 16 12 / 0.6)';
      c.beginPath();
      c.rect(-300, -300, 2600, 1500);
      for (const pane of panes) c.rect(...pane);
      c.fill('evenodd');
      c.filter = 'none';
      return;
    }
    c.save();
    c.filter = `blur(${mix(26, 3, sharp) + going * 5}px)`;
    c.globalAlpha = 0.35 + 0.65 * sharp - going * 0.25;
    for (const side of [0, 1]) for (const [y, h] of [[60, 135], [225, 330]]) shape(c, LIGHT, [x - 175 + side * 190, y], [x - 15 + side * 190, y], [x - 15 + side * 190, y + h], [x - 175 + side * 190, y + h]);
    c.restore();
    for (let i = 0; i < 5; i++) {
      line(c, INK, 20, [1170 + i * 110, 300], [1170 + i * 110, 328]);
      dot(c, 1170 + i * 110, 300, 15, INK);
    }
    // The bed, and Abraham on it. He sits up when the cross reaches him.
    const up = ease(between(t, 3.7, 5.2));
    const hip = [640, 520];
    const lean = mix(Math.PI, Math.PI * 1.5, up);
    const at = (far, off = 0) => [hip[0] + Math.cos(lean) * far - Math.sin(lean) * off, hip[1] + Math.sin(lean) * far + Math.cos(lean) * off];
    line(c, INK, 62, hip, at(125));
    dot(c, ...at(200), 40, INK);
    if (up > 0.5) line(c, INK, 26, at(105), [720, 512]);
    line(c, INK, 50, hip, [790, mix(520, 492, up)], [930, 528]);
    box(c, 350, 545, 660, 34, INK);
    box(c, 350, 420, 24, 330, INK);
    box(c, 988, 480, 24, 270, INK);
    shape(c, DEEP, [378, 548], [385, 512], [480, 508], [495, 548]);
  });
};

/** One person speaking, head and shoulders, with whatever is in front of them. */
const drawSpeaker = (c, t, who, mouth, { look = [0, 0], paper, wall = MID } = {}) => {
  if (still(c, [who.drawing], MIDDLE, CLOSER, between(t, 0, 5))) return;
  ground(c, wall);
  layer(c, move([960, 409, 1], [960, 370, 1.14], between(t, 0, 5)), 1, () => {
    box(c, 330, 60, 170, 260, SKY);
    box(c, 410, 60, 10, 260, DARK);
    box(c, 330, 180, 170, 10, DARK);
    face(c, 960, 330, 185, { ...who, look, mouth });
    box(c, -200, 735, 2400, 300, INK);
    if (paper) {
      line(c, who.coat ?? INK, 78, [1310, 900], [1200, 640]);
      dot(c, 1192, 612, 42, SKY);
      shape(c, LIGHT, [1130, 430], [1310, 455], [1285, 640], [1108, 612]);
      for (let i = 0; i < 6; i++) line(c, MID, 4, [1145 - i * 3, 462 + i * 24], [1285 - i * 3, 481 + i * 24]);
    }
  });
};
const LAWYER = { drawing: 'lawyer', hair: INK, thin: 0.76, coat: INK };
const JUSTICE = { drawing: 'justice', hair: DARK, beard: true, thin: 0.86, coat: DEEP };

/** Margaret Murphy, about seventy, in a cap. `tear` is how far one has run. */
const drawWidow = (c, t, { mouth = 0, tear = 0, look = [0, 0], from = [960, 409, 1], to = [960, 330, 1.55], over = 6 } = {}) => {
  if (still(c, tear > 0.6 ? ['widow-tear', 'widow-up', 'widow'] : tear > 0 ? ['widow-up', 'widow'] : ['widow'], [0.5, 0.45, from[2]], [0.5, 0.42, to[2]], between(t, 0, over))) return;
  ground(c, MID);
  layer(c, move(from, to, between(t, 0, over)), 1, () => {
    c.fillStyle = LIGHT;
    c.beginPath();
    c.ellipse(960, 305, 205, 228, 0, 0, 7);
    c.fill();
    for (let a = 3.3; a < 6.2; a += 0.24) dot(c, 960 + Math.cos(a) * 200, 305 + Math.sin(a) * 222, 24, LIGHT);
    face(c, 960, 335, 180, { hair: MID, thin: 0.78, look, mouth, sad: 1 });
    for (const side of [-1, 1]) {
      line(c, MID, 4, [960 + side * 92, 352], [960 + side * 45, 362]);
      line(c, MID, 4, [960 + side * 62, 398], [960 + side * 74, 440]);
    }
    // One tear, and no more.
    if (tear > 0) {
      line(c, LIGHT, 4, [1026, 334], [1032, 334 + tear * 88]);
      dot(c, 1032, 336 + tear * 90, 8, '#fff');
    }
  });
};

const drawHearing = (c, t) => {
  if (still(c, t > 23.4 && t < 29.6 ? ['hearing-up', 'hearing'] : ['hearing'], MIDDLE, [0.5, 0.5, 1.35], between(t, 23, 30))) return;
  ground(c, PALE);
  const cam = t < 23 ? move([940, 409, 1.03], [1000, 400, 1.12], between(t, 0, 9)) : move([1000, 400, 1.12], [1010, 390, 1.5], between(t, 23, 30));
  layer(c, cam, 1, () => {
    box(c, 0, 640, 2100, 400, MID);
    box(c, 220, 120, 190, 280, SKY);
    box(c, 310, 120, 10, 280, DARK);
    box(c, 220, 250, 190, 10, DARK);
    person(c, 1500, 800, 500, DARK);
    box(c, 1330, 520, 350, 200, DEEP);
    for (const [x, y] of [[170, 700], [300, 700], [430, 700], [560, 700]]) person(c, x, y + 60, 330, DARK, { hat: x === 300 });
    box(c, 90, 610, 560, 26, DEEP);
    for (const [x, y] of [[110, 830], [260, 830], [410, 830], [560, 830]]) person(c, x, y + 60, 380, DEEP);
    box(c, 30, 735, 780, 30, INK);
    // The estate's man, and Abraham, who speaks up from the bench out of turn.
    person(c, 1800, 800, 520, DEEP, { hat: true });
    const up = ease(between(t, 23.2, 24)) * (1 - ease(between(t, 29.2, 30.1)));
    person(c, 730, 1000 - up * 160, 510, INK);
    // Margaret gets up as her name is read.
    const rise = ease(between(t, 4.6, 6));
    person(c, 1010, 1010 - rise * 170, 520, INK, { dress: true });
  });
};

const JURORS = [
  { beard: true, hair: DARK },
  { bald: true, glasses: true, hair: MID, coat: DEEP },
  { thin: 0.72, hair: INK },
  { hat: true, thin: 0.86, coat: DEEP },
  { hair: LIGHT, beard: true, thin: 0.84 },
  { thin: 0.94, bald: true, hair: DEEP },
  { glasses: true, hair: DARK, thin: 0.76, coat: DEEP },
  { hat: true, beard: true, hair: DEEP },
];
/**
 * The cuts under the chimes, from the watch to the last coin: [from, what, which juror]. The slow
 * jurors each put in a coin. On the swell everybody comes round again, fast.
 */
const VERDICT = [
  [0, 'watch'], [2.6, 'juror', 7], [4.3, 'widow'],
  [6, 'juror', 0], [8.9, 'watch'], [9.9, 'juror', 1], [11.4, 'abraham'], [12.4, 'juror', 2], [13.7, 'juror', 3], [14.7, 'juror', 4],
  [15.5, 'bench'], [17, 'widow'], [17.9, 'money'], [18.8, 'watch'], [19.5, 'bench'],
  [20.63, 'juror', 5], [20.93, 'widow'], [21.2, 'juror', 6], [21.45, 'watch'], [21.7, 'abraham'], [21.95, 'juror', 2], [22.12, 'last'],
];

const drawCoin = (c, x, y, r = 17) => {
  c.fillStyle = MUSTARD;
  c.strokeStyle = INK;
  c.lineWidth = r / 8;
  c.beginPath();
  c.ellipse(x, y, r, r * 0.42, 0, 0, 7);
  c.fill();
  c.stroke();
};
const drawPile = (c, count, x, y, size) => {
  for (let k = 0; k < count; k++) {
    const row = Math.floor(k / 9);
    drawCoin(c, x + (((k * 53) % 200) - 100) * (1 - row * 0.12) * size, y - row * 11 * size, 17 * size);
  }
};
const landedBy = t => COINS.filter(coin => t >= coin.at).length;

/** One juror's face. He looks down, makes up his mind, and puts it in. */
const drawJuror = (c, t, from, who) => {
  const coin = COINS.find(({ at }) => at > from);
  const toGo = coin.at - t;
  const juror = `juror-${who + 1}`;
  if (still(c, toGo > 1 ? [juror] : [`${juror}-down`, juror], MIDDLE, CLOSER, between(t, from, from + 3))) return;
  ground(c, MID);
  layer(c, move([960, 409, 1.02], [960, 390, 1.14], between(t, from, from + 3)), 1, () => {
    for (const [side, x] of [[2, 390], [5, 1530]]) face(c, x, 350, 120, { ...JURORS[(who + side) % 8], hat: false, coat: DARK, look: [x < 960 ? 1 : -1, 0.3] });
    face(c, 960, 320, 185, { ...JURORS[who], look: toGo > 1 ? [who % 2 ? -1 : 1, 0] : [0, 1] });
    box(c, -200, 740, 2400, 300, INK);
    drawPile(c, landedBy(t) * 2, 960, 738, 1.5);
    // His hand comes up over the table, and opens.
    const reach = ease(between(toGo, 0.9, 0.35)) * (1 - ease(between(toGo, -0.3, -0.7)));
    line(c, JURORS[who].coat ?? INK, 80, [1330, 900], [mix(1330, 1075, reach), mix(900, 610, reach)]);
    dot(c, mix(1330, 1050, reach), mix(900, 590, reach), 46, SKY);
    if (toGo > 0 && toGo < 0.35) drawCoin(c, mix(960, 1020, toGo / 0.35), mix(725, 610, toGo / 0.35), 26);
  });
};
/** The judge, up behind his bench. */
const drawJudge = (c, t, mouth, look) => {
  if (still(c, look[0] > 0 ? ['judge-right', 'judge'] : ['judge'], MIDDLE, CLOSER, between(t, 0, 8.5))) return;
  ground(c, DARK);
  layer(c, move([960, 409, 1], [960, 350, 1.22], between(t, 0, 8.5)), 1, () => {
    box(c, 560, -100, 800, 760, DEEP);
    box(c, 600, -60, 720, 720, DARK);
    face(c, 960, 330, 180, { hair: LIGHT, thin: 0.84, glasses: true, look, mouth });
    box(c, -200, 610, 2400, 60, INK);
    box(c, -200, 670, 2400, 500, DEEP);
    for (let x = 60; x < 1920; x += 300) box(c, x, 705, 240, 200, INK);
  });
};
/** A pocket watch in his hand. `open` is how far the lid is up, and `t` turns the hands. */
const drawWatch = (c, t, open, zoom = 1) => {
  if (still(c, open < 0.5 ? ['watch-shut', 'watch'] : ['watch'], [0.5, 0.5, zoom + t * 0.03])) return;
  ground(c, INK);
  layer(c, [960, 420, zoom + t * 0.03], 1, () => {
    box(c, -200, -200, 2400, 1300, DEEP);
    for (let x = -100; x < 2100; x += 46) line(c, INK, 3, [x, -100], [x - 60, 1000]);
    shape(c, INK, [0, -100], [520, -100], [760, 900], [0, 900]);
    // His hand, under it.
    line(c, SKY, 210, [1330, 900], [1040, 640]);
    for (const [x, y] of [[760, 560], [790, 640], [850, 700]]) line(c, SKY, 62, [980, 640], [x, y]);
    line(c, SKY, 66, [1150, 640], [1165, 470]);
    line(c, MUSTARD, 10, [960, 225], [1010, 120], [1190, 60], [1420, 90]);
    dot(c, 960, 225, 26, MUSTARD);
    dot(c, 960, 420, 190, INK);
    dot(c, 960, 420, 182, MUSTARD);
    dot(c, 960, 420, 156, BONE);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(c, INK, i % 3 ? 5 : 11, [960 + Math.cos(a) * 126, 420 + Math.sin(a) * 126], [960 + Math.cos(a) * 143, 420 + Math.sin(a) * 143]);
    }
    const hand = (turn, length, width) => line(c, INK, width, [960, 420], [960 + Math.sin(turn) * length, 420 - Math.cos(turn) * length]);
    hand(-0.95, 72, 11);
    hand(-0.12, 112, 8);
    hand((Math.floor(t * 2) / 60) * Math.PI * 2 * 5, 122, 3);
    dot(c, 960, 420, 10, INK);
    const lid = Math.cos(open * 2.6);
    c.fillStyle = lid > 0 ? MUSTARD : '#b97f20';
    c.strokeStyle = INK;
    c.lineWidth = 7;
    c.beginPath();
    c.ellipse(960, 238 + 182 * lid, 184, Math.max(4, Math.abs(182 * lid)), 0, 0, 7);
    c.fill();
    c.stroke();
  });
};
/** The last of it, close on the table. */
const drawLast = (c, t, hand) => {
  if (still(c, ['last'], MIDDLE, [0.5, 0.6, 1.25], hand ? between(t, 22.1, 23) : 0)) return;
  ground(c, PALE);
  layer(c, move([960, 409, 1], [960, 480, 1.25], hand ? between(t, 22.1, 23) : 0), 1, () => {
    box(c, -200, 640, 2400, 500, INK);
    drawPile(c, landedBy(t) * 2, 960, 640, 3);
    if (!hand) {
      const falling = COINS.find(({ at }) => at > t);
      if (falling.at - t < 0.3) drawCoin(c, 960, 590 - ((falling.at - t) / 0.3) * 600, 48);
      return;
    }
    const toGo = COINS.at(-1).at - t;
    line(c, DEEP, 150, [320, -80], [630, 190]);
    dot(c, 660, 215, 85, SKY);
    // The pocket, inside out.
    shape(c, LIGHT, [1050, 40], [1240, 40], [1215, 270], [1145, 315], [1075, 270]);
    if (toGo > 0) drawCoin(c, mix(920, 710, between(toGo, 0, 0.35)), mix(430, 285, between(toGo, 0, 0.35)), 48);
  });
};
const drawBench = (c, t) => {
  if (still(c, t > 15.9 ? ['jury-pockets', 'jury'] : ['jury'], MIDDLE, [0.5, 0.6, 1.3], between(t, 15.5, 20.63))) return;
  ground(c, PALE);
  layer(c, move([960, 409, 1], [960, 500, 1.45], between(t, 15.5, 20.63)), 1, () => {
    box(c, -200, 640, 2400, 500, MID);
    box(c, 860, 20, 200, 300, SKY);
    box(c, 955, 20, 10, 300, DARK);
    box(c, 860, 165, 200, 10, DARK);
    // Twelve seats, back and front in turn. Whoever has given all he has shows empty pockets.
    const thrown = Array.from({ length: 12 }, (_, i) => {
      const seat = Math.floor(((i * 5) % 12) / 2);
      return { back: i % 2 === 1, x: i % 2 ? 610 + seat * 140 : 560 + seat * 160, at: COINS.filter((_, n) => n >= SLOW && (n - SLOW) % 12 === i).map(coin => coin.at) };
    });
    const juror = ({ at, back, x }) => {
      const [base, h, color, hip] = back ? [690, 330, DARK, 565] : [800, 380, DEEP, 655];
      const now = at.find(a => t > a - 0.9 && t < a + 0.3);
      const dig = now ? between(t, now - 0.9, now - 0.35) : 0;
      const toss = now ? between(t, now - 0.35, now - 0.15) : 0;
      const hand = dig < 1 ? [x + 50 + Math.sin(dig * 25) * 6, hip - 12 + Math.sin(dig * 12) * 10] : [x + mix(50, 85, toss), mix(hip, hip - 110, toss)];
      person(c, x, base, h, color, { reach: now ? hand : [x + 48, hip - 5] });
      if (t > at[0] - 0.35) for (const side of [-1, 1]) shape(c, LIGHT, [x + side * 34, hip - 14], [x + side * 72, hip + 8], [x + side * 42, hip + 24]);
    };
    thrown.filter(j => j.back).forEach(juror);
    box(c, 520, 600, 880, 18, DARK);
    thrown.filter(j => !j.back).forEach(juror);
    box(c, 430, 700, 1060, 26, INK);
    box(c, 460, 726, 1000, 300, INK);
    drawPile(c, landedBy(t) * 2, 960, 694, 1);
    for (const { at, back, x } of thrown) for (const a of at) {
      const fly = between(t, a - 0.35, a);
      if (fly > 0 && fly < 1) drawCoin(c, mix(x + 80, 960, fly), mix(back ? 455 : 545, 660, fly) - Math.sin(fly * Math.PI) * 90);
    }
  });
};
const drawJury = (c, t) => {
  const i = VERDICT.findLastIndex(([at]) => t >= at);
  const [from, what, who] = VERDICT[i];
  const since = t - from;
  ({
    watch: () => drawWatch(c, since, i ? 1 : ease(between(t, 0, 0.7)), i ? 1.15 : 1),
    widow: () => drawWidow(c, since, { tear: i > 5 ? 1 : 0.5, from: [960, 380, 1.2], to: [960, 350, 1.4], over: 2, look: [0.5, 0.2] }),
    abraham: () => drawMan(c, since, [960, 330, 1.75], [960, 320, 1.95]),
    juror: () => drawJuror(c, t, from, who),
    bench: () => drawBench(c, t),
    money: () => drawLast(c, t),
    last: () => drawLast(c, t, true),
  })[what]();
  const cents = COINS.reduce((sum, coin) => sum + (t >= coin.at ? coin.cents : 0), 0);
  if (cents) {
    box(c, 1410, TOP + 38, 480, 144, 'rgb(23 16 12 / 0.88)');
    type(c, [`$${(cents / 100).toFixed(2)}`], { x: 1650, y: TOP + 110, size: 110, weight: 900, color: BONE });
  }
};

/** [start, draw(context, seconds in, how far through 0 to 1), events, name] */
export const SHOTS = [
  [AT.square, (c, t, p) => lit(c, swell(t, p, 1.4, 0.7), () => {
    drawSquare(c, t, p);
    cards(c, t, [1.8, 5.4, 'Christmas Day, 1833.']);
  }), ['abraham-bankson-bound-out'], '1, the square'],
  [AT.window, (c, t) => lit(c, ease(between(t, 0, 0.8)), () => drawWindow(c, t)), ['abraham-bankson-bound-out'], '2, the window'],
  [AT.table, (c, t) => lit(c, 1 - ease(between(t, 12.4, 13)), () => {
    if (!still(c, ['table'], [0.25, 0.5, 2], MIDDLE, between(t, 0.3, 7))) room(c, move(CLOSE, WIDE, between(t, 0.3, 7)), t + 30, { turned: ease(between(t, 2.5, 4)) });
  }), ['abraham-bankson-bound-out'], '3, the table'],
  [AT.chop, (c, t) => lit(c, ease(between(t, 0, 0.5)) * (1 - ease(between(t, 29.5, 30))), () => {
    drawChop(c, t);
    cards(c, t, [24.6, 29.4, ['Eighteen years, four months and five days', 'he worked on the farm.']]);
  }), ['abraham-bankson-bound-out'], '4, the work'],
  [AT.pegs, (c, t, p) => lit(c, swell(t, p, 0.9, 0.5), () => {
    drawPegs(c, t);
    cards(c, t, [9.4, 11.7, 'April 1852. His time is up.'], [11.8, 14, 'By June, Murphy is dead.'], [14.1, 16.8, 'Abraham says the clothes never came.']);
  }), ['abraham-bankson-lawsuit'], '5, the cross and the pegs'],
  [AT.hearing, (c, t) => {
    if (t >= 43.5) return money(c, t - 43.5, '$60.12', RED, BONE);
    if (t >= 41.7) return drawSpeaker(c, t - 41.7, JUSTICE, talking('asks', AT.hearing + t));
    // In on Margaret, while she makes up her mind.
    if (t >= 32.4) return drawWidow(c, t - 32.4, { mouth: talking('never', AT.hearing + t), tear: between(t, 35.4, 39), look: t < 37.6 ? [0, 0.9] : [0, 0] });
    return lit(c, ease(between(t, 0, 0.8)), () => {
      drawHearing(c, t);
      cards(c, t, [6.2, 8.8, 'Margaret is Murphy’s widow.'], [8.9, 12.2, 'The record doesn’t give their words. We imagine them.']);
    });
  }, ['abraham-bankson-trial'], '6, the hearing'],
  // The archive has no event yet for the estate's argument of February 1853, or the ruling in March.
  [AT.argue, (c, t, p) => lit(c, swell(t, p, 0.5, 0.4), () => {
    const time = AT.argue + t;
    const work = CUTS.work.findLastIndex(at => t >= at);
    const mouth = Math.max(talking('appeal', time), talking('promise', time));
    if (t < 3.8) drawSpeaker(c, t, LAWYER, mouth, { paper: true, look: [0.7, 0] });
    else if (t < 13.7 && still(c, ['table'], MIDDLE, [0.25, 0.5, 2], between(t, 8.8, 13.2)));
    else if (t < 13.7) room(c, move(WIDE, CLOSE_ABOVE, between(t, 8.8, 13.2)), t + 30, { out: ease(between(t, 9.3, 12.6)) });
    else if (t < 18.4) drawSpeaker(c, t - 13.7, LAWYER, mouth, { paper: true });
    else if (work < 0 && boyMade()) drawBoy(c, t + 30, between(t, 18.4, 25), undefined, [[960, 368, 1.12], [930, 420, 1.45]]);
    else if (work < 0 && still(c, ['window'], CLOSER, [0.5, 0.45, 1.25], between(t, 18.4, 25)));
    else if (work < 0) room(c, [CLOSE_ABOVE[0], CLOSE_ABOVE[1], 1.9 + (t - 18.4) * 0.03], t + 30, { out: 1 });
    else if (work < 4) yard(c, [0, 1, 3, 2][work], (t - CUTS.work[work]) / (CUTS.work[work + 1] - CUTS.work[work]), { t });
    else if (t < 39.2) drawHearth(c, t - 33.5);
    else if (t < 44.9) yard(c, 4, 0, { done: true });
    else if (t < 51.3) drawMan(c, t - 44.9);
    else drawJudge(c, t - 51.3, Math.max(talking('ruling', time), talking('heard', time)), t < 53.8 ? [-0.8, 0.3] : [0.9, 0.6]);
  }), ['abraham-bankson-trial'], '7, the argument'],
  [AT.judge, (c, t) => {
    const time = AT.judge + t;
    if (t < 2.5) return lit(c, ease(between(t, 0, 0.4)), () => {
      drawBench(c, 0);
      cards(c, t, [0.4, 2.4, 'August 30, 1853.']);
    });
    if (t < 13.5) return drawJudge(c, t - 2.5, Math.max(...['gentlemen', 'pay', 'tales'].map(id => talking(id, time))), t < 8.6 ? [-0.8, 0.3] : [0.9, 0.6]);
    // Nobody laughs.
    return drawMan(c, t - 13.5);
  }, ['abraham-bankson-lawsuit'], '8, the judge'],
  [AT.jury, (c, t) => {
    if (t >= cue('last')) return lit(c, 1 - ease(between(t, 31.4, 32)), () => {
      ground(c, RED);
      slam(c, t - cue('last'), () => type(c, ['For a few', 'dollars less.'], { size: 200, weight: 900, lead: 1.1 }));
    });
    if (t >= cue('second')) return money(c, t - cue('second'), '$58.75', MUSTARD, INK, 'The jury.');
    if (t >= cue('lands')) return money(c, t - cue('lands'), '$60.12', RED, BONE, 'The justice of the peace.');
    drawJury(c, t);
  }, ['abraham-bankson-trial', 'abraham-bankson-lawsuit'], '9, the jury'],
  [AT.end, card(['The names, the dates and the money are from the court books.', 'Lines with an asterisk are imagined. So are the watch', 'and the pockets: the estate owed the money, not the jury.', 'The pictures are made with AI.'], { rise: 0.8, fall: 0.8, size: 54, lead: 1.65 }), undefined, '10, the closing card'],
  [AT.dedication, (c, t) => dedication(c, t, man), undefined, '11, the dedication'],
];

export const SPEAKERS = { trustee: 'A trustee', second: 'Another trustee', third: 'A third trustee', murphy: 'Murphy', judge: 'The judge', lawyer: 'The estate’s lawyer', estate: 'The estate', justice: 'The justice', margaret: 'Margaret', abraham: 'Abraham' };
/** In the black above and below the picture: which shot this is and the time, for notes, and the captions. */
const margins = (c, time, name) => {
  c.save();
  c.textBaseline = 'middle';
  c.fillStyle = '#a79c86';
  c.font = `400 30px ${FACE}`;
  c.fillText(`Rough cut. ${name}`, 60, TOP / 2);
  c.textAlign = 'right';
  c.fillText(`${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`, W - 60, TOP / 2);
  // Before anyone speaks: how to tell our lines from the record's.
  faded(c, ease(between(time, 6, 6.8)) * (1 - ease(between(time, 11, 11.8))), () => {
    c.textAlign = 'center';
    c.fillStyle = MUSTARD;
    c.font = `400 32px ${FACE}`;
    c.fillText('*An asterisk means we imagined the line. Quotation marks mean it is in the court record.', W / 2, TOP + BAND + 66);
  });
  // Whose money it was, while the jurors empty their pockets.
  const coins = time - AT.jury;
  faded(c, ease(between(coins, COINS[0].at, COINS[0].at + 0.8)) * (1 - ease(between(coins, cue('lands') - 0.4, cue('lands')))), () => {
    c.textAlign = 'center';
    c.fillStyle = MUSTARD;
    c.font = `400 28px ${FACE}`;
    c.fillText('*The estate owed it, not the jury.', W / 2, TOP + BAND + 106);
  });
  const held = lines.findLast(l => time >= l.at);
  const more = held?.shown && lines[lines.indexOf(held) + 1]?.shown === held.shown;
  const spoken = held && (more || time < held.ends + 0.3) ? held : undefined;
  if (spoken) {
    c.textAlign = 'center';
    c.fillStyle = spoken.imagined ? MUSTARD : BONE;
    c.font = `400 32px ${FACE}`;
    const rows = [''];
    const words = spoken.imagined ? `${SPEAKERS[spoken.who]}: ${spoken.says}*` : `“${spoken.shown ?? spoken.says}”`;
    for (const word of words.split(' ')) {
      if (c.measureText(`${rows.at(-1)} ${word}`).width > 1800) rows.push('');
      rows.push(`${rows.pop()} ${word}`.trim());
    }
    rows.forEach((row, i) => c.fillText(row, W / 2, TOP + BAND + 66 + (i - (rows.length - 1) / 2) * 46));
  }
  c.restore();
};

const scene = new OffscreenCanvas(W, H);
export const draw = (target, time) => {
  const c = scene.getContext('2d');
  c.fillStyle = '#000';
  c.fillRect(0, 0, W, H);
  const i = SHOTS.findLastIndex(([start]) => time >= start);
  const [start, shot, , name] = SHOTS[i];
  const end = SHOTS[i + 1]?.[0] ?? LENGTH;
  shot(c, time - start, (time - start) / (end - start));
  project(target, scene, time, { width: W, height: H, top: TOP, band: BAND, lamp: ease(between(time, 0, 1)) * (1 - ease(between(time, LENGTH - 1, LENGTH))) });
  margins(target, time, name);
};
