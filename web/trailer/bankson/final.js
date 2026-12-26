// The finished film of Abraham Bankson's two suits of clothes, cut from the clips in clips/,
// which git ignores. The edit is in cut.js, and the words are in lines.json. See README.md.
//
// Everything is timed from the scene it is in, and a line spoken on camera is timed from its own
// clip, so a longer or shorter shot moves what comes after it and nothing slides out of place.
import { project } from '../film.js';
import { openClip } from '../clips.js';
import { BAND, BONE, FACE, H, INK, MUSTARD, RED, TOP, W, between, card, dedication, ease, faded, ground, lit, mix, slam, strip, type } from '../stage.js';
import { ADDED, BARS, COINS, CUT, HEARD, SPEAKERS, THEME } from './cut.js';
import { mixFinal } from './final-sound.js';

const HERE = '/web/trailer/bankson';
const LINES = new Map((await (await fetch('/web/trailer/bankson/lines.json')).json()).concat(ADDED).map(line => [line.id, line]));

// ---- The edit, laid end to end.

/** Every shot with the time it starts, and every scene. */
const SHOTLIST = [];
const SCENES = [];
let clock = 0;
for (const scene of CUT) {
  const at = clock;
  for (const [clip, lasts, options = {}] of scene.shots) {
    SHOTLIST.push({ clip, at: clock, lasts, from: 0, ...options, scene: scene.id });
    clock += lasts;
  }
  SCENES.push({ ...scene, at, ends: clock });
}
export const LENGTH = clock;
const sceneAt = Object.fromEntries(SCENES.map(scene => [scene.id, scene.at]));
/** render.mjs checks these events against the archive. */
export const SHOTS = SCENES.map(scene => [scene.at, undefined, scene.events, scene.id]);

/** Every line, with when it is heard. `clip` is set when we see it said. */
const spoken = [];
export { spoken as SPOKEN };
for (const scene of SCENES) for (const [id, at] of scene.voices ?? []) spoken.push({ ...LINES.get(id), at: scene.at + at });
for (const shot of SHOTLIST) {
  for (const [id, from, to] of shot.says === false ? [] : HEARD[shot.clip] ?? []) {
    if (from >= shot.from + shot.lasts || to <= shot.from) continue;
    spoken.push({ ...LINES.get(id), clip: shot.clip, at: shot.at + from - shot.from, ends: shot.at + to - shot.from, shot });
  }
}

const clips = {};
let man;
export const load = async () => {
  for (const line of spoken) if (!line.id) throw new Error('A line in the cut isn’t in lines.json');
  // A line is either the record's, with its page, or one we made up, and marked so.
  for (const line of LINES.values()) if (!line.page === !line.imagined) throw new Error(`“${line.id}” needs a page or imagined, and not both.`);
  for (const name of new Set(SHOTLIST.map(shot => shot.clip).filter(Boolean))) {
    // Only the one on screen is ever unpacked. All of them at once is over a gigabyte.
    const url = `${HERE}/clips/${name}.mp4`;
    if (!(await fetch(url, { method: 'HEAD' })).ok) throw new Error(`No clip: ${name}`);
    clips[name] = url;
  }
  const context = new OfflineAudioContext(1, 1, 44100);
  for (const line of spoken) {
    if (line.clip) continue;
    const response = await fetch(`${HERE}/readings/line-${line.id}.mp3`);
    if (!response.ok) throw new Error(`No voice for “${line.id}”`);
    line.voice = await context.decodeAudioData(await response.arrayBuffer());
    line.ends = line.at + line.voice.duration;
  }
  spoken.sort((a, b) => a.at - b.at);
  spoken.forEach((line, i) => {
    const next = spoken[i + 1];
    if (next && line.ends > next.at + 0.12) throw new Error(`“${line.id}” runs ${(line.ends - next.at).toFixed(2)} s into “${next.id}”`);
  });
  const missing = [...LINES.keys()].filter(id => !spoken.some(line => line.id === id));
  if (missing.length) throw new Error(`Never spoken: ${missing.join(', ')}`);
  const response = await fetch('/web/trailer/man-with-no-name-engraved.png');
  man = await createImageBitmap(await response.blob());
  await document.fonts.load(`900 100px ${FACE}`);
};

