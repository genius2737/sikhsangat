// Tests for the ready lines in Punjabi and Hindi: every line has all three languages, a page shows and reads its own language,
// a line the person wrote is never changed, and a phone without the voice reads nothing wrong.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/affirmations/languages.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import {
  EMPTY, THEMES, addItem, changedFrom, cleanState, copyTheme, deleteList, duplicateList, editItem, ensureReady, lineIn, linesFor, looksLikeGurbani,
  originalText, readyId, recordingId, removeItem, restoreItem, shownLines, toggleItem,
} from './logic.ts';
import { STARTER, WORDS } from './words.ts';
import { MAX_LINE, cleanRows, cleanUserLines } from './everywhere.ts';
import { tvPayload } from './tv.ts';
import { langOf, speaks, unspoken, voiceForAll, voiceForText } from './speak.ts';
const require = createRequire(import.meta.url);
const progress = require('../../backend/progress.js');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const LANGS = ['en', 'pa', 'hi'], theme = (t) => ({ kind: 'theme', theme: t });
const ready = ensureReady(EMPTY, 'calm', WORDS, 'Calm'), list = (s) => s.lists.find((l) => l.id === readyId('calm'));
const calm = WORDS.filter((w) => w.theme === 'calm');

test('all 100 lines have English, Punjabi and Hindi, each in its own letters, short, once, and not like Gurbani', () => {
  assert.equal(WORDS.length, 100);
  for (const l of LANGS) assert.equal(new Set(WORDS.map((w) => w[l])).size, 100, l);
  for (const w of [...WORDS, ...STARTER]) {
    assert.match(w.pa, /^[\u0A01-\u0A71\s\u0964,.!?'-]+$/, w.id); assert.match(w.hi, /^[\u0901-\u0963\s\u0964,.!?'-]+$/, w.id);
    for (const l of LANGS) { assert.ok(w[l].length <= MAX_LINE, w[l]); assert.ok(!looksLikeGurbani(w[l]), w[l]); assert.equal(langOf(w[l]), l); }
  }
});
test('the owner\'s starter lines have the same words in the dashboard and in the app', () => {
  const seed = JSON.parse(fs.readFileSync(new URL('../data/seed/affirm_lines.json', import.meta.url), 'utf8'));
  assert.deepEqual(seed.map((r) => [r.text, r.pa, r.hi]), STARTER.map((s) => [s.en, s.pa, s.hi]));
});
test('every theme shows its lines in the language of the page, none lost', () => {
  for (const t of THEMES) for (const l of LANGS) assert.deepEqual(linesFor(theme(t), WORDS, [], l).map((x) => x.text), WORDS.filter((w) => w.theme === t).map((w) => w[l]));
});
test('each language of a ready line keeps its own recording', () => {
  assert.deepEqual(LANGS.map((l) => recordingId(linesFor(theme('calm'), WORDS, [], l)[0])), [calm[0].id, `${calm[0].id}-pa`, `${calm[0].id}-hi`]);
});
test('in a changed ready list, untouched lines follow the page and the person\'s own words never change', () => {
  let s = editItem(ready, readyId('calm'), calm[1].id, 'My own words', WORDS, 'pa');
  s = addItem(s, readyId('calm'), 'ਮੇਰੀ ਆਪਣੀ ਪੰਕਤੀ', 'mine-1');
  for (const l of LANGS) {
    const got = linesFor(theme('calm'), WORDS, s.lists, l);
    assert.equal(got[0].text, calm[0][l]); assert.equal(got[1].text, 'My own words'); assert.equal(got[1].rec, undefined); assert.equal(got.at(-1).text, 'ਮੇਰੀ ਆਪਣੀ ਪੰਕਤੀ');
  }
  assert.equal(changedFrom(list(s), calm[1].id, WORDS, 'hi'), calm[1].hi);
  assert.equal(changedFrom(list(s), calm[0].id, WORDS, 'hi'), null);
  assert.equal(originalText(list(s), 'mine-1', WORDS, 'pa'), null);
});
test('the ready English typed on a Punjabi page is the person\'s own line, also after saving, syncing and switching off and on', () => {
  let s = editItem(ready, readyId('calm'), calm[0].id, calm[0].en, WORDS, 'pa');
  assert.equal(list(s).items[0].own, true);
  s = toggleItem(toggleItem(s, readyId('calm'), calm[0].id), readyId('calm'), calm[0].id);
  s = cleanState(JSON.parse(JSON.stringify(s)));
  assert.equal(linesFor(theme('calm'), WORDS, s.lists, 'pa')[0].text, calm[0].en);
  const kept = progress.clean({ affirm_lists: { lists: s.lists.map((l) => ({ ...l, at: 1 })) } }).affirm_lists;
  assert.equal(kept.lists[0].items[0].own, true, 'and in the account');
  const back = restoreItem(s, readyId('calm'), calm[0].id, WORDS);
  assert.equal(linesFor(theme('calm'), WORDS, back.lists, 'pa')[0].text, calm[0].pa);
  assert.equal(restoreItem(back, readyId('calm'), calm[0].id, WORDS), null);
});
test('writing the ready words back in the page\'s language makes the line the original again', () => {
  const s = editItem(editItem(ready, readyId('calm'), calm[0].id, 'x y z', WORDS, 'hi'), readyId('calm'), calm[0].id, calm[0].hi, WORDS, 'hi');
  assert.deepEqual(LANGS.map((l) => linesFor(theme('calm'), WORDS, s.lists, l)[0].text), LANGS.map((l) => calm[0][l]));
});
test('a copy takes the words of the page and keeps them on every page', () => {
  const a = copyTheme(EMPTY, 'calm', WORDS, 'Mine', 1, 'pa'), b = duplicateList(ready, readyId('calm'), 'Mine', 1, WORDS, 'pa');
  for (const s of [a, b]) {
    const l = s.lists.find((x) => !x.base); assert.equal(l.lang, 'pa');
    for (const lang of LANGS) assert.deepEqual(linesFor({ kind: 'list', id: l.id }, WORDS, s.lists, lang).map((x) => x.text), calm.map((w) => w.pa));
  }
});
test('a removed line or list takes the recordings of all its languages with it', () => {
  const recordings = Object.fromEntries(['', '-pa', '-hi'].map((x) => [calm[0].id + x, { file: 'a' }]));
  const s = { ...ready, recordings: { ...recordings, other: { file: 'b' } } };
  assert.deepEqual(Object.keys(removeItem(s, readyId('calm'), calm[0].id).recordings), ['other']);
  assert.deepEqual(Object.keys(deleteList(s, readyId('calm')).recordings), ['other']);
});
test('the owner\'s rows: their own Punjabi and Hindi, else the app\'s, else as written; Gurbani never', () => {
  const rows = [{ id: 'a', text: 'Hello day', pa: 'ਸ਼ੁਭ ਦਿਨ', hi: '' }, { id: 'b', text: STARTER[0].en }, { id: 'c', text: 'Third', pa: 'ੴ ਸਤਿ ਨਾਮੁ' }];
  const known = (l) => (en) => lineIn(en, l, STARTER);
  assert.deepEqual(cleanRows(rows, 'pa', known('pa')).map((r) => r.text), ['ਸ਼ੁਭ ਦਿਨ', STARTER[0].pa, 'Third']);
  assert.deepEqual(cleanRows(rows, 'hi', known('hi')).map((r) => r.text), ['Hello day', STARTER[0].hi, 'Third']);
  assert.deepEqual(cleanRows(rows).map((r) => r.text), ['Hello day', STARTER[0].en, 'Third']);
  assert.equal(cleanRows(rows, 'pa', known('pa'))[0].rec, 'a-pa');
  assert.equal(cleanUserLines(linesFor(theme('calm'), WORDS, [], 'pa'))[0].rec, `${calm[0].id}-pa`);
});
test('a ready list goes to the TV in the language of the page', () => {
  assert.deepEqual(tvPayload(list(ready), WORDS, 'hi').lines, calm.map((w) => w.hi));
  assert.deepEqual(shownLines(list(ready), WORDS, 'pa').map((l) => l.text), calm.map((w) => w.pa));
});

