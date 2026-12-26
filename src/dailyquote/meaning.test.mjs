// Tests for the Pangti meaning pills (feat_quote_meaning_toggle), Saved quotes (feat_saved_quotes) and the meaning
// choice by section (feat_meaning_by_section): src/dailyquote/meaning.ts, saved.ts and their settings storage.
// Run: npm run test:quote-meaning (also part of `npm test --prefix backend`).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MEANING_LANGS, availableLangs, cleanOwnMeanings, effectiveQuotePref, isQuoteMeaning, meaningsOf, nitnemOverride, quoteMeaning } from './meaning.ts';
import { pickPangti } from './logic.ts';
import { MAX_SAVED_QUOTES, cleanSavedQuotes, isSavedQuote, quoteKey, removeQuote, toSaved, toggleQuote } from './saved.ts';
import { DEFAULT_SETTINGS, cleanSettings } from '../settings.ts';
import { migrate } from '../storeMigrate.ts';

let passed = 0;
const test = (name, fn) => { try { fn(); passed++; } catch (e) { console.error(`FAIL ${name}\n`, e); process.exitCode = 1; } };

const line = (id, gurmukhi, extra = {}) => ({ id, ang: 5, gurmukhi, heading: false, translit: '', translitHi: '', english: 'EN ' + id, punjabi: '', hindi: 'HI ' + id, ...extra });
const day = (date, lines) => ({ date, ang: 5, time: null, lines, audio: { hukamnama: null, katha: null }, credit: { text: '', audio: '', page: '' }, timings: null });
const g = 'ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥';
const d = day('2026-12-14', [line(2, g)]); // English and Hindi meanings, no Punjabi

// ---------- meaning pills ----------
test('only languages the line has a meaning in can be chosen', () => {
  assert.deepEqual(availableLangs(meaningsOf(d.lines[0])), ['en', 'hi']);
  assert.deepEqual(availableLangs({ en: '  ', pa: '', hi: '' }), [], 'blank meanings count as missing');
  assert.deepEqual(MEANING_LANGS, ['en', 'pa', 'hi']);
});
test('a chosen language with a meaning shows that meaning, unchanged', () => {
  const m = meaningsOf(d.lines[0]);
  assert.deepEqual(quoteMeaning(m, 'hi', 'en'), { meaning: 'HI 2', meaningLang: 'hi', chosenMissing: false });
  assert.deepEqual(quoteMeaning(m, 'en', 'hi'), { meaning: 'EN 2', meaningLang: 'en', chosenMissing: false });
});
test('a chosen language the line lacks is never made up: today\'s rule, and it says so', () => {
  const r = quoteMeaning(meaningsOf(d.lines[0]), 'pa', 'hi');
  assert.deepEqual(r, { meaning: 'HI 2', meaningLang: 'hi', chosenMissing: true });
  assert.equal(quoteMeaning(meaningsOf(d.lines[0]), 'pa', 'pa').meaningLang, 'en');
});
test('"same" is exactly today\'s behaviour (aidsFor), for every screen language', () => {
  for (const l of ['pa', 'en', 'hi']) {
    const before = pickPangti(d, l);
    const same = pickPangti(d, l, 'same');
    assert.deepEqual(same, before);
    const viaRule = quoteMeaning(before.meanings, 'same', l);
    assert.equal(viaRule.meaning, before.meaning); assert.equal(viaRule.meaningLang, before.meaningLang); assert.equal(viaRule.chosenMissing, false);
  }
});
test('the Pangti keeps the Gurmukhi and all three meanings as the data has them', () => {
  const p = pickPangti(d, 'en', 'hi');
  assert.equal(p.gurmukhi, g); assert.equal(p.meaning, 'HI 2'); assert.equal(p.meaningLang, 'hi');
  assert.deepEqual(p.meanings, { en: 'EN 2', pa: '', hi: 'HI 2' }); assert.equal(p.lineId, 2);
});
test('the Pangti\'s own choice counts only while Settings offers it; else the choice of all Gurbani pages', () => {
  assert.equal(effectiveQuotePref('hi', false), 'same');
  assert.equal(effectiveQuotePref('pa', true), 'pa');
  assert(isQuoteMeaning('same') && isQuoteMeaning('pa') && !isQuoteMeaning('xx') && !isQuoteMeaning(null));
});

// ---------- Nitnem's own choice ----------
test('Nitnem uses its own meanings only with the switch on, in a Nitnem bani, after the person chose them', () => {
  const own = { pa: true, hi: false, en: false };
  assert.deepEqual(nitnemOverride(own, true, true), { prefs: own, chosen: true });
  assert.equal(nitnemOverride(own, false, true), null, 'switch off: the shared choice, as before');
  assert.equal(nitnemOverride(own, true, false), null, 'another reader: the shared choice');
  assert.equal(nitnemOverride(null, true, true), null, 'no own choice: the shared choice');
  const o = nitnemOverride(own, true, true); o.prefs.pa = false; assert.equal(own.pa, true, 'a copy, the setting is not changed');
});
test('own meanings are cleaned', () => {
  assert.equal(cleanOwnMeanings(undefined), null); assert.equal(cleanOwnMeanings([true]), null); assert.equal(cleanOwnMeanings({}), null); assert.equal(cleanOwnMeanings('pa'), null);
  assert.deepEqual(cleanOwnMeanings({ pa: true }), { pa: true, hi: false, en: false });
  assert.deepEqual(cleanOwnMeanings({ pa: false, hi: false, en: false }), { pa: false, hi: false, en: false }, 'all off is a choice and is kept');
  assert.deepEqual(cleanOwnMeanings({ pa: 'yes', en: true }), { pa: false, hi: false, en: true });
});