export const sound = theme => mixFinal(theme, { length: LENGTH, shots: SHOTLIST, clips, spoken, sceneAt, coins: COINS.map(({ at }) => sceneAt.jury + at) });

// ---- The picture.

const shotAt = time => SHOTLIST.findLast(shot => time >= shot.at - 1e-6);
/** The shot on screen, under the one before it if that is still dissolving: [shot, how solid]. */
const onScreen = time => {
  const shot = shotAt(time);
  const gone = shot.melt ? (time - shot.at) / shot.melt : 1;
  return gone < 1 ? [[SHOTLIST[SHOTLIST.indexOf(shot) - 1], 1], [shot, ease(Math.max(0, gone))]] : [[shot, 1]];
};
/** The shots with a clip open now, and the frame each has ready. */
const ready = new Map();
/** Fetch the frame that is needed at this time. render.mjs waits for it before it draws. */
export const prepare = async time => {
  const shots = onScreen(time).map(([shot]) => shot).filter(shot => shot.clip);
  for (const [shot, { clip }] of ready) {
    if (shots.includes(shot)) continue;
    clip.stop();
    ready.delete(shot);
  }
  for (const shot of shots) {
    if (!ready.has(shot)) ready.set(shot, { clip: await openClip(clips[shot.clip]) });
    const open = ready.get(shot);
    open.frame = await open.clip.at(shot.from + (shot.hold ? Math.min(time - shot.at, shot.lasts) : time - shot.at));
  }
};

const inked = new OffscreenCanvas(1, 1);
/** Keep only the ink, so any color or gray wash the generator added prints like the rest. */
const ink = (image, width, height) => {
  if (inked.width !== width || inked.height !== height) Object.assign(inked, { width, height });
  const c = inked.getContext('2d', { willReadFrequently: true });
  c.globalCompositeOperation = 'copy';
  c.drawImage(image, 0, 0);
  const data = c.getImageData(0, 0, width, height);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    const light = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    d[i + 3] = 255 * Math.min(1, Math.max(0, (235 - light) / 195));
    d[i] = 23; d[i + 1] = 16; d[i + 2] = 12;
  }
  c.putImageData(data, 0, 0);
  return inked;
};

/** A clip's edges can have a dark line, so every shot is a hair closer than it was made. */
const CLOSE = 1.02;
/** What the clips are printed on. */
const PAPER = '#efeee8';
const drawShot = (c, shot, time) => {
  const image = ready.get(shot).frame;
  const [width, height] = [image.displayWidth, image.displayHeight];
  const [from, to = from] = shot.view ?? [[0.5, 0.5, 1]];
  const [x, y, close] = from.map((v, i) => mix(v, to[i], ease(between(time, shot.at, shot.at + shot.lasts + 0.5))));
  const scale = Math.max(W / width, BAND / height) * close * CLOSE * (BARS[shot.clip] ?? 1);
  const place = (at, size, room) => Math.min(0, Math.max(room - size * scale, room / 2 - at * size * scale));
  c.save();
  ground(c, PAPER);
  c.beginPath();
  c.rect(0, TOP, W, BAND);
  c.clip();
  c.imageSmoothingQuality = 'high';
  c.drawImage(ink(image, width, height), place(x, width, W), TOP + place(y, height, BAND), width * scale, height * scale);
  c.restore();
};

/** The count of what the jurors have turned up. */
const drawCount = (c, t) => {
  const cents = COINS.reduce((sum, coin) => sum + (t >= coin.at ? coin.cents : 0), 0);
  if (!cents) return;
  c.fillStyle = 'rgb(23 16 12 / 0.88)';
  c.fillRect(1410, TOP + 38, 480, 144);
  type(c, [`$${(cents / 100).toFixed(2)}`], { x: 1650, y: TOP + 110, size: 110, weight: 900, color: BONE });
};

