// Prints each overlap in a paath timing file with its neighbours, and whether it sits at a 20 s model chunk edge or a
// line boundary. usage: node overlaps.cjs <file.json>...
const fs = require('fs');
for (const f of process.argv.slice(2)) {
  const j = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
  const flat = [];
  j.sequence.forEach((l, li) => l.words.forEach((w, wi) => { if (w.end > w.start) flat.push({ ...w, li, wi }); }));
  for (let k = 1; k < flat.length; k++) {
    const p = flat[k - 1], w = flat[k];
    if (w.start < p.end - 0.05) {
      const edge = [p.start, p.end, w.start, w.end].some((t) => Math.abs(t / 20 - Math.round(t / 20)) * 20 < 1.5);
      console.log(`${f.split(/[\\/]/).pop()} line ${w.li + 1}: ${flat.slice(k - 2, k + 2).map((x) => `${x.w}[${x.start.toFixed(2)}-${x.end.toFixed(2)} ${x.conf.toFixed(2)}${x.sung === false ? ' unsung' : ''}]`).join(' ')}  overlap ${(p.end - w.start).toFixed(2)}s${edge ? ' NEAR 20s CHUNK EDGE' : ''}${p.li !== w.li ? ' ACROSS LINES' : ''}`);
    }
  }
}
