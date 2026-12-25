// The finished film's sound: each clip's own, the readings over it, the coins, and the watch chimes.
import { THEME } from './shots.js';

const RATE = 44100;
/** How loud speech should be. Clips and readings were made apart, and don't match on their own. */
const SPEECH = 0.115;
/** How far a clip's own sound drops while someone is reading over it. */
const UNDER = 0.35;

/** The loudness of the part between two times where there is sound at all. */
const loudness = (buffer, from, to) => {
  const data = buffer.getChannelData(0);
  const step = Math.round(buffer.sampleRate * 0.05);
  const levels = [];
  for (let i = Math.max(0, Math.floor(from * buffer.sampleRate)); i + step < Math.min(data.length, to * buffer.sampleRate); i += step) {
    let sum = 0;
    for (let k = i; k < i + step; k++) sum += data[k] * data[k];
    levels.push(sum / step);
  }
  if (!levels.length) return 0;
  const loudest = Math.max(...levels);
  const heard = levels.filter(level => level > loudest / 100);
  return Math.sqrt(heard.reduce((a, b) => a + b, 0) / heard.length);
};

export const mixFinal = async (theme, { length, shots, clips, spoken, sceneAt, coins }) => {
  const c = new OfflineAudioContext(2, Math.ceil(RATE * length), RATE);
  // Catch the peaks, so one shout doesn't turn the whole film down.
  const out = c.createDynamicsCompressor();
  for (const [name, value] of Object.entries({ threshold: -9, knee: 6, ratio: 6, attack: 0.004, release: 0.2 })) out[name].value = value;
  out.connect(c.destination);
  const level = (value, to = out) => {
    const gain = c.createGain();
    gain.gain.value = value;
    gain.connect(to);
    return gain;
  };
  const play = (buffer, at, from, lasts, gain) => {
    const s = c.createBufferSource();
    s.buffer = buffer;
    s.connect(gain);
    s.start(at, from, lasts);
  };

  const readings = spoken.filter(line => line.voice);
  const buffers = {};
  for (const [name, url] of Object.entries(clips)) buffers[name] = await c.decodeAudioData(await (await fetch(url)).arrayBuffer());
  for (const shot of shots) {
    const buffer = buffers[shot.clip];
    if (!buffer || shot.loud === 0) continue;
    // A dissolve carries the sound across with the picture.
    const next = shots[shots.indexOf(shot) + 1]?.melt ?? 0;
    const lasts = Math.min(shot.lasts + next, buffer.duration - shot.from);
    if (lasts <= 0) continue;
    const said = spoken.filter(line => line.shot === shot);
    let loud = shot.loud ?? 0.7;
    if (said.length) loud = Math.min(4, SPEECH / loudness(buffer, said[0].at - shot.at + shot.from, said.at(-1).ends - shot.at + shot.from));
    const gain = level(0);
    const g = gain.gain;
    // In and out over a few hundredths, so a cut never clicks.
    const soft = Math.min(0.06, lasts / 4);
    g.setValueAtTime(0, shot.at);
    g.linearRampToValueAtTime(loud, shot.at + Math.max(soft, Math.min(shot.melt ?? 0, lasts / 3)));
    g.setValueAtTime(loud, shot.at + lasts - Math.max(soft, Math.min(next, lasts / 3)));
    g.linearRampToValueAtTime(0, shot.at + lasts);
    // Down under a reading, on a gain of its own.
    const duck = level(1);
    gain.disconnect();
    gain.connect(duck);
    for (const line of readings) {
      if (line.at > shot.at + lasts || line.ends < shot.at) continue;
      duck.gain.setTargetAtTime(UNDER, Math.max(0, line.at - 0.2), 0.08);
      duck.gain.setTargetAtTime(1, line.ends, 0.2);
    }
    play(buffer, shot.at, shot.from, lasts, gain);
  }
  for (const line of readings) play(line.voice, line.at, 0, line.voice.duration, level(SPEECH / loudness(line.voice, 0, line.voice.duration)));

  // A room is never quite silent. Without this, the cuts between clips drop into nothing.
  const noise = c.createBuffer(1, RATE * 5, RATE);
  let seed = 7;
  noise.getChannelData(0).forEach((_, i, all) => { all[i] = ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1; });
  const room = c.createBufferSource();
  const low = c.createBiquadFilter();
  Object.assign(room, { buffer: noise, loop: true });
  low.frequency.value = 320;
  const air = level(0);
  air.gain.linearRampToValueAtTime(0.014, 2);
  air.gain.setValueAtTime(0.014, sceneAt.closing - 2);
  air.gain.linearRampToValueAtTime(0, sceneAt.closing);
  room.connect(low).connect(air);
  room.start();

  // The coins land on the count, not wherever they fell in a clip. The first few are alone, and louder.
  coins.forEach((at, i) => {
    for (const [after, pitch] of [[0, 4300], [0.07, 5650], [0.13, 4900]]) {
      const g = level(0);
      g.gain.setValueAtTime(i < 5 ? 0.12 : 0.045, at + after);
      g.gain.exponentialRampToValueAtTime(0.0001, at + after + 0.3);
      const o = c.createOscillator();
      o.frequency.value = pitch;
      o.connect(g);
      o.start(at + after);
      o.stop(at + after + 0.3);
    }
  });

  // A low thump under each card that slams in with no music to land on.
  for (const shot of shots) {
    const at = shot.card === 'title' ? shot.at : shot.flash ? shot.at + shot.flash[1] : undefined;
    if (at === undefined) continue;
    const g = level(0);
    g.gain.setValueAtTime(shot.flash ? 0.35 : 0.8, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 1.3);
    const o = c.createOscillator();
    o.frequency.setValueAtTime(105, at);
    o.frequency.exponentialRampToValueAtTime(38, at + 0.5);
    o.connect(g);
    o.start(at);
    o.stop(at + 1.3);
  }

  // Murphy's watch: the chimes play while the lid is open, and drop under the reading of the paper.
  const opens = shots.find(shot => shot.clip === 'door-watch');
  const shuts = shots.find(shot => shot.clip === 'watch-close');
  if (opens && shuts) {
    const start = opens.at + (opens.lid ?? 0);
    const stop = shuts.at + (shuts.lid ?? 2);
    const bound = readings.find(line => line.id === 'bound');
    const music = level(0.8);
    const g = music.gain;
    g.setValueAtTime(0.8, sceneAt.table - 0.4);
    g.linearRampToValueAtTime(0.27, sceneAt.table + 0.4);
    g.setValueAtTime(0.27, bound.ends);
    g.linearRampToValueAtTime(0.6, Math.min(stop - 0.1, bound.ends + 1));
    g.setValueAtTime(0.6, stop);
    g.linearRampToValueAtTime(0, stop + 0.05);
    play(theme, start, 0, stop + 0.1 - start, music);
  }

  // The jury's watch: the whole theme, to the end of the film.
  const music = level(0.85);
  const { jury } = sceneAt;
  const verdict = readings.filter(line => ['oaths', 'assess', 'fifty'].includes(line.id));
  music.gain.setValueAtTime(0.85, jury);
  music.gain.setValueAtTime(0.85, verdict[0].at - 0.6);
  music.gain.linearRampToValueAtTime(0.38, verdict[0].at - 0.1);
  music.gain.setValueAtTime(0.38, jury + THEME.swell - 0.9);
  music.gain.linearRampToValueAtTime(1, jury + THEME.swell);
  play(theme, jury, 0, theme.duration, music);
  return c.startRendering();
};
