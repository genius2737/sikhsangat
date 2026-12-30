// Tests for src/listen/ragi.ts (Next Ragi / Previous Ragi, the picker, spelling variants).
// Run: npm run test:ragi
import assert from 'node:assert/strict';
import {
  backToRagi, doubtfulPairs, isRagi, prevFromHistory, filterRagis, looseName, normName, pushRagi, ragiList, ragiState, ragiStep, ragiWord, sameName, startIndex, ragiRecordings, ragiAddress,
} from './ragi.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const A = { id: 'a', name: 'Bhai Amrik Singh', count: 3 }, B = { id: 'b', name: 'Bhai Balwinder Singh', count: 2 }, C = { id: 'c', name: 'Bibi Charan Kaur', count: 1 };
const L = [A, B, C];

test('the list: named artists only, unknown left out, bad rows dropped, certain duplicates merged', () => {
  const l = ragiList({ artists: [{ id: 'a', name: 'Bhai Amrik Singh', count: 3 }, { id: 'unknown-artist', name: '', count: 40 }, { id: 'x', name: 'Zero', count: 0 },
    null, { id: 'a2', name: 'bhai  amrik singh.', count: 2 }, { id: 'b', name: 'Bhai Balwinder Singh', count: 2 }] });
  assert.deepEqual(l, [{ id: 'a', name: 'Bhai Amrik Singh', count: 5, ids: ['a', 'a2'] }, B]);
  assert.ok(isRagi(l[0], 'a2'), 'a track under the merged-away id belongs to the merged ragi');
  assert.equal(ragiStep(l, 'a2', 1).id, 'b', 'Next Ragi from a merged-away id moves to a different person');
  assert.deepEqual(ragiList(null), []);
  assert.deepEqual(ragiList({ artists: 'x' }), []);
});

test('only certain names merge: case, spaces and punctuation; never honorifics or spelling', () => {
  assert.ok(sameName('Bhai Amrik Singh', 'bhai amrik  singh.'));
  assert.ok(!sameName('Bhai Amrik Singh', 'Amrik Singh'));
  assert.ok(!sameName('Bhai Amrik Singh', 'Bhai Amreek Singh'));
  assert.ok(!sameName('', ''));
  assert.equal(normName('Bhai  Gurpreet-Singh (Rinku)'), 'bhai gurpreet singh rinku');
  assert.equal(looseName('Bhai Sahib Bhai Gurpreet Singh Ji'), 'gurpreetsingh');
});

test('doubtful pairs for the owner: honorifics only, or a letter or two apart', () => {
  const d = doubtfulPairs([{ id: '1', name: 'Bhai Amrik Singh Ji', count: 1 }, { id: '2', name: 'Amrik Singh', count: 1 }, { id: '3', name: 'Bhai Amreek Singh', count: 1 }, { id: '4', name: 'Bhai Harjinder Singh', count: 1 }]);
  const pairs = d.map(([x, y, why]) => `${x.id}-${y.id}:${why}`);
  assert.ok(pairs.includes('1-2:same name without honorifics'));
  assert.ok(pairs.some((p) => p.startsWith('1-3:') || p.startsWith('2-3:')));
  assert.ok(!pairs.some((p) => p.includes('4')), 'a different ragi is not doubtful');
});

test('Next Ragi: list order, wrapping; a ragi not in the list starts at the first', () => {
  assert.equal(ragiStep(L, 'a', 1).id, 'b');
  assert.equal(ragiStep(L, 'c', 1).id, 'a', 'wraps round');
  assert.equal(ragiStep(L, 'zz', 1).id, 'a');
});

