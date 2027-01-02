import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addToFavourites, checkName, cleanFav, createFolder, deleteFolder, exportFavourites, foldersOf, importFavourites, itemsIn, keepTypedFolder, kindOf, LIMITS, moveItem,
  removeFromFavourites, renameFolder, restoreFolder, restoreItem, routeFor, searchItems, SEED_FOLDERS, sortItems, toItems, offersRemove,
} from './logic.ts';

const base = () => cleanFav({ favorites: ['bani:2', 'ang:12', 'sakhi:s1'] });

test('old saved lists keep every key and get the two example folders', () => {
  const s = base();
  assert.deepEqual(s.favorites, ['bani:2', 'ang:12', 'sakhi:s1']);
  assert.deepEqual(s.favFolders.map((f) => f.name), ['Nitnem', 'Kirtan']);
  assert.ok(s.favFolders.every((f) => f.keys.length === 0));
  assert.equal(s.favSeeded, true);
});
test('example folders are not brought back once the person deleted them', () => {
  let s = deleteFolder(base(), 'f-nitnem');
  s = deleteFolder(s, 'f-kirtan');
  const again = cleanFav(s);
  assert.equal(again.favFolders.length, 0);
});
test('junk is cleaned, not crashed on', () => {
  const s = cleanFav({ favorites: ['a:1', 5, '', 'a:1'], favFolders: [{ id: 'x', name: ' Mine ', keys: ['a:1', 'gone', 7] }, { id: 'x', name: 'dup', keys: [] }, null, { id: '', name: 'n' }], favMeta: { 'a:1': { title: ' T ' }, bad: 3 } });
  assert.deepEqual(s.favorites, ['a:1']);
  assert.deepEqual(s.favFolders, [{ id: 'x', name: 'Mine', keys: ['a:1'] }]);
  assert.deepEqual(s.favMeta, { 'a:1': { title: 'T' } });
});
test('addToFavourites saves once, keeps the title, and files into exactly the chosen folders', () => {
  let s = addToFavourites(base(), { key: 'news:9', title: 'A story' }, ['f-kirtan']);
  s = addToFavourites(s, { key: 'news:9', title: 'A story' }, ['f-kirtan', 'f-nitnem']);
  assert.equal(s.favorites.filter((k) => k === 'news:9').length, 1);
  assert.deepEqual(foldersOf(s, 'news:9').sort(), ['f-kirtan', 'f-nitnem']);
  assert.equal(s.favMeta['news:9'].title, 'A story');
  s = addToFavourites(s, { key: 'news:9', title: 'A story' }, []);
  assert.deepEqual(foldersOf(s, 'news:9'), []);
  assert.ok(s.favorites.includes('news:9'));
});
test('functions never change what they are given', () => {
  const s = base(); const before = JSON.stringify(s);
  addToFavourites(s, { key: 'radio:1', title: 'R' }, ['f-nitnem']); removeFromFavourites(s, 'bani:2'); createFolder(s, 'X'); deleteFolder(s, 'f-nitnem');
  assert.equal(JSON.stringify(s), before);
});
test('a bad key is ignored; the limits hold', () => {
  const s = base();
  assert.equal(addToFavourites(s, { key: '', title: 'x' }), s);
  assert.equal(addToFavourites(s, { key: 'x'.repeat(LIMITS.key + 1), title: 'x' }), s);
});
test('folders: create, rename, duplicates, empty, long, limit', () => {
  let r = createFolder(base(), '  Sakhis ');
  assert.equal(r.error, ''); assert.equal(r.slice.favFolders.at(-1).name, 'Sakhis');
  assert.equal(createFolder(r.slice, 'sakhis').error, 'same');
  assert.equal(createFolder(r.slice, '   ').error, 'empty');
  assert.equal(createFolder(r.slice, 'x'.repeat(41)).error, 'long');
  assert.equal(createFolder(r.slice, 'ਨਿਤਨੇਮ ਸਾਹਿਬ').error, '');
  let s = r.slice;
  while (s.favFolders.length < LIMITS.folders) s = createFolder(s, 'f' + s.favFolders.length, s.favFolders.length + 1).slice;
  assert.equal(checkName(s, 'one more'), 'full');
  const rn = renameFolder(base(), 'f-nitnem', 'Morning');
  assert.equal(rn.slice.favFolders[0].name, 'Morning');
  assert.equal(renameFolder(base(), 'f-nitnem', 'Kirtan').error, 'same');
  assert.equal(renameFolder(base(), 'f-nitnem', 'nitnem').error, '', 'a folder may keep its own name');
});
test('deleting a folder keeps its items saved, and Undo puts it back where it was', () => {
  let s = addToFavourites(base(), { key: 'bani:2', title: '' }, ['f-nitnem']);
  const folder = s.favFolders[0];
  const d = deleteFolder(s, 'f-nitnem');
  assert.ok(d.favorites.includes('bani:2'));
  assert.deepEqual(itemsIn(d, toItems(d, () => null), null).map((i) => i.key).sort(), ['ang:12', 'bani:2', 'sakhi:s1']);
  const back = restoreFolder(d, folder, 0);
  assert.equal(back.favFolders[0].id, 'f-nitnem');
  assert.deepEqual(back.favFolders[0].keys, ['bani:2']);
  assert.equal(restoreFolder(back, folder, 0), back, 'restoring twice changes nothing');
});
test('Undo of a removed item puts back its title and folders', () => {
  let s = addToFavourites(base(), { key: 'news:1', title: 'N', sub: 'S' }, ['f-kirtan']);
  const keep = { key: 'news:1', meta: s.favMeta['news:1'], folderIds: foldersOf(s, 'news:1') };
  const gone = removeFromFavourites(s, 'news:1');
  assert.ok(!gone.favorites.includes('news:1') && !gone.favMeta['news:1']);
  assert.deepEqual(restoreItem(gone, keep), s);
});
test('move between folders, and out of every folder', () => {
  let s = addToFavourites(base(), { key: 'bani:2', title: '' }, ['f-nitnem']);
  s = moveItem(s, 'bani:2', 'f-nitnem', 'f-kirtan');
  assert.deepEqual(foldersOf(s, 'bani:2'), ['f-kirtan']);
  s = moveItem(s, 'bani:2', 'f-kirtan', null);
  assert.deepEqual(foldersOf(s, 'bani:2'), []);
  assert.ok(s.favorites.includes('bani:2'));
  assert.equal(moveItem(s, 'nope:1', null, 'f-kirtan'), s);
});
test('sort, search and folder views', () => {
  let s = addToFavourites(base(), { key: 'radio:r', title: 'Zebra radio' }, ['f-kirtan']);
  const items = toItems(s, (k) => (k === 'bani:2' ? 'Japji' : null));
  assert.deepEqual(sortItems(items, 'recent')[0].key, 'radio:r');
  assert.deepEqual(sortItems(items, 'oldest')[0].key, 'bani:2');
  assert.equal(sortItems(items, 'name')[0].title, 'ang:12');
  assert.equal(sortItems(items, 'kind')[0].kind, 'bani');
  assert.deepEqual(searchItems(items, ' ZEBRA ').map((i) => i.key), ['radio:r']);
  assert.equal(searchItems(items, '').length, items.length);
  assert.deepEqual(itemsIn(s, items, 'f-kirtan').map((i) => i.key), ['radio:r']);
  assert.equal(itemsIn(s, items, null).length, 3);
  assert.equal(kindOf('weird'), 'other'); assert.equal(kindOf('news:3'), 'news');
});
test('export then import into a fresh phone brings everything back', () => {
  let s = addToFavourites(base(), { key: 'news:1', title: 'N' }, ['f-kirtan']);
  s = createFolder(s, 'Mine', 5).slice;
  const text = exportFavourites(s);
  const fresh = cleanFav({});
  const r = importFavourites(fresh, text);
  assert.equal(r.error, ''); assert.equal(r.added, 4); assert.equal(r.folders, 1);
  assert.ok(r.slice.favorites.includes('sakhi:s1'));
  assert.deepEqual(foldersOf(r.slice, 'news:1').map((id) => r.slice.favFolders.find((f) => f.id === id).name), ['Kirtan']);
  const twice = importFavourites(r.slice, text);
  assert.equal(twice.added, 0); assert.equal(twice.folders, 0, 'importing twice adds nothing');
});
test('import refuses what is not an export, and removes nothing', () => {
  const s = base();
  for (const bad of ['', 'not json', '{"format":"other","items":[]}', '[1,2]', 'null']) assert.equal(importFavourites(s, bad).error, 'bad');
  assert.equal(importFavourites(s, 'x'.repeat(LIMITS.file + 1)).error, 'big');
  const r = importFavourites(s, JSON.stringify({ format: 'sangat-saathi-favourites', version: 1, items: [{ key: 'a:1', title: 'A' }, { key: 5 }, null], folders: [{ id: 'z', name: 'Z', keys: ['a:1', 'unknown'] }] }));
  assert.deepEqual(r.slice.favorites, ['bani:2', 'ang:12', 'sakhi:s1', 'a:1']);
  assert.deepEqual(r.slice.favFolders.at(-1).keys, ['a:1']);
});
test('where a kind opens', () => {
  assert.deepEqual(routeFor('shabad:12'), { pathname: '/pothi/shabad', params: { id: '12' } });
  assert.equal(routeFor('shabad:../x'), null);
  assert.deepEqual(routeFor('track:ab12'), { pathname: '/library/album', params: { track: 'ab12' } }, 'a saved recording opens itself, not the first page of the Library');
  assert.deepEqual(routeFor('track:local:ab'), { pathname: '/paath' });
  assert.deepEqual(routeFor('news:abc'), { pathname: '/news-item', params: { id: 'abc' } });
  assert.equal(routeFor('bani:2'), null);
});
test('seed folders are copies', () => {
  const s = cleanFav({}); s.favFolders[0].keys.push('x');
  assert.equal(SEED_FOLDERS[0].keys.length, 0);
});

