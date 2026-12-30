// Tests for karaoke in three languages (src/library/rowsLogic.ts, feat_karaoke_scripts). Run: npm run test:karaoke-scripts
// The sample uses placeholder words in the shape of BaniDB's live answers (field names checked against api.banidb.com).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as R from './rowsLogic.ts';
import { aidsFromPage, aidsFromShabad, aidsOfAng, aidsOfVerse, lineKey } from './kirtanText.ts';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
let n = 0;
const test = (name, fn) => { fn(); n++; console.log(`ok  : ${name}`); };
const verse = (id, line, uni, tl = {}, tr = {}) => ({
  verseId: id, lineNo: line, verse: { unicode: uni },
  transliteration: { english: `roman ${id}`, hindi: `देव ${id}`, ...tl },
  translation: { en: { bdb: `english ${id}` }, pu: { ss: { unicode: `ਪੰਜਾਬੀ ${id}` } }, hi: { ss: `हिंदी ${id}` }, ...tr },
});

const ALL = { pa: true, hi: true, en: true };
test('defaults: Gurmukhi plus English meaning; each extra row has its own switch', () => {
  assert.deepEqual(R.DEFAULT_ROW_PREFS, { devanagari: false, roman: false, en: true, hi: false });
  const p = R.toggleRow(R.toggleRow(R.DEFAULT_ROW_PREFS, 'roman'), 'en');
  assert.deepEqual(p, { devanagari: false, roman: true, en: false, hi: false });
  assert.deepEqual(R.TOGGLE_KEYS, ['devanagari', 'roman', 'en', 'hi']);
});

test('saved choices are cleaned: bad data gives the defaults, good values are kept', () => {
  assert.deepEqual(R.cleanRowPrefs(null), R.DEFAULT_ROW_PREFS);
  assert.deepEqual(R.cleanRowPrefs('{nope'), R.DEFAULT_ROW_PREFS);
  assert.deepEqual(R.cleanRowPrefs({ roman: 'yes', hi: true, en: false }), { devanagari: false, roman: false, en: false, hi: true });
  assert.deepEqual(R.cleanRowPrefs(JSON.stringify({ devanagari: true })), { devanagari: true, roman: false, en: true, hi: false });
});

test('rows come in a fixed order, Gurmukhi always first; a row with no text is marked missing, never invented', () => {
  const all = { devanagari: true, roman: true, en: true, hi: true };
  const rows = R.buildRows('ਕਖ ਗਘ', { roman: 'kakh gagh', en: 'english' }, all);
  assert.deepEqual(rows.map((r) => r.key), ['gurmukhi', 'devanagari', 'roman', 'en', 'hi']);
  assert.equal(rows[0].text, 'ਕਖ ਗਘ');
  assert.deepEqual(rows.filter((r) => r.missing).map((r) => r.key), ['devanagari', 'hi']);
  assert.ok(rows.filter((r) => r.missing).every((r) => r.text === ''));
  assert.deepEqual(R.buildRows('ਕਖ', undefined, R.DEFAULT_ROW_PREFS).map((r) => [r.key, r.missing]), [['gurmukhi', false], ['en', true]]);
  assert.equal(R.NOT_AVAILABLE, 'not available');
});

test('the current line is lit in all rows; a line that is not current is lit in none', () => {
  const rows = R.buildRows('ਕਖ ਗਘ', { devanagari: 'क ख', roman: 'kakh gagh', en: 'e', hi: 'ह' }, { devanagari: true, roman: true, en: true, hi: true });
  for (const r of rows) assert.deepEqual(R.litFor(r, 'ਕਖ ਗਘ', true, null), { whole: true, word: -1 }, r.key);
  for (const r of rows) assert.deepEqual(R.litFor(r, 'ਕਖ ਗਘ', false, 1), { whole: false, word: -1 }, r.key);
});

