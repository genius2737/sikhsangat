// Recordings the owner removed (backend/removed.js) must not come back: not from a CSV re-import, not from an old
// library.json or loudness.json copied back into DATA_DIR, and not into a new loudness run.
// Run: node removed.test.js
const assert = require('node:assert/strict');
const { REMOVED_TRACKS, isRemovedTrack } = require('./removed');
const L = require('./library');
const Ld = require('./loudness');
const { summarise, fileFor } = require('../scripts/loudness/collect.cjs');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

const IDS = ['7925830c9edb', 'c01b4fcb7999', 'd8e3f8136c4b'];
const KEEP = 'https://sikhlive.com/Kirtan/keep.mp3';
const row = (id, url) => ({ id, heading: 'Kirtan and Shabads', artist: 'A', album: 'B', title: 'T', url, page: '', credit: '', license: '', approved: true });
const keep = row(L.trackId(KEEP), KEEP);

test('the three damaged recordings are on the list', () => {
  assert.deepEqual([...REMOVED_TRACKS].sort(), IDS);
  assert.ok(IDS.every(isRemovedTrack));
  assert.equal(isRemovedTrack(keep.id), false);
});

test('a CSV re-import skips them (the id comes from the link)', () => {
  const url = 'https://sikhlive.com/Kirtan/J/Jagjit%20Singh/Baba%20Sheikh%20Farid%20(Shabads%20Shlokas)/05%20-%20%20Jaise%20Jal%20Te%20Budbuda%20(Guru%20Tegh%20Bahadur)%20-SikhLive.Com.mp3';
  assert.equal(L.trackId(url), 'c01b4fcb7999');
  const csv = (u, title) => ({ Heading: 'Kirtan and Shabads', Artist: 'A', Album: 'B', Title: title, AudioUrl: u });
  const out = L.cleanRows([csv(url, 'Gone'), csv(KEEP, 'Stays')]);
  assert.deepEqual(out.tracks.map((t) => t.id), [keep.id]);
  assert.deepEqual(out.skipped, [{ row: 2, reason: 'removed by the owner' }]);
});

test('an old library.json that still lists them is loaded without them', () => {
  const lib = L.checkLibrary(L.makeLibrary([...IDS.map((id) => row(id, `https://sikhlive.com/${id}.mp3`)), keep]));
  assert.deepEqual(lib.tracks.map((t) => t.id), [keep.id]);
  assert.equal(lib.count, 1);
  const index = L.buildIndex(lib, L.cleanSettings({}));
  assert.ok(IDS.every((id) => !index.track(id)));
});

test('an old loudness.json cannot serve numbers for them', () => {
  const tracks = Object.fromEntries([...IDS, keep.id].map((id) => [id, { lufs: -12, peak: 0 }]));
  const out = Ld.check({ format: 'sangat-saathi-loudness-1', target: -19.5, tracks });
  assert.deepEqual(Object.keys(out.tracks), [keep.id]);
  assert.equal(out.dropped, 0);
});

test('a new loudness run does not count or write them', () => {
  const all = [...IDS.map((id) => row(id, `https://sikhlive.com/${id}.mp3`)), keep];
  const results = all.map((t) => ({ id: t.id, result: 'measured', lufs: -12, peak: 0 }));
  const s = summarise(all, results);
  assert.equal(s.library, 1);
  assert.deepEqual(Object.keys(fileFor(s).tracks), [keep.id]);
});

console.log(`${n} removed-recording tests passed`);
