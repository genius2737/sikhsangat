// Tests for the one reading choice (src/reading): letters, meanings, what BaniDB lacks, and the languages of our own pages.
// Run: node src/reading/choice.test.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './choice.ts';
import { linesFor } from '../scripts/logic.ts';
import { READING_TEXT, missingLines, rt } from './text.ts';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };
const L = (gurmukhi, roman, devanagari) => ({ gurmukhi, roman, devanagari });
const line = { translit: 'roman', hindiTranslit: 'देव', punjabi: 'ਪੰ', hindi: 'हिं', english: 'en' };
const have = (o) => ({ ...C.haveOf([line]), ...o });
const chosen = (pa, hi, en) => ({ prefs: { pa, hi, en }, chosen: true });

test('letters: Gurmukhi first; any one, two or all three; never none', () => {
  assert.deepEqual(C.DEFAULT_LETTERS, L(true, false, false));
  let l = C.toggleLetter(C.DEFAULT_LETTERS, 'roman');
  l = C.toggleLetter(l, 'devanagari'); assert.deepEqual(l, L(true, true, true));
  l = C.toggleLetter(C.toggleLetter(l, 'gurmukhi'), 'roman'); assert.deepEqual(l, L(false, false, true));
  assert.deepEqual(C.toggleLetter(l, 'devanagari'), L(true, false, false), 'the last other one goes: Gurmukhi comes back');
  assert.deepEqual(C.toggleLetter(C.DEFAULT_LETTERS, 'gurmukhi'), C.DEFAULT_LETTERS, 'Gurmukhi alone stays on');
  assert.equal(C.onlyLetter(l, 'devanagari'), true); assert.equal(C.onlyLetter(l, 'roman'), false);
  assert.deepEqual(C.cleanLetters('{nope'), C.DEFAULT_LETTERS);
  assert.deepEqual(C.cleanLetters({ gurmukhi: false }), C.DEFAULT_LETTERS, 'none on: Gurmukhi comes back');
  assert.deepEqual(C.cleanLetters(JSON.stringify({ gurmukhi: false, roman: true, devanagari: 'yes' })), L(false, true, false));
});

// The owner, 29 Dec 2026: only the English meaning and Shahmukhi (taken out that day) on every line. Another letter pressed, then
// Gurmukhi pressed to go back to it: that turned the Gurmukhi off.
test('letters saved before the change: Gurmukhi comes back once, the other choices stay, and it is never touched again', () => {
  const open = (gurmukhi, roman, devanagari, shahmukhi) => C.openLetters(JSON.stringify({ gurmukhi, roman, devanagari, shahmukhi }));
  assert.deepEqual(open(false, false, true, true), { letters: L(true, false, true), mended: true }, 'the owner: his Hindi letters stay');
  assert.deepEqual(open(false, false, false, true), { letters: L(true, false, false), mended: true }, 'only Shahmukhi');
  assert.deepEqual(open(true, true, false, true), { letters: L(true, true, false), mended: true });
  assert.deepEqual(C.openLetters(JSON.stringify(L(false, true, false))), { letters: L(true, true, false), mended: true }, 'saved before Shahmukhi was there');
  for (const raw of ['{nope', 'null', '[]', '7']) assert.deepEqual(C.openLetters(raw).letters, C.DEFAULT_LETTERS, raw);
  // What is written from now on, mended or chosen, is opened as it is, a hidden Gurmukhi too.
  for (const l of [L(true, false, false), L(false, true, false), L(false, false, true), L(true, true, true)])
    assert.deepEqual(C.openLetters(JSON.stringify(C.packLetters(l))), { letters: l, mended: false });
  assert.ok(!('shahmukhi' in C.packLetters(open(true, false, false, true).letters)), 'a saved Shahmukhi is dropped');
  const store = read('src/reading/letters.ts');
  assert.match(store, /openLetters\(raw\)/); assert.match(store, /\}, packLetters\);/, 'every write carries the mark');
  assert.match(store, /tell\(got\.value, !!got\.mended\)/, 'the mended choice is written back, so it happens once');
});

