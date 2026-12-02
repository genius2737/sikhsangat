#!/usr/bin/env node
// Paath word timings: removes overlaps made by words the model did not hear (sung: false), without moving any word it
// did hear. Writes corrected copies to --out; never changes the data folder (the owner copies them in, see
// docs/TIMING-TOLERANCES.md "Correcting the 11 failed paath files").
//
//   node scripts/timing-audit/fix-unsung-overlaps.cjs --data <DATA_DIR> --out <folder> [--id <track id>]...
//
// Why (C-3, 30 Nov 2026): all 11 paath files the audit fails have a word that starts before the previous one ends,
// and in every one of those pairs at least one word is unheard (confidence -1.7 to -9.6, below the -1.5 threshold).
// Running the model and the alignment again gives a byte-identical file (checked on c27bedba7cdf), so a rerun cannot
// fix them. An unheard word's time is not a measurement; the app never lights it (src/library/wordsync.ts). So each
// run of unheard words between two heard ones is laid out again, in order, inside the gap between those heard words,
// keeping their own lengths (shrunk only if the gap is too short). Heard words and verse markers are not touched.
// A run that cannot fit at one frame (0.02 s) a word is left as it was and reported.
'use strict';
const fs = require('fs');
const path = require('path');

const FRAME = 0.02;
const SLACK = 0.05; // the audit's order tolerance
const r2 = (x) => Math.round(x * 100) / 100;

function fixFile(j) {
  const flat = [];
  j.sequence.forEach((l) => l.words.forEach((w) => { if (w.end > w.start) flat.push(w); }));
  const changes = [];
  const unfixable = [];
  let i = 0;
  while (i < flat.length) {
    if (flat[i].sung === true) { i++; continue; }
    let k = i;
    while (k < flat.length && flat[k].sung !== true) k++;
    const run = flat.slice(i, k);
    const prev = flat[i - 1], next = flat[k];
    // Overlap anywhere in the run, or with the heard words either side?
    const seq = [prev, ...run, next].filter(Boolean);
    let bad = false;
    for (let q = 1; q < seq.length; q++) if (seq[q].start < seq[q - 1].end - SLACK) bad = true;
    if (bad) {
      const lo = prev ? prev.end : Math.min(...run.map((w) => w.start));
      const hi = next ? next.start : Math.max(...run.map((w) => w.end));
      const lens = run.map((w) => Math.max(FRAME, w.end - w.start));
      const room = hi - lo;
      if (room < FRAME * run.length) unfixable.push({ at: r2(lo), words: run.length, room: r2(room) });
      else {
        // Final lengths that fit: words shrunk below one frame are held at one frame and the rest shrink more (the
        // floor is applied before the fit, not after it: C-3 review).
        const fin = lens.slice();
        if (lens.reduce((a, b) => a + b, 0) > room) {
          const held = new Set();
          for (let pass = 0; pass < run.length + 1; pass++) {
            const free = lens.map((_, n) => n).filter((n) => !held.has(n));
            const s = (room - FRAME * held.size) / free.reduce((a, n) => a + lens[n], 0);
            let more = false;
            for (const n of free) { const v = lens[n] * s; if (v < FRAME) { held.add(n); more = true; } else fin[n] = v; }
            for (const n of held) fin[n] = FRAME;
            if (!more) break;
          }
        }
        const gap = Math.max(0, (room - fin.reduce((a, b) => a + b, 0)) / (run.length + 1));
        const before = run.map((w) => [w.start, w.end]);
        let t = lo + gap;
        run.forEach((w, n) => {
          w.start = r2(t);
          w.end = r2(Math.min(hi, t + fin[n]));
          if (w.end <= w.start) w.end = r2(w.start + FRAME);
          t += fin[n] + gap;
        });
        // Last guard: every word inside [lo, hi] and in order, or the run is put back and reported.
        const okRun = run.every((w, n) => w.start >= lo - 0.006 && w.end <= hi + 0.006 && (n === 0 || w.start >= run[n - 1].end - 0.006));
        if (!okRun) {
          run.forEach((w, n) => { [w.start, w.end] = before[n]; });
          unfixable.push({ at: r2(lo), words: run.length, room: r2(room) });
        } else run.forEach((w, n) => { if (before[n][0] !== w.start || before[n][1] !== w.end) changes.push({ w: w.w, from: before[n], to: [w.start, w.end] }); });
      }
    }
    i = k;
  }
  return { changes, unfixable };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const opt = (k) => { const n = args.indexOf(k); return n >= 0 ? args[n + 1] : undefined; };
  const data = opt('--data'), out = opt('--out');
  if (!data || !out) { console.error('usage: --data <DATA_DIR> --out <folder> [--id <id>]...'); process.exit(2); }
  if (path.resolve(out).toLowerCase().startsWith(path.resolve(data).toLowerCase())) { console.error('--out must be outside the data folder'); process.exit(2); }
  const ids = args.flatMap((a, n) => (args[n - 1] === '--id' ? [a] : []));
  const dir = path.join(data, 'wordsync');
  const files = ids.length ? ids.map((id) => id + '.json') : fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  fs.mkdirSync(path.join(out, 'wordsync'), { recursive: true });
  const log = [];
  for (const f of files) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8').replace(/^﻿/, ''));
    if (j.kind === 'kirtan') continue;
    const heard = JSON.stringify(j.sequence.map((l) => l.words.filter((w) => w.sung === true || !(w.end > w.start))));
    const { changes, unfixable } = fixFile(j);
    if (JSON.stringify(j.sequence.map((l) => l.words.filter((w) => w.sung === true || !(w.end > w.start)))) !== heard) throw new Error(f + ': a heard word or marker moved');
    if (!changes.length && !unfixable.length) continue;
    if (changes.length) {
      j.method = (j.method || '') + '; unheard words re-laid in order inside their gap (fix-unsung-overlaps, never lit)';
      fs.writeFileSync(path.join(out, 'wordsync', f), JSON.stringify(j, null, 1));
    }
    log.push({ id: f.replace('.json', ''), moved: changes.length, unfixable, changes });
    console.log(`${f}: ${changes.length} unheard words moved${unfixable.length ? `, ${unfixable.length} run(s) could not fit` : ''}`);
  }
  fs.writeFileSync(path.join(out, 'fix-log.json'), JSON.stringify(log, null, 1));
}

module.exports = { fixFile };
