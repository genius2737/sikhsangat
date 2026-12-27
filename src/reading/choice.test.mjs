// Tests for the one reading choice (src/reading): letters, meanings, what BaniDB lacks, and the languages of our own pages.
// Run: node src/reading/choice.test.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './choice.ts';
import { READING_TEXT, missingLines, rt } from './text.ts';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };
const L = (gurmukhi, roman, devanagari, shahmukhi = false) => ({ gurmukhi, roman, devanagari, shahmukhi });
const line = { translit: 'roman', hindiTranslit: 'देव', punjabi: 'ਪੰ', hindi: 'हिं', english: 'en' };
const have = (o) => ({ ...C.haveOf([line]), ...o });
const chosen = (pa, hi, en) => ({ prefs: { pa, hi, en }, chosen: true });

test('letters: Gurmukhi first; any one, two or all three; never none', () => {
  assert.deepEqual(C.DEFAULT_LETTERS, L(true, false, false));
  let l = C.toggleLetter(C.DEFAULT_LETTERS, 'roman');
  l = C.toggleLetter(l, 'devanagari'); assert.deepEqual(l, L(true, true, true));
  l = C.toggleLetter(C.toggleLetter(l, 'gurmukhi'), 'roman'); assert.deepEqual(l, L(false, false, true));
  assert.deepEqual(C.toggleLetter(l, 'devanagari'), l, 'the last one stays on');
  assert.equal(C.onlyLetter(l, 'devanagari'), true); assert.equal(C.onlyLetter(l, 'roman'), false);
  assert.deepEqual(C.cleanLetters('{nope'), C.DEFAULT_LETTERS);
  assert.deepEqual(C.cleanLetters({ gurmukhi: false }), C.DEFAULT_LETTERS, 'none on: Gurmukhi comes back');
  assert.deepEqual(C.cleanLetters(JSON.stringify({ gurmukhi: false, roman: true, devanagari: 'yes' })), L(false, true, false));
});

test('Shahmukhi: a fourth choice, BaniDB\'s own letters only, and never a broken line', () => {
  assert.equal(C.shahmukhiOf(' ਨਾਮੁ '), ''); assert.equal(C.shahmukhiOf('naam'), ''); assert.equal(C.shahmukhiOf(undefined), '');
  assert.equal(C.shahmukhiOf(' ست نام '), 'ست نام'); assert.equal(C.shahmukhiOf('م۵ Ú گھر'), '', 'a Latin letter left in it');
  const only = L(false, false, false, true), l = { shahmukhi: 'ست نام' };
  assert.equal(C.shownLetters(only, C.haveOf([l])).shahmukhi, true); assert.equal(C.shownLetters(only, C.haveOf([line])).gurmukhi, true, 'not there: Gurmukhi shows');
  assert.deepEqual(C.missingFrom(chosen(false, false, false), only, C.haveOf([line])).letters, ['shahmukhi']);
  assert.deepEqual(C.aidRows(l, only, { pa: false, hi: false, en: false }), [{ key: 'shahmukhi', text: 'ست نام' }]);
  const kept = JSON.parse(read('scripts/samples/banis-2.json')).verses.map((v) => v.verse.transliteration.ur);
  assert.ok(kept.length && kept.every((v) => C.shahmukhiOf(v) === v.trim()), 'as BaniDB gave it');
});

test('letters chosen before, screen by screen, are carried over; nothing that was on goes', () => {
  const app = (settings) => JSON.stringify({ settings }), src = (aids) => JSON.stringify({ aids });
  assert.equal(C.legacyLetters(null, null, null, null), null);
  assert.equal(C.legacyLetters(app({ translit: false, gurmukhi: true }), 'not json', '{}', '[]'), null);
  assert.deepEqual(C.legacyLetters(app({ translit: true }), null, null, null), L(true, true, false));
  assert.deepEqual(C.legacyLetters(app({ translit: true, gurmukhi: false }), null, null, null), L(false, true, false));
  assert.deepEqual(C.legacyLetters(null, src({ hindiTranslit: true }), JSON.stringify({ roman: true }), null), L(true, true, true));
  assert.deepEqual(C.legacyLetters(null, null, null, JSON.stringify({ scripts: ['gurmukhi', 'devanagari'] })), L(true, false, true));
});

