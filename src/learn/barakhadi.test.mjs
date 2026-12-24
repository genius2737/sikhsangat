// Tests for the Barakhadi chart logic (feat_barakhadi). Run: npm run test:barakhadi (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COLUMNS, CONSONANTS, barakhadiQuestion, barakhadiRound, parseKey, rowKeys, rowMastered, syllableKey, barakhadiTrack } from './barakhadi.ts';
import { EMPTY_ADAPT, recordQuestion } from './adapt.ts';
import { seeded } from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('32 consonant rows, no vowel carriers, 10 columns', () => {
  assert.equal(CONSONANTS.length, 32);
  assert.ok(!CONSONANTS.some((l) => 'ੳਅੲ'.includes(l.glyph)));
  assert.equal(COLUMNS.length, 10);
  assert.equal(rowKeys('ਕ').length, 10);
});
test('syllables are the consonant plus the sign, with the sound in English letters', () => {
  assert.equal(parseKey(syllableKey('ਕ', 'mukta')).text, 'ਕ');
  assert.equal(parseKey(syllableKey('ਕ', 'mukta')).roman, 'ka');
  assert.equal(parseKey(syllableKey('ਕ', 'kanna')).text, 'ਕਾ');
  assert.equal(parseKey(syllableKey('ਖ', 'sihari')).roman, 'khi');
  assert.equal(parseKey('bk:ਅ:kanna'), null);
  assert.equal(parseKey('nonsense'), null);
});
test('every question has exactly one right option and no repeated option', () => {
  for (const l of CONSONANTS) for (const k of rowKeys(l.glyph)) {
    const q = barakhadiQuestion(k, seeded(7));
    assert.ok(q.options.includes(q.answer));
    assert.equal(new Set(q.options).size, q.options.length);
    assert.equal(q.options.length, 4);
  }
});
test('a round comes from the chosen row and uses the mastery system', () => {
  const r = barakhadiRound(EMPTY_ADAPT, 'ਗ', seeded(3));
  assert.equal(r.length, 8);
  assert.ok(r.every((q) => rowKeys('ਗ').includes(q.key)));
  let s = EMPTY_ADAPT;
  for (let i = 0; i < 60; i++) s = recordQuestion(s, barakhadiTrack('ਗ'), [{ key: syllableKey('ਗ', 'mukta'), correct: true }], true, true).state;
  assert.equal(rowMastered(s, 'ਗ'), 1);
  assert.equal(rowMastered(s, 'ਕ'), 0);
});
test('it sits behind feat_barakhadi, on by default (20 Dec 2026), and plays the same sound as Alphabet and sounds (M27)', () => {
  const src = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  assert.match(src('src/content.tsx'), /feat_barakhadi: 'on'/);
  assert.match(src('backend/server.js'), /key: 'feat_barakhadi'/);
  assert.match(src('backend/adminpreview.js'), /flag: 'feat_barakhadi'/);
  const screen = src('src/learn/pages/barakhadi.tsx');
  assert.ok(!/expo-av|expo-audio|Speech/.test(screen), 'no sound path of its own');
  assert.match(screen, /useSound\(\)/);
  assert.match(screen, /<SpeakRow sound=\{sound\} text=\{detail\.text\}/, 'the chart');
  assert.match(screen, /chosen && sound\.enabled \? [^\n]*<SpeakRow sound=\{sound\} text=\{q\.text\}/, 'after an answer, never before it');
  const items = JSON.parse(src('backend/gurmukhi-sound-items.json')).map((i) => i.text.normalize('NFC'));
  for (const c of CONSONANTS) for (const k of rowKeys(c.glyph)) assert.ok(items.includes(parseKey(k).text.normalize('NFC')), `${k} has a place for a recording`);
  assert.match(src('src/learn/pages/barakhadi.tsx'), /on\('barakhadi'\)/);
});
console.log(n + ' passed');