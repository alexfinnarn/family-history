// Redraw the dedication photograph as line engraving: ink lines that swell where the photo is dark.
//
//   node web/trailer/engrave.mjs
//
// Nothing in the picture moves. Each layer of lines only reads how dark the photo is there.
import sharp from 'sharp';

const IN = 'web/trailer/man-with-no-name.jpg';
const OUT = 'web/trailer/man-with-no-name-engraved.png';
const BOX = { left: 330, top: 0, width: 1010, height: 900 };
const SCALE = 2;
const W = BOX.width * SCALE;
const H = BOX.height * SCALE;

// The hat, face and shoulders, traced in the photo's own pixels, so the doorway drops away.
const OUTLINE = '358,262 375,235 430,222 520,222 600,238 607,200 606,60 625,-20 1085,-20 1100,60 1097,180 1090,262 1200,282 1290,300 1320,330 1302,362 1240,390 1150,394 1118,385 1118,440 1102,472 1085,500 1080,560 1040,588 1025,640 1003,700 996,765 1040,770 1066,808 1082,850 1150,886 1175,920 450,920 465,875 530,825 600,788 622,778 628,720 624,640 602,590 597,555 568,535 563,470 556,420 543,380 546,338 500,335 430,316 372,290';

const grey = blur => {
  const image = sharp(IN).extract(BOX).greyscale().resize(W, H, { kernel: 'cubic' });
  return (blur ? image.blur(blur) : image).toColourspace('b-w').raw().toBuffer();
};
const mask = await sharp(
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${BOX.left} ${BOX.top} ${BOX.width} ${BOX.height}"><rect x="0" y="-50" width="2000" height="1000" fill="#000"/><polygon points="${OUTLINE}" fill="#fff"/></svg>`),
).blur(15).greyscale().toColourspace('b-w').raw().toBuffer();

const [fine, soft, form] = await Promise.all([grey(1.5), grey(14), grey(26)]);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Ink from one set of parallel lines. `dark` runs 0 to 1 and sets how thick they are. */
const lines = (across, period, dark) => {
  const f = across / period;
  const distance = Math.abs(f - Math.floor(f) - 0.5) * period;
  const half = (dark * period) / 2;
  return half < 0.35 ? 0 : 1 - smooth(half - 0.8, half + 0.8, distance);
};

const out = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const inside = mask[i] / 255;
    // Sharpen against the surroundings, so eyes, whiskers and the hat band read as drawn.
    const tone = clamp(Math.pow(clamp((fine[i] + 1.1 * (fine[i] - soft[i])) / 205), 0.72));
    const dark = 1 - tone;
    // Lines bend over the form the way an engraver's do, following light and shade.
    const bend = form[i] * 0.42;
    const a = lines(y + bend + 0.00006 * (x - W / 2) ** 2, 10, clamp(0.08 + dark * 1.02));
    const b = lines(x * 0.8 + y * 0.6 - bend, 11, clamp((dark - 0.42) * 1.35));
    const c = lines(x * 0.8 - y * 0.6 + bend, 11, clamp((dark - 0.66) * 1.7));
    const ink = 1 - (1 - a) * (1 - b) * (1 - c);
    out[i * 4] = 24; out[i * 4 + 1] = 16; out[i * 4 + 2] = 12;
    out[i * 4 + 3] = Math.round(255 * ink * smooth(0.46, 0.54, inside));
  }
}
await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toFile(OUT);
console.log(`${OUT}: ${W} × ${H}`);
