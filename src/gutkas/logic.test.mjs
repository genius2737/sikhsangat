// Tests for src/gutkas/logic.ts (Gutkas and Pothi Sahib). Run: npm run test:gutkas
import assert from 'node:assert/strict';
import { buildFolders, NITNEM_IDS } from '../sources/logic.ts';
import { MAX_EXTRA, MORE_FOLDERS, PRAYER_IDS, baniKey, buildSections, cleanExtra, isNitnem, rowsOf, searchRows, toggleExtra } from './logic.ts';
import { S } from './strings.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

// A list in the shape of GET https://api.banidb.com/v2/banis (ids and names as checked on 2026-12-13, 104 banis).
const ids = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 21, 22, 23, 24, 27, 28, 29, 30, 31, 32, 33, 50, 55, 79, 86, 200];
const list = ids.map((ID) => ({ ID, token: `t${ID}`, gurmukhiUni: `ਬਾਣੀ ${ID}`, transliterations: { english: `bani ${ID}`, hindi: `बाणी ${ID}` } }));
const folders = buildFolders(list);

test('sections: Nitnem in its daily order, prayers, Sukhmani; empty sections are left out', () => {
  const s = buildSections(folders);
  assert.deepEqual(s.map((x) => x.id), ['nitnem', 'prayers', 'sukhmani']);
  assert.deepEqual(s[0].banis.map((b) => b.id), NITNEM_IDS);
  assert.deepEqual(s[1].banis.map((b) => b.id), [22, 24, 11].filter((i) => ids.includes(i)));
  assert.deepEqual(buildSections(buildFolders([])), []);
  assert.deepEqual(buildSections(buildFolders(list.filter((b) => b.ID === 31))).map((x) => x.id), ['sukhmani']);
});

test('every bani BaniDB lists is reachable: in a home section or in a folder of "More banis"', () => {
  const home = new Set(buildSections(folders).flatMap((s) => s.banis.map((b) => b.id)));
  const more = new Set(MORE_FOLDERS(folders).flatMap((f) => f.banis.map((b) => b.id)));
  const missing = ids.filter((id) => !home.has(id) && !more.has(id));
  assert.deepEqual(missing, []);
  assert.ok(!MORE_FOLDERS(folders).some((f) => f.id === 'nitnem' || f.id === 'sukhmani'));
});

test('rows and search: Gurmukhi, English and Hindi letters, any word order, Amrit Keertan headings included, capped', () => {
  const rows = rowsOf(folders.flatMap((f) => f.banis), [{ id: 5, gurmukhi: 'ਦੁਇ ਕਰ ਜੋੜਿ', translit: 'dhui kar joR' }]);
  assert.equal(rows.filter((r) => r.kind === 'bani').length, ids.length); // each bani once even when in two folders
  assert.deepEqual(searchRows(rows, 'bani 22').map((r) => r.id), [22]);
  assert.deepEqual(searchRows(rows, 'बाणी 24').map((r) => r.id), [24]);
  assert.deepEqual(searchRows(rows, 'ਬਾਣੀ 31').map((r) => r.id), [31]);
  assert.deepEqual(searchRows(rows, 'joR dhui').map((r) => [r.kind, r.id]), [['keertan', 5]]);
  assert.deepEqual(searchRows(rows, '  '), []);
  assert.deepEqual(searchRows(rows, 'zzzz'), []);
  assert.equal(searchRows(rows, 'bani', 5).length, 5);
});

test('keys: a daily bani is kept under bani:<id>, any other under its reader key', () => {
  assert.equal(baniKey(2), 'bani:2');
  assert.equal(baniKey(31), 'src:bani:31:s');
  assert.ok(isNitnem(23) && !isNitnem(22));
  assert.ok(PRAYER_IDS.every((i) => !isNitnem(i)));
});

test('added Nitnem banis: only new real ids, no repeats, no daily banis, capped, bad data ignored', () => {
  assert.deepEqual(cleanExtra([31, 31, 2, 'x', -1, 1.5, 22, 5000]), [31, 22]);
  assert.deepEqual(cleanExtra('[24,11]'), [24, 11]);
  assert.deepEqual(cleanExtra('not json'), []);
  assert.deepEqual(cleanExtra(null), []);
  assert.equal(cleanExtra(Array.from({ length: 200 }, (_, i) => i + 30)).length, MAX_EXTRA);
  assert.deepEqual(toggleExtra([31], 22), [31, 22]);
  assert.deepEqual(toggleExtra([31, 22], 31), [22]);
  assert.deepEqual(toggleExtra([31], 2), [31]);
});

test('strings: all three languages complete, plain names, no emoji', () => {
  for (const l of ['en', 'pa', 'hi']) {
    const e = Object.keys(S.en);
    assert.deepEqual(Object.keys(S[l]), e, l);
    assert.ok(S[l].title.length > 3);
    assert.ok(S[l].addNitnem('X').includes('X') && S[l].fav('X').includes('X'));
  }
  const all = JSON.stringify(S);
  assert.ok(!/\p{Extended_Pictographic}/u.test(all.replace(/[\u0A00-\u0A7F\u0900-\u097F]/g, '')));
  assert.equal(S.en.title, 'Gutkas and Pothi Sahib');
});

console.log(`${n} tests passed`);
