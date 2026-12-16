// Gurmukhi sound logic (feat_gurmukhi_sound). Run: npm run test:gurmukhisound (Node 22.18+)
import assert from 'node:assert/strict';
import { LETTERS, VOWELS } from '../data/gurmukhi.ts';
import { CONSONANTS, RATE, barakhadiRow, buildLookup, mouthHint, nextStep, pickSource, sourceLabel } from './sound.ts';
import { makeRound } from './quiz.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const clip = (text) => ({ clips: { a: { text, url: '/api/gurmukhi-sound/file/l06?v=abc', speaker: 'owner' } } });

test('a recording is used first, with its speaker named', () => {
  const s = pickSource('ਕ', buildLookup(clip('ਕ')), 'https://x', true);
  assert.deepEqual(s, { kind: 'recording', url: 'https://x/api/gurmukhi-sound/file/l06?v=abc', speaker: 'owner' });
  assert.equal(sourceLabel(s), 'Recording: owner');
});
test('with no recording the phone voice is used and called a computer voice', () => {
  const s = pickSource('ਖ', buildLookup(clip('ਕ')), '', true);
  assert.equal(s.kind, 'voice');
  assert.equal(sourceLabel(s), 'Computer voice');
});
test('with neither it is silent and says so, never faked', () => {
  const s = pickSource('ਖ', buildLookup(null), '', false);
  assert.equal(s.kind, 'none');
  assert.equal(sourceLabel(s), 'Sound not added yet');
});
test('the lookup ignores clips with a bad address or no text, and matches composed and decomposed text alike', () => {
  const m = buildLookup({ clips: { a: { text: 'ਕ', url: 'https://evil.example/a.mp3' }, b: { url: '/api/gurmukhi-sound/file/x' }, c: 5, d: { text: 'ਖ਼', url: '/api/gurmukhi-sound/file/n1' } } });
  assert.equal(m.size, 1);
  assert.ok(pickSource('ਖ਼', m, '', false).kind === 'recording');
});
test('slow is slower than normal', () => assert.ok(RATE.slow < RATE.normal && RATE.normal === 1));
test('every letter that can be spoken as a consonant has a mouth position; the carriers say they only carry a vowel', () => {
  for (const l of CONSONANTS) assert.ok(mouthHint(l).length > 10, l.glyph);
  for (const l of LETTERS.slice(0, 3)) assert.match(mouthHint(l), /vowel/);
});
test('the mouth positions follow the rows: k at the back, lips for p, curled tongue for the t row', () => {
  const by = (g) => mouthHint(LETTERS.find((l) => l.glyph === g));
  assert.match(by('ਕ'), /Back of the tongue/);
  assert.match(by('ਖ'), /puff of air/);
  assert.match(by('ਘ'), /low, falling tone/);
  assert.match(by('ਪ'), /lips/);
  assert.match(by('ਟ'), /curls back/);
  assert.match(by('ਤ'), /upper teeth/);
  assert.match(by('ਙ'), /nose/);
});
test('barakhadi: a row has one cell per vowel sign, each the letter plus its sign', () => {
  const row = barakhadiRow(LETTERS.find((l) => l.glyph === 'ਕ'));
  assert.equal(row.length, VOWELS.length);
  assert.equal(row[0].text, 'ਕ' + VOWELS[0].sign);
  assert.equal(CONSONANTS.length, LETTERS.length - 3);
});
test('the tutor goes hear, repeat, compare and stops there', () => {
  assert.equal(nextStep('hear'), 'repeat');
  assert.equal(nextStep('repeat'), 'compare');
  assert.equal(nextStep('compare'), 'compare');
});
test('a sound round is all sound questions, ten of them, with the right answer among four different-named options', () => {
  const r = makeRound(Math.random, undefined, true);
  assert.equal(r.length, 10);
  for (const q of r) {
    assert.equal(q.kind, 'sound');
    assert.ok(q.options.some((o) => o.glyph === q.answer.glyph));
    assert.equal(new Set(q.options.map((o) => o.name)).size, q.options.length);
  }
});
test('the normal round is unchanged: glyph and name questions only', () => {
  assert.ok(makeRound().every((q) => q.kind === 'glyph' || q.kind === 'name'));
});
console.log(n, 'checks passed');