test('word by word in Roman and Devanagari only when the word count matches the Gurmukhi line', () => {
  const gur = 'ਕਖ ਗਘ ਙਚ';
  const rows = R.buildRows(gur, { roman: 'a b c', devanagari: 'अ ब', en: 'one two three', hi: 'x y z' }, { devanagari: true, roman: true, en: true, hi: true });
  const by = Object.fromEntries(rows.map((r) => [r.key, r]));
  assert.deepEqual(R.litFor(by.roman, gur, true, 1), { whole: false, word: 1 }, 'same count: word by word');
  assert.deepEqual(R.litFor(by.devanagari, gur, true, 1), { whole: true, word: -1 }, 'different count: the whole line');
  assert.deepEqual(R.litFor(by.en, gur, true, 1), { whole: true, word: -1 }, 'meanings light the whole line');
  assert.deepEqual(R.litFor(by.hi, gur, true, 1), { whole: true, word: -1 });
  assert.deepEqual(R.litFor(by.roman, gur, true, null), { whole: true, word: -1 }, 'kirtan timing is per line: the whole line');
  assert.equal(R.sameWordCount('a  b', 'x y'), true);
  assert.equal(R.sameWordCount('', ''), false);
});

test('a missing row is never lit', () => {
  const [, en] = R.buildRows('ਕਖ', undefined, R.DEFAULT_ROW_PREFS);
  assert.deepEqual(R.litFor(en, 'ਕਖ', true, null), { whole: false, word: -1 });
});

test('BaniDB field names: transliteration.english/.hindi, translation.en/pu/hi; text kept exactly', () => {
  const v = verse(1, 1, 'ੴ ਸਤਿ ਨਾਮੁ', { hindi: 'ੴ सति नामु' });
  const a = aidsOfVerse(v);
  assert.equal(a.roman, 'roman 1');
  assert.equal(a.devanagari, 'ੴ सति नामु', 'Devanagari line with the ੴ sign is BaniDB\'s Devanagari, kept exactly');
  assert.equal(a.en, 'english 1');
  assert.equal(a.hi, 'हिंदी 1');
  assert.equal(aidsOfVerse(verse(2, 2, 'ਕਖ', { hindi: 'ਕਖ ਗਘ' })).devanagari, undefined, 'a Gurmukhi "Hindi" line is not Devanagari');
});

test('ang answers (word-timed paath): aids only for lines whose Gurmukhi matches exactly, by line number', () => {
  const page = { page: [verse(1, 1, 'ਕਖ ਗਘ ॥'), verse(2, 2, 'ਚਛ ਜਝ ॥'), verse(3, 3, 'ਟਠ ਡਢ ॥')] };
  const used = new Set();
  const m = aidsFromPage(page, new Map([[1, 'ਕਖ ਗਘ ॥'], [2, 'ਹੋਰ ਲਾਈਨ ॥'], [3, 'ਟਠ  ਡਢ ॥']]), used);
  assert.equal(m.get(1).en, 'english 1');
  assert.equal(m.has(2), false, 'different text: nothing from it');
  assert.ok(m.has(3), 'spacing does not matter');
  assert.ok(used.has('en.bdb'));
  assert.equal(aidsFromPage(null, new Map([[1, 'x']])).size, 0);
  assert.equal(aidsFromShabad({ verses: [verse(7, 1, 'ਕਖ')] }, new Map([[7, 'ਕਖ']])).get(7).roman, 'roman 7');
});

