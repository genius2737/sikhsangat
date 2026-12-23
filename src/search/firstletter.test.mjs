// Shabad search (feat_search_firstletter): the request is built right and the answer is read right. Run: npm run test:search-firstletter
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  LETTER_ROW, MODES, S, addPage, cleanLetters, cleanWords, failureOf, isNumber, mapSearch, noneText, parseAng, plan, searchUrl,
} from './firstletter.ts';

const require = createRequire(import.meta.url);
const { toGurmukhi } = require('../../backend/keyboard.js');
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok  : ' + name); };

test('first letters: Gurmukhi letters become a searchtype 1 request on Guru Granth Sahib', () => {
  const p = plan('ਸਨਕਪ', 'letters');
  assert.equal(p.kind, 'search');
  assert.equal(p.type, 1);
  assert.equal(p.q, 'ਸਨਕਪ');
  assert.equal(p.url, 'https://api.banidb.com/v2/search/' + encodeURIComponent('ਸਨਕਪ') + '?searchtype=1&source=G&results=20&page=1');
});
test('first letters: spaces, digits, punctuation and vowel signs are dropped; GurbaniAkhar keys pass through', () => {
  assert.equal(cleanLetters('ਸ ਨ, ਕ ਪ੧੨'), 'ਸਨਕਪ');
  assert.equal(cleanLetters('ਸਾਨੇਕੁਪਿ'), 'ਸਨਕਪ');
  assert.equal(plan('snkp', 'letters').q, 'snkp');
  assert.equal(cleanLetters('ਸ਼ਬ'), 'ਸ਼ਬ'); // the dotted letter keeps its dot
});
test('first letters: one letter is too short, nothing typed is empty', () => {
  assert.deepEqual(plan('ਸ', 'letters'), { kind: 'none', reason: 'short' });
  assert.deepEqual(plan('   ', 'letters'), { kind: 'none', reason: 'empty' });
  assert.deepEqual(plan('12', 'letters').kind, 'ang');
  assert.deepEqual(plan('ਾ ਿ', 'letters'), { kind: 'none', reason: 'empty' });
});
test('first letters: Hindi letters are searched in Gurmukhi only when a converter is given', () => {
  assert.equal(plan('सनकप', 'letters', toGurmukhi).q, 'ਸਨਕਪ');
  assert.equal(plan('सनकप', 'letters').q, 'सनकप');
});
test('word: Gurmukhi is searchtype 2, English meaning is searchtype 3, words keep their spaces', () => {
  const g = plan('  ਹਰਿ   ਨਾਮੁ ', 'word');
  assert.equal(g.type, 2);
  assert.equal(g.q, 'ਹਰਿ ਨਾਮੁ');
  assert.match(g.url, /searchtype=2&source=G/);
  const e = plan("God's  name", 'word');
  assert.equal(e.type, 3);
  assert.equal(e.q, "God's name");
  assert.deepEqual(plan('go', 'word'), { kind: 'none', reason: 'short' });
  assert.deepEqual(plan('ਹ', 'word'), { kind: 'none', reason: 'short' });
  assert.equal(cleanWords('a,b;c'), 'a b c');
});
test('Ang: numbers 1 to 1430 open that Ang, in any of the three digit scripts, in any mode', () => {
  assert.deepEqual(plan('700', 'ang'), { kind: 'ang', ang: 700 });
  assert.deepEqual(plan('੭੦੦', 'ang'), { kind: 'ang', ang: 700 });
  assert.deepEqual(plan('७००', 'letters'), { kind: 'ang', ang: 700 });
  assert.deepEqual(plan('1', 'word'), { kind: 'ang', ang: 1 });
  assert.deepEqual(plan(' 1430 ', 'ang'), { kind: 'ang', ang: 1430 });
  assert.ok(isNumber('੧੪') && !isNumber('ਸ1') && !isNumber(''));
});
test('Ang: out of range and not-a-number say so, Ang 0 and 1431 never reach BaniDB', () => {
  for (const t of ['0', '1431', '99999']) assert.deepEqual(plan(t, 'ang'), { kind: 'none', reason: 'range' });
  assert.deepEqual(plan('12a', 'ang'), { kind: 'none', reason: 'notNumber' });
  assert.deepEqual(parseAng('abc'), { error: 'notNumber' });
  assert.deepEqual(parseAng(''), { error: 'empty' });
  assert.equal(noneText('range', 'ang', 'en'), 'Guru Granth Sahib has Angs 1 to 1430.');
});
test('the page number is a whole number of at least 1', () => {
  assert.match(searchUrl('ab', 1, 3), /&page=3$/);
  assert.match(searchUrl('ab', 1, 0), /&page=1$/);
  assert.match(searchUrl('ab', 1, 2.7), /&page=2$/);
});

