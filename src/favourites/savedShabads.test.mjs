// Tests for src/favourites/savedShabads.ts: one saved list for Pothi, My Gutka and Saved (H13). Run: npm run test:fav-folders
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULT, migrate } from '../storeMigrate.ts';
import { cleanState, EMPTY, FAV_ID, inList, keptIds, listById, stepInList } from '../pothi/logic.ts';
import { joinPothi, mirrorSaved, moveShabad, POTHI_KEY, restoreShabad, savedRefs, shabadOfKey, toggleShabad, withSaved } from './savedShabads.ts';
import { foldersOf } from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
// `first` stands for the line BaniDB gives; the tests only need some text there.
const ref = (id, ang = id) => ({ id, first: `ਸਤਰ ${id}`, roman: `satar ${id} ||`, ang, raag: 'Raag Asa' });
const pothi = (items, lists = []) => JSON.stringify({ v: 1, lists: [{ id: FAV_ID, name: 'Saved shabads', items }, ...lists], recent: [], prefs: {} });
const shabads = (s) => s.favorites.map(shabadOfKey).filter((x) => x !== null);

test('shabads saved in Pothi before join the Saved list once, and none is lost or doubled', () => {
  const store = migrate({ favorites: ['bani:2', 'shabad:5', 'ang:12'], favFolders: [{ id: 'f-kirtan', name: 'Kirtan', keys: ['shabad:5'] }], favSeeded: true, favMeta: { 'shabad:5': { title: 'My title' } } });
  assert.equal(store.pothiJoined, false);
  const joined = joinPothi(store, pothi([ref(9, 700), ref(5), ref(3)]));
  assert.deepEqual(joined.favorites, ['bani:2', 'shabad:5', 'ang:12', 'shabad:9', 'shabad:3']);
  assert.deepEqual(joined.favMeta['shabad:9'], { title: 'Satar 9', sub: 'Ang 700' });
  assert.equal(joined.favMeta['shabad:5'].title, 'My title', 'what was kept already stays');
  assert.deepEqual(foldersOf(joined, 'shabad:5'), ['f-kirtan']);
  // Saved, loaded again: not joined a second time, so a shabad removed since stays removed.
  const later = migrate(JSON.parse(JSON.stringify({ ...joined, favorites: ['bani:2'] })));
  assert.equal(later.pothiJoined, true);
  assert.deepEqual(joinPothi(later, pothi([ref(9)])).favorites, ['bani:2']);
});
test('nothing in Pothi, a damaged Pothi list, or one that cannot be read right now', () => {
  assert.equal(joinPothi(DEFAULT, null).pothiJoined, true);
  assert.deepEqual(joinPothi(DEFAULT, '{oops').favorites, []);
  assert.equal(joinPothi(DEFAULT, undefined), DEFAULT, 'tried again next time');
});
test('Pothi and My Gutka show exactly the shabads in Saved, with their first line when it is known', () => {
  const st = cleanState(pothi([ref(3)], [{ id: 'k1', name: 'Sunday', items: [ref(8)] }]));
  const meta = { 'shabad:4': { title: 'Kept title', sub: 'Ang 44' } };
  const refs = savedRefs(['bani:2', 'shabad:8', 'shabad:4', 'shabad:99999999', 'shabad:x'], meta, st);
  assert.deepEqual(refs.map((r) => r.id), [8, 4], 'in the order of Saved; 3 was removed there');
  assert.equal(refs[0].first, 'ਸਤਰ 8');
  assert.deepEqual(refs[1], { id: 4, first: '', roman: 'Kept title', ang: 44, raag: '' });
  const shown = withSaved(st, refs);
  assert.equal(listById(shown, FAV_ID).items.length, 2);
  assert.ok(inList(shown, FAV_ID, 4) && !inList(shown, FAV_ID, 3));
  assert.equal(stepInList(shown, FAV_ID, 8, 1).id, 4);
  assert.deepEqual(shown.lists[1].items.map((x) => x.id), [8], 'the other lists are untouched');
});
test('Pothi keeps the same list, so the texts of saved shabads stay on the phone', () => {
  const refs = savedRefs(['shabad:4', 'shabad:7'], { 'shabad:4': { title: 'Kept' } }, EMPTY);
  const next = mirrorSaved(EMPTY, refs);
  assert.deepEqual([...keptIds(next)], [4, 7]);
  assert.equal(mirrorSaved(next, refs), null, 'nothing to do the second time');
  const back = cleanState(JSON.stringify(next));
  assert.deepEqual(listById(back, FAV_ID).items.map((x) => x.id), [4, 7], 'also one whose first line is not known yet');
  const many = Array.from({ length: 400 }, (_, i) => ref(i + 1));
  assert.equal(listById(cleanState(pothi(many)), FAV_ID).items.length, 400, 'Saved has no limit of 300');
});
test('Save and Remove in Pothi change Saved itself', () => {
  let s = toggleShabad(DEFAULT, ref(3));
  assert.deepEqual(shabads(s), [3]);
  assert.equal(s.favMeta['shabad:3'].sub, 'Ang 3');
  s = toggleShabad(s, ref(3));
  assert.deepEqual(shabads(s), []);
  assert.equal(s.favMeta['shabad:3'], undefined);
});
test('a removed shabad comes back at its place, with its title and its folder', () => {
  const before = migrate({ favorites: ['shabad:1', 'shabad:2', 'bani:2'], favSeeded: true, favFolders: [{ id: 'f-kirtan', name: 'Kirtan', keys: ['shabad:2'] }], favMeta: { 'shabad:2': { title: 'Two' } } });
  const gone = toggleShabad(before, ref(2));
  assert.deepEqual(foldersOf(gone, 'shabad:2'), []);
  const back = restoreShabad({ ...gone, favorites: [...gone.favorites, 'ang:9'] }, before, 2);
  assert.deepEqual(back.favorites, ['shabad:1', 'shabad:2', 'bani:2', 'ang:9']);
  assert.deepEqual(foldersOf(back, 'shabad:2'), ['f-kirtan']);
  assert.equal(back.favMeta['shabad:2'].title, 'Two');
  assert.equal(restoreShabad(before, before, 2), before);
});
test('moving a shabad changes only the order of the shabads', () => {
  const s = { ...DEFAULT, favorites: ['shabad:1', 'bani:2', 'shabad:2', 'ang:4', 'shabad:3'] };
  assert.deepEqual(moveShabad(s, 3, -1).favorites, ['shabad:1', 'bani:2', 'shabad:3', 'ang:4', 'shabad:2']);
  assert.equal(moveShabad(s, 1, -1), s);
  assert.equal(moveShabad(s, 3, 1), s);
  assert.equal(moveShabad(s, 77, 1), s);
});
test('the app joins the lists when it starts, and the Pothi screens use the joined list', () => {
  const src = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  assert.match(src('src/store.tsx'), /joinPothi\(/);
  assert.ok(src('src/pothi/storage.ts').includes(`'${POTHI_KEY}'`) || src('src/pothi/storage.ts').includes('POTHI_KEY'));
  for (const f of ['app/pothi/index.tsx', 'app/pothi/gutka.tsx', 'app/pothi/list.tsx', 'app/pothi/shabad.tsx']) assert.match(src(f), /usePothiLists\(\)/, f);
  assert.match(src('app/favorites.tsx'), /kind: 'shabad', label:/, 'the plain Saved list has a place for shabads');
});

console.log(`\n${n} saved shabad tests passed`);
