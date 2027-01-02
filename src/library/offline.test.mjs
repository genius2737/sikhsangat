// "Save for offline" for real, with a small file system in memory: the kirtan lines kept beside the audio, read without internet,
// renewed, and gone with the recording or when the server has none any more.
// Run: node --disable-warning=ExperimentalWarning src/library/offline.test.mjs
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';

const files = new Map(), kept = new Map(), server = new Map(); let online = true;
globalThis.__t = { files, kept, get: async (p) => { if (!online) throw new TypeError('no connection'); return structuredClone(server.get(p) ?? { none: true }); } };
const DIR = 'file:///doc/library-audio/';
const STUB = {
  react: 'export const useSyncExternalStore = (s, g) => g();',
  'react-native': "export const Platform = { OS: 'android' };",
  '@react-native-async-storage/async-storage': 'const k = globalThis.__t.kept; export default { getItem: async (x) => k.get(x) ?? null, setItem: async (x, v) => { k.set(x, v); } };',
  'expo-network': "export const NetworkStateType = {}; export const addNetworkStateListener = () => {}; export const getNetworkStateAsync = async () => ({});",
  'expo-file-system': `const F = globalThis.__t.files; export const Paths = { document: 'file:///doc' };
    export class Directory { constructor(a, b) { this.uri = a + '/' + b; } exists = true; create() {} }
    export class File { constructor(a, b) { this.uri = b === undefined ? a : (a.uri ?? a) + '/' + b; } get exists() { return F.has(this.uri); } get size() { return 9; } create() { F.set(this.uri, ''); } write(x) { F.set(this.uri, x); } delete() { F.delete(this.uri); } async text() { return F.get(this.uri); }
      static async downloadFileAsync(u, to) { F.set(to.uri, 'sound'); return to; } }`,
  './api': "export const getJson = (p) => globalThis.__t.get(p); export const wordsPath = (id) => id + '/words'; export const linesPath = (id) => id + '/lines';",
};
registerHooks({
  resolve(name, ctx, next) {
    if (STUB[name]) return { url: 'data:text/javascript,' + encodeURIComponent(STUB[name]), shortCircuit: true };
    return next(name.startsWith('.') && !/\.\w+$/.test(name) ? name + '.ts' : name, ctx);
  },
});

const sample = JSON.parse(readFileSync(new URL('../../scripts/kirtan-sync/sample/kirtan-file.json', import.meta.url), 'utf8'));
const ID = 'aaaaaaaaaaaa', B = 'bbbbbbbbbbbb', lines = (id, extra = {}) => ({ ...sample, id, ...extra });
const track = (id) => ({ id, title: 'Track ' + id, url: `https://sikhlive.com/${id}.mp3`, artist: 'R', artistId: 'r', album: '', heading: 'Kirtan and Shabads', page: '', credit: 'Source: SikhLive.com', license: '', karaoke: 'lines' });
const O = await import('./offline.ts'), { parseSavedTracks, packSavedTracks, savedLinesName } = await import('./logic.ts');
const list = () => JSON.parse(kept.get('sangat-saathi:library:saved:v1')), one = (id) => O.useOffline().saved.find((s) => s.id === id);

assert.equal(savedLinesName(ID), ID + '.lines.json'); assert.equal(savedLinesName('../../etc'), 'ec.lines.json');
O.useOffline(); server.set(ID + '/lines', lines(ID));
await O.saveForOffline(track(ID));
assert.deepEqual([...files.keys()].sort(), [DIR + ID + '.lines.json', DIR + ID + '.mp3'], 'the lines are kept beside the audio');
assert.equal(list()[0].lines, ID + '.lines.json', 'by its name only');
online = false; assert.equal((await O.readSavedLines(ID)).sequence.length, sample.sequence.length, 'read without internet');
const again = parseSavedTracks(kept.get('sangat-saathi:library:saved:v1'), (n) => DIR + n)[0];
assert.deepEqual([again.karaoke, again.lines, again.words], ['lines', DIR + ID + '.lines.json', ''], 'after a restart Sing along is offered: its lines are here'); assert.deepEqual(parseSavedTracks(packSavedTracks([again]), (n) => DIR + n), [again]);
console.log('ok  : kirtan lines are kept with a saved recording and read without internet');

online = true; await O.saveForOffline(track(B)); assert.equal(one(B).lines, ''); assert.equal(await O.readSavedLines(B), null); assert.ok(!files.has(DIR + B + '.lines.json'), 'none there, none kept');
O.keepLines(B, lines(B, { grade: 'C' })); assert.equal(one(B).lines, '', 'never a C'); O.keepLines(B, { junk: 1 }); assert.equal(one(B).lines, '');
O.keepLines(B, lines(B)); assert.deepEqual([one(B).lines, one(B).karaoke], [DIR + B + '.lines.json', 'lines'], 'a recording saved before it had lines gets them when it is played');
O.keepLines('cccccccccccc', lines('cccccccccccc')); assert.ok(!files.has(DIR + 'cccccccccccc.lines.json'), 'nothing is kept for a recording that is not saved');
O.dropSavedLines(B); assert.deepEqual([one(B).lines, one(B).karaoke, files.has(DIR + B + '.lines.json'), files.has(DIR + B + '.mp3')], ['', '', false, true], 'switched off in the dashboard: forgotten, the sound stays');
files.set(DIR + ID + '.lines.json', '{"cut'); assert.equal(await O.readSavedLines(ID), null, 'a damaged file shows nothing');
O.deleteOffline(ID); assert.ok(![...files.keys()].some((f) => f.includes(ID)), 'deleted: audio and lines');
O.keepLines(B, lines(B)); O.deleteAllOffline(); assert.equal(files.size, 0, 'all deleted: nothing is left on the phone');
console.log('ok  : and go away with it, or when the server has none any more');

// The player asks in the same order for words and lines: the kept copy at once, the server's answer wins, "none" forgets it.
const hooks = readFileSync(new URL('./hooks.ts', import.meta.url), 'utf8');
assert.match(hooks, /if \(v\) keepLines\(id, raw\); else if \(noTimings\(raw\)\) dropSavedLines\(id\);/); assert.match(hooks, /if \(v\) keepWords\(id, raw\); else if \(noTimings\(raw\)\) dropSavedWords\(id\);/);
assert.match(hooks, /readSavedLines\(id\)/);
