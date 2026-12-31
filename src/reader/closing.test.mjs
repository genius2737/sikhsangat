// The closing mark never wraps alone (job 71). Run: node src/reader/closing.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { copyMeaning, isClosingMark, joinClosingMarks, keepMark, larivaarLine, spaceBefore, tidyMeaning } from './closing.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const NB = '\u00a0';

test('the mark and the last word are joined to the word before, the other spaces stay', () => {
  assert.equal(joinClosingMarks('ਸਤਿ ਨਾਮੁ ਕਰਤਾ ॥'), `ਸਤਿ ਨਾਮੁ${NB}ਕਰਤਾ${NB}॥`);
  assert.equal(joinClosingMarks('ਸਤਿ ਨਾਮੁ ॥੧॥'), `ਸਤਿ${NB}ਨਾਮੁ${NB}॥੧॥`);
  assert.equal(joinClosingMarks('ਕਰਤਾ ਪੁਰਖੁ ।'), `ਕਰਤਾ${NB}ਪੁਰਖੁ${NB}।`);
  assert.equal(joinClosingMarks('ਲਖ ਵਾਰ ॥ ਚੁਪੈ ਚੁਪ ਨ'), `ਲਖ${NB}ਵਾਰ${NB}॥ ਚੁਪੈ ਚੁਪ ਨ`);
});
test('a closing mark written with spaces (॥ ੧ ॥, ॥ ੧ ॥ ਰਹਾਉ ॥) stays on the line with the last word', () => {
  assert.equal(joinClosingMarks('ਨਾਨਕ ਸਚੁ ਨਾਮੁ ॥ ੧ ॥'), `ਨਾਨਕ ਸਚੁ${NB}ਨਾਮੁ${NB}॥${NB}੧${NB}॥`);
  assert.equal(joinClosingMarks('ਹਰਿ ਨਾਮੁ ਧਿਆਇ ॥ ੧ ॥ ਰਹਾਉ ॥'), `ਹਰਿ ਨਾਮੁ${NB}ਧਿਆਇ${NB}॥${NB}੧${NB}॥${NB}ਰਹਾਉ${NB}॥`);
  assert.equal(joinClosingMarks('ਸਚੁ ॥੪॥੧॥੩॥'), `ਸਚੁ${NB}॥੪॥੧॥੩॥`);
  // word by word (a line lit while it is sung) gives the same joins
  const w = ['ਨਾਨਕ', 'ਸਚੁ', 'ਨਾਮੁ', '॥', '੧', '॥'];
  assert.deepEqual([1, 2, 3, 4, 5].map((k) => spaceBefore(w, k)), [' ', NB, NB, NB, NB]);
  // the Hukamnama reads through the shared reader, whose Gurbani line uses the join
  assert.match(readFileSync(new URL('../../app/hukamnama.tsx', import.meta.url), 'utf8'), /<Reader /);
  assert.match(readFileSync(new URL('../Reader.tsx', import.meta.url), 'utf8'), /joinClosingMarks\(v\.gurmukhi\)/);
});
test('the mark never breaks between ॥ and its number, and nothing else is touched', () => {
  assert.equal(keepMark('ਲਗਾ ॥੨ ॥'), 'ਲਗਾ ॥\u2060੨ ॥');
  assert.equal(keepMark('ਸਚੁ ॥੪॥੧॥'), 'ਸਚੁ ॥\u2060੪॥\u2060੧॥');
  assert.equal(keepMark('ਸਤਿ ਨਾਮੁ ॥'), 'ਸਤਿ ਨਾਮੁ ॥');
});
test('larivaar: the words join, break only between two words, and the mark stays with the last word', () => {
  assert.equal(larivaarLine('ਕਰਿ ਕਿਰਪਾ ਮੇਲਹੁ ਰਾਮ ॥'), 'ਕਰਿ\u200bਕਿਰਪਾ\u200bਮੇਲਹੁ\u200bਰਾਮ\u2060॥');
  assert.equal(larivaarLine('ਸਚੁ ॥੨ ॥'), 'ਸਚੁ\u2060॥\u2060੨\u2060॥');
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
test('the double danda gets its space too, a verse number stays joined, and Gurbani itself is never tidied', () => {
  const plain = (s) => tidyMeaning(s).replace(/\u00a0/g, ' ');
  assert.equal(plain('सच है॥सब ~ कहें॥१॥रहाउ'), 'सच है॥ सब, कहें॥१॥ रहाउ');
  assert.equal(plain('ਸਚੁ ਹੈ॥ਸਭ ਕਹਿੰਦੇ'), 'ਸਚੁ ਹੈ॥ ਸਭ ਕਹਿੰਦੇ');
  assert.equal(plain('Truth is one. All say so.'), 'Truth is one. All say so.', 'English untouched');
  const reader = readFileSync(new URL('../Reader.tsx', import.meta.url), 'utf8');
  assert.match(reader, /v\.punjabi && tidyMeaning\(v\.punjabi\)/);
  assert.match(reader, /v\.hindi && tidyMeaning\(v\.hindi\)/);
  assert.match(reader, /v\.english && tidyMeaning\(v\.english\)/);
  assert.doesNotMatch(reader, /tidyMeaning\(v\.gurmukhi/, 'the Gurbani line is shown as BaniDB gives it');
});
test('a Punjabi meaning with its two signs typed the wrong way round shows no dotted ring; the text itself is kept', () => {
  assert.equal(tidyMeaning('\u0A39\u0A70\u0A41\u0A26\u0A3E ਹੈ'), '\u0A39\u0A41\u0A70\u0A26\u0A3E ਹੈ');
  assert.equal(tidyMeaning('\u0A2A\u0A71\u0A41\u0A24\u0A30'), '\u0A2A\u0A41\u0A71\u0A24\u0A30');
  assert.equal(tidyMeaning('ਹੁੰਦਾ ਹੈ'), 'ਹੁੰਦਾ ਹੈ', 'one that is right stays');
});
test('Hindi in the reader is drawn in the Hindi font: Mukta Mahee has no Hindi letters (boxes in place of words, 30 Dec 2026)', () => {
  const reader = readFileSync(new URL('../Reader.tsx', import.meta.url), 'utf8'), pane = readFileSync(new URL('./SectionsPane.tsx', import.meta.url), 'utf8');
  assert.match(reader, /script\(hindiTranslit, v\.hindiTranslit, GURMUKHI_LINE\(sub\), fonts\.devanagari\)/);
  assert.match(reader, /key: 'meaningHi' as const[^\n]*font: fonts\.devanagari/);
  assert.match(pane, /style=\{\[typo\('body', s, size - 2\), common/); assert.match(pane, /typo\('label', L\.title\), \{ flex: 1, color: t\.ink \}/);
});
test('a copied or shared meaning reads as on the screen (no "~"), with ordinary spaces; Gurbani is copied as BaniDB gives it', () => {
  assert.equal(copyMeaning('हे भाई! ~ उस का नाम ~जप ॥१॥'), 'हे भाई!, उस का नाम, जप ॥१॥');
  // BaniDB's English has it too (31 Dec 2026): on the screen, in a copy and on a picture.
  assert.equal(tidyMeaning("By Guru's Grace ~"), "By Guru's Grace");
  assert.equal(copyMeaning('~ One God. ~ Truth is the Name ~ by His Grace ||1||'), 'One God. Truth is the Name, by His Grace ||1||');
  assert.equal(copyMeaning('सच ~'), 'सच');
  assert.equal(tidyMeaning('He is (One, a name'), 'He is (One, a name', 'nothing else of the English is changed');
  assert.equal(copyMeaning(''), '');
  const reader = readFileSync(new URL('../Reader.tsx', import.meta.url), 'utf8');
  const of = reader.slice(reader.indexOf('const wordsOf'), reader.indexOf('const copy = async'));
  assert.match(of, /copyMeaning\(v\.english/); assert.match(of, /copyMeaning\(v\.punjabi/); assert.match(of, /copyMeaning\(v\.hindi \?\?/);
  assert.doesNotMatch(of, /copyMeaning\(v\.gurmukhi|copyMeaning\(v\.hindiTranslit/);
});
console.log(`${n} closing mark tests passed`);
