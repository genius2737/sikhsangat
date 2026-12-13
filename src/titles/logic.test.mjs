// Tests for src/titles/logic.ts (feat_titles_i18n). Run: npm run test:titles
import assert from 'node:assert/strict';
import { EMPTY_MAP, titleFor, titleMatches, flagged } from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const map = { format: 'x', entries: { 'track:a1': { pa: 'ਤਾਤੀ ਵਾਉ', hi: 'ताती वाउ' }, 'ragi:r1': { en: 'Bhai Harjinder Singh Ji' } } };

test('switch off: the title as it came, whatever the language', () => {
  assert.deepEqual(titleFor(map, 'track', 'a1', 'Tati Vao', 'pa', false), { text: 'Tati Vao', state: 'english' });
});
test('on, English: the title as it came', () => {
  assert.equal(titleFor(map, 'track', 'a1', 'Tati Vao', 'en', true).text, 'Tati Vao');
});
test('on, Punjabi and Hindi: the owner title', () => {
  assert.deepEqual(titleFor(map, 'track', 'a1', 'Tati Vao', 'pa', true), { text: 'ਤਾਤੀ ਵਾਉ', state: 'owner' });
  assert.equal(titleFor(map, 'track', 'a1', 'Tati Vao', 'hi', true).text, 'ताती वाउ');
});
test('no owner title: a flagged machine suggestion, never silently presented as checked', () => {
  const r = titleFor(EMPTY_MAP, 'album', 'x', 'Anand Sahib', 'pa', true);
  assert.equal(r.state, 'machine');
  assert.equal(flagged(r).note, 'machine suggestion');
  assert.equal(flagged({ text: 'a', state: 'owner' }).note, '');
});
test('search finds all three spellings when on, English only when off', () => {
  for (const q of ['tati', 'ਤਾਤੀ', 'ताती']) assert.ok(titleMatches(map, 'track', 'a1', 'Tati Vao', q, true));
  assert.ok(!titleMatches(map, 'track', 'a1', 'Tati Vao', 'ਤਾਤੀ', false));
  assert.ok(titleMatches(map, 'track', 'a1', 'Tati Vao', 'TATI', false));
});
console.log(`${n} passed`);