/** Where the light through the window falls: over the bed, and then on to the pegs. */
const panesAt = t => {
  const going = ease(between(t, 5.4, 7.8));
  const x = mix(mix(40, 330, ease(between(t, 0.4, 3.4))), 1640, going);
  return [0, 1].flatMap(side => [[60, 135], [225, 330]].map(([y, h]) => [x - 175 + side * 190, y + going * 70, 160, h]));
};
/** The room dims everywhere but in the light, and the bars of the window throw a cross. */
const crossOfLight = (c, t) => {
  c.save();
  c.beginPath();
  c.rect(0, TOP, W, BAND);
  c.clip();
  c.translate(0, TOP);
  c.filter = `blur(${mix(26, 3, ease(between(t, 0.8, 3.4))) + ease(between(t, 5.4, 7.8)) * 5}px)`;
  c.fillStyle = 'rgb(23 16 12 / 0.6)';
  c.beginPath();
  c.rect(-300, -300, 2600, 1500);
  for (const pane of panesAt(t)) c.rect(...pane);
  c.fill('evenodd');
  c.restore();
};

/** Cards over a picture, on a strip that comes and goes with them: [from, to, words or lines of them]. */
const cards = (c, t, ...list) => {
  const first = list[0][0];
  const last = list.at(-1)[1];
  faded(c, ease(between(t, first - 0.5, first)) * (1 - ease(between(t, last, last + 0.4))), () => strip(c, []));
  for (const [from, to, words] of list) {
    faded(c, ease(between(t, from, from + 0.5)) * (1 - ease(between(t, to - 0.35, to))), () => type(c, [words].flat(), { y: TOP + BAND - 105, size: Array.isArray(words) ? 60 : 72 }));
  }
};
/** A sum of money that fills the screen, and who gave it. */
const money = (c, t, sum, color, ink, who) => {
  ground(c, color);
  slam(c, t, () => type(c, [[sum, 380, ink]], { y: TOP + BAND / 2 - (who ? 40 : 0), weight: 900 }));
  if (who) type(c, [[who, 62, ink]], { y: TOP + BAND - 120 });
};

/** What the film lays over a scene, or shows in place of it. */
const OVER = {
  pegs: (c, t) => crossOfLight(c, t),
  jury: (c, t) => { if (t < THEME.lands) drawCount(c, t); },
};
const CARDS = {
  title: (c, t) => {
    ground(c, RED);
    slam(c, t, () => type(c, ['Two Suits', 'of Clothes'], { size: 210, weight: 900, lead: 1.1 }));
  },
  claim: (c, t) => money(c, t, '$60.12', RED, BONE),
  justice: (c, t) => money(c, t, '$60.12', RED, BONE, 'The justice of the peace.'),
  jury: (c, t) => money(c, t, '$58.75', MUSTARD, INK, 'The jury.'),
  less: (c, t) => {
    ground(c, RED);
    slam(c, t, () => type(c, ['For a few', 'dollars less.'], { size: 200, weight: 900, lead: 1.1 }));
  },
  closing: card(['The names, the dates and the money are from the court books.', 'Lines with an asterisk are imagined.', 'So are the watch, the poncho and the pockets.', 'The pictures and the voices are made with AI.'], { rise: 0.6, fall: 0.5, size: 58, lead: 1.65 }),
  dedication: (c, t) => dedication(c, t, man),
};

/** The captions, in the black under the picture. */
const captions = (c, time) => {
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const small = (words, alpha, y) => faded(c, alpha, () => {
    c.fillStyle = MUSTARD;
    c.font = `400 32px ${FACE}`;
    c.fillText(words, W / 2, y);
  });
  // Before anyone speaks: how to tell our lines from the record's.
  small('*An asterisk means we imagined the line. Quotation marks mean it is in the court record.', ease(between(time, 6, 6.8)) * (1 - ease(between(time, 11, 11.8))), TOP + BAND + 66);
  // Whose money it was, while the jurors empty their pockets.
  const coins = time - sceneAt.jury;
  small('*The estate owed it, not the jury.', ease(between(coins, COINS[0].at, COINS[0].at + 0.8)) * (1 - ease(between(coins, THEME.lands - 0.4, THEME.lands))), TOP + BAND + 106);

  const i = spoken.findLastIndex(line => time >= line.at);
  const line = spoken[i];
  const more = line?.shown && spoken[i + 1]?.shown === line.shown;
  if (line && (more || time < line.ends + 0.3)) {
    c.fillStyle = line.imagined ? MUSTARD : BONE;
    c.font = `400 34px ${FACE}`;
    const rows = [''];
    const words = line.imagined ? `${SPEAKERS[line.who]}: ${line.says}*` : `“${line.shown ?? line.says}”`;
    // Two rows of about the same length, so no word is left on its own.
    const wide = c.measureText(words).width;
    const room = wide > 1720 ? wide / Math.ceil(wide / 1720) + 90 : 1720;
    for (const word of words.split(' ')) {
      if (c.measureText(`${rows.at(-1)} ${word}`).width > room) rows.push('');
      rows.push(`${rows.pop()} ${word}`.trim());
    }
    // Up and away softly, except where the next words of the same quote follow.
    const again = spoken[i - 1]?.shown && spoken[i - 1].shown === line.shown;
    c.globalAlpha = (again ? 1 : ease(between(time, line.at, line.at + 0.2))) * (more ? 1 : 1 - ease(between(time, line.ends + 0.05, line.ends + 0.3)));
    rows.forEach((row, n) => c.fillText(row, W / 2, TOP + BAND + 58 + (n - (rows.length - 1) / 2) * 46));
  }
  c.restore();
};

