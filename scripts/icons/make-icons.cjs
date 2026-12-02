#!/usr/bin/env node
// The app's icons (owner request v5, part 2.7): a plain, original mark, the same marigold ring and navy centre as the
// splash screen (assets/splash-icon.png), on warm paper. No sacred symbol, no lettering, no photo.
//   node scripts/icons/make-icons.cjs     writes assets/icon.png, assets/adaptive-icon.png, assets/favicon.png
// No image library: the shapes are drawn here (4 x 4 samples per pixel for smooth edges) and saved as PNG with zlib.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const PAPER = [0xf5, 0xef, 0xe4], NAVY = [0x12, 0x30, 0x3f], MARIGOLD = [0xf2, 0xb1, 0x34];
const OUT = path.join(__dirname, '..', '..', 'assets');

// rOuter, rInner: the ring and the centre, as a share of the image size. bg: null for a see-through background.
function draw(size, { rOuter, rInner, bg }) {
  const px = Buffer.alloc(size * size * 4);
  const c = size / 2, S = 4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let ring = 0, centre = 0;
      for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
        const dx = x + (sx + 0.5) / S - c, dy = y + (sy + 0.5) / S - c;
        const d = Math.sqrt(dx * dx + dy * dy) / size;
        if (d <= rInner) centre++; else if (d <= rOuter) ring++;
      }
      const n = S * S, a = (ring + centre) / n;
      const mix = (ch) => {
        const fg = ring + centre ? (MARIGOLD[ch] * ring + NAVY[ch] * centre) / (ring + centre) : 0;
        return bg ? Math.round(fg * a + bg[ch] * (1 - a)) : Math.round(fg);
      };
      const i = (y * size + x) * 4;
      px[i] = mix(0); px[i + 1] = mix(1); px[i + 2] = mix(2); px[i + 3] = bg ? 255 : Math.round(a * 255);
    }
  }
  return png(size, px);
}

function png(size, rgba) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4); }
  const crcTable = Array.from({ length: 256 }, (_, n) => { let k = n; for (let j = 0; j < 8; j++) k = k & 1 ? 0xedb88320 ^ (k >>> 1) : k >>> 1; return k >>> 0; });
  const crc = (b) => { let k = 0xffffffff; for (const v of b) k = crcTable[(k ^ v) & 0xff] ^ (k >>> 8); return (k ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// Store icon: full bleed paper, the ring at 58% of the width. Adaptive foreground: see-through, the ring inside
// Android's safe zone (the middle 66%: at most 0.33 from the centre), so no launcher mask cuts it.
const FILES = {
  'icon.png': () => draw(1024, { rOuter: 0.29, rInner: 0.175, bg: PAPER }),
  'adaptive-icon.png': () => draw(1024, { rOuter: 0.25, rInner: 0.15, bg: null }),
  'favicon.png': () => draw(48, { rOuter: 0.42, rInner: 0.25, bg: PAPER }),
};
if (require.main === module) {
  for (const [name, make] of Object.entries(FILES)) { fs.writeFileSync(path.join(OUT, name), make()); console.log('wrote assets/' + name); }
}
module.exports = { draw, FILES, PAPER, NAVY, MARIGOLD };
