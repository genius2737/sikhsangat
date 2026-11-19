// Tests for src/names/logic.ts. Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/names/logic.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  AKHAR, PAGE, akharOf, appendPage, favKey, fetchNames, filterNames, idFromFavKey, initial, namesUrl, parsePage, queryNames,
  romanKey, sections, shareShortlistText, shareText, shortlist, shortlistIds, toNames,
} from './logic.ts';

const backend = createRequire(import.meta.url)('../../backend/names.js');
const seed = JSON.parse(readFileSync(new URL('../data/seed/names.json', import.meta.url), 'utf8'));
const list = toNames(seed);
let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };

await test('seed loads: 1000+ names, unique ids and names, all fields filled', () => {
  assert.equal(list.length, seed.length);
  assert.ok(list.length >= 1000);
  assert.equal(new Set(list.map((x) => romanKey(x.name))).size, list.length);
  assert.ok(list.every((x) => x.meaning && x.gurmukhi && x.pronunciation && /[਀-੿]/.test(x.gurmukhi) && AKHAR.includes(x.letter)));
});
await test('sorted A to Z', () => {
  const names = list.map((x) => x.name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })));
});
await test('admin rows are cleaned; the first letter comes from the spelling when not stored', () => {
  const rows = [{ id: 'a', name: ' Bo ', gender: 'X' }, { id: 'a', name: 'dup' }, { name: 'no id' }, { id: 'b' }, null, 'x'];
  assert.deepEqual(toNames(rows), [{ id: 'a', name: 'Bo', meaning: '', gender: 'U', gurmukhi: '', pronunciation: '', letter: '', origin: '', review: '' }]);
  assert.deepEqual(toNames(undefined), []);
  assert.equal(toNames([{ id: 'c', name: 'Amrit', gurmukhi: 'ਅੰਮ੍ਰਿਤ' }])[0].letter, 'ਅ');
  assert.equal(toNames([{ id: 'c', name: 'Amrit', gurmukhi: 'ਅੰਮ੍ਰਿਤ', letter: 'Q' }])[0].letter, 'ਅ');
});
await test('the app and the server agree on first letters, spelling keys and query answers', () => {
  assert.deepEqual(AKHAR, backend.AKHAR);
  for (const x of seed) {
    assert.equal(akharOf(x.gurmukhi), backend.akharOf(x.gurmukhi), x.name);
    assert.equal(romanKey(x.name), backend.romanKey(x.name), x.name);
  }
  for (const o of [{}, { q: 'harjit' }, { q: 'lotus', gender: 'F' }, { letter: 'ਸ', gender: 'M' }, { q: 'ਸਿਮਰਨ' }, { q: 'sikh history', offset: 10 }, { gender: 'U', offset: 100 }]) {
    const a = queryNames(list, o), b = backend.queryNames(seed, o);
    assert.equal(a.total, b.total, JSON.stringify(o));
    assert.deepEqual(a.letters, b.letters, JSON.stringify(o));
    assert.deepEqual(a.names.map((x) => x.id), b.names.map((x) => x.id), JSON.stringify(o));
  }
});
await test('gender filter: boys and girls include unisex, unisex is only unisex', () => {
  const boys = filterNames(list, '', 'M'), girls = filterNames(list, '', 'F'), uni = filterNames(list, '', 'U');
  assert.ok(boys.every((x) => x.gender !== 'F') && boys.some((x) => x.gender === 'M') && boys.some((x) => x.gender === 'U'));
  assert.ok(girls.every((x) => x.gender !== 'M') && girls.some((x) => x.gender === 'F'));
  assert.ok(uni.length > 0 && uni.every((x) => x.gender === 'U'));
  assert.equal(filterNames(list, '', 'all').length, list.length);
});
await test('search matches name, meaning, Gurmukhi, origin and other roman spellings', () => {
  assert.ok(filterNames(list, 'harp').some((x) => x.name === 'Harpreet'));
  assert.ok(filterNames(list, 'LIGHT').length > 20);
  assert.ok(filterNames(list, 'ਸਿਮਰਨ').some((x) => x.name === 'Simran'));
  assert.ok(filterNames(list, 'love guru').some((x) => x.name === 'Gurpreet'));
  assert.ok(filterNames(list, 'harjit').some((x) => x.name === 'Harjeet'));
  assert.ok(filterNames(list, 'mata').some((x) => x.name === 'Gujri'));
  assert.equal(filterNames(list, 'zzzz').length, 0);
});
await test('paging and the first-letter filter', () => {
  const p1 = queryNames(list, {});
  assert.equal(p1.total, list.length);
  assert.equal(p1.names.length, PAGE);
  const p2 = queryNames(list, { offset: PAGE });
  assert.equal(p2.names[0].id, list[PAGE].id);
  const ha = queryNames(list, { letter: 'ਹ', limit: 1000 });
  assert.ok(ha.total > 20 && ha.names.every((x) => x.letter === 'ਹ'));
  assert.equal(ha.total, p1.letters['ਹ']);
  assert.ok(Object.keys(p1.letters).length >= 20);
  // A search narrows the letter counts too.
  const lotus = queryNames(list, { q: 'lotus' });
  assert.equal(Object.values(lotus.letters).reduce((a, b) => a + b, 0), lotus.total);
});
await test('server pages: address, checking and adding the next page', async () => {
  assert.equal(namesUrl('https://x.org', {}), 'https://x.org/api/names?limit=50');
  assert.equal(namesUrl('https://x.org', { q: ' har ', gender: 'F', letter: 'ਹ', offset: 50 }), 'https://x.org/api/names?q=har&gender=F&letter=%E0%A8%B9&offset=50&limit=50');
  assert.equal(namesUrl('https://x.org', { ids: ['n1', 'n5'] }), 'https://x.org/api/names?ids=n1%2Cn5');
  assert.deepEqual(parsePage(null), { total: 0, names: [], letters: {} });
  const p = parsePage({ total: 3, names: [{ id: 'b', name: 'B', gurmukhi: 'ਬ' }, { id: 'a', name: 'A' }], letters: { 'ਬ': 1, x: 2, 'ਹ': 'no' } });
  assert.equal(p.total, 3);
  assert.deepEqual(p.names.map((x) => x.id), ['a', 'b']);
  assert.deepEqual(p.letters, { 'ਬ': 1 });
  const both = appendPage(p, { total: 3, letters: {}, names: [p.names[1], { ...p.names[0], id: 'c' }] });
  assert.deepEqual(both.names.map((x) => x.id), ['a', 'b', 'c']);
  // fetchNames with a stand-in for fetch: the server's own answer, then a failure.
  const page = backend.queryNames(seed, { q: 'kaur' });
  let asked = '';
  const ok = await fetchNames('https://x.org', { q: 'kaur' }, async (url) => { asked = url; return { ok: true, status: 200, json: async () => ({ version: 1, ...page }) }; });
  assert.equal(asked, 'https://x.org/api/names?q=kaur&limit=50');
  assert.equal(ok.total, page.total);
  await assert.rejects(fetchNames('https://x.org', {}, async () => ({ ok: false, status: 500, json: async () => ({}) })));
});
await test('sections follow the A to Z order, # last', () => {
  assert.equal(initial('amrit'), 'A');
  assert.equal(initial('ਅ'), '#');
  const s = sections(toNames([{ id: '1', name: 'Bo' }, { id: '2', name: 'ਅ' }, { id: '3', name: 'Al' }, { id: '4', name: 'Ann' }]));
  assert.deepEqual(s.map((x) => [x.letter, x.names.length]), [['A', 2], ['B', 1], ['#', 1]]);
  assert.equal(sections(list).reduce((t, x) => t + x.names.length, 0), list.length);
});
await test('shortlist uses name:<id> keys, keeps order, skips others and deleted names', () => {
  assert.equal(favKey('n3'), 'name:n3');
  assert.equal(idFromFavKey('bani:2'), null);
  const favs = ['name:n5', 'bani:2', 'name:gone', 'name:n1'];
  assert.deepEqual(shortlist(list, favs).map((x) => x.id), ['n5', 'n1']);
  assert.deepEqual(shortlist(new Map(list.map((x) => [x.id, x])), favs).map((x) => x.id), ['n5', 'n1']);
  assert.deepEqual(shortlistIds(favs), ['n5', 'gone', 'n1']);
});
await test('share text is plain text', () => {
  const amrit = list.find((x) => x.id === 'n5');
  assert.equal(shareText(amrit), 'Amrit (ਅੰਮ੍ਰਿਤ): Nectar; immortal, deathless\nSay it: UM-rit\nShared from Sangat Saathi');
  const t = shareShortlistText([amrit]);
  assert.ok(t.startsWith('Our baby name shortlist\n• Amrit') && t.endsWith('Shared from Sangat Saathi'));
});
console.log(`${n} tests passed`);
