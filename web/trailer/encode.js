// Draws every frame of a film and packs it with its sound. Runs inside Chrome, called by render.mjs.
import { mux } from './mp4.js';

const FPS = 24;
const RATE = 44100;

const bytes = chunk => {
  const data = new Uint8Array(chunk.byteLength);
  chunk.copyTo(data);
  return data;
};

const video = async ({ LENGTH, draw, prepare }, { width, height, bits }) => {
  const track = { samples: [], timescale: FPS * 1000, step: 1000, width, height };
  let last = -1;
  let err;
  let fail;
  const failed = new Promise((_, reject) => { fail = reject; });
  failed.catch(() => {});
  const onError = e => {
    err ??= e;
    fail(e);
  };
  const encoder = new VideoEncoder({
    error: onError,
    output: (chunk, meta) => {
      if (chunk.timestamp <= last) {
        onError(new Error('Frames came back out of order'));
        return;
      }
      last = chunk.timestamp;
      if (meta?.decoderConfig?.description) {
        track.config = new Uint8Array(meta.decoderConfig.description);
        track.space = meta.decoderConfig.colorSpace;
      }
      track.samples.push({ data: bytes(chunk), key: chunk.type === 'key' });
    },
  });
  try {
    encoder.configure({ codec: 'avc1.640028', width, height, framerate: FPS, bitrate: bits, latencyMode: 'quality', avc: { format: 'avc' } });
    const canvas = new OffscreenCanvas(1920, 1080);
    const context = canvas.getContext('2d');
    const sized = new OffscreenCanvas(width, height);
    const print = sized.getContext('2d');
    print.imageSmoothingQuality = 'high';
    for (let i = 0; i < LENGTH * FPS; i++) {
      if (err) throw err;
      await prepare?.(i / FPS);
      draw(context, i / FPS);
      print.drawImage(canvas, 0, 0, width, height);
      const frame = new VideoFrame(sized, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      encoder.encode(frame, { keyFrame: i % 48 === 0 });
      frame.close();
      while (encoder.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 4));
    }
    await Promise.race([encoder.flush(), failed]);
  } finally {
    if (encoder.state !== 'closed') encoder.close();
  }
  const matrix = { bt709: 1, smpte170m: 6, bt470bg: 5 }[track.space?.matrix] ?? 1;
  const primaries = { bt709: 1, smpte170m: 6, bt470bg: 5 }[track.space?.primaries] ?? 1;
  const transfer = { bt709: 1, smpte170m: 6, 'iec61966-2-1': 13 }[track.space?.transfer] ?? 1;
  track.color = [primaries, transfer, matrix];
  return track;
};

/** What a film sounds like, from beginning to end. */
export const listen = async (film, theme) => {
  const response = await fetch(theme);
  if (!response.ok) throw new Error(`${theme}: ${response.status}`);
  const offline = new OfflineAudioContext(2, RATE * film.LENGTH, RATE);
  const source = offline.createBufferSource();
  source.buffer = await film.sound(await offline.decodeAudioData(await response.arrayBuffer()));
  source.connect(offline.destination);
  source.start();
  return offline.startRendering();
};

const audio = async sound => {
  const track = { samples: [], timescale: RATE, step: 1024, rate: RATE, channels: 2, skip: 0 };
  let err;
  let fail;
  const failed = new Promise((_, reject) => { fail = reject; });
  failed.catch(() => {});
  const onError = e => {
    err ??= e;
    fail(e);
  };
  const encoder = new AudioEncoder({
    error: onError,
    output: (chunk, meta) => {
      if (meta?.decoderConfig?.description) track.config = new Uint8Array(meta.decoderConfig.description);
      track.samples.push({ data: bytes(chunk), key: true });
    },
  });
  try {
    encoder.configure({ codec: 'mp4a.40.2', sampleRate: RATE, numberOfChannels: 2, bitrate: 192000 });
    for (let at = 0; at < sound.length; at += 1024) {
      if (err) throw err;
      const frames = Math.min(1024, sound.length - at);
      const data = new Float32Array(frames * 2);
      for (let ch = 0; ch < 2; ch++) data.set(sound.getChannelData(ch).subarray(at, at + frames), ch * frames);
      const chunk = new AudioData({ format: 'f32-planar', sampleRate: RATE, numberOfFrames: frames, numberOfChannels: 2, timestamp: Math.round((at * 1e6) / RATE), data });
      encoder.encode(chunk);
      chunk.close();
    }
    await Promise.race([encoder.flush(), failed]);
  } finally {
    if (encoder.state !== 'closed') encoder.close();
  }
  return track;
};

