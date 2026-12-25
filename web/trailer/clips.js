// Reads a clip's frames one at a time, and gives back the same one every time it is asked. A video
// element can land a frame early or late when it seeks, so this unpacks the MP4 and decodes it itself.

/** The boxes inside part of a file: [name, where its contents start, where they end]. */
const boxes = (view, from, to) => {
  const list = [];
  for (let at = from; at + 8 <= to;) {
    let size = view.getUint32(at);
    let head = 8;
    if (size === 1) {
      size = Number(view.getBigUint64(at + 8));
      head = 16;
    } else if (size === 0) size = to - at;
    if (size < head) break;
    list.push([String.fromCharCode(...[4, 5, 6, 7].map(i => view.getUint8(at + i))), at + head, at + size]);
    at += size;
  }
  return list;
};

/** The picture track of an MP4: how to decode it, and every frame in the order they are stored. */
const unpack = buffer => {
  const view = new DataView(buffer);
  const inside = ([, from, to], name) => boxes(view, from, to).filter(([n]) => n === name);
  const [moov] = boxes(view, 0, buffer.byteLength).filter(([n]) => n === 'moov');
  const trak = inside(moov, 'trak').find(t => {
    const [, hdlr] = inside(inside(t, 'mdia')[0], 'hdlr')[0];
    return view.getUint32(hdlr + 8) === 0x76696465; // "vide"
  });
  const [mdia] = inside(trak, 'mdia');
  const [, mdhd] = inside(mdia, 'mdhd')[0];
  const timescale = view.getUint32(mdhd + (view.getUint8(mdhd) ? 20 : 12));
  const [stbl] = inside(inside(mdia, 'minf')[0], 'stbl');
  const table = name => inside(stbl, name)[0]?.[1];
  const rows = (name, width) => {
    const at = table(name);
    if (at === undefined) return [];
    return Array.from({ length: view.getUint32(at + 4) }, (_, i) => Array.from({ length: width }, (_, k) => view.getUint32(at + 8 + (i * width + k) * 4)));
  };

  const [, stsd, end] = inside(stbl, 'stsd')[0];
  const [avc1] = boxes(view, stsd + 8, end);
  if (avc1[0] !== 'avc1') throw new Error(`Can’t read ${avc1[0]} pictures`);
  const [, avcC, avcCEnd] = boxes(view, avc1[1] + 78, avc1[2]).find(([n]) => n === 'avcC');
  const description = new Uint8Array(buffer, avcC, avcCEnd - avcC);
  const codec = `avc1.${[1, 2, 3].map(i => description[i].toString(16).padStart(2, '0')).join('')}`;

  const stsz = table('stsz');
  const same = view.getUint32(stsz + 4);
  const sizes = Array.from({ length: view.getUint32(stsz + 8) }, (_, i) => same || view.getUint32(stsz + 12 + i * 4));
  const co64 = table('co64');
  const chunks = co64 === undefined
    ? rows('stco', 1).flat()
    : Array.from({ length: view.getUint32(co64 + 4) }, (_, i) => Number(view.getBigUint64(co64 + 8 + i * 8)));
  const steps = rows('stts', 2).flatMap(([n, step]) => Array(n).fill(step));
  const late = rows('ctts', 2).flatMap(([n, by]) => Array(n).fill(by | 0));
  const keys = new Set(rows('stss', 1).flat());

  const frames = [];
  const runs = rows('stsc', 3);
  let time = 0;
  chunks.forEach((offset, i) => {
    const [, per] = runs.findLast(([first]) => i + 1 >= first);
    for (let k = 0, at = offset; k < per && frames.length < sizes.length; k++) {
      const n = frames.length;
      frames.push({ at, size: sizes[n], shown: time + (late[n] ?? 0), key: !keys.size || keys.has(n + 1) });
      at += sizes[n];
      time += steps[n];
    }
  });
  // Count from the first frame shown, whatever the file says about it.
  const first = Math.min(...frames.map(f => f.shown));
  for (const f of frames) f.shown = Math.round(((f.shown - first) / timescale) * 1e6);
  return { codec, description, frames };
};

export const openClip = async url => {
  const response = await fetch(url);
  if (!response.ok) return undefined;
  const buffer = await response.arrayBuffer();
  const { codec, description, frames } = unpack(buffer);
  const order = frames.map(f => f.shown).sort((a, b) => a - b);
  const length = (order.at(-1) + (order[1] - order[0])) / 1e6;

  let decoder;
  let fed = 0;
  let waiting = [];
  let shown;
  let broken;
  const stop = () => {
    for (const f of waiting) f.close();
    waiting = [];
    if (decoder && decoder.state !== 'closed') decoder.close();
    decoder = undefined;
    shown?.close();
    shown = undefined;
  };
  const start = target => {
    stop();
    fed = frames.findLastIndex(f => f.key && f.shown <= target);
    decoder = new VideoDecoder({ output: f => waiting.push(f), error: e => { broken = e; } });
    decoder.configure({ codec, description, hardwareAcceleration: 'prefer-software' });
  };

  /** The frame on screen `t` seconds in. Past the end, the last one holds. Close nothing: the clip does. */
  const at = async t => {
    const target = order[Math.max(0, order.findLastIndex(shownAt => shownAt <= t * 1e6 + 500))];
    if (shown?.timestamp === target) return shown;
    if (!decoder || decoder.state === 'closed' || (shown && shown.timestamp > target)) start(target);
    for (;;) {
      if (broken) throw broken;
      while (waiting.length && waiting[0].timestamp <= target) {
        shown?.close();
        shown = waiting.shift();
      }
      if (shown?.timestamp === target) return shown;
      if (fed < frames.length) {
        const f = frames[fed++];
        decoder.decode(new EncodedVideoChunk({ type: f.key ? 'key' : 'delta', timestamp: f.shown, data: new Uint8Array(buffer, f.at, f.size) }));
        while (decoder.decodeQueueSize > 2) await new Promise(r => setTimeout(r, 1));
        if (fed === frames.length) await decoder.flush();
      } else await new Promise(r => setTimeout(r, 1));
    }
  };
  return { url, length, at, stop };
};