test('a folder name typed in the save sheet is kept when the sheet closes without Create', () => {
  const item = { key: 'shabad:5', title: 'A shabad' };
  let s = addToFavourites(base(), item, ['f-kirtan']);
  // nothing typed: nothing changes
  assert.equal(keepTypedFolder(s, item, '   ').slice, s);
  // a new name: the folder is made with the item in it, and its other folders stay
  const r = keepTypedFolder(s, item, ' Morning ', 1000);
  assert.equal(r.error, '');
  const made = r.slice.favFolders.find((f) => f.name === 'Morning');
  assert.ok(made && made.keys.includes('shabad:5'));
  assert.ok(foldersOf(r.slice, 'shabad:5').includes('f-kirtan'));
  // the name of a folder already there (any case): the item goes into that folder, no second folder
  const again = keepTypedFolder(r.slice, item, 'morning');
  assert.equal(again.error, '');
  assert.equal(again.slice.favFolders.filter((f) => f.name.toLowerCase() === 'morning').length, 1);
  const other = keepTypedFolder(r.slice, { key: 'news:1', title: 'News' }, 'MORNING');
  assert.ok(other.slice.favFolders.find((f) => f.name === 'Morning').keys.includes('news:1'));
  assert.ok(other.slice.favorites.includes('news:1'));
  // a name that cannot be used says why and changes nothing
  const long = keepTypedFolder(s, item, 'x'.repeat(LIMITS.name + 1));
  assert.equal(long.error, 'long');
  assert.equal(long.slice, s);
});

