// The closing mark never wraps alone (job 71). Run: node src/reader/closing.test.mjs
import assert from 'node:assert/strict';
import { isClosingMark, joinClosingMarks, spaceBefore, tidyMeaning } from './closing.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const NB = '\u00a0';

test('the mark and the last word are joined to the word before, the other spaces stay', () => {
  assert.equal(joinClosingMarks('ਸਤਿ ਨਾਮੁ ਕਰਤਾ ॥'), `ਸਤਿ ਨਾਮੁ${NB}ਕਰਤਾ${NB}॥`);
  assert.equal(joinClosingMarks('ਸਤਿ ਨਾਮੁ ॥੧॥'), `ਸਤਿ${NB}ਨਾਮੁ${NB}॥੧॥`);
  assert.equal(joinClosingMarks('ਕਰਤਾ ਪੁਰਖੁ ।'), `ਕਰਤਾ${NB}ਪੁਰਖੁ${NB}।`);
  assert.equal(joinClosingMarks('ਲਖ ਵਾਰ ॥ ਚੁਪੈ ਚੁਪ ਨ'), `ਲਖ${NB}ਵਾਰ${NB}॥ ਚੁਪੈ ਚੁਪ ਨ`);
});
test('a line without a mark is unchanged, and the letters are never touched', () => {
  assert.equal(joinClosingMarks('ਸਤਿ ਨਾਮੁ'), 'ਸਤਿ ਨਾਮੁ');
  const line = 'ਸੋਚੈ ਸੋਚਿ ਨ ਹੋਵਈ ਜੇ ਸੋਚੀ ਲਖ ਵਾਰ ॥';
  assert.equal(joinClosingMarks(line).replaceAll(NB, ' '), line);
});
test('word by word: the same joins as the whole line', () => {
  const w = ['ਸੋਚੀ', 'ਲਖ', 'ਵਾਰ', '॥੧॥'];
  assert.deepEqual([1, 2, 3].map((k) => spaceBefore(w, k)), [' ', NB, NB]);
  assert.equal(isClosingMark('॥'), true); assert.equal(isClosingMark('ਨਾਮੁ'), false);
});
test('a meaning is shown with commas, a space after the danda and its bracket closed', () => {
  const plain = (s) => tidyMeaning(s).replace(/ /g, ' ');
  assert.equal(plain('भाव।लोग मूर्ख~कहें। 2।रहाउ।'), 'भाव। लोग मूर्ख, कहें। 2। रहाउ।');
  assert.equal(plain('ਪ੍ਰਭੂ (ਉਸ ਦਾ (ਭਾਵ) ਹੈ '), 'ਪ੍ਰਭੂ (ਉਸ ਦਾ (ਭਾਵ) ਹੈ)');
  assert.equal(plain('ਵੱਡੀ (ਗੱਲ ।੧।'), 'ਵੱਡੀ (ਗੱਲ) ।੧।');
  assert.equal(plain('ਠੀਕ (ਹੈ) ।੨।੩।'), 'ਠੀਕ (ਹੈ) ।੨।੩।', 'a good line is left alone');
});
console.log(`${n} closing mark tests passed`);
