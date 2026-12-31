// The deep check of 30 December 2026, part 6: faults found on the Learn pages, each held here. Run: npm run test:learn-check6
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { keepSame } from './kept.ts';
import { joinSpeech } from '../gurmukhi/joinSpeech.ts';
import { EMPTY_SPEAK, setUnderstands } from './speak.ts';
import { GAMES, toWords } from './logic.ts';
import { GAME_HI } from '../voice/scripts.ts';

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
  assert.match(read('src/learn/pages/letters.tsx'), /<Practice onFinish=\{\(n\) => saveRound\('Sound quiz', n, ROUND_LENGTH\)\}/);
  assert.match(read('src/learn/pages/barakhadi.tsx'), /if \(at \+ 1 === round\.length\) saveRound\(trackLabel\(barakhadiTrack\(row!\)\), score, round\.length\)/, 'and a finished row of Painti Akhri');
  assert.match(read('src/gurmukhi/Practice.tsx'), /best === undefined \? null/);
});
test('the day of a finished round is written as a date of the page, not 2026-12-30', () => {
  assert.match(read('src/learn/pages/progress.tsx'), /day === today \? ct\('today'\) : dateIn\(/);
});
test('the speaker buttons are not made anew at each drawing, so the keyboard keeps its place', () => {
  assert.doesNotMatch(read('src/gurmukhi/SoundParts.tsx'), /const Btn = /);
});
test('a recording of the owner plays in the games, the levels and the checks too, before the phone voice', () => {
  const said = [], played = [];
  const phone = { available: false, speak: (t) => said.push(t), checked: true };
  const sound = { failed: null, source: (t) => (t === 'ਸ' ? { kind: 'recording', url: '', speaker: '' } : { kind: 'hindi', text: 'x' }), play: (t, s, r) => played.push([t, s, r]) };
  const j = joinSpeech(phone, sound, 0.7);
  assert.ok(j.can('ਸ')); assert.ok(!j.can('ਕ'), 'no recording and no Punjabi voice: no button'); assert.ok(j.checked);
  j.speak('ਸ'); assert.deepEqual(played, [['ਸ', 'normal', 0.7]]); assert.deepEqual(said, []);
  joinSpeech({ ...phone, available: true }, sound, 1).speak('ਕ'); assert.deepEqual(said, ['ਕ']);
  assert.equal(joinSpeech(phone, { ...sound, failed: { text: 'ਸ', voice: false } }, 1).failed, 'ਸ', 'one that does not open says so');
  assert.equal(joinSpeech(phone, { ...sound, failed: { text: 'ਸ', voice: true } }, 1).failed, null);
  for (const f of ['level', 'missed', 'placement', 'play']) assert.match(read(`src/learn/pages/${f}.tsx`), /useLessonSpeech\(x\.speechRate\)/, f);
  assert.match(read('src/learn/pages/step.tsx'), /speech=\{recorded \? joinSpeech\(/);
});
test('Speak Punjabi: changing "I understand Punjabi" does not open a lesson at a wrong card', () => {
  const s = { ...EMPTY_SPEAK, at: { meet: 9 }, done: ['live'] };
  const t = setUnderstands(s, true); assert.deepEqual([t.understands, t.at, t.done], [true, {}, ['live']]);
  assert.equal(setUnderstands(t, true), t);
});
test('the Hindi voice calls each game by the name on the screen', () => {
  const table = read('src/chrome/learnArea.ts');
  for (const g of GAMES) { const hi = table.match(new RegExp(`'${g.title}': \\{ pa: '[^']+', hi: '([^']+)'`))[1]; assert.ok(GAME_HI[g.id].startsWith(hi + '।'), g.id + ': ' + hi); }
});
console.log(n + ' passed');
