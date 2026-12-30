// Run: node src/sggs/subjects.test.mjs
import assert from 'node:assert/strict';
import { SUBJECTS, linesOf } from './subjects.ts';
import { plan } from '../search/firstletter.ts';
assert.ok(SUBJECTS.length >= 30);
assert.equal(new Set(SUBJECTS.map((x) => x.word)).size, SUBJECTS.length, 'a word stands once');
for (const { word, name } of SUBJECTS) {
  assert.match(word, /^[\u0A00-\u0A7F]+$/, word);
  assert.match(name.pa, /[\u0A00-\u0A7F]/); assert.match(name.hi, /[\u0900-\u097F]/); assert.match(name.en, /^[A-Z]/);
  assert.deepEqual([plan(word, 'word').kind, plan(word, 'word').q, plan(word, 'word').type], ['search', word, 2]);
}
// BaniDB's answers for ਮਾਇਆ, ਦਇਆ and ਮਨੁ on 30 Dec 2026: three of its lines, and the word alone for the others.
const L = (id, ang, gurmukhi) => ({ id: String(id), ang, gurmukhi });
assert.deepEqual(linesOf('ਮਾਇਆ', [L(511, 11, 'ਸਹਜੇ ਹੀ ਹਰਿ ਨਾਮਿ ਸਮਾਇਆ ॥੩॥'), L(286, 6, 'ਮਾਇਆ')]).map((h) => h.id), ['286'], 'ਸਮਾਇਆ is another word');
assert.deepEqual(linesOf('ਦਇਆ', [L(3638, 91, 'ਕੁਬੁਧਿ ਡੂਮਣੀ ਕੁਦਇਆ ਕਸਾਇਣਿ ਪਰ ਨਿੰਦਾ ਘਟ ਚੂਹੜੀ ਮੁਠੀ ਕ੍ਰੋਧਿ ਚੰਡਾਲਿ ॥'), L(1138, 27, 'ਨਿਰਭਉ ਸਦਾ ਦਇਆਲੁ ਹੈ ਸਭਨਾ ਕਰਦਾ ਸਾਰ ॥')]).map((h) => h.id), ['1138']);
assert.deepEqual(linesOf('ਮਨੁ', [L(871, 21, 'ਮਨੁ'), L(858, 20, 'ਮਨੁ'), L(530, 12, 'ਮਨੁ'), L(529, 12, 'ਮਨੁ')]).map((h) => h.id), ['529', '530', '858', '871']);
console.log('subjects: all tests passed');
