// node --test src/rakhya/savedKey.test.mjs : a shabad saved in Sankat Mochan Shabad is a saved item like every other.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { joinOld, joinRepeats, rakhyaKey, rakhyaOf, savedIds } from './savedKey.ts';
import { KINDS, kindOf, routeFor, addToFavourites, removeFromFavourites, exportFavourites, importFavourites, SEED_FOLDERS } from '../favourites/logic.ts';
import { partsOf } from '../favourites/recordings.ts';
import { S as FAV_EN } from '../favourites/strings.ts';
import { FAV_PA, FAV_HI } from '../favourites/translations.ts';
const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const rows = JSON.parse(read('../data/sankat_mochan.json')).rows;
const empty = () => ({ favorites: ['bani:2'], favFolders: SEED_FOLDERS.map((f) => ({ ...f, keys: [] })), favMeta: {}, favSeeded: true });
const about = (id) => (id === 'gone1' ? null : { title: `Need of ${id}`, sub: 'Prabh Kai Simran 1 · Ang 262' });

test('what an older version kept apart comes into Saved, once, in its order, and nothing else is touched', () => {
  const a = joinOld(empty(), ['g1', 'p1'], about); // the newest first: p1 was saved before g1
  assert.deepEqual(a.favorites, ['bani:2', 'rakhya:p1', 'rakhya:g1']);
  assert.deepEqual(savedIds(a.favorites), ['g1', 'p1']);
  assert.equal(a.favMeta['rakhya:p1'].title, 'Need of p1');
  assert.equal(joinOld(a, ['g1', 'p1'], about), a);
  assert.deepEqual(joinOld(empty(), ['gone1'], about).favorites, ['bani:2']);
});
test('a shabad saved under two of its numbers is one saved item, in the folders of both; nothing else is touched', () => {
  const at = (id) => { const r = rows.find((x) => x.id === id); return r ? `${r.s}:${r.v0 || ''}:${r.v1 || ''}` : null; };
  let s = empty();
  for (const [id, f] of [['g87', 'f-nitnem'], ['p1', 'f-nitnem'], ['m49', 'f-kirtan'], ['gone1', 'f-kirtan']]) s = addToFavourites(s, { key: rakhyaKey(id), title: id }, [f]);
  s = { ...s, favorites: [...s.favorites, 'ang:5'] };
  const a = joinRepeats(s, at);
  assert.deepEqual(a.favorites, ['bani:2', 'rakhya:p1', 'rakhya:m49', 'rakhya:gone1', 'ang:5']);
  assert.deepEqual(a.favFolders.slice(0, 2).map((f) => f.keys), [['rakhya:m49', 'rakhya:p1'], ['rakhya:m49', 'rakhya:gone1']]);
  assert.deepEqual(Object.keys(a.favMeta).sort(), ['rakhya:gone1', 'rakhya:m49', 'rakhya:p1']);
  assert.equal(joinRepeats(a, at), a); assert.deepEqual(removeFromFavourites(a, 'rakhya:m49').favorites.filter((k) => /g87|m49/.test(k)), []);
});
test('every shabad of the page can be saved, opened from Saved, put in a folder, taken off, and carried in a copy', () => {
  assert.ok(KINDS.includes('rakhya'));
  for (const r of rows) {
    const k = rakhyaKey(r.id);
    assert.equal(rakhyaOf(k), r.id); assert.equal(kindOf(k), 'rakhya');
    assert.deepEqual(routeFor(k), { pathname: '/rakhya/shabad', params: { id: r.id } });
  }
  const s = addToFavourites(empty(), { key: 'rakhya:p1', ...about('p1') }, ['f-nitnem']);
  assert.deepEqual(s.favFolders[0].keys, ['rakhya:p1']);
  assert.deepEqual(importFavourites(empty(), exportFavourites(s, () => null)).slice.favorites, s.favorites);
  assert.deepEqual(removeFromFavourites(s, 'rakhya:p1').favorites, ['bani:2']);
});
test('it has a heading of its own on the Saved page, also when nothing else is saved, in three languages', () => {
  assert.deepEqual(partsOf([{ key: 'rakhya:p1' }]).map((p) => p.part), ['sankat']);
  assert.deepEqual(partsOf([{ key: 'bani:2' }, { key: 'rakhya:p1' }, { key: 'rec:/api/kirtan-local/abcdefabcdefabcd' }]).map((p) => p.part), ['sankat', 'recordings', 'rest']);
  for (const w of [FAV_EN, FAV_PA, FAV_HI]) { assert.ok(w.parts.sankat); assert.ok(w.kinds.rakhya); }
});
test('Save online keeps it', () => {
  const { clean } = createRequire(import.meta.url)('../../backend/progress.js');
  assert.deepEqual(clean({ saved: { favorites: ['rakhya:p1'], folders: [], meta: { 'rakhya:p1': about('p1') } } }).saved.favorites, ['rakhya:p1']);
});
test('no page keeps a saved list beside Saved; quotes stand above the last buttons and are counted', () => {
  assert.doesNotMatch(read('./collection.ts'), /toggleSaved/);
  const page = read('../../app/rakhya/shabad.tsx'); // one heart for a shabad, whichever of its ways it was saved by
  assert.ok(page.includes('const heart = savedOnes.find((x) => isWay(x.id)) || r') && page.includes('save({ key: rakhyaKey(heart.id), ...about(heart) })'));
  assert.match(read('../../app/favorites.tsx'), /case 'rakhya':/);
  const list = read('../favourites/FavFolders.tsx');
  assert.ok(list.indexOf("current === 'all' && !q.trim() ? children") < list.indexOf('title={S.import}') && list.includes('items.length + moreCount'));
});
