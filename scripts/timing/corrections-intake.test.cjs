const assert = require('node:assert/strict');
const { intake } = require('./corrections-intake.cjs');
// Placeholder word text only, not Gurbani.
const w = (k, verdict, ms, start, me) => ({ k, line: 0, word: k, w: 'w' + k, model_start: ms, model_end: me === undefined ? ms + 1 : me, start, verdict });
const ex = (items) => ({ format: 'timing-corrections', version: 1, items });

assert.throws(() => intake({ format: 'other' }));

const r = intake(ex([
  { item: 'a', track: 't', kind: 'kirtan', checked: false, checked_until: 0, words: [w(0, 'ok', 1, 1)] },
  { item: 'b', track: 't', kind: 'kirtan', checked: true, checked_until: 10, offset: 0, duration: 20, words: [
    w(0, 'ok', 1, 1), w(1, 'moved', 2, 2.5), w(2, 'wrong', 3, 3), w(3, 'ok', null, null, null), w(4, 'ok', 12, 12)] },
  { item: 'c', track: 't', kind: 'paath', checked: true, checked_until: 0, words: [w(0, 'ok', 5, 5), w(1, 'ok', 4, 4)] },
  { item: 'd', track: 't', kind: 'paath', checked: true, checked_until: 0, words: [w(0, 'wrong', 5, 5)] },
]));
assert.equal(r.accepted.length, 1);
const b = r.accepted[0];
assert.deepEqual(b.words.map((x) => [x.k, x.start, x.moved]), [[0, 1, false], [1, 2.5, true]]);
assert.equal(b.wrong.length, 1);
assert.equal(b.skipped, 2, 'a word with no time and a word after checked_until are never given a time');
assert.deepEqual(r.refused.map((x) => x.item), ['a', 'c', 'd']);
console.log('corrections intake: ok');
