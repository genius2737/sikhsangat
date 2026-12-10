// The closing mark never wraps alone (job 71). Run: node src/reader/closing.test.mjs
import assert from 'node:assert/strict';
import { isClosingMark, joinClosingMarks, spaceBefore } from './closing.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const NB = ' ';

test('the mark is joined to the last word, the other spaces stay', () => {
  assert.equal(joinClosingMarks('ਸਤਿ ਨਾਮੁ ॥'), `ਸਤਿ ਨਾਮੁ${NB}॥`);
  assert.equal(joinClosingMarks('ਸਤਿ ਨਾਮੁ ॥੧॥'), `ਸਤਿ ਨਾਮੁ${NB}॥੧॥`);
  assert.equal(joinClosingMarks('ਕਰਤਾ ਪੁਰਖੁ ।'), `ਕਰਤਾ ਪੁਰਖੁ${NB}।`);
});
test('a line without a mark is unchanged, and so is the letter content', () => {
  assert.equal(joinClosingMarks('ਸਤਿ ਨਾਮੁ'), 'ਸਤਿ ਨਾਮੁ');
  assert.equal(joinClosingMarks('ਸਤਿ ਨਾਮੁ ॥').replace(new RegExp(NB, 'g'), ' '), 'ਸਤਿ ਨਾਮੁ ॥');
});
test('word by word: a no-break space only before a mark', () => {
  const w = ['ਸਤਿ', 'ਨਾਮੁ', '॥੧॥'];
  assert.equal(spaceBefore(w, 1), ' '); assert.equal(spaceBefore(w, 2), NB); assert.equal(isClosingMark('॥'), true); assert.equal(isClosingMark('ਨਾਮੁ'), false);
});
console.log(`${n} closing mark tests passed`);
