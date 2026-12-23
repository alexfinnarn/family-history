// The smallest MP4 writer that will do: one H.264 track, one AAC track, index at the front.
const text = s => [...s].map(ch => ch.charCodeAt(0));
const u16 = n => [(n >> 8) & 255, n & 255];
const u32 = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const zeros = n => new Array(n).fill(0);
const box = (name, ...parts) => {
  const body = parts.flat();
  return [...u32(body.length + 8), ...text(name), ...body];
};
const full = (name, version, flags, ...parts) => box(name, [version, 0, 0, flags], ...parts);
const MATRIX = [0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].flatMap(u32);
const MOVIE = 1000;

/** A track is { samples: [{ data, key }], timescale, step, skip, config, width, height, rate, channels, color }. */
export const mux = tracks => {
  // One chunk of each track per second, side by side, so a player can stream it.
  const chunks = [];
  tracks.forEach((track, n) => {
    track.chunks = [];
    const per = Math.round(track.timescale / track.step);
    for (let i = 0; i < track.samples.length; i += per) {
      const chunk = { n, second: i / per, samples: track.samples.slice(i, i + per) };
      track.chunks.push(chunk);
      chunks.push(chunk);
    }
  });
  chunks.sort((a, b) => a.second - b.second || a.n - b.n);

  const entry = track =>
    track.width
      ? box('avc1', zeros(6), u16(1), zeros(16), u16(track.width), u16(track.height), u32(0x480000), u32(0x480000), u32(0), u16(1), zeros(32), u16(24), [255, 255],
          box('avcC', [...track.config]),
          box('colr', text('nclx'), u16(track.color[0]), u16(track.color[1]), u16(track.color[2]), [0]))
      : box('mp4a', zeros(6), u16(1), zeros(8), u16(track.channels), u16(16), zeros(4), u32(track.rate * 65536),
          full('esds', 0, 0, [3, 23 + track.config.length, 0, 2, 0, 4, 15 + track.config.length, 0x40, 0x15, 0, 0, 0], u32(192000), u32(192000), [5, track.config.length, ...track.config], [6, 1, 2]));

  const trak = (track, n) => {
    const { samples, timescale, step, skip = 0 } = track;
    const media = samples.length * step;
    const shown = Math.round(((media - skip) / timescale) * MOVIE);
    const video = !!track.width;
    const keys = samples.flatMap((s, i) => (s.key ? [i + 1] : []));
    return box('trak',
      full('tkhd', 0, 3, zeros(8), u32(n + 1), zeros(4), u32(shown), zeros(8), u16(0), u16(0), u16(video ? 0 : 0x100), u16(0), MATRIX, u32((track.width ?? 0) * 65536), u32((track.height ?? 0) * 65536)),
      box('edts', full('elst', 0, 0, u32(1), u32(shown), u32(skip), u16(1), u16(0))),
      box('mdia',
        full('mdhd', 0, 0, zeros(8), u32(timescale), u32(media), u16(0x55c4), u16(0)),
        full('hdlr', 0, 0, zeros(4), text(video ? 'vide' : 'soun'), zeros(12), [0]),
        box('minf',
          video ? full('vmhd', 0, 1, zeros(8)) : full('smhd', 0, 0, zeros(4)),
          box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))),
          box('stbl',
            full('stsd', 0, 0, u32(1), entry(track)),
            full('stts', 0, 0, u32(1), u32(samples.length), u32(step)),
            video ? full('stss', 0, 0, u32(keys.length), keys.flatMap(u32)) : [],
            full('stsc', 0, 0, u32(track.chunks.length), track.chunks.flatMap((c, i) => [...u32(i + 1), ...u32(c.samples.length), ...u32(1)])),
            full('stsz', 0, 0, u32(0), u32(samples.length), samples.flatMap(s => u32(s.data.length))),
            full('stco', 0, 0, u32(track.chunks.length), track.chunks.flatMap(c => u32(c.offset ?? 0)))))));
  };
  const longest = Math.max(...tracks.map(t => Math.round(((t.samples.length * t.step - (t.skip ?? 0)) / t.timescale) * MOVIE)));
  const moov = () =>
    box('moov', full('mvhd', 0, 0, zeros(8), u32(MOVIE), u32(longest), u32(0x10000), u16(0x100), zeros(10), MATRIX, zeros(24), u32(tracks.length + 1)), ...tracks.map(trak));

  const ftyp = box('ftyp', text('isom'), u32(512), text('isomiso2avc1mp41'));
  let offset = ftyp.length + moov().length + 8;
  const start = offset;
  for (const chunk of chunks) {
    chunk.offset = offset;
    offset += chunk.samples.reduce((sum, s) => sum + s.data.length, 0);
  }
  const file = new Uint8Array(offset);
  file.set([...ftyp, ...moov(), ...u32(offset - start + 8), ...text('mdat')], 0);
  let at = start;
  for (const chunk of chunks) for (const { data } of chunk.samples) { file.set(data, at); at += data.length; }
  return file;
};
