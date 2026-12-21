// backend/singwords.js: a sing phrases file is checked before the app sees it.
const assert = require('node:assert/strict');
const W = require('./singwords');
let n = 0;
const ok = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };
const good = () => ({ id: 'de2f62b5bd3d', kind: 'sing-words', version: 2, deployable: 'yes',
  lines: [{ id: 5, gur: 'ਤੂੰ ਸਾਗਰੋ ਰਤਨਾਗਰੋ ॥' }, { id: 900, gur: 'ਹਮ ਮੈਲੇ ਤੁਮ ਊਜਲ ਕਰਤੇ ॥' }],
  phrases: [
    { line_id: 900, from: 0, words: [{ w: 'ਹਮ', start: 3, end: 3.5, score: 0.6 }] },
    { line_id: 5, from: 0, words: [{ w: 'ਤੂੰ', start: 10.1, end: 10.8, score: 0.7 }, { w: 'ਸਾਗਰੋ', start: 10.9, end: 12, score: 0.6 }] },
    { line_id: 5, from: 0, words: [{ w: 'ਤੂੰ', start: 12.5, end: 13 }] },
  ] });
ok('a good file passes: phrases in order, repeats and an opening line kept', () => {
  const r = W.checkWords(good(), 'de2f62b5bd3d');
  assert.equal(r.phrases.length, 3);
  assert.equal(r.phrases[1].start, 10.1);
  assert.equal(r.phrases[2].words[0].score, null);
  assert.ok(W.servableWords(r));
});
ok('wrong kind, id or version is refused', () => {
  assert.throws(() => W.checkWords({ ...good(), kind: 'sing-pitch' }, 'de2f62b5bd3d'), /kind/);
  assert.throws(() => W.checkWords(good(), '000000000000'), /id must/);
  assert.throws(() => W.checkWords({ ...good(), version: 1 }, 'de2f62b5bd3d'), /version/);
});
ok('a phrase of an unknown line, words out of order or an empty word is refused', () => {
  const a = good(); a.phrases[0].line_id = 1;
  assert.throws(() => W.checkWords(a, 'de2f62b5bd3d'), /one of lines/);
  const b = good(); b.phrases[2].words[0].start = 10;
  assert.throws(() => W.checkWords(b, 'de2f62b5bd3d'), /before the word before/);
  const c = good(); c.phrases[1].words[0].w = ' ';
  assert.throws(() => W.checkWords(c, 'de2f62b5bd3d'), /w must be/);
});
ok('a file marked not deployable is not served', () => {
  assert.equal(W.servableWords(W.checkWords({ ...good(), deployable: 'no' }, 'de2f62b5bd3d')), false);
});
console.log(`${n} sing phrase tests passed`);
