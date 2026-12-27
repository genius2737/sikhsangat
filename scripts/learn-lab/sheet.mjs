// node sheet.mjs out.png cols a.png b.png ... : pictures side by side, each scaled to the same width (label = file name)
import { createCanvas, loadImage } from '@napi-rs/canvas'; import fs from 'node:fs'; import path from 'node:path';
const [out, cols, ...files] = process.argv.slice(2); const W = 390, G = 24, H = 34; const im = await Promise.all(files.map(async (f) => { const [p, label] = f.split('='); return { i: await loadImage(p), label: label ?? path.basename(p, '.png') }; }));
const n = +cols, rows = []; for (let k = 0; k < im.length; k += n) rows.push(im.slice(k, k + n)); const hs = rows.map((r) => Math.max(...r.map(({ i }) => (i.height * W) / i.width)) + H + G);
const c = createCanvas(n * (W + G) + G, hs.reduce((a, b) => a + b, G)), g = c.getContext('2d'); g.fillStyle = '#d8d3c8'; g.fillRect(0, 0, c.width, c.height); let y = G;
rows.forEach((r, k) => { r.forEach(({ i, label }, j) => { const x = G + j * (W + G); g.fillStyle = '#222'; g.font = '20px sans-serif'; g.fillText(label, x, y + 20); g.drawImage(i, x, y + H, W, (i.height * W) / i.width); }); y += hs[k]; }); fs.writeFileSync(out, c.toBuffer('image/png'));
