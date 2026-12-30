import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cleanFav, deleteFolder, foldersOf, removeFromFavourites } from './logic.ts';
import {
  MAX_PLAY, NITNEM_ID, NO_LEFT, addToNitnem, inNitnem, moveInNitnem, nitnemEntries, nitnemFolderId, parseLeft, planPlay, removeFromNitnem,
  resumeFrom, startAt, trackIdOf, withPlace,
} from './nitnem.ts';

const base = () => cleanFav({});
const A = { key: 'track:aaa', title: 'Japji Sahib', sub: 'Ragi A' };
const B = { key: 'track:bbb', title: 'Jaap Sahib', sub: 'Ragi B' };
const C = { key: 'track:ccc', title: 'Rehras Sahib', sub: 'Ragi A' };

test('a recitation goes to the end of the Nitnem folder with its ragi, once', () => {
  let s = addToNitnem(base(), A);
  s = addToNitnem(s, B);
  s = addToNitnem(s, A);
  assert.deepEqual(nitnemEntries(s).map((e) => [e.trackId, e.title, e.ragi]), [['aaa', 'Japji Sahib', 'Ragi A'], ['bbb', 'Jaap Sahib', 'Ragi B']]);
  assert.ok(inNitnem(s, A.key));
  assert.deepEqual(s.favorites, ['track:aaa', 'track:bbb']);
});
test('the same bani by two ragis is two entries', () => {
  let s = addToNitnem(base(), A);
  s = addToNitnem(s, { key: 'track:ddd', title: 'Japji Sahib', sub: 'Ragi B' });
  assert.deepEqual(nitnemEntries(s).map((e) => e.ragi), ['Ragi A', 'Ragi B']);
});
test('only Library tracks can be added; other kinds are refused', () => {
  const s = base();
  assert.equal(addToNitnem(s, { key: 'bani:2', title: 'x' }), s);
  assert.equal(addToNitnem(s, { key: 'track:bad key', title: 'x' }), s);
  assert.equal(trackIdOf('track:abc123'), 'abc123');
  assert.equal(trackIdOf('news:1'), '');
  assert.equal(trackIdOf('track:local:641a70bd93782065'), 'local:641a70bd93782065');
  assert.equal(trackIdOf('track:other:641a70bd93782065'), '');
});
test('adding keeps the other folders; removing takes it out of Nitnem only', () => {
  let s = base();
  const kirtan = s.favFolders.find((f) => f.name === 'Kirtan').id;
  s = { ...s, favorites: [A.key], favFolders: s.favFolders.map((f) => (f.id === kirtan ? { ...f, keys: [A.key] } : f)) };
  s = addToNitnem(s, A);
  assert.equal(foldersOf(s, A.key).length, 2);
  s = removeFromNitnem(s, A.key);
  assert.deepEqual(foldersOf(s, A.key), [kirtan]);
  assert.ok(s.favorites.includes(A.key), 'still saved');
  assert.equal(inNitnem(s, A.key), false);
});
test('a deleted Nitnem folder comes back when something is added; one named Nitnem is used as it is', () => {
  const gone = deleteFolder(base(), NITNEM_ID);
  assert.equal(nitnemFolderId(gone), null);
  const s = addToNitnem(gone, A);
  assert.equal(nitnemFolderId(s), NITNEM_ID);
  const mine = { ...gone, favFolders: [{ id: 'f-zz', name: ' nitnem ', keys: [] }] };
  const t = addToNitnem(mine, A);
  assert.equal(t.favFolders.length, 1);
  assert.equal(nitnemFolderId(t), 'f-zz');
});
test('reorder moves one place and stops at the ends; input is not changed', () => {
  let s = addToNitnem(addToNitnem(addToNitnem(base(), A), B), C);
  const before = JSON.stringify(s);
  const up = moveInNitnem(s, C.key, -1);
  assert.deepEqual(nitnemEntries(up).map((e) => e.trackId), ['aaa', 'ccc', 'bbb']);
  assert.equal(JSON.stringify(s), before);
  assert.equal(moveInNitnem(s, A.key, -1), s);
  assert.equal(moveInNitnem(s, C.key, 1), s);
  assert.equal(moveInNitnem(s, 'track:nope', 1), s);
  assert.deepEqual(nitnemEntries(moveInNitnem(s, A.key, 1)).map((e) => e.trackId), ['bbb', 'aaa', 'ccc']);
});
test('a recitation removed from Favourites leaves the folder', () => {
  const s = removeFromFavourites(addToNitnem(base(), A), A.key);
  assert.deepEqual(nitnemEntries(s), []);
});
test('the play plan keeps folder order and lists what the server does not serve as missing', () => {
  const s = addToNitnem(addToNitnem(addToNitnem(base(), A), B), C);
  const ok = (id) => ({ id, url: `https://x.example/${id}.mp3` });
  const r = new Map([['aaa', ok('aaa')], ['bbb', null], ['ccc', ok('ccc')]]);
  const plan = planPlay(nitnemEntries(s), r);
  assert.deepEqual(plan.tracks.map((t) => t.id), ['aaa', 'ccc']);
  assert.deepEqual(plan.missing.map((e) => e.trackId), ['bbb']);
  // an answer for another id, or a non-https link, is never played
  const bad = planPlay(nitnemEntries(s), new Map([['aaa', ok('zzz')], ['bbb', { id: 'bbb', url: 'http://x/b.mp3' }], ['ccc', undefined]]));
  assert.equal(bad.tracks.length, 0);
  assert.equal(bad.missing.length, 3);
});
test('a very long folder is capped for one play', () => {
  const entries = Array.from({ length: MAX_PLAY + 5 }, (_, i) => ({ key: `track:t${i}`, trackId: `t${i}`, title: 'x', ragi: '' }));
  const r = new Map(entries.map((e) => [e.trackId, { id: e.trackId, url: 'https://x/a.mp3' }]));
  const plan = planPlay(entries, r);
  assert.equal(plan.tracks.length, MAX_PLAY);
  assert.equal(plan.tooMany, true);
});
test('play starts at the last one played here, else the first', () => {
  const t = [{ id: 'a' }, { id: 'b' }];
  assert.equal(startAt(t, 'b'), 1);
  assert.equal(startAt(t, 'gone'), 0);
  assert.equal(startAt(t, null), 0);
});
test('resume: a real spot is kept, the start and the end are not', () => {
  let l = withPlace(NO_LEFT, 'aaa', 125.7, 600, 1);
  assert.equal(l.last, 'aaa');
  assert.equal(resumeFrom(l, 'aaa', 600), 125);
  assert.equal(resumeFrom(l, 'bbb', 600), 0);
  assert.equal(resumeFrom(withPlace(NO_LEFT, 'aaa', 4, 600), 'aaa', 600), 0, 'too near the start');
  l = withPlace(l, 'aaa', 590, 600, 2);
  assert.equal(resumeFrom(l, 'aaa', 600), 0, 'nearly done: starts again');
  assert.equal(l.last, 'aaa');
  assert.equal(withPlace(NO_LEFT, 'bad id!', 50, 600), NO_LEFT);
});
test('saved resume notes are cleaned and capped', () => {
  assert.deepEqual(parseLeft(null), NO_LEFT);
  assert.deepEqual(parseLeft('not json'), NO_LEFT);
  const l = parseLeft(JSON.stringify({ last: 'a b', pos: { ok: { at: 30, of: 100, t: 5 }, 'bad id': { at: 1, of: 2 }, neg: { at: -1, of: 5 }, str: { at: 'x', of: 5 } } }));
  assert.equal(l.last, null);
  assert.deepEqual(Object.keys(l.pos), ['ok']);
  let big = NO_LEFT;
  for (let i = 0; i < 130; i++) big = withPlace(big, 'id' + i, 50, 600, i);
  assert.equal(Object.keys(big.pos).length, 100);
  assert.ok(!big.pos.id0 && big.pos.id129);
});

// Until 30 Dec 2026 the button under one of our own recordings (id "local:...") said "Added" and added nothing.
test('one of our own recordings is added, played in its place and its spot is kept', () => {
  const own = { key: 'track:local:641a70bd93782065', title: 'Jaap Sahib', sub: 'Harbans Singh' };
  const s = addToNitnem(addToNitnem(base(), A), own);
  assert.equal(inNitnem(s, own.key), true);
  assert.deepEqual(nitnemEntries(s).map((e) => e.trackId), ['aaa', 'local:641a70bd93782065']);
  const l = withPlace(NO_LEFT, 'local:641a70bd93782065', 300, 1200, 1);
  assert.equal(resumeFrom(parseLeft(JSON.stringify(l)), 'local:641a70bd93782065', 1200), 300);
  // Play all finds them in the list of every bani's recordings: the Library has no page for one of them.
  const src = readFileSync(new URL('./NitnemFolder.tsx', import.meta.url), 'utf8');
  assert.match(src, /getJson\('banis'\)[^\n]*parseLibraryBanis\(raw, API_URL\)/);
  assert.match(src, /for \(const e of own\) out\.set\(e\.trackId, all\.find/);
});
