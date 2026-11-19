// Draws the TV app icons (our own simple design: a marigold ring and a cream centre on navy) as PNG files, with no
// image tools: node tv/scripts/make-icons.js  ->  tv/app/icon-80.png, icon-130.png, icon-512.png
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xFFFFFFFF; for (const b of buf) c = crcTable[(c ^ b) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const NAVY = hex('#12303F'), MARIGOLD = hex('#F2B134'), CREAM = hex('#F5EFE4');
function png(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const c = (size - 1) / 2, rOuter = size * 0.36, rInner = size * 0.27, rDot = size * 0.13, corner = size * 0.18;
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      // 4x4 samples per pixel for smooth edges
      let acc = [0, 0, 0, 0];
      for (let sy = 0; sy < 4; sy++) for (let sx = 0; sx < 4; sx++) {
        const px = x + (sx + 0.5) / 4 - 0.5, py = y + (sy + 0.5) / 4 - 0.5;
        const dx = Math.max(0, Math.abs(px - c) - (c - corner)), dy = Math.max(0, Math.abs(py - c) - (c - corner));
        if (Math.hypot(dx, dy) > corner) continue; // outside the rounded square: transparent
        const d = Math.hypot(px - c, py - c);
        const col = d <= rDot ? CREAM : d <= rOuter && d >= rInner ? MARIGOLD : NAVY;
        acc = [acc[0] + col[0], acc[1] + col[1], acc[2] + col[2], acc[3] + 255];
      }
      const o = y * (size * 4 + 1) + 1 + x * 4, n = acc[3] / 255;
      raw[o] = n ? Math.round(acc[0] / n) : 0; raw[o + 1] = n ? Math.round(acc[1] / n) : 0; raw[o + 2] = n ? Math.round(acc[2] / n) : 0; raw[o + 3] = Math.round(acc[3] / 16);
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
for (const s of [80, 130, 512]) fs.writeFileSync(path.join(__dirname, '..', 'app', `icon-${s}.png`), png(s));
console.log('icons written');
