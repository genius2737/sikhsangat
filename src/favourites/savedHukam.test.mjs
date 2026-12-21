// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/favourites/savedHukam.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEGACY_KEY, LEGACY_NOTE, PREFIX, dateOfKey, hukamKey, isLegacyKey, keepSaved, loadSaved, orphans, readSaved, snapshotOfDay } from './savedHukam.ts';
const src = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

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
await test('a day from Today\'s Hukamnama is kept as the same lines, opened later from its own copy', async () => {
  const day = { date: '2026-12-14', ang: 696, lines: [{ id: 1, gurmukhi: 'ਕ ॥੧॥', english: 'e', translit: 't', punjabi: 'p', hindi: 'h', translitHi: 'क', ang: 696 }, { id: 2, gurmukhi: 'ਖ ॥੨॥', english: '', translit: '', punjabi: '', hindi: '', translitHi: '', ang: null }] };
  const snap = snapshotOfDay(day);
  assert.deepEqual(snap.verses[0], { id: '1', gurmukhi: 'ਕ ॥੧॥', english: 'e', translit: 't', punjabi: 'p', hindi: 'h', hindiTranslit: 'क', ang: 696 });
  assert.equal('ang' in snap.verses[1], false, 'no Ang on the line, none written');
  assert.equal(snapshotOfDay({ date: '2026-12-14', ang: 1, lines: [] }), null, 'nothing to keep, nothing kept');
  const b = box();
  await keepSaved(b, snap);
  assert.deepEqual(await loadSaved(b, '2026-12-14', never), snap);
});
await test('Today\'s Hukamnama has Save: the same key, words and heart as the Hukamnama screen, and keeps the copy', () => {
  const s = src('../../app/daily-hukamnama.tsx');
  assert.match(s, /hukamKey\(day\.date\)/);
  assert.match(s, /keepSaved\(AsyncStorage, snap\)/);
  assert.match(s, /snapshotOfDay\(day\)/);
  assert.match(s, /useSaveItem\(\)/, 'the one save flow (folder sheet when Favourites folders are on, else a toggle that also unsaves)');
  assert.match(s, /barTr\(isSaved \? 'barSaved' : 'barSave', lang\)/, 'Save / Saved, as the Hukamnama screen\'s bar says');
  assert.match(s, /icon=\{isSaved \? 'heart' : 'heart-outline'\}/);
  assert.match(src('../Reader.tsx'), /barSaved.*barSave|icon=\{saved \? 'heart' : 'heart-outline'\}/, 'the Hukamnama screen uses the same words and icon');
});
await test('an old undated saved Hukamnama is shown honestly and can be removed', () => {
  assert.equal(isLegacyKey(LEGACY_KEY), true);
  assert.equal(isLegacyKey(hukamKey('2026-12-05')), false);
  assert.equal(dateOfKey(LEGACY_KEY), null);
  assert.match(LEGACY_NOTE, /date was kept/);
  assert.match(LEGACY_NOTE, /not known/);
  const f = src('../../app/favorites.tsx');
  assert.match(f, /note: LEGACY_NOTE/);
  assert.match(f, /removable: true/);
  assert.match(f, /removeFromFavourites\(s, x\.key\)/);
  assert.doesNotMatch(f, /note: "Opens today's Hukamnama"/, 'no longer passed off as a saved day');
});
console.log(`\n${n} passed`);
