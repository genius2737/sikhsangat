// Tests for word accuracy of practice takes (src/library/practiceScore.ts). Run: npm run test:practice-score
// Words are made-up Gurmukhi letters, not Gurbani.
import assert from 'node:assert/strict';
import * as P from './practiceScore.ts';

let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log(`ok  : ${name}`); };
const tm = {
  id: 't', text: 'x',
  lines: new Map([[1, { id: 1, gur: 'ਕਕਕਕ ਖਖਖਖ ਗਗਗਗ ॥' }], [2, { id: 2, gur: 'ਘਘਘਘ ਙਙ' }]]),
  sequence: [{ lineId: 1, start: 2, end: 6 }, { lineId: 2, start: 8, end: 12 }],
};

await test('wordsOf drops marks and numbers but keeps the letters', () => {
  assert.deepEqual(P.wordsOf('ਕਕਕਕ ਖਖਖਖ ॥੧॥'), ['ਕਕਕਕ', 'ਖਖਖਖ']);
});
await test('all words heard: 100', () => {
  const r = P.wordScore(tm, [{ occurrence: 0, text: 'ਕਕਕਕ ਖਖਖਖ ਗਗਗਗ' }, { occurrence: 1, text: 'ਘਘਘਘ ਙਙ' }], 0, 20);
  assert.equal(r.score, 100);
});
await test('a missed word is named, order is kept', () => {
  const r = P.wordScore(tm, [{ occurrence: 0, text: 'ਕਕਕਕ ਗਗਗਗ' }, { occurrence: 1, text: 'ਘਘਘਘ ਙਙ' }], 0, 20);
  assert.equal(r.score, 80);
  assert.deepEqual(r.lines[0].missed, ['ਖਖਖਖ']);
  assert.match(P.wordFeedback(r)[1], /line 1/);
});
await test('one slipped letter in a long word still counts; in a short word it does not', () => {
  assert.equal(P.sameWord('ਕਕਕਕ', 'ਕਕਕਖ'), true);
  assert.equal(P.sameWord('ਘਘ', 'ਘਖ'), false);
});
await test('a line with nothing recognised counts as 0, a line outside the take is skipped', () => {
  const r = P.wordScore(tm, [], 0, 7);
  assert.equal(r.lines.length, 1);
  assert.equal(r.score, 0);
});
await test('no line in the take: no score', () => {
  assert.equal(P.wordScore(tm, [], 20, 30).score, null);
});
await test('pitch: too few readings is not heard, never a low mark', () => {
  assert.equal(P.pitchOf([0, 5, 10]), null);
  assert.equal(P.pitchOf(Array(20).fill(10)), 100);
});
await test('overall: words lead; without words there is no overall score', () => {
  const timing = { score: 100 };
  assert.equal(P.practiceOverall(null, timing, null).score, null);
  assert.equal(P.practiceOverall({ lines: [], score: 50 }, timing, null).score, Math.round((0.7 * 50 + 0.2 * 100) / 0.9));
});
await test('recognise: none plugged in gives null; a failing one gives null', async () => {
  assert.equal(await P.recognise({ uri: 'x', from: 0, to: 1, lang: 'pa' }), null);
  P.setRecogniser(async () => { throw new Error('x'); });
  assert.equal(await P.recognise({ uri: 'x', from: 0, to: 1, lang: 'pa' }), null);
  P.setRecogniser(null);
});
console.log(`${n} tests passed`);