export const encode = async (film, theme, size) => {
  const sound = await audio(await listen(film, theme));
  const picture = await video(film, size);
  return mux([picture, sound]);
};

// ---- A long film in parts, drawn side by side in pages of their own and joined at the end.

/** Frames `from` up to `to`, drawn once and packed at every size. Each part starts on a key frame. */
export const encodePart = async ({ draw, prepare }, sizes, from, to) => {
  const canvas = new OffscreenCanvas(1920, 1080);
  const context = canvas.getContext('2d');
  let broken;
  const prints = sizes.map(({ width, height, bits }) => {
    const sized = new OffscreenCanvas(width, height);
    const print = sized.getContext('2d');
    print.imageSmoothingQuality = 'high';
    const track = { samples: [], width, height };
    const encoder = new VideoEncoder({
      error: e => { broken ??= e; },
      output: (chunk, meta) => {
        if (meta?.decoderConfig?.description) {
          track.config = new Uint8Array(meta.decoderConfig.description);
          track.space = meta.decoderConfig.colorSpace;
        }
        track.samples.push({ data: bytes(chunk), key: chunk.type === 'key', at: chunk.timestamp });
      },
    });
    encoder.configure({ codec: 'avc1.640028', width, height, framerate: FPS, bitrate: bits, latencyMode: 'quality', avc: { format: 'avc' } });
    return { sized, print, track, encoder };
  });
  for (let i = from; i < to; i++) {
    if ((i - from) % 480 === 0) console.debug(`frame ${i} of ${from} to ${to}`);
    await prepare?.(i / FPS);
    draw(context, i / FPS);
    for (const { sized, print, encoder } of prints) {
      print.drawImage(canvas, 0, 0, sized.width, sized.height);
      const frame = new VideoFrame(sized, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      encoder.encode(frame, { keyFrame: (i - from) % 48 === 0 });
      frame.close();
      while (encoder.encodeQueueSize > 8 && !broken) await new Promise(r => setTimeout(r, 4));
    }
    if (broken) throw broken;
  }
  return Promise.all(prints.map(async ({ encoder, track }) => {
    await encoder.flush();
    encoder.close();
    if (track.samples.length !== to - from) throw new Error(`${track.samples.length} frames came back of ${to - from}`);
    if (track.samples.some((s, i) => i && s.at <= track.samples[i - 1].at)) throw new Error('Frames came back out of order');
    const space = track.space ?? {};
    const about = {
      width: track.width, height: track.height, config: [...track.config],
      color: [{ bt709: 1, smpte170m: 6, bt470bg: 5 }[space.primaries] ?? 1, { bt709: 1, smpte170m: 6, 'iec61966-2-1': 13 }[space.transfer] ?? 1, { bt709: 1, smpte170m: 6, bt470bg: 5 }[space.matrix] ?? 1],
      samples: track.samples.map(({ data, key }) => [data.length, key]),
    };
    return { about, data: new Blob(track.samples.map(s => s.data)) };
  }));
};

/** Pack the film's sound, ready to send. */
export const packSound = async (film, theme) => {
  const { samples, ...track } = await audio(await listen(film, theme));
  return { about: { ...track, config: [...track.config], samples: samples.map(({ data, key }) => [data.length, key]) }, data: new Blob(samples.map(s => s.data)) };
};

const unpack = ({ about, data }) => {
  let at = 0;
  return about.samples.map(([size, key]) => ({ key, data: data.subarray(at, (at += size)) }));
};
/** Put the parts of one size end to end, with the sound. This runs in Node, where there is room for it. */
export const join = (parts, sound) => {
  const [{ about }] = parts;
  if (parts.some(p => String(p.about.config) !== String(about.config))) throw new Error('The parts were packed differently');
  return mux([
    { ...about, samples: parts.flatMap(unpack), timescale: FPS * 1000, step: 1000 },
    { ...sound.about, samples: unpack(sound) },
  ]);
};