test('plain Saved list: a row that cannot be opened still offers Remove, so it is never stuck there', () => {
  // A recording the owner removed, or a key of a kind this version does not know: nothing to open.
  assert.equal(offersRemove({}), true);
  assert.equal(offersRemove({ open: undefined, gone: true }), true);
  // An old Hukamnama with no day: opens today's, and offers Remove (it cannot be saved again as itself).
  assert.equal(offersRemove({ open: () => {}, removable: true }), true);
  // Everything else opens its screen, where it is unsaved with the heart, as before.
  assert.equal(offersRemove({ open: () => {} }), false);
});

{ // Critique H22: the Save panel and Saved in Punjabi and Hindi, one for one with the English.
  const { S } = await import('./strings.ts');
  const { N } = await import('./nitnemStrings.ts');
  const T = await import('./translations.ts');
  const say = (v) => (typeof v === 'function' ? v(...Array(v.length).fill(3)) : v);
  const same = (en, other, script, at) => {
    assert.deepEqual(Object.keys(other), Object.keys(en), at);
    for (const k of Object.keys(en)) {
      if (en[k] && typeof en[k] === 'object') same(en[k], other[k], script, `${at}.${k}`);
      else { assert.equal(typeof other[k], typeof en[k], `${at}.${k}`); assert.match(String(say(other[k])), script, `${at}.${k} is still English`); if (typeof en[k] === 'function') assert.equal((say(other[k]).match(/3/g) ?? []).length, en[k].length, `${at}.${k} lost a value`); }
    }
  };
  const PA = /[\u0A00-\u0A7F]/, HI = /[\u0900-\u097F]/;
  same(S, T.FAV_PA, PA, 'FAV_PA'); same(S, T.FAV_HI, HI, 'FAV_HI'); same(N, T.NITNEM_PA, PA, 'NITNEM_PA'); same(N, T.NITNEM_HI, HI, 'NITNEM_HI');
  const { readFileSync } = await import('node:fs');
  for (const f of ['FavSheet.tsx', 'FavFolders.tsx', 'NitnemFolder.tsx']) assert.doesNotMatch(readFileSync(new URL(f, import.meta.url), 'utf8'), /from '\.\/(strings|nitnemStrings)'/, `${f} takes its words by language`);
  console.log('ok  : the Save panel and Saved follow the app language');
}

{ // The box for a kept copy asked for a "Folder name", and nothing said what the copy is.
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('./FavFolders.tsx', import.meta.url), 'utf8');
  assert.match(src, /placeholder=\{ask\.multiline \? S\.importBox : S\.newFolderHint\}/);
  assert.match(src, /const doExport = \(\) => \{ say\(S\.exportHelp\);/);
  console.log('ok  : Keep a copy and Put back a copy say what they are for');
}