test('two verses on one printed line of an Ang: each has its own meaning (Ang 14, line 2)', () => {
  const page = { page: [verse(1, 2, 'ਕਖ ਗਘ ॥'), verse(2, 2, 'ਚਛ ਜਝ ॥'), verse(3, 2, 'ਟਠ ਡਢ ॥')] };
  const m = aidsOfAng(page, ['ਕਖ ਗਘ ॥', 'ਚਛ  ਜਝ ॥', 'ਹੋਰ ॥']);
  assert.equal(m.get(lineKey('ਕਖ ਗਘ ॥')).en, 'english 1');
  assert.equal(m.get(lineKey('ਚਛ ਜਝ ॥')).en, 'english 2');
  assert.equal(m.size, 2, 'a line that is not asked for, or not exactly BaniDB\'s, gets nothing');
  assert.match(readFileSync(new URL('./hooks.ts', import.meta.url), 'utf8'), /aidsOfAng\(raw, tm\.lines/);
});

test('ahead-of-time fetch: the current ang and the next ones, SGGS only, once each', () => {
  const lines = [[5, 1], [5, 2], [6, 1], [6, 2], [7, 1], [8, 1], [9, 1]].map(([ang, line]) => ({ ang, line, words: [{ w: 'ਕਖ' }] }));
  assert.deepEqual(R.angsAhead(lines, 0), [5, 6, 7]);
  assert.deepEqual(R.angsAhead(lines, 3), [6, 7, 8]);
  assert.deepEqual(R.angsAhead(lines, 6), [9]);
  assert.deepEqual(R.angsAhead([{ ang: 5000, line: 40000 }, { ang: null, line: null }], 0), [], 'not an SGGS place: nothing to ask');
  assert.deepEqual([...R.wantOfAng(lines, 5)], [[1, 'ਕਖ'], [2, 'ਕਖ']]);
  assert.equal(R.angUrl(12), 'https://api.banidb.com/v2/angs/12/G');
});

test('the credit names BaniDB and whose meanings are shown, for the rows that are on', () => {
  assert.equal(R.rowsCredit(new Set(['en.bdb', 'hi.ss', 'pa.ss']), R.DEFAULT_ROW_PREFS), 'Text and meanings: BaniDB');
  assert.equal(R.rowsCredit(new Set(['en.ssk', 'pa.ss']), R.DEFAULT_ROW_PREFS), 'Text and meanings: BaniDB (Dr. Sant Singh Khalsa)');
  assert.equal(R.rowsCredit([], { devanagari: true, roman: false, en: false, hi: false }), 'Text and meanings: BaniDB');
});

test('the ang cache keeps only the 50 used most recently', () => {
  const c = new Map();
  for (let a = 1; a <= 60; a++) R.keepRecent(c, `t:${a}`, a);
  assert.equal(R.ANG_CACHE_MAX, 50);
  assert.equal(c.size, 50);
  assert.ok(!c.has('t:10') && c.has('t:11') && c.has('t:60'));
  R.keepRecent(c, 't:11', 11); // used again, so the next one in line goes instead
  R.keepRecent(c, 't:61', 61);
  assert.ok(c.has('t:11') && !c.has('t:12'));
});

test('wiring: behind feat_karaoke_scripts (on by default since 25 Dec 2026), remembered per person, kirtan keeps its not verified label, no playback changes', () => {
  const content = readFileSync(join(ROOT, 'src/content.tsx'), 'utf8');
  assert.match(content, /feat_karaoke_scripts: 'on'/);
  assert.match(readFileSync(join(ROOT, 'backend/server.js'), 'utf8'), /key: 'feat_karaoke_scripts'/);
  for (const f of ['KirtanLines', 'SyncedText']) {
    const ui = readFileSync(join(ROOT, `src/library/${f}.tsx`), 'utf8');
    assert.match(ui, /on\('karaoke_scripts'\)/, f);
    assert.match(ui, /<LanguageChooser navy/, `${f}: the choice is on the view itself, the same one as everywhere`);
    assert.doesNotMatch(ui, /seekTo|seekBy|\.play\(|toggle\(/, f);
  }
  assert.match(readFileSync(join(ROOT, 'src/library/KirtanLines.tsx'), 'utf8'), /NOT_VERIFIED_LABEL/);
  assert.match(readFileSync(join(ROOT, 'src/reading/letters.ts'), 'utf8'), /sangat\.karaokeRows\.v1/, 'the rows chosen before the one store are carried over');
});

// ---- Punjabi meaning first (feat_meanings_punjabi) ----
test('meanings: all three on by default; saved choices are cleaned and toggled one at a time', () => {
  assert.deepEqual(R.DEFAULT_MEANING_PREFS, { pa: true, hi: false, en: false }, 'one meaning until the person chooses');
  assert.deepEqual(R.defaultMeanings('en'), { pa: false, hi: false, en: true });
  assert.deepEqual(R.cleanMeaningPrefs('{nope'), R.DEFAULT_MEANING_PREFS);
  assert.deepEqual(R.cleanMeaningPrefs(JSON.stringify({ pa: false, hi: 'no' })), { pa: false, hi: false, en: false });
  assert.deepEqual(R.toggleMeaningRow(ALL, 'hi'), { pa: true, hi: false, en: true });
});

test('readers: one meaning until the person chooses, English where the text lacks the app language meaning', () => {
  const all = { pa: true, hi: true, en: true };
  const def = (lang) => ({ prefs: R.defaultMeanings(lang), chosen: false });
  assert.deepEqual(R.shownMeanings(def('en'), all), { pa: false, hi: false, en: true }, 'English app: English only');
  assert.deepEqual(R.shownMeanings(def('pa'), all), { pa: true, hi: false, en: false }, 'Punjabi app: Punjabi only');
  assert.deepEqual(R.shownMeanings(def('hi'), all), { pa: false, hi: true, en: false }, 'Hindi app: Hindi only');
  assert.deepEqual(R.shownMeanings(def('hi'), { pa: true, hi: false, en: true }), { pa: false, hi: false, en: true }, 'no Hindi meaning: English');
  assert.deepEqual(R.shownMeanings(def('pa'), { pa: false, hi: false, en: false }), { pa: true, hi: false, en: false }, 'nothing to fall back to');
  const mine = { prefs: { pa: true, hi: true, en: false }, chosen: true };
  assert.deepEqual(R.shownMeanings(mine, { pa: false, hi: false, en: true }), mine.prefs, 'a choice is kept as it is');
  assert.deepEqual(R.shownMeanings({ prefs: { pa: false, hi: false, en: false }, chosen: true }, all), { pa: false, hi: false, en: false }, 'all off stays off');
  assert.deepEqual(R.readerMeaningOrder(true), ['pa', 'hi', 'en']);
  assert.deepEqual(R.readerMeaningOrder(false), ['pa', 'en', 'hi']);
});

test('earlier meaning choices carry over to the shared store; an unchanged or new phone gets one meaning', () => {
  const app = (settings) => JSON.stringify({ version: 5, settings });
  const src = (aids) => JSON.stringify({ aids });
  assert.equal(R.legacyMeanings(null, null), null, 'new phone');
  assert.equal(R.legacyMeanings(app({ english: true, punjabi: false, hindi: false }), src({ english: true, punjabi: false, hindi: false })), null, 'never changed');
  assert.equal(R.legacyMeanings(app({ fontSize: 30 }), 'not json'), null, 'other settings only, bad data');
  assert.deepEqual(R.legacyMeanings(app({ english: true, punjabi: true, hindi: true }), null), { pa: true, hi: true, en: true }, 'all three on stays all three');
  assert.deepEqual(R.legacyMeanings(app({ english: true, hindi: true }), null), { pa: false, hi: true, en: true }, 'tour in Hindi: Hindi and English, as before');
  assert.deepEqual(R.legacyMeanings(app({ english: false, punjabi: false, hindi: false }), null), { pa: false, hi: false, en: false }, 'all off stays off');
  assert.deepEqual(R.legacyMeanings(null, src({ english: true, punjabi: true })), { pa: true, hi: false, en: true }, 'Granths reader choice');
  assert.deepEqual(R.legacyMeanings(app({ english: false, hindi: true }), src({ punjabi: true })), { pa: true, hi: true, en: true }, 'both changed: nothing that was on goes');
  assert.deepEqual(R.legacyMeanings({ settings: { punjabi: true } }, undefined), { pa: true, hi: false, en: true }, 'an object works too');
  const kp = readFileSync(new URL('./kirtanPrefs.ts', import.meta.url), 'utf8');
  assert.match(kp, /legacyMeanings\(app, sources\)/, 'used when the shared store is empty');
  assert.match(kp, /const APP_KEY = 'sangat-saathi:v1';/);
  assert.match(kp, /const SOURCES_KEY = 'sangat-saathi:sources:v1';/);
  assert.match(readFileSync(new URL('../store.tsx', import.meta.url), 'utf8'), /const KEY = 'sangat-saathi:v1';/, 'same key as the app store');
  assert.match(readFileSync(new URL('../sources/api.ts', import.meta.url), 'utf8'), /const KEY = 'sangat-saathi:sources:v1';/, 'same key as the sources store');
});

test('the Granths and Banis reader (Gutkas, and Ardas from Nitnem) uses the same meaning switches', () => {
  const c = readFileSync(new URL('../sources/components.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(c, /state\.aids/, 'no switches of its own: the Reader uses the shared ones for every text');
  assert.match(readFileSync(new URL('../Reader.tsx', import.meta.url), 'utf8'), /useReading\(verses, ownMeanings\?\.choice\)/);
});

test('with the switch on: Gurmukhi, Punjabi, Hindi, English, then the word rows', () => {
  const words = { devanagari: true, roman: true, en: false, hi: false };
  const aids = { devanagari: 'क', roman: 'k', pa: 'ਅਰਥ', hi: 'ह', en: 'e' };
  const rows = R.buildRows('ਕਖ', aids, words, ALL);
  assert.deepEqual(rows.map((r) => r.key), ['gurmukhi', 'pa', 'hi', 'en', 'devanagari', 'roman']);
  assert.deepEqual([rows[1].kind, rows[1].text], ['meaning', 'ਅਰਥ']);
  assert.deepEqual(R.buildRows('ਕਖ', aids, words, { pa: false, hi: false, en: true }).map((r) => r.key), ['gurmukhi', 'en', 'devanagari', 'roman']);
  assert.deepEqual(R.litFor(rows[1], 'ਕਖ', true, 0), { whole: true, word: -1 }, 'a meaning lights the whole line');
  assert.deepEqual(R.buildRows('ਕਖ', aids, words, ALL, false).map((r) => r.key), ['gurmukhi', 'devanagari', 'roman', 'pa', 'en', 'hi'], 'switch off: the words first, all three meanings still there');
});

test('a line with no Punjabi meaning says so, like the other two (owner, 25 Dec 2026: the page says plainly what BaniDB lacks)', () => {
  const words = { devanagari: false, roman: false, en: false, hi: false };
  const rows = R.buildRows('ਕਖ', { en: 'e' }, words, ALL);
  assert.deepEqual(rows.map((r) => [r.key, r.missing]), [['gurmukhi', false], ['pa', true], ['hi', true], ['en', false]]);
});

test('the Punjabi row is BaniDB translation.pu.ss.unicode only', () => {
  const words = { devanagari: false, roman: false, en: false, hi: false };
  const pa = (v) => R.buildRows('x', aidsOfVerse(v), words, R.DEFAULT_MEANING_PREFS).find((r) => r.key === 'pa')?.text;
  assert.equal(pa(verse(1, 1, 'x')), 'ਪੰਜਾਬੀ 1');
  assert.equal(pa(verse(1, 1, 'x', {}, { pu: { ft: { unicode: 'ft' } } })), '', 'another translator is not passed off as it');
});

test('extra text is asked for when any row or meaning is on; the credit counts the meanings shown', () => {
  const none = { devanagari: false, roman: false, en: false, hi: false };
  const off = { pa: false, hi: false, en: false };
  assert.equal(R.rowsWanted(none), false);
  assert.equal(R.rowsWanted(R.DEFAULT_ROW_PREFS), true);
  assert.equal(R.rowsWanted(none, R.DEFAULT_MEANING_PREFS), true);
  assert.equal(R.rowsWanted(R.DEFAULT_ROW_PREFS, off), false, 'the meaning switches replace the old English one');
  assert.equal(R.rowsCredit(new Set(['pa.ss', 'hi.ss', 'en.bdb']), none, { pa: true, hi: false, en: true }), 'Text and meanings: BaniDB (Prof. Sahib Singh)');
});

test('wiring: feat_meanings_punjabi is off by default, listed, remembered on the device, and used by every view', () => {
  const read = (p) => readFileSync(join(ROOT, p), 'utf8');
  assert.match(read('src/content.tsx'), /feat_meanings_punjabi: 'off'/);
  assert.match(read('backend/server.js'), /key: 'feat_meanings_punjabi'/);
  assert.match(read('backend/adminpreview.js'), /flag: 'feat_meanings_punjabi'/);
  assert.match(read('src/library/kirtanPrefs.ts'), /sangat\.meanings\.v1/);
  for (const f of ['src/library/KirtanLines.tsx', 'src/library/SyncedText.tsx', 'src/Reader.tsx']) assert.match(read(f), /on\('meanings_punjabi'\)/, f);
});

test('M8: the reader names a meaning under every line only when two or more are on screen', () => {
  assert.deepEqual(R.shownMeaningKeys({ pa: false, hi: false, en: true }, ALL), ['en']);
  assert.deepEqual(R.shownMeaningKeys(ALL, { pa: false, hi: false, en: true }), ['en'], 'on, but BaniDB has none for this text');
  assert.deepEqual(R.shownMeaningKeys(ALL, ALL), ['pa', 'hi', 'en']);
  const r = readFileSync(join(ROOT, 'src/Reader.tsx'), 'utf8');
  assert.match(r, /const nameMeanings = shownNow\.length > 1;/);
  assert.match(r, /\{nameMeanings \? <Text style=\{\[typo\('small', tr\(m\.key, lang\)/);
});

console.log(`\n${n} karaoke scripts tests passed`);
