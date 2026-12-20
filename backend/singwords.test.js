// backend/singwords.js: a word timing file is checked before the app sees it.
const assert = require('node:assert/strict');
const W = require('./singwords');
let n = 0;
const ok = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };
const good = () => ({ id: 'de2f62b5bd3d', kind: 'sing-words', version: 1, deployable: 'yes', segments: [
  { line_id: 5, start: 10, end: 14, words: [{ w: 'ਤੂੰ', start: 10.1, end: 10.8, score: 0.7 }, { w: 'ਸਾਗਰੋ', start: 10.9, end: 12, score: 0.6 }] },
  { line_id: 6, start: 20, end: 23 },
] });
ok('a good file passes, words kept in order, a line without words kept', () => {
  const r = W.checkWords(good(), 'de2f62b5bd3d');
  assert.equal(r.segments[0].words.length, 2);
  assert.equal(r.segments[1].words, undefined);
  assert.ok(W.servableWords(r));
});
ok('wrong kind, id or version is refused', () => {
  assert.throws(() => W.checkWords({ ...good(), kind: 'sing-pitch' }, 'de2f62b5bd3d'), /kind/);
  assert.throws(() => W.checkWords(good(), '000000000000'), /id must/);
  assert.throws(() => W.checkWords({ ...good(), version: 2 }, 'de2f62b5bd3d'), /version/);
});
ok('words out of order, outside their line, or empty are refused', () => {
  const a = good(); a.segments[0].words[1].start = 10;
  assert.throws(() => W.checkWords(a, 'de2f62b5bd3d'), /before the word before/);
  const b = good(); b.segments[0].words[1].end = 30;
  assert.throws(() => W.checkWords(b, 'de2f62b5bd3d'), /inside its line/);
  const c = good(); c.segments[0].words[0].w = ' ';
  assert.throws(() => W.checkWords(c, 'de2f62b5bd3d'), /w must be/);
});
ok('a file marked not deployable is not served', () => {
  assert.equal(W.servableWords(W.checkWords({ ...good(), deployable: 'no' }, 'de2f62b5bd3d')), false);
});
console.log(`${n} sing word tests passed`);