// ---------- settings storage ----------
test('the defaults keep today\'s behaviour', () => {
  assert.equal(DEFAULT_SETTINGS.quoteMeaning, 'same'); assert.equal(DEFAULT_SETTINGS.nitnemMeanings, null);
  assert.equal(cleanSettings({}).quoteMeaning, 'same'); assert.equal(cleanSettings({}).nitnemMeanings, null);
  assert.equal(migrate({ version: 2, settings: { fontSize: 30 } }).settings.quoteMeaning, 'same', 'settings saved by an older version');
});
test('the choices are kept with the other settings and survive a save and load', () => {
  const s = { ...DEFAULT_SETTINGS, quoteMeaning: 'hi', nitnemMeanings: { pa: true, hi: true, en: false } };
  const back = migrate(JSON.parse(JSON.stringify({ version: 2, settings: s })));
  assert.equal(back.settings.quoteMeaning, 'hi'); assert.deepEqual(back.settings.nitnemMeanings, { pa: true, hi: true, en: false });
  assert.equal(back.settings.fontSize, DEFAULT_SETTINGS.fontSize, 'other settings untouched');
});
test('bad saved choices fall back to the defaults', () => {
  assert.equal(cleanSettings({ quoteMeaning: 'fr' }).quoteMeaning, 'same');
  assert.equal(cleanSettings({ quoteMeaning: 3 }).quoteMeaning, 'same');
  assert.equal(cleanSettings({ nitnemMeanings: 'pa' }).nitnemMeanings, null);
});

// ---------- Saved quotes ----------
test('a Pangti saves with its own text and is one item per line and day', () => {
  const p = pickPangti(d, 'en');
  const q = toSaved(p, 1000);
  assert.deepEqual(q, { key: '2026-12-14:2', gurmukhi: g, meanings: { en: 'EN 2', pa: '', hi: 'HI 2' }, ang: 5, date: '2026-12-14', savedAt: 1000 });
  assert.equal(quoteKey(p), q.key);
  let list = toggleQuote([], q);
  assert(isSavedQuote(list, q.key));
  assert.equal(toggleQuote(list, toSaved(p, 2000)).length, 0, 'pressed again: taken out');
  list = toggleQuote(list, { ...q, key: '2026-12-15:9', date: '2026-12-15', savedAt: 3000 });
  assert.deepEqual(list.map((x) => x.key), ['2026-12-15:9', '2026-12-14:2'], 'newest first');
  assert.deepEqual(removeQuote(list, '2026-12-14:2').map((x) => x.key), ['2026-12-15:9']);
});
test('saved quotes are cleaned on load', () => {
  const good = { key: '2026-12-14:2', gurmukhi: g, meanings: { en: 'E', pa: 'P', hi: 'H' }, ang: 5, date: '2026-12-14', savedAt: 5 };
  assert.deepEqual(cleanSavedQuotes(JSON.stringify([good])), [good]);
  assert.deepEqual(cleanSavedQuotes('nonsense'), []); assert.deepEqual(cleanSavedQuotes({}), []);
  const out = cleanSavedQuotes([good, good, { ...good, key: 'x', gurmukhi: ' ' }, { ...good, key: 'y', date: '14 Dec' }, null, { ...good, key: 'z', ang: -3, meanings: { en: 7 } }]);
  assert.deepEqual(out.map((x) => x.key), ['2026-12-14:2', 'z'], 'duplicates, blank text and bad dates dropped');
  assert.equal(out[1].ang, null); assert.deepEqual(out[1].meanings, { en: '', pa: '', hi: '' });
  const many = Array.from({ length: MAX_SAVED_QUOTES + 5 }, (_, i) => ({ ...good, key: 'k' + i, savedAt: i + 1 }));
  const kept = cleanSavedQuotes(many);
  assert.equal(kept.length, MAX_SAVED_QUOTES); assert.equal(kept[0].key, 'k' + (MAX_SAVED_QUOTES + 4), 'the newest are kept');
});

// ---------- the screens use these, behind their switches ----------
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
test('each feature sits behind its own switch; the choice on the page is on by default (owner, 25 Dec 2026), the other two off', () => {
  const content = read('../content.tsx');
  assert.match(content, /feat_quote_meaning_toggle: 'on'/);
  for (const f of ['feat_saved_quotes', 'feat_meaning_by_section']) assert(new RegExp(`${f}: 'off'`).test(content), f + ' off in DEFAULT_CONFIG');
  const server = read('../../backend/server.js');
  assert(server.includes("key: 'feat_quote_meaning_toggle'"));
  for (const f of ['feat_saved_quotes', 'feat_meaning_by_section']) assert(server.includes(`key: '${f}'`) && !new RegExp(`MVP_ON = \\[[^\\]]*'${f}'`).test(server), f + ' in the dashboard, not on by default');
  const screen = read('../../app/daily-quote.tsx');
  assert(/on\('quote_meaning_toggle'\)/.test(screen) && /<LanguageChooser have=\{reading\.have\}/.test(screen), 'the choice of every Gurbani page, which says what the line has no meaning in');
  assert(/on\('saved_quotes'\)/.test(screen) && /pickPangti\(day, lang, pref, rule\)/.test(screen));
  assert(/on\('meaning_by_section'\)/.test(read('../../app/settings.tsx')) && /on\('meaning_by_section'\)/.test(read('../../app/bani/[id].tsx')));
  assert(/<SavedQuotes \/>/.test(read('../../app/favorites.tsx')) && /on\('saved_quotes'\)/.test(read('./SavedQuotes.tsx')));
});

console.log(`quote meaning ok (${passed} tests)`);