test('a text without the chosen letters still shows its Gurmukhi', () => {
  assert.deepEqual(C.shownLetters(L(false, true, false), have({ roman: false })), L(true, false, false));
  assert.deepEqual(C.shownLetters(L(false, true, true), have({ devanagari: false })), L(false, true, false));
});

test('what BaniDB does not have is named, each language in plain words; Hindi letters stand in for a missing Hindi meaning', () => {
  const none = { pa: false, hi: false, en: false };
  const m = C.missingFrom(chosen(true, true, true), L(true, true, false), have({ ...none, roman: false }));
  assert.deepEqual(m, { meanings: ['pa', 'hi', 'en'], letters: ['roman'], hindiLetters: true });
  const said = missingLines(m, 'en');
  assert.equal(said.length, 4);
  assert.match(said[2], /no Hindi meaning for this text\. The words are shown in Hindi letters instead/);
  assert.equal(missingLines(C.missingFrom(chosen(false, true, false), L(true, false, false), have({ ...none, devanagari: false })), 'en')[0], 'BaniDB has no Hindi meaning for this text.');
  assert.deepEqual(missingLines(C.missingFrom(chosen(true, false, true), L(true, true, true), have({})), 'pa'), [], 'all there: nothing said');
  assert.deepEqual(missingLines(C.missingFrom({ prefs: { pa: true, hi: false, en: false }, chosen: false }, L(true, false, false), have({ pa: false })), 'en'), ['BaniDB has no Punjabi meaning for this text.'], 'the default choice too: the page then shows the English and says why');
});

test('a line in a list: the chosen letters, then the chosen meanings, only what is there', () => {
  const all = { pa: true, hi: true, en: true };
  assert.deepEqual(C.aidRows(line, L(true, true, true), all).map((r) => r.key), ['roman', 'devanagari', 'pa', 'hi', 'en']);
  assert.deepEqual(C.aidRows(line, L(true, false, false), { pa: false, hi: false, en: true }), [{ key: 'en', text: 'en' }]);
  assert.deepEqual(C.aidRows({ ...line, hindi: '' }, L(true, false, false), { pa: false, hi: true, en: false }), [{ key: 'devanagari', text: 'देव' }]);
  assert.deepEqual(C.aidRows({}, L(true, true, true), all), []);
  assert.deepEqual(C.aidRows(line, L(true, false, false), all, ['pa', 'en', 'hi']).map((r) => r.key), ['pa', 'en', 'hi']);
});

test('BaniDB\'s other letters and meanings of one line, unchanged; Gurmukhi given as Hindi letters is not used', () => {
  const v = { translation: { pu: { ss: { unicode: 'ਪੰ' } }, hi: { sts: 'हिं' } }, transliteration: { hi: 'देव' } };
  assert.deepEqual(C.otherAids(v), { punjabi: 'ਪੰ', hindi: 'हिं', hindiTranslit: 'देव' });
  assert.deepEqual(C.otherAids({ transliteration: { hi: 'ਗੁਰ' } }), {});
  assert.deepEqual(C.otherAids(null), {});
});

