// The deep check of 30 December 2026, part 6: faults found on the Learn pages, each held here. Run: npm run test:learn-check6
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { keepSame } from './kept.ts';
import { toWords } from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');

test('new copies of the same lists do not make a round anew: the question on screen stays', () => {
  const rows = () => [{ id: 'w1', gurmukhi: 'ਮਾਂ', roman: 'maan', english: 'mother', theme: 'family' }];
  const make = keepSame((words) => ({ words: toWords(words) }));
  const first = make(rows());
  assert.equal(first.words.length, 1);
  assert.equal(make(rows()), first, 'the five-minute answer of the server');
  const other = make([{ ...rows()[0], english: 'mum' }]);
  assert.notEqual(other, first); assert.equal(other.words[0].english, 'mum', 'the owner changed a word');
  assert.match(read('src/learn/hooks.ts'), /const learnData = keepSame\(/);
});
test('an address with a broken level number opens a level, never an empty page', () => {
  assert.match(read('src/learn/pages/level.tsx'), /Math\.floor\(Number\(raw\)\) \|\| 1/);
  assert.match(read('src/learn/pages/play.tsx'), /Math\.floor\(Number\(rawLevel\)\) \|\| 1/);
});
test('the sixteen word topics are one box, not a wall of chips', () => {
  const level = read('src/learn/pages/level.tsx');
  assert.match(level, /<Dropdown [^\n]*label=\{ct\('Word topic'\)\}/); assert.doesNotMatch(level, /<Pill/);
});
test('a round of the sound quiz is kept in My progress, and claims no best score of its own', () => {
  assert.match(read('src/learn/pages/letters.tsx'), /<Practice onFinish=\{\(n\) => saveRound\(ct\('Sound quiz'\), n, ROUND_LENGTH\)\}/);
  assert.match(read('src/gurmukhi/Practice.tsx'), /best === undefined \? null/);
});
test('the day of a finished round is written as a date of the page, not 2026-12-30', () => {
  assert.match(read('src/learn/pages/progress.tsx'), /day === today \? ct\('today'\) : dateIn\(/);
});
test('the speaker buttons are not made anew at each drawing, so the keyboard keeps its place', () => {
  assert.doesNotMatch(read('src/gurmukhi/SoundParts.tsx'), /const Btn = /);
});
console.log(n + ' passed');
