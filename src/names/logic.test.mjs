// Tests for src/names/logic.ts. Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/names/logic.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { favKey, filterNames, idFromFavKey, initial, sections, shareShortlistText, shareText, shortlist, toNames } from './logic.ts';

const seed = JSON.parse(readFileSync(new URL('../data/seed/names.json', import.meta.url), 'utf8'));
const list = toNames(seed);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('seed loads: 60+ names, unique ids and names, all fields filled', () => {
  assert.equal(list.length, seed.length);
  assert.ok(list.length >= 60);
  assert.equal(new Set(list.map((x) => x.name.toLowerCase())).size, list.length);
  assert.ok(list.every((x) => x.meaning && x.gurmukhi && x.pronunciation && /[਀-੿]/.test(x.gurmukhi)));
});
test('sorted A to Z', () => {
  const names = list.map((x) => x.name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })));
});
test('admin rows are cleaned', () => {
  const rows = [{ id: 'a', name: ' Bo ', gender: 'X' }, { id: 'a', name: 'dup' }, { name: 'no id' }, { id: 'b' }, null, 'x'];
  assert.deepEqual(toNames(rows), [{ id: 'a', name: 'Bo', meaning: '', gender: 'U', gurmukhi: '', pronunciation: '' }]);
  assert.deepEqual(toNames(undefined), []);
});
test('gender filter: boys and girls include unisex, unisex is only unisex', () => {
  const boys = filterNames(list, '', 'M'), girls = filterNames(list, '', 'F'), uni = filterNames(list, '', 'U');
  assert.ok(boys.every((x) => x.gender !== 'F') && boys.some((x) => x.gender === 'M') && boys.some((x) => x.gender === 'U'));
  assert.ok(girls.every((x) => x.gender !== 'M') && girls.some((x) => x.gender === 'F'));
  assert.ok(uni.length > 0 && uni.every((x) => x.gender === 'U'));
  assert.equal(filterNames(list, '', 'all').length, list.length);
});
test('search matches name, meaning and Gurmukhi', () => {
  assert.ok(filterNames(list, 'harp').some((x) => x.name === 'Harpreet'));
  assert.ok(filterNames(list, 'LIGHT').length > 3);
  assert.deepEqual(filterNames(list, 'ਸਿਮਰਨ').map((x) => x.name), ['Simran']);
  assert.deepEqual(filterNames(list, 'love guru').map((x) => x.name), ['Gurpreet']);
  assert.equal(filterNames(list, 'zzzz').length, 0);
});
test('sections follow the A to Z order, # last', () => {
  assert.equal(initial('amrit'), 'A');
  assert.equal(initial('ਅ'), '#');
  const s = sections(toNames([{ id: '1', name: 'Bo' }, { id: '2', name: 'ਅ' }, { id: '3', name: 'Al' }, { id: '4', name: 'Ann' }]));
  assert.deepEqual(s.map((x) => [x.letter, x.names.length]), [['A', 2], ['B', 1], ['#', 1]]);
  assert.equal(sections(list).reduce((t, x) => t + x.names.length, 0), list.length);
});
test('shortlist uses name:<id> keys, keeps order, skips others and deleted names', () => {
  assert.equal(favKey('n3'), 'name:n3');
  assert.equal(idFromFavKey('bani:2'), null);
  const s = shortlist(list, ['name:n5', 'bani:2', 'name:gone', 'name:n1']);
  assert.deepEqual(s.map((x) => x.id), ['n5', 'n1']);
});
test('share text is plain text', () => {
  const amrit = list.find((x) => x.id === 'n5');
  assert.equal(shareText(amrit), 'Amrit (ਅੰਮ੍ਰਿਤ): Nectar; immortal, deathless\nSay it: UM-rit\nShared from Sangat Saathi');
  const t = shareShortlistText([amrit]);
  assert.ok(t.startsWith('Our baby name shortlist\n• Amrit') && t.endsWith('Shared from Sangat Saathi'));
});
console.log(`${n} tests passed`);