const EN = { identifier: 'en-in-x', name: 'E', language: 'en-IN' }, HI = { identifier: 'hi-in-x', name: 'H', language: 'hi_IN' }, PA = { identifier: 'pa-in-x', name: 'P', language: 'pa-IN' };
const PK = { identifier: 'pa-pk', name: 'K', language: 'pa-Arab-PK' };
test('a line is read only by a voice of its own language', () => {
  assert.deepEqual(voiceForText(calm[0].pa, [EN, HI, PA]), { voice: 'pa-in-x', language: 'pa-IN' });
  assert.deepEqual(voiceForText(calm[0].hi, [EN, HI, PA], 'pa-in-x'), { voice: 'hi-in-x', language: 'hi_IN' });
  assert.equal(voiceForText(calm[0].pa, [EN, HI, PK]), null);
  assert.equal(voiceForText(calm[0].hi, null), null);
  assert.equal(voiceForText(calm[0].en, [EN, HI], 'hi-in-x').voice, '');
  assert.ok(!speaks(PK, 'pa'));
});
test('the page says which language the phone cannot read, and nothing before the voices are known', () => {
  const texts = [calm[0].pa, calm[0].hi, 'plain'];
  assert.deepEqual(unspoken(texts, [EN]), ['pa', 'hi']); assert.deepEqual(unspoken(texts, [EN, PA]), ['hi']);
  assert.deepEqual(unspoken(texts, null), []); assert.deepEqual(unspoken(['plain'], []), []);
});
test('the helper that goes on after the app is closed gets one voice, or only shows the words', () => {
  assert.equal(voiceForAll([calm[0].pa, 'plain'], [EN, PA]), 'pa-in-x');
  assert.equal(voiceForAll([calm[0].pa, calm[0].hi], [EN, PA, HI]), null);
  assert.equal(voiceForAll([calm[0].pa], [EN]), null);
  assert.equal(voiceForAll(['plain'], [EN]), '');
});
console.log(`\nlanguages: ${n} tests passed`);
