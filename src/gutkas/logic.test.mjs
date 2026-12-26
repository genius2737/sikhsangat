// Tests for src/gutkas/logic.ts (Gutkas and Pothi Sahib). Run: npm run test:gutkas
import assert from 'node:assert/strict';
import { buildFolders, NITNEM_IDS } from '../sources/logic.ts';
import { MAX_EXTRA, MORE_FOLDERS, PRAYER_IDS, baniKey, buildSections, cleanExtra, inDailyNitnem, isNitnem, rowsOf, searchRows, toggleExtra } from './logic.ts';
import { ARDAS } from '../data/nitnem.ts';
import { readFileSync } from 'node:fs';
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

// 14 Dec review: "no Ardas in the Nitnem list". The Nitnem tab lists the Ardas Gutkas opens (BaniDB bani 24), opened the same way.
test('Ardas in Nitnem: the same BaniDB bani and reader key as Gutkas; not offered or listed twice', () => {
  assert.equal(ARDAS.id, 24);
  // The ids in src/data/nitnem.ts were written from memory (CLAUDE.md): check 24 against the saved BaniDB /banis list.
  const listed = JSON.parse(readFileSync(new URL('../../scripts/samples/banis-all.json', import.meta.url), 'utf8'));
  const all = Array.isArray(listed) ? listed : listed.items;
  const b24 = all.find((b) => b.ID === 24);
  assert.equal(b24.token, 'ardas', 'BaniDB bani 24 is Ardas');
  assert.equal(b24.gurmukhiUni, ARDAS.gurmukhi);
  assert.ok(PRAYER_IDS.includes(ARDAS.id), 'the Ardas of Gutkas');
  assert.equal(baniKey(ARDAS.id), 'src:bani:24:s', 'opens in the Granths and Banis reader, as from Gutkas');
  assert.equal(inDailyNitnem(ARDAS.id, true), true);
  assert.equal(inDailyNitnem(ARDAS.id, false), false);
  assert.ok(NITNEM_IDS.every((id) => inDailyNitnem(id, false)));
  assert.equal(inDailyNitnem(22, true), false);
  const tab = readFileSync(new URL('../../app/(tabs)/nitnem.tsx', import.meta.url), 'utf8');
  assert.match(tab, /baniKey\(b\.id\)/, 'read-today and progress use the same key as Gutkas');
  assert.match(tab, /openListedBani\(b\.id, gutka\)/, 'Ardas opens as Gutkas opens it');
  assert.doesNotMatch(tab, /'bani:' \+ b\.id/);
  assert.doesNotMatch(tab, /ct\(filter === 'All' \? 'Nitnem'/, 'the screen heading already says Nitnem');
  const server = readFileSync(new URL('../../backend/server.js', import.meta.url), 'utf8');
  const mvp = server.slice(server.indexOf('const MVP_ON'), server.indexOf('];', server.indexOf('const MVP_ON')));
  assert.match(mvp, /'feat_nitnem_ardas'/, 'on by default on the server');
  assert.match(readFileSync(new URL('../content.tsx', import.meta.url), 'utf8'), /feat_nitnem_ardas: 'on'/, 'and in the app');
});

test('one name for each: banis go "to Nitnem", recordings go to "my Nitnem recordings"', () => {
  assert.equal(S.en.addNitnem('Ardas'), 'Add Ardas to Nitnem');
  const files = ['../paath/logic.ts', '../favourites/nitnemStrings.ts', '../../app/(tabs)/nitnem.tsx'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8'));
  for (const f of files) assert.doesNotMatch(f, /'(Add to )?[Mm]y Nitnem'|Nitnem folder'|ਨਿਤਨੇਮ ਫੋਲਡਰ|नितनेम फ़ोल्डर/);
  assert.match(files[0], /en: 'Add to my Nitnem recordings'/);
  assert.match(files[1], /add: 'Add to my Nitnem recordings'/);
});

test('L2: a daily bani has a tick where the others have the plus, and the page says what it means', () => {
  const row = readFileSync(new URL('./components.tsx', import.meta.url), 'utf8');
  assert.match(row, /daily \? \([\s\S]{0,260}accessibilityLabel=\{L\.inNitnem\}[\s\S]{0,160}name="checkmark"/);
  assert.match(S.en.howTo, /plus .* A tick means it is already there/);
  for (const l of ['en', 'pa', 'hi']) assert.ok(S[l].inNitnem.length > 5, l);
});

console.log(`${n} tests passed`);