test('Next Ragi with Shuffle: random but never the same ragi, and not one heard just now while others are left', () => {
  for (let i = 0; i < 50; i++) assert.notEqual(ragiStep(L, 'a', 1, { shuffle: true, rand: () => i / 50 }).id, 'a');
  const four = [...L, { id: 'd', name: 'D Singh', count: 1 }];
  // a is playing, b was heard just before: with others left, b is avoided.
  for (let i = 0; i < 50; i++) assert.ok(!['a', 'b'].includes(ragiStep(four, 'a', 1, { shuffle: true, history: ['b', 'a'], rand: () => i / 50 }).id));
  // Two ragis: the other one, always.
  assert.equal(ragiStep([A, B], 'a', 1, { shuffle: true, history: ['b', 'a'], rand: () => 0.9 }).id, 'b');
});

test('Previous Ragi: back through the ragis heard; else the list before (wrapping); in Shuffle with none heard, nothing', () => {
  assert.equal(ragiStep(L, 'c', -1, { history: ['b', 'a', 'c'] }).id, 'a');
  assert.equal(ragiStep(L, 'a', -1, { history: ['a'] }).id, 'c', 'wraps back');
  assert.equal(ragiStep(L, 'b', -1, { history: [] }).id, 'a');
  assert.equal(ragiStep(L, 'b', -1, { shuffle: true, history: ['b'] }), null);
  assert.equal(ragiStep(L, 'b', -1, { history: ['gone', 'b'] }).id, 'a', 'a ragi no longer in the list is passed over');
  let h = pushRagi(pushRagi(pushRagi([], 'a'), 'b'), 'c');
  h = backToRagi(h, 'b');
  assert.deepEqual(h, ['a', 'b'], 'going back drops what came after, so Previous again goes further back');
  assert.equal(ragiStep(L, 'b', -1, { history: h }).id, 'a');
  assert.deepEqual(pushRagi(['a'], 'a'), ['a']);
  assert.equal(pushRagi(Array.from({ length: 60 }, (_, i) => `r${i}`), 'z').length, 50);
});

test('Previous Ragi with the history used up keeps walking back through the list: c, b, a', () => {
  let h = ['a'], cur = 'a';
  const seen = [];
  for (let k = 0; k < 3; k++) {
    const r = ragiStep(L, cur, -1, { history: h });
    const fromH = prevFromHistory(L, cur, h, r);
    h = fromH ? backToRagi(h, r.id) : [r.id];
    h = pushRagi(h, r.id); cur = r.id; seen.push(r.id);
  }
  assert.deepEqual(seen, ['c', 'b', 'a']);
  assert.equal(prevFromHistory(L, 'c', ['a', 'b', 'c'], B), true);
});

test('one ragi or none: the buttons are off, with a reason', () => {
  assert.equal(ragiStep([A], 'a', 1), null);
  assert.equal(ragiStep([A], 'a', -1, { history: ['a'] }), null);
  assert.deepEqual(ragiState([A]), { on: false, reason: 'Only one ragi in this collection, so there is no other to move to.' });
  assert.match(ragiState([], 'reader').reason, /No reader list/);
  assert.deepEqual(ragiState(L), { on: true, reason: '' });
});

test('which recording starts; the word on the buttons', () => {
  assert.equal(startIndex(5, false), 0);
  assert.equal(startIndex(5, true, () => 0.99), 4);
  assert.equal(startIndex(0, true), -1);
  assert.equal(ragiWord('kirtan').cap, 'Ragi');
  assert.equal(ragiWord('paath').one, 'reader');
  assert.equal(ragiWord('other').cap, 'Artist');
});

test('the picker search: every word starts a word of the name', () => {
  assert.deepEqual(filterRagis(L, 'bal').map((r) => r.id), ['b']);
  assert.deepEqual(filterRagis(L, 'bhai sin').map((r) => r.id), ['a', 'b']);
  assert.deepEqual(filterRagis(L, '  ').map((r) => r.id), ['a', 'b', 'c']);
  assert.deepEqual(filterRagis(L, 'ingh'), [], 'not the middle of a word');
});

