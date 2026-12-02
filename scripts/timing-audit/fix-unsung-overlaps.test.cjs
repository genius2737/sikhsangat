// node scripts/timing-audit/fix-unsung-overlaps.test.cjs
'use strict';
const assert = require('assert');
const { fixFile } = require('./fix-unsung-overlaps.cjs');
let n = 0;
const ok = (name, fn) => { fn(); n++; console.log('ok  : ' + name); };
const w = (s, e, sung, name = 'x') => ({ w: name, start: s, end: e, conf: sung ? -0.5 : -5, sung });

ok('an unheard word that starts before a heard one ends is moved into the gap; heard words stay', () => {
  const j = { sequence: [{ words: [w(10, 10.4, true, 'a'), w(10.2, 10.6, false, 'b'), w(10.7, 11, true, 'c')] }] };
  const r = fixFile(j);
  const [a, b, c] = j.sequence[0].words;
  assert.deepEqual([a.start, a.end, c.start, c.end], [10, 10.4, 10.7, 11]);
  assert(b.start >= a.end && b.end <= c.start && b.end > b.start, JSON.stringify(b));
  assert.equal(r.changes.length, 1);
});
ok('a run of unheard words out of order keeps its order and fits between its heard neighbours', () => {
  const j = { sequence: [{ words: [w(1, 1.2, true), w(1.5, 1.7, false, 'p'), w(1.3, 1.4, false, 'q'), w(1.45, 1.6, false, 'r')] }, { words: [w(2, 2.3, true)] }] };
  fixFile(j);
  const all = j.sequence.flatMap((l) => l.words);
  for (let k = 1; k < all.length; k++) assert(all[k].start >= all[k - 1].end - 1e-9, `${k}: ${JSON.stringify(all)}`);
  assert.deepEqual(all.slice(1, 4).map((x) => x.w), ['p', 'q', 'r']);
});
ok('a file with no overlap is not changed', () => {
  const j = { sequence: [{ words: [w(1, 1.2, true), w(1.3, 1.4, false), w(1.5, 1.7, true)] }] };
  const before = JSON.stringify(j);
  assert.equal(fixFile(j).changes.length, 0);
  assert.equal(JSON.stringify(j), before);
});
ok('verse markers (zero length) are left alone', () => {
  const j = { sequence: [{ words: [w(1, 1.2, true), w(1.1, 1.3, false), { w: '॥', start: 1.05, end: 1.05 }, w(1.5, 1.7, true)] }] };
  fixFile(j);
  assert.deepEqual([j.sequence[0].words[2].start, j.sequence[0].words[2].end], [1.05, 1.05]);
});
ok('a run with no room at one frame a word is reported, not squeezed', () => {
  const j = { sequence: [{ words: [w(1, 1.2, true), w(1.1, 1.3, false), w(1.15, 1.25, false), w(1.21, 1.5, true)] }] };
  const r = fixFile(j);
  assert.equal(r.unfixable.length, 1);
  assert.equal(r.changes.length, 0);
});
ok('tiny unheard words held at one frame still fit before the next heard word (C-3 review case)', () => {
  const j = { sequence: [{ words: [w(1, 1.5, true, 'A'), w(1.2, 2.2, false, 'p'), w(1.3, 1.31, false, 'q'), w(1.4, 1.41, false, 'r'), w(1.45, 1.46, false, 's'), w(1.6, 2, true, 'B')] }] };
  fixFile(j);
  const ws = j.sequence[0].words;
  const B = ws[5];
  for (const x of ws.slice(1, 5)) assert(x.end <= B.start + 1e-9 && x.start >= 1.5 - 1e-9, JSON.stringify(x));
  for (let k = 1; k < ws.length; k++) assert(ws[k].start >= ws[k - 1].end - 0.006, `${k}: ${JSON.stringify(ws)}`);
});
console.log(`${n} fix-unsung-overlaps tests passed`);
