// node one.mjs <repo> <path> [lang]: go through one playing page and print where it stands.
import { bundle } from './build.mjs'; import { open } from './run.mjs'; import { textOf } from './layout.mjs'; import { goThrough, forward, press, buttons } from './walk.mjs';
const root = process.argv[2], file = await bundle(root), lang = process.argv[4] ?? 'en';
const p0 = await open({ root, file, path: '/harmonium', age: 'adults' }); const ids = p0.exports.harmCourse.courseFor(true).map((s) => s.id); await p0.close();
const p = await open({ root, file, lang, path: process.argv[3], age: process.argv[5] ?? 'adults', storage: { 'sangat-saathi:harmonium:v1': { v: 1, reached: 10, passed: [], pieces: {}, steps: ids, days: [], settings: {} }, 'sangat-saathi:harmonium:tutor:v1': { v: 1, reached: 15, best: {}, weak: { notes: { 4: { n: 3, at: '2026-12-26' } } } } } });
const show = (h) => console.log(h, p.tree().map(textOf).join(' | ').slice(0, 1500), '\n BUTTONS', buttons(p).map((b) => (b.disabled ? '(off) ' : '') + b.name).join(' / '));
show('START'); const start = forward(p, ['Start', 'Start practice']); if (start) await press(p, start, 4500);
const r = await goThrough(p, { hold: 200, max: 700, table: [], until: (q) => !!forward(q, ['Play again', 'Play this level again', 'Try again', 'Next: level {n}, {title}']) });
console.log(r.ok, r.why, r.log.length, r.log.slice(-8).join(', ')); show('END'); console.log(p.errors); process.exit(0);