// A stand-in Library: artist b has album "Vol 1" and one more track; "p2" has 120 tracks.
const LIB = { b: [{ id: 1, album: 'Vol 1' }, { id: 2, album: '' }], a2: [{ id: 3, album: 'Vol 9' }], p2: Array.from({ length: 120 }, (_, i) => ({ id: i, album: 'x' })) };
const load = async (artist, album, offset) => { const all = (LIB[artist] ?? []).filter((t) => album == null || t.album === album); return { total: all.length, tracks: all.slice(offset, offset + 50) }; };
const atest = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };
const ids = (g) => g.tracks.map((t) => t.id);

await atest('from an album page: the same-named album of the new ragi, else all their recordings', async () => {
  assert.deepEqual(await ragiRecordings(B, load, { list: { album: 'Vol 1' } }).then((g) => [ids(g), g.artistId, g.album]), [[1], 'b', 'Vol 1']);
  assert.deepEqual(await ragiRecordings(B, load, { list: { album: 'Atam Ras' } }).then((g) => [ids(g), g.album]), [[1, 2], null]);
  assert.deepEqual(await ragiRecordings(B, load, { list: { album: '' } }).then((g) => [ids(g), g.album]), [[2], ''], 'Singles is an album too');
  assert.deepEqual(await ragiRecordings(B, load, { list: { album: null } }).then((g) => [ids(g), g.album]), [[1, 2], null]);
});

await atest('a page lists one artist id from its first track, so the queue is exactly that, also with Shuffle', async () => {
  const merged = { id: 'none', name: 'M', count: 3, ids: ['none', 'a2', 'b'] };
  assert.deepEqual(await ragiRecordings(merged, load, { list: { album: null } }).then((g) => [ids(g), g.artistId]), [[3], 'a2']);
  const g = await ragiRecordings({ id: 'p2', name: 'P', count: 120 }, load, { list: { album: null }, shuffle: true, rand: () => 0.99 });
  assert.equal(g.tracks[0].id, 0);
});

await atest('away from a ragi page: every id of the ragi, and with Shuffle any page', async () => {
  assert.deepEqual(ids(await ragiRecordings({ id: 'b', name: 'M', count: 3, ids: ['b', 'a2'] }, load)), [1, 2, 3]);
  assert.equal((await ragiRecordings({ id: 'p2', name: 'P', count: 120 }, load, { shuffle: true, rand: () => 0.99 })).tracks[0].id, 100);
});

await atest('what is not loaded yet is told, so that the list goes on past the first page', async () => {
  const P2 = { id: 'p2', name: 'P', count: 120 };
  assert.deepEqual((await ragiRecordings(P2, load, { list: { album: null } })).rest, { artist: 'p2', album: null, next: 50, start: 0 });
  assert.deepEqual((await ragiRecordings(P2, load)).rest, { artist: 'p2', album: null, next: 50, start: 0 });
  assert.deepEqual((await ragiRecordings(P2, load, { shuffle: true, rand: () => 0.5 })).rest, { artist: 'p2', album: null, next: 100, start: 50 });
  assert.deepEqual((await ragiRecordings(P2, load, { shuffle: true, rand: () => 0.99 })).rest, { artist: 'p2', album: null, next: 0, start: 100 });
  assert.equal((await ragiRecordings(B, load)).rest, undefined);
});

test('the address of the new ragi page: their album, all their tracks, or their albums', () => {
  const g = { artistId: 'b', name: 'Bhai B', heading: 'Kirtan and Shabads', album: 'Vol 1' };
  assert.deepEqual(ragiAddress('album', g), { pathname: '/library/album', params: { artist: 'b', name: 'Bhai B', heading: g.heading, album: 'Vol 1' } });
  assert.deepEqual(ragiAddress('album', { ...g, album: null }), { pathname: '/library/album', params: { artist: 'b', name: 'Bhai B', heading: g.heading, all: '1' } });
  assert.deepEqual(ragiAddress('artist', g), { pathname: '/library/artist', params: { artist: 'b', name: 'Bhai B', heading: g.heading } });
});

console.log(`\n${n} ragi tests passed`);
