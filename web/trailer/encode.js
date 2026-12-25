// Draws every frame of a film and packs it with its sound. Runs inside Chrome, called by render.mjs.
import { mux } from './mp4.js';

const FPS = 24;
const RATE = 44100;

const bytes = chunk => {
  const data = new Uint8Array(chunk.byteLength);
  chunk.copyTo(data);
  return data;
};

const video = async ({ LENGTH, draw }, { width, height, bits }) => {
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
