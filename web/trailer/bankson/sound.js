// The rough cut's sound: the voices, stand-in effects made from noise and tones, and the watch
// chimes under the verdict. Real effects and relatives' voices take the place of these.
const LINES = await (await fetch('/web/trailer/bankson/lines.json')).json();
const RATE = 44100;

/** Every line with its recording, and when it starts and ends. `shots` is when each shot starts. */
export const loadLines = async shots => {
  const context = new OfflineAudioContext(1, 1, RATE);
  for (const line of LINES) {
    // A line is either the record's, with its page, or one we made up, and marked so.
    if (!line.page === !line.imagined) throw new Error(`“${line.id}” needs a page or imagined, and not both.`);
    line.at = shots[line.shot] + line.in;
    const response = await fetch(`/web/trailer/bankson/voices/${line.id}.wav`);
    if (!response.ok) throw new Error(`No voice for “${line.id}”. Run node web/trailer/bankson/scratch.mjs.`);
    line.voice = await context.decodeAudioData(await response.arrayBuffer());
    line.ends = line.at + line.voice.duration;
  }
  LINES.forEach((line, i) => {
    if (line.ends > (LINES[i + 1]?.at ?? Infinity)) throw new Error(`“${line.id}” runs into “${LINES[i + 1].id}”.`);
  });
  return LINES;
};

/** @param cues { length, bustle: [from, muffled, to], pen: [from, to], chops: [...], coins: [{ at, loud }], door, room: [[from, to], ...], music: { at, from, under, swell, fade, gone }, coda: { at, from } } */
export const mixDown = async (theme, cues) => {
  const c = new OfflineAudioContext(2, RATE * cues.length, RATE);
  const noise = c.createBuffer(1, RATE * 4, RATE);
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  noise.getChannelData(0).forEach((_, i, all) => { all[i] = next() * 2 - 1; });

  const level = (value, to = c.destination) => {
    const gain = c.createGain();
    gain.gain.value = value;
    gain.connect(to);
    return gain;
  };
  const filter = (type, frequency, to, q = 0.8) => {
    const f = c.createBiquadFilter();
    Object.assign(f, { type });
    f.frequency.value = frequency;
    f.Q.value = q;
    f.connect(to);
    return f;
  };
  /** Noise through a filter that starts at once and dies away. */
  const hiss = (at, lasts, loud, type, frequency, to) => {
    const g = level(0, to);
    g.gain.setValueAtTime(loud, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + lasts);
    const s = c.createBufferSource();
    s.buffer = noise;
    s.connect(filter(type, frequency, g));
    s.start(at, next() * 3, lasts);
  };
  const tone = (at, lasts, loud, from, to, out) => {
    const g = level(0, out);
    g.gain.setValueAtTime(loud, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + lasts);
    const o = c.createOscillator();
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + lasts);
    o.connect(g);
    o.start(at);
    o.stop(at + lasts);
  };
  const steady = (from, to, loud, type, frequency, out) => {
    const g = level(0, out);
    g.gain.setValueAtTime(0, from);
    g.gain.linearRampToValueAtTime(loud, from + 1);
    g.gain.setValueAtTime(loud, to - 1);
    g.gain.linearRampToValueAtTime(0, to);
    const s = c.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    s.connect(filter(type, frequency, g));
    s.start(from);
    s.stop(to);
    return g;
  };

  // The square: bells, boots and a murmur, heard through the glass once we are inside.
  const [from, muffled, to] = cues.bustle;
  const street = level(3.6);
  street.gain.setValueAtTime(3.6, muffled);
  street.gain.linearRampToValueAtTime(0.0001, to);
  const glass = filter('lowpass', 9000, street);
  glass.frequency.setValueAtTime(9000, muffled - 0.4);
  glass.frequency.exponentialRampToValueAtTime(650, muffled + 0.4);
  steady(from, to, 0.05, 'bandpass', 420, glass);
  for (let at = from + 0.5; at < to; at += 0.27) {
    const near = Math.max(0.12, 1 - Math.abs(at - 5) / 6);
    for (const pitch of [2650, 3710, 5030]) tone(at + next() * 0.03, 0.2, 0.03 * near, pitch * (1 + next() * 0.02), pitch, glass);
  }
  for (let at = from + 0.3; at < to; at += 0.52 + next() * 0.1) hiss(at, 0.16, 0.07, 'bandpass', 1500, glass);

  for (let at = cues.pen[0]; at < cues.pen[1]; at += 0.22 + next() * 0.16) hiss(at, 0.14, 0.09, 'highpass', 3800, c.destination);
  for (const at of cues.chops) {
    hiss(at, 0.12, 0.5, 'bandpass', 1300, c.destination);
    tone(at, 0.2, 0.45, 130, 55, c.destination);
  }
  for (const { at, loud } of cues.coins) for (const [after, pitch] of [[0, 4300], [0.07, 5650], [0.13, 4900]]) tone(at + after, 0.3, loud, pitch, pitch * 0.995, c.destination);
  // The door opens, and the wind comes in with him.
  tone(cues.door, 0.25, 0.3, 95, 50, c.destination);
  steady(cues.door, cues.door + 3.4, 0.05, 'bandpass', 700, c.destination);
  for (const quiet of cues.room) steady(...quiet, 0.012, 'lowpass', 300, c.destination);

  for (const line of LINES) {
    const s = c.createBufferSource();
    s.buffer = line.voice;
    s.connect(level(1));
    s.start(line.at);
  }

  const { music } = cues;
  const chimes = level(0.9);
  // Down while the verdict is read, and up again for the swell.
  chimes.gain.setValueAtTime(0.9, music.under - 0.5);
  chimes.gain.linearRampToValueAtTime(0.38, music.under);
  chimes.gain.setValueAtTime(0.38, music.swell - 0.9);
  chimes.gain.linearRampToValueAtTime(1, music.swell);
  chimes.gain.setValueAtTime(1, music.fade);
  chimes.gain.linearRampToValueAtTime(0, music.gone);
  const s = c.createBufferSource();
  s.buffer = theme;
  s.connect(chimes);
  s.start(music.at, music.from);
  // The lid of the watch, which starts it.
  tone(music.at + 0.02, 0.09, 0.22, 3300, 2500, c.destination);
  // The end of the theme, under the dedication.
  const coda = c.createBufferSource();
  coda.buffer = theme;
  coda.connect(level(0.9));
  coda.start(cues.coda.at, cues.coda.from);

  const mix = await c.startRendering();
  // Never let the loudest moment clip.
  let peak = 0;
  for (let ch = 0; ch < 2; ch++) for (const v of mix.getChannelData(ch)) peak = Math.max(peak, Math.abs(v));
  if (peak > 0.97) for (let ch = 0; ch < 2; ch++) mix.getChannelData(ch).forEach((v, i, all) => { all[i] = (v * 0.97) / peak; });
  return mix;
};