test('the chooser: three letters, three meanings, no All or None; hiding the Gurmukhi is asked about; one press brings it back', () => {
  assert.deepEqual(C.LETTER_ORDER.map((k) => READING_TEXT[k].en), ['Gurmukhi', 'Hindi letters', 'English letters']);
  assert.deepEqual([READING_TEXT.roman.pa, READING_TEXT.roman.hi], ['ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ', 'अंग्रेज़ी अक्षर']);
  const c = read('src/reading/LanguageChooser.tsx');
  assert.doesNotMatch(c, /rt\('(all|none)'/); assert.ok(!READING_TEXT.all && !READING_TEXT.none && !READING_TEXT.shahmukhi);
  assert.match(c, /k === 'gurmukhi' && letters\[k\] \? setAsk\(true\) : flip\(k\)/);
  assert.match(c, /!letters\.gurmukhi \? \(/, 'the way back is also there while the row is closed');
  assert.match(c, /setLetters\(DEFAULT_LETTERS\)/);
  for (const f of ['src/Reader.tsx', 'src/reading/AidLines.tsx', 'src/api/banidb.ts', 'src/sources/logic.ts']) assert.doesNotMatch(read(f), /shahmukhi/i, f);
});

test('a line that lacks the chosen letters shows its Gurmukhi, also where Gurmukhi is hidden', () => {
  assert.equal(linesFor({ gurmukhi: 'ਨ', translit: 'n' }, L(false, false, true)).gurmukhi, true);
  for (const f of ['app/rakhya/rakhiya.tsx', 'app/rakhya/shabad.tsx', 'src/Reader.tsx']) assert.match(read(f), /linesFor\(/, f);
});

test('letters chosen before, screen by screen, are carried over; nothing that was on goes', () => {
  const app = (settings) => JSON.stringify({ settings }), src = (aids) => JSON.stringify({ aids });
  assert.equal(C.legacyLetters(null, null, null, null), null);
  assert.equal(C.legacyLetters(app({ translit: false, gurmukhi: true }), 'not json', '{}', '[]'), null);
  assert.deepEqual(C.legacyLetters(app({ translit: true }), null, null, null), L(true, true, false));
  assert.deepEqual(C.legacyLetters(app({ translit: true, gurmukhi: false }), null, null, null), L(true, true, false), 'Gurmukhi hidden long ago comes back');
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

// The owner, 31 Dec 2026: the Hindi meaning was there, but behind a closed row, and was not found.
test('the three meanings are buttons in sight, each by its own name; the letters open from a button above them', () => {
  const c = read('src/reading/LanguageChooser.tsx'), at = c.indexOf('export function LanguageChooser'), body = c.slice(at, c.indexOf('\nfunction Hint', at));
  assert.ok(body.indexOf('<MeaningPills own={own} ownNames />') > 0 && body.indexOf('<MeaningPills') < body.indexOf('{open ? ('), 'not behind the button');
  assert.match(c, /LANG_OWN = \{ pa: 'ਪੰਜਾਬੀ', hi: 'हिंदी', en: 'English' \}/);
});

test('a meaning BaniDB gives for some lines only is said; headings are not counted', () => {
  const g = (gurmukhi, o) => ({ gurmukhi, english: 'en', punjabi: 'ਪੰ', hindi: 'हिं', ...o });
  const whole = [g('ਸਲੋਕੁ ਮਃ ੩ ॥', { punjabi: '', hindi: '' }), g('ਜੀਉ ਤਪਤੁ ਹੈ ਬਾਰੋ ਬਾਰ ॥')];
  assert.equal(C.haveOf(whole).some, undefined, 'only the heading lacks it');
  const part = C.haveOf([...whole, g('ਤਪਿ ਤਪਿ ਖਪੈ ਬਹੁਤੁ ਬੇਕਾਰ ॥', { hindi: '' })]);
  assert.deepEqual(part.some, ['hi']);
  assert.deepEqual(missingLines(C.missingFrom(chosen(false, true, false), C.DEFAULT_LETTERS, part), 'en'), ['BaniDB has no Hindi meaning for some of these lines.']);
  assert.deepEqual(missingLines(C.missingFrom(chosen(true, false, true), C.DEFAULT_LETTERS, part), 'en'), [], 'only for a meaning that is on');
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
