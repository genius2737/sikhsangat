// Run: node src/sggs/subjects.test.mjs
import assert from 'node:assert/strict';
import { SUBJECTS } from './subjects.ts';
import { plan } from '../search/firstletter.ts';
assert.ok(SUBJECTS.length >= 30);
assert.equal(new Set(SUBJECTS.map((x) => x.word)).size, SUBJECTS.length, 'a word stands once');
for (const { word, name } of SUBJECTS) {
  assert.match(word, /^[\u0A00-\u0A7F]+$/, word);
  assert.match(name.pa, /[\u0A00-\u0A7F]/); assert.match(name.hi, /[\u0900-\u097F]/); assert.match(name.en, /^[A-Z]/);
  assert.deepEqual([plan(word, 'word').kind, plan(word, 'word').q, plan(word, 'word').type], ['search', word, 2]);
}
console.log('subjects: all tests passed');
