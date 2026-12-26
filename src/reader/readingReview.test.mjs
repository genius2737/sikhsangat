// The 14 Dec review of reading (round 2): one store for the meanings under Gurbani, the respect note asked once, no
// Sections control for one shabad. Source checks on the screens; the rules themselves are tested in
// src/library/rowsLogic.test.mjs (shownMeanings) and src/reader/closing.test.mjs (tidyMeaning).
// Run: node src/reader/readingReview.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('the reader shows the meanings of the one shared store, defaulting to one meaning', () => {
  const r = read('src/Reader.tsx');
  assert.match(r, /useReading\(verses, ownMeanings\?\.choice\)/);
  const u = read('src/reading/useReading.ts');
  assert.match(u, /const shared = useMeaningChoice\(\);/);
  assert.match(u, /meanings: shownMeanings\(choice, have\)/);
  assert.doesNotMatch(r, /setSetting\('(english|hindi|punjabi)'/, 'no second, separate meaning switch in the Text panel');
  assert.doesNotMatch(r, /\bs\.(english|hindi|punjabi)\b/, 'the old settings no longer decide the meanings');
  assert.match(r, /<LanguageChooser have=\{have\}/, 'chosen on the page itself; a meaning BaniDB lacks is said there (owner, 25 Dec 2026)');
});

test('Settings has the English, Punjabi and Hindi meaning switches, on the same store, always shown', () => {
  const s = read('app/settings.tsx');
  assert.match(s, /<LanguageChips \/>/, 'the same chips as on every Gurbani page');
  const c = read('src/reading/LanguageChooser.tsx');
  assert.match(c, /const set = own\?\.set \?\? setMeaningPrefs;/);
  assert.match(c, /readerMeaningOrder\(on\('meanings_punjabi'\)\)\.map\(\(k\) => <Pill/, 'all three, always');
  assert.doesNotMatch(s, /punjabi_meaning_first/, 'no switch name that does not exist');
  assert.doesNotMatch(s, /setSetting\('(english|hindi|punjabi)'/);
  assert.doesNotMatch(read('app/onboarding.tsx'), /setSetting\('(english|hindi|punjabi)'/, 'the tour no longer sets three meanings at once');
});

test('the respect note: accepted once in the tour (Next, Done or Skip on its step), saved at once, not asked again', () => {
  const o = read('app/onboarding.tsx');
  assert.equal((o.match(/if \(step === 'respect'\) markNoteSeen\(\)/g) ?? []).length, 2);
  const st = read('src/sggsState.ts');
  const fn = st.slice(st.indexOf('export function markNoteSeen'), st.indexOf('\n}\n', st.indexOf('export function markNoteSeen')));
  assert.match(fn, /AsyncStorage\.setItem\(KEY/, 'written at once, not after a wait');
  assert.match(read('app/sggs.tsx'), /visible=\{ready && !ss\.noteSeen\}/, 'the Guru Granth Sahib screen waits for the saved answer');
});

test('one shabad has no Sections control', () => {
  // A short text has nothing to go to (src/reader/sections.ts paneWorthIt, tested in sections.test.mjs), and the
  // Hukamnama never shows the pane.
  assert.match(read('src/Reader.tsx'), /const hasPane = paneOn && paneWorthIt\(model\);/);
  assert.match(read('src/reader/sections.ts'), /m\.list\.length >= 2 : m\.list\.length >= 3/);
  assert.match(read('app/hukamnama.tsx'), /<Reader noSections /);
});

console.log(`${n} reading review tests passed`);