test('our own pages: the app language until chosen, then one, two or all three, the app language first', () => {
  assert.deepEqual(C.wordLangsOf(null, 'hi'), ['hi']);
  const two = C.toggleWordLang(['en'], 'pa'); assert.deepEqual(two, { en: true, pa: true, hi: false });
  assert.deepEqual(C.wordLangsOf(two, 'en'), ['en', 'pa']); assert.deepEqual(C.wordLangsOf(two, 'hi'), ['pa', 'en']);
  assert.deepEqual(C.toggleWordLang(['pa'], 'pa'), { en: false, pa: true, hi: false }, 'the last one stays');
  assert.equal(C.cleanWordLangs('null'), null); assert.equal(C.cleanWordLangs({ en: 'yes' }), null);
  assert.deepEqual(C.written(['en', 'pa'], { en: 'E', pa: 'P', hi: '' }), { shown: [{ lang: 'en', text: 'E' }, { lang: 'pa', text: 'P' }], missing: [] });
  assert.deepEqual(C.written(['hi'], { en: 'E', pa: '', hi: '' }), { shown: [{ lang: 'en', text: 'E' }], missing: ['hi'] }, 'not written yet: the English, and the page says so');
  assert.deepEqual(C.written(['en', 'hi'], { en: 'E' }), { shown: [{ lang: 'en', text: 'E' }], missing: ['hi'] }, 'never the same words twice');
  assert.deepEqual(C.written(['pa'], {}), { shown: [], missing: [] });
  assert.deepEqual(C.written(['en'], { pa: 'P' }), { shown: [{ lang: 'pa', text: 'P' }], missing: ['en'] }, 'only Punjabi is written: that, never an empty page');
});

test('words on screen in three languages, plain and without a long dash', () => {
  for (const [k, v] of Object.entries(READING_TEXT)) for (const l of ['en', 'pa', 'hi']) {
    assert.ok(v[l]?.trim(), `${k}.${l}`); assert.doesNotMatch(v[l], /[—–]/, `${k}.${l}`);
    if (l !== 'en') assert.match(v[l], l === 'pa' ? /[\u0A00-\u0A7F]/ : /[\u0900-\u097F]/, `${k}.${l}`);
  }
  assert.equal(rt('summary', 'en', { letters: 'Gurmukhi', meanings: 'English' }), 'Gurmukhi. Meaning: English');
});

// docs/READING-LANGUAGES.md lists the reading screens; each one named there really has the choice on the page.
test('every reading screen has the choice on the page itself', () => {
  const doc = read('docs/READING-LANGUAGES.md');
  const has = (f, re) => { assert.match(read(f), re, f); assert.ok(doc.includes(`\`${f}\``), `${f} is in docs/READING-LANGUAGES.md`); };
  for (const f of ['src/Reader.tsx', 'app/pothi/shabad.tsx', 'app/daily-quote.tsx', 'src/library/KirtanLines.tsx', 'src/library/SyncedText.tsx',
    'src/sources/components.tsx', 'src/sggs/Search.tsx', 'src/sggs/ShabadSearch.tsx', 'app/search.tsx', 'app/pothi/index.tsx', 'app/ask.tsx']) has(f, /<LanguageChooser/);
  for (const f of ['app/about-sikhism.tsx', 'app/personalities.tsx', 'app/historic-gurdwaras.tsx', 'app/terms.tsx', 'app/sakhis.tsx', 'app/sakhi/[id].tsx', 'app/guru/[id].tsx']) has(f, /<WordLangChooser/);
  for (const f of ['app/bani/[id].tsx', 'app/sggs.tsx', 'app/granths/read.tsx', 'app/hukamnama.tsx', 'app/sangrand.tsx']) has(f, /<Reader\b/);
});

test('no screen keeps letters or meanings of its own any more', () => {
  const files = [];
  const walk = (d) => { for (const f of readdirSync(join(ROOT, d))) { const p = `${d}/${f}`; if (statSync(join(ROOT, p)).isDirectory()) walk(p); else if (/\.tsx?$/.test(f)) files.push(p); } };
  walk('app'); walk('src');
  for (const f of files) assert.doesNotMatch(read(f), /setSetting\('(translit|hindiTranslit|gurmukhi|english|punjabi|hindi)'|setPref\('(roman|english|punjabi|hindi)'|settings\.(translit|hindiTranslit)\b/, f);
});

console.log(`\n${n} reading choice tests passed`);
