// The players behind the harmonium keys (src/harmonium/audio.ts), with a stand-in for expo-audio: forty of them wait for the
// keys on screen, and one may repeat its file only while its key sounds. A waiting player that repeats loads 50 seconds
// ahead on Android; forty of them closed the app for want of memory.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/harmonium/players.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const made = [];
globalThis.__player = (file) => { const p = { file, loop: false, volume: 1, playing: false, gone: false, play() { this.playing = true; }, pause() { this.playing = false; }, remove() { this.offList = true; }, release() { this.gone = true; }, seekTo: async () => {} }; made.push(p); return p; };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'harm-players-'));
fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
globalThis.__os = 'ios';
const src = fs.readFileSync(new URL('./audio.ts', import.meta.url), 'utf8')
  .replace("import { Platform } from 'react-native';", 'const Platform = { OS: (globalThis as any).__os };')
  .replace("'@/listen/freePlayer'", "'./freePlayer.ts'")
  .replace(/import \{ createAudioPlayer, type AudioPlayer \} from 'expo-audio';/, 'type AudioPlayer = any; const createAudioPlayer = (globalThis as any).__player;')
  .replace(/import \{[^}]*\} from '\.\/sounds';/, 'const NOTE_LOW = 40, NOTE_HIGH = 90, NOTE_FILES: any = Object.fromEntries(Array.from({ length: 51 }, (_, i) => [40 + i, "n" + (40 + i)])), REED_FILES: any = {}, BELLOWS_IN = "in", BELLOWS_OUT = "out", TICK = "tick", TOCK = "tock";');
assert.ok(!/from 'expo-audio'|from 'react-native'|from '\.\/sounds'/.test(src));
fs.writeFileSync(path.join(dir, 'audio.ts'), src);
fs.copyFileSync(new URL('./envelope.ts', import.meta.url), path.join(dir, 'envelope.ts'));
fs.copyFileSync(new URL('../listen/freePlayer.ts', import.meta.url), path.join(dir, 'freePlayer.ts'));
fs.writeFileSync(path.join(dir, 'audio.ts'), src.replace("from './envelope'", "from './envelope.ts'"));
const audio = await import(pathToFileURL(path.join(dir, 'audio.ts')).href);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const repeating = () => made.filter((p) => p.loop && !p.gone).length;

audio.prepare(Array.from({ length: 37 }, (_, i) => 48 + i));
assert.equal(made.length, 37, 'a player waits for every key on screen');
assert.equal(repeating(), 0, 'and none of them repeats while it waits');

audio.noteOn(60, 1); audio.noteOn(64, 1);
const sa = made.find((p) => p.file === 'n60');
assert.ok(sa.loop && sa.playing, 'a held key repeats its loop');
assert.equal(repeating(), 2);
await wait(80);
assert.ok(sa.volume > 0.5, 'and is heard');

audio.noteOff(60);
assert.ok(sa.loop && sa.playing, 'still sounding while it fades');
await wait(400);
assert.ok(!sa.loop && !sa.playing, 'silent: it waits again, without repeating');
audio.noteOn(60, 1);
assert.ok(sa.loop && sa.playing, 'and the next press repeats again');
audio.noteOff(60); audio.noteOn(60, 1); await wait(400);
assert.ok(sa.loop && sa.playing, 'pressed again while it faded: it goes on');

audio.setDrone([55], 0.4);
assert.equal(repeating(), 3, 'the drone repeats too');
audio.allOff(); await wait(400);
assert.equal(repeating(), 0, 'all silent, none repeats');
audio.release();
assert.ok(made.every((p) => p.gone && p.offList), 'leaving frees every player');

// Android gives one app 40 sound tracks and every player holds one, waiting or not: with 37 keys, the clicks and the drone, some
// keys were silent. And expo-audio's remove() alone frees nothing there: release() does.
globalThis.__os = 'android';
made.length = 0;
const phone = await import(pathToFileURL(path.join(dir, 'audio.ts')).href + '?android');
const held = () => made.filter((p) => !p.gone).length, of = (n) => made.filter((p) => p.file === n && !p.gone);
const board = Array.from({ length: 37 }, (_, i) => 48 + i);
phone.prepare(board); phone.prepareClicks(); phone.setDrone([55, 60], 0.4);
assert.equal(held(), 24 + 2 + 2, 'the keys around the middle wait, not all 37');
assert.ok(of('n66').length === 1 && of('n48').length === 0, 'the middle ones');
phone.noteOn(48, 1);
assert.ok(of('n48')[0]?.playing, 'a key at the edge sounds all the same');
assert.equal(held(), 28, 'and another idle key made room for it');
for (const m of board) { phone.noteOn(m, 1); await wait(1); phone.noteOff(m); assert.ok(of('n' + m).some((p) => p.loop), `key ${m} sounds`); assert.ok(held() <= 35, `a fast run over all keys: ${held()}`); }
await wait(400);
assert.equal(held(), 28, 'and after it 24 wait again');
for (const m of board) { phone.noteOn(m, 1); phone.noteOff(m); await wait(200); assert.ok(held() <= 29, `never more than 29 (${held()})`); }
for (let i = 0; i < 5; i++) { phone.release(); assert.equal(held(), 0, 'left: all free at once'); phone.prepare(board); phone.prepareClicks(); assert.equal(held(), 26, 'opened again'); }
const chord = [48, 60, 84];
for (const m of chord) phone.noteOn(m, 1);
phone.prepare(board.map((m) => m + 5));
assert.ok(chord.every((m) => of('n' + m)[0]?.playing), 'keys that sound stay when the Sa changes');
phone.release();
for (const f of ['src/harmonium/audio.ts', 'src/harmonium/droneAudio.ts', 'src/voice/components.tsx'])
  assert.ok(!/player(\.current)?\??\.remove\(\)|c\.remove\(\)|p\.remove\(\)/.test(fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8')), `${f} frees with freePlayer`);
fs.rmSync(dir, { recursive: true, force: true });
console.log('players: all checks passed');