const sheet = new OffscreenCanvas(W, H);
const melting = new OffscreenCanvas(W, H);
export const draw = (target, time) => {
  const c = sheet.getContext('2d');
  c.fillStyle = '#000';
  c.fillRect(0, 0, W, H);
  const shot = shotAt(time);
  const scene = SCENES.findLast(s => time >= s.at - 1e-6);
  const t = time - scene.at;
  const [rise, fall] = scene.fades ?? [0, 0];
  const lamp = (rise ? ease(between(t, 0, rise)) : 1) * (fall ? 1 - ease(between(time, scene.ends - fall, scene.ends)) : 1);
  lit(c, lamp, () => {
    if (shot.card) CARDS[shot.card](c, time - shot.at, (time - shot.at) / shot.lasts);
    else {
      // The whole picture, light and all, can move in on one place.
      const [start, stop, [x, y, close]] = (!shot.plain && scene.push) || [0, 1, [0.5, 0.5, 1]];
      const s = mix(1, close, ease(between(t, start, stop)));
      c.save();
      c.beginPath();
      c.rect(0, TOP, W, BAND);
      c.clip();
      c.translate(Math.min(0, Math.max(W - W * s, W / 2 - x * W * s)), Math.min(0, Math.max(BAND - BAND * s, BAND / 2 - y * BAND * s)) + TOP - TOP * s);
      c.scale(s, s);
      for (const [each, solid] of onScreen(time)) {
        if (solid === 1) drawShot(c, each, time);
        else {
          // Whole first, then faded. Fading the paper and the ink one at a time turns the dark pale.
          drawShot(melting.getContext('2d'), each, time);
          faded(c, solid, () => c.drawImage(melting, 0, 0));
        }
      }
      if (shot.negative) {
        const [turns, turned, back, done] = shot.negative;
        const much = ease(between(time - shot.at, turns, turned)) * (1 - ease(between(time - shot.at, back, done)));
        faded(c, much, () => {
          c.globalCompositeOperation = 'difference';
          ground(c, PAPER);
        });
      }
      if (!shot.plain) OVER[scene.id]?.(c, t);
      c.restore();
      const [name, from, to] = shot.flash ?? [];
      if (name && time >= shot.at + from && time < shot.at + to) CARDS[name](c, time - shot.at - from);
    }
    if (scene.cards) cards(c, t, ...scene.cards);
    if (scene.iris) {
      // The way old films ended: the dark closes in on him in a ring.
      const [lasts, [x, y]] = scene.iris;
      const shut = between(time, scene.ends - lasts, scene.ends - 0.25);
      if (shut > 0) {
        c.fillStyle = '#000';
        c.beginPath();
        c.rect(0, 0, W, H);
        const ring = 1250 * (1 - ease(Math.min(1, shut * 1.02))) ** 1.6;
        c.moveTo(x * W + ring, TOP + y * BAND);
        c.arc(x * W, TOP + y * BAND, ring, 0, Math.PI * 2);
        c.fill('evenodd');
      }
    }
  });
  project(target, sheet, time, { width: W, height: H, top: TOP, band: BAND, lamp: ease(between(time, 0, 1)) * (1 - ease(between(time, LENGTH - 1, LENGTH))) });
  captions(target, time);
};