const LINE = (i, extra = {}) => ({
  verseId: 1000 + i, shabadId: 50 + i, pageNo: 10 + i,
  verse: { unicode: `ਪੰਗਤੀ ${i}` },
  translation: { en: { bdb: `English ${i}`, ssk: 'other' } },
  transliteration: { en: `pangti ${i}` },
  ...extra,
});
const ANSWER = { resultsInfo: { totalResults: 45, pages: { page: 1, totalPages: 3 } }, verses: [LINE(1), LINE(2)] };

test('the answer: lines with Ang, shabad, English and transliteration; total and pages from resultsInfo', () => {
  const r = mapSearch(ANSWER, 1);
  assert.equal(r.total, 45);
  assert.equal(r.pages, 3);
  assert.equal(r.page, 1);
  assert.deepEqual(r.hits[0], { id: '1001', gurmukhi: 'ਪੰਗਤੀ 1', english: 'English 1', translit: 'pangti 1', ang: 11, shabadId: 51 });
});
test('the answer: no match, missing fields and bad Angs are handled', () => {
  assert.deepEqual(mapSearch({ verses: [] }), { hits: [], total: 0, page: 1, pages: 1 });
  assert.deepEqual(mapSearch(null), { hits: [], total: 0, page: 1, pages: 1 });
  const r = mapSearch({ verses: [LINE(1, { pageNo: 9999, shabadId: undefined }), LINE(2, { verse: {} }), { verseId: 7, verse: { unicode: 'ਸ' }, translation: { en: { ssk: 'by ssk' } } }] });
  assert.equal(r.hits.length, 2, 'a line with no Gurmukhi is dropped');
  assert.equal(r.hits[0].ang, null, 'Ang 9999 is not an Ang');
  assert.equal(r.hits[0].shabadId, null);
  assert.equal(r.hits[1].english, 'by ssk');
  assert.equal(r.total, 2);
});
test('more pages add lines without repeating one', () => {
  const first = mapSearch(ANSWER, 1);
  const next = mapSearch({ ...ANSWER, verses: [LINE(2), LINE(3)] }, 2);
  const both = addPage(first.hits, next);
  assert.deepEqual(both.hits.map((h) => h.id), ['1001', '1002', '1003']);
  assert.equal(both.page, 2);
});
test('a refused query and a lost connection are told apart', () => {
  assert.equal(failureOf({ status: 400 }), 'rejected');
  assert.equal(failureOf({ status: 404 }), 'rejected');
  for (const e of [{ status: 500 }, { status: 429 }.status, new TypeError('x'), null, { code: 'slow' }]) assert.equal(failureOf(e), 'offline');
});
test('the letter row: the 35 first letters, once each, no vowel signs, and none of them is cleaned away', () => {
  assert.equal(LETTER_ROW.length, 35);
  assert.equal(new Set(LETTER_ROW).size, 35);
  for (const c of LETTER_ROW) assert.equal(cleanLetters(c), c);
});
test('every word is given in English, Punjabi and Hindi', () => {
  const all = (v, path) => {
    if (v && typeof v === 'object' && 'en' in v) { for (const l of ['en', 'pa', 'hi']) assert.ok(v[l] && v[l].trim(), `${path}.${l}`); return; }
    if (typeof v === 'function') return;
    if (v && typeof v === 'object') for (const k of Object.keys(v)) all(v[k], `${path}.${k}`);
  };
  all(S, 'S');
  for (const m of MODES) for (const f of ['inputLabel', 'placeholder', 'hint']) assert.ok(S[f][m].pa && S[f][m].hi);
  assert.match(S.openAng(5).pa, /5/);
  assert.equal(S.angTag(7, 'hi'), 'अंग 7');
  assert.match(S.hitLabel('x', 3, 'en'), /Ang 3/);
});
test('the switch: off by default, listed for the dashboard, described, previewed, and the reader asks for it', () => {
  assert.match(read('../content.tsx'), /feat_search_firstletter: 'off'/);
  assert.match(read('../../backend/server.js'), /key: 'feat_search_firstletter'/);
  assert.ok(!/MVP_ON = \[[^\]]*feat_search_firstletter/.test(read('../../backend/server.js')), 'not on by default');
  assert.match(read('../../backend/admin.html'), /feat_search_firstletter: '/);
  assert.match(read('../../backend/adminpreview.js'), /flag: 'feat_search_firstletter'/);
  assert.match(read('../../app/sggs.tsx'), /on\('search_firstletter'\)/);
  assert.match(read('../sggs/ShabadSearch.tsx'), /searchShabadsPage/);
  assert.match(read('../api/banidb.ts'), /searchShabadsPage[\s\S]*mapSearch\(await fetchJson\(searchUrl/);
});
test('the screen uses the app text box, not the bare TextInput, and keeps 48 px touch targets', () => {
  const src = read('../sggs/ShabadSearch.tsx');
  assert.ok(!/\bTextInput\b/.test(src));
  assert.match(src, /TextBox/);
  assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(src), 'no emoji');
  assert.ok((src.match(/MIN_TOUCH/g) ?? []).length >= 4);
});

console.log(`shabad search: ${passed} checks`);
