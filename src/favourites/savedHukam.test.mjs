// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/favourites/savedHukam.test.mjs
import assert from 'node:assert/strict';
import { PREFIX, dateOfKey, hukamKey, keepSaved, loadSaved, orphans, readSaved } from './savedHukam.ts';

let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };
const box = () => { const m = new Map(); return { m, getItem: async (k) => m.get(k) ?? null, setItem: async (k, v) => { m.set(k, v); } }; };
// A marker, not Gurbani: the test only checks the text comes back byte for byte.
const verses = [{ id: '1', gurmukhi: 'ਕ ॥੧॥', english: 'e', translit: 't', ang: 696 }];
const never = () => assert.fail('no download needed');

await test('keys: only dated Hukamnama keys have a date', () => {
  assert.equal(dateOfKey(hukamKey('2026-12-05')), '2026-12-05');
  assert.equal(dateOfKey('hukamnama'), null);
  assert.equal(dateOfKey('hukamnama:today'), null);
  assert.equal(dateOfKey('ang:12'), null);
});
await test('a saved Hukamnama is opened from its own copy, lines unchanged', async () => {
  const b = box();
  await keepSaved(b, { date: '2026-12-05', ang: 696, verses });
  const got = await loadSaved(b, '2026-12-05', never);
  assert.deepEqual(got, { date: '2026-12-05', ang: 696, verses });
});
await test('a copy is never replaced, and empty or broken data is not kept', async () => {
  const b = box();
  await keepSaved(b, { date: '2026-12-05', ang: 696, verses });
  await keepSaved(b, { date: '2026-12-05', ang: 1, verses: [{ gurmukhi: 'x' }] });
  assert.equal((await readSaved(b, '2026-12-05')).ang, 696);
  await keepSaved(b, { date: '2026-12-06', ang: 1, verses: [] });
  await keepSaved(b, { date: 'bad', ang: 1, verses });
  assert.equal(b.m.size, 1);
  b.m.set(PREFIX + '2026-12-07', 'not json');
  assert.equal(await readSaved(b, '2026-12-07'), null);
});
await test('an item saved before copies were kept is fetched for its date once, then kept', async () => {
  const b = box();
  const asked = [];
  const fetchDate = async (d) => { asked.push(d); return { date: d, ang: 696, verses }; };
  assert.equal((await loadSaved(b, '2026-12-05', fetchDate)).recovered, true);
  await loadSaved(b, '2026-12-05', never);
  assert.deepEqual(asked, ['2026-12-05']);
});
await test('an answer for another date is refused, and a failed download keeps nothing', async () => {
  const b = box();
  await assert.rejects(loadSaved(b, '2026-12-05', async () => ({ date: '2026-12-15', ang: 1, verses })));
  await assert.rejects(loadSaved(b, '2026-12-05', async () => { throw new Error('offline'); }));
  assert.equal(b.m.size, 0);
});
await test('copies of removed items are found', () => {
  assert.deepEqual(orphans([PREFIX + '2026-12-05', PREFIX + '2026-12-06', 'sangat-saathi:v1'], ['hukamnama:2026-12-05', 'bani:2']), [PREFIX + '2026-12-06']);
});
console.log(`\n${n} passed`);
