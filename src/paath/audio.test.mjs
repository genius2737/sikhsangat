// Paath audio plays the right recording for each bani and fails politely (task "unchecked", docs/UNCHECKED-AUDIT.md).
// Pure functions the screens use, the seed list, and the wiring read from the source. No network.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/paath/audio.test.mjs (also part of backend npm test).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { baniFolders, cleanItems, folderFor, itemsFor } from './logic.ts';
import { parseBaniTracks, parseLibraryBanis, readerBaniTracks, toListenItem } from '../library/logic.ts';

const require = createRequire(import.meta.url);
const { matchTitle } = require('../../backend/baniaudio.js');
// The seed keeps baniId as text; the server's public view sends it as a number (backend/paathaudio.js publicView).
const seed = require('../data/seed/bani_audio.json').map((r) => ({ ...r, baniId: Number(r.baniId) }));
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const approved = seed.map((r) => ({ ...r, permission: 'approved' }));

test('every seeded recording names the bani it is filed under, in its title and in its link', () => {
  assert.ok(seed.length > 0);
  for (const r of seed) {
    assert.equal(matchTitle(r.title)?.baniId, r.baniId, `title "${r.title}"`);
    const slug = new URL(r.url).pathname.split('/').pop().replace(/-/g, ' ');
    assert.equal(matchTitle(slug)?.baniId, r.baniId, `link ${r.url}`);
  }
});

test('a bani screen gets only its own recordings, in the dashboard order', () => {
  const items = cleanItems(approved);
  assert.equal(items.length, seed.length);
  for (const id of new Set(seed.map((r) => r.baniId))) {
    const mine = itemsFor(items, id);
    assert.deepEqual(mine.map((x) => x.url), seed.filter((r) => r.baniId === id).map((r) => r.url), `bani ${id}`);
    const folder = folderFor(items, id);
    assert.deepEqual(folder.reciters.flatMap((r) => r.versions).map((x) => x.url).sort(), mine.map((x) => x.url).sort());
  }
  assert.deepEqual(itemsFor(items, 6), [], 'Tav-Prasad Savaiye has no seeded recording, so none is borrowed from another bani');
  assert.equal(folderFor(items, 6).count, 0);
});

test('a recording waiting for permission is never offered', () => {
  assert.deepEqual(cleanItems(seed.map((r) => ({ ...r, permission: 'pending' }))), []);
  assert.deepEqual(cleanItems([{ baniId: 2, title: 'x', url: 'http://insecure.example/a' }]), [], 'https only');
});

test('Library recordings are kept per bani and the player gets that recording\'s own file', () => {
  const raw = { banis: [
    { baniId: 2, tracks: [{ id: 'j1', title: 'Japji Sahib', audioUrl: 'https://audio.example/japji.mp3' }] },
    { baniId: 21, tracks: [{ id: 'r1', title: 'Rehras Sahib', audioUrl: 'https://audio.example/rehras.mp3' }, { id: 'bad', title: 'No file' }] },
  ] };
  const by = parseLibraryBanis(raw);
  assert.deepEqual(Object.keys(by).map(Number).sort((a, b) => a - b), [2, 21]);
  assert.deepEqual(by[21].map((t) => t.id), ['r1'], 'a row without a playable file is left out, not shown as a dead button');
  assert.equal(toListenItem(by[2][0]).url, 'https://audio.example/japji.mp3');
  assert.equal(toListenItem(by[21][0]).url, 'https://audio.example/rehras.mp3');
  assert.equal(toListenItem(by[2][0], 'file:///saved/j1.mp3').url, 'file:///saved/j1.mp3', 'a copy saved on the phone plays first');
  assert.equal(toListenItem(by[2][0], null).url, 'https://audio.example/japji.mp3');
  const counts = Object.fromEntries(Object.entries(by).map(([k, v]) => [k, v.length]));
  assert.equal(baniFolders([], counts).find((f) => f.baniId === 21).count, 1);
});

test('without internet the reader plays only this bani\'s saved copies', () => {
  const saved = [
    { id: 'j1', title: 'Japji', url: 'https://a.example/j.mp3', words: true, bani: 2 },
    { id: 'r1', title: 'Rehras', url: 'https://a.example/r.mp3', words: true, bani: 21 },
  ];
  const online = parseBaniTracks([{ id: 'x', title: 'Japji', audioUrl: 'https://a.example/x.mp3' }]);
  assert.deepEqual(readerBaniTracks('ready', online, saved, 2).map((t) => t.id), ['x']);
  assert.deepEqual(readerBaniTracks('offline', online, saved, 2).map((t) => t.id), ['j1']);
  assert.deepEqual(readerBaniTracks('offline', online, saved, 23), [], 'nothing saved for Kirtan Sohila: nothing to play, not another bani');
});

test('failing politely: a file that will not play says so and the same button tries again', () => {
  const bar = read('../library/ReaderAudio.tsx');
  assert.match(bar, /const failed = mine && phase === 'error'/);
  assert.match(bar, /"Couldn't play\. Tap to try again\."/);
  assert.match(bar, /label: ct\(failed \|\| slow \? 'Try playing \{name\} again' : on \? 'Pause \{name\}' : 'Play \{name\}', \{ name \}\)/);
  assert.match(bar, /icon: \(failed \|\| slow \? 'refresh'/);
  assert.match(bar, /if \(slow\) retry\(\); else if \(mine\) toggle\(\)/, 'a start that never came is started again by the tap');
  const player = read('../listen/PlayerProvider.tsx');
  assert.match(player, /if \(phase === 'error'\) return start\(it, false, aloudKey\.current === it\.key\);/, 'a tap after an error starts the file again');
});

test('failing politely: no internet or a bad answer is said plainly with Try again; empty only once both places answered', () => {
  const c = read('./components.tsx');
  assert.match(c, /rec\.load === 'offline'\) return <StateNote[^\n]*action=\{tr\('tryAgain', lang\)\} onAction=\{rec\.reload\}/);
  assert.match(c, /rec\.load === 'error'\) return <StateNote[^\n]*action=\{tr\('tryAgain', lang\)\} onAction=\{rec\.reload\}/);
  assert.match(read('../readaudio/Recordings.tsx'), /known && state !== 'loading' && !plays && !approved\.length/);
  assert.match(read('../library/ReaderAudio.tsx'), /known = !!verses && \(!baniId \|\| load === 'ready'\)/);
  const screen = read('../../app/paath/bani.tsx');
  assert.match(screen, /rec\.load === 'ready' && \(!folder \|\| !folder\.count\)/);
});

let passed = 0;
for (const [name, fn] of tests) {
  try { await fn(); passed++; console.log('ok  : ' + name); } catch (e) { console.error('FAIL: ' + name + '\n' + e.stack); process.exitCode = 1; }
}
console.log(`${passed} of ${tests.length} paath audio tests passed`);
if (passed !== tests.length) process.exit(1);