{ // A saved baby name opened the whole list of names.
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync(new URL('../../app/favorites.tsx', import.meta.url), 'utf8'), /pathname: '\/names', params: \{ open: v \}/);
  assert.match(readFileSync(new URL('../../app/names.tsx', import.meta.url), 'utf8'), /setOpenId\] = useState<string \| null>\(linkId \|\| null\)/);
  console.log('ok  : a saved baby name opens itself');
}

{ // Saved: a Granth item is named in the app language; the first bani cannot go up nor the last one down; a grey Play all says why.
  const { granthTitle } = await import('./granthTitle.ts');
  const { readFileSync } = await import('node:fs');
  assert.equal(granthTitle({ kind: 'page', src: 'B', n: 5 }, 'en'), 'Bhai Gurdas Ji Vaaran, Vaar 5');
  assert.equal(granthTitle({ kind: 'page', src: 'B', n: 5 }, 'pa'), 'ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ, ਵਾਰ 5');
  assert.equal(granthTitle({ kind: 'shabad', src: 'N', n: 7 }, 'hi'), 'भाई नंद लाल जी, शबद 7');
  assert.equal(granthTitle({ kind: 'shabad', src: 'N', n: 30000 }, 'hi'), 'भाई नंद लाल जी, भाग 1', 'its section, not BaniDB\'s number');
  assert.equal(granthTitle({ kind: 'shabad', src: 'N', n: 30000 }, 'pa'), 'ਭਾਈ ਨੰਦ ਲਾਲ ਜੀ, ਭਾਗ 1');
  assert.doesNotMatch(granthTitle({ kind: 'shabad', src: 'B', n: 41028 }, 'pa'), /ਵਾਰਾਂ/, 'a Kabit is not a Vaar');
  assert.equal(granthTitle({ kind: 'bani', n: 24, len: 's' }, 'pa', 'ਅਰਦਾਸ'), 'ਅਰਦਾਸ');
  const { S: words } = await import('../sources/strings.ts');
  for (const l of ['pa', 'hi']) assert.deepEqual([['B', 5], ['D', 9], ['S', 5]].map(([src, n]) => granthTitle({ kind: 'page', src, n }, l).split(', ')[1]), [words[l].vaarN(5), words[l].pageN(9), words[l].pauriN(5)], 'the words of the Granth reader');
  const page = readFileSync(new URL('../../app/favorites.tsx', import.meta.url), 'utf8'), list = readFileSync(new URL('./FavFolders.tsx', import.meta.url), 'utf8');
  assert.match(page, /granthTitle\(to, lang, to\.kind === 'bani' \? baniIn\(lang, to\.n\)/, 'Ardas, not Bani 24');
  assert.match(list, /disabled=\{nitnemKeys\[0\] === i\.key\}/);
  assert.match(list, /<NitnemPlayAll why=\{nitnemKeys\.length > 0\} \/>/);
  { // One press saves: no sheet to close first (31 Dec 2026). The bar and the sheet are never there together.
  const B = await import('./sheet.ts'), it = { key: 'rec:https://a.org/x.mp3', title: 'X' };
  B.showSavedBar(it); assert.equal(B.getSavedBar(), it); assert.equal(B.getSheetItem(), null);
  B.openFavSheet(it); assert.equal(B.getSavedBar(), null); assert.equal(B.getSheetItem(), it); B.closeFavSheet();
  B.showSavedBar(it); B.hideSavedBar(); assert.equal(B.getSavedBar(), null);
  const src = readFileSync(new URL('./FavSheet.tsx', import.meta.url), 'utf8');
  assert.match(src, /if \(isFav\(item\.key\)\) openFavSheet\(item\); else \{ addToFavourites\(item\); showSavedBar\(item\); \}/);
  assert.equal((src.match(/onPress=\{\(\) => openFavSheet/g) ?? []).length, 0, 'every heart goes through the same rule');
  // The sheet says the row's name as the page does (ਲਾਈਵ ਰਿਕਾਰਡਿੰਗਾਂ), what is kept is the source's own title (3 Jan 2027).
  assert.match(src, /heart\(name === item\.title \? item : \{ \.\.\.item, shown: name \}\)/); assert.match(src, /const said = item\.shown \?\? item\.title;/);
  const kept = addToFavourites({ favorites: [], favMeta: {}, favFolders: [] }, { ...it, shown: 'ਐਕਸ' }); assert.deepEqual(kept.favMeta[it.key], { title: 'X' });
}
console.log('ok  : Saved names Granth items in the app language, and no button does nothing');
}
