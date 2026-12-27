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
globalThis.__player = (file) => { const p = { file, loop: false, volume: 1, playing: false, gone: false, play() { this.playing = true; }, pause() { this.playing = false; }, remove() { this.gone = true; }, seekTo: async () => {} }; made.push(p); return p; };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'harm-players-'));
fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
const src = fs.readFileSync(new URL('./audio.ts', import.meta.url), 'utf8')
  .replace(/import \{ createAudioPlayer, type AudioPlayer \} from 'expo-audio';/, 'type AudioPlayer = any; const createAudioPlayer = (globalThis as any).__player;')
  .replace(/import \{[^}]*\} from '\.\/sounds';/, 'const NOTE_LOW = 40, NOTE_HIGH = 90, NOTE_FILES: any = Object.fromEntries(Array.from({ length: 51 }, (_, i) => [40 + i, "n" + (40 + i)])), REED_FILES: any = {}, BELLOWS_IN = "in", BELLOWS_OUT = "out", TICK = "tick", TOCK = "tock";');
assert.ok(!/from 'expo-audio'|from '\.\/sounds'/.test(src));
fs.writeFileSync(path.join(dir, 'audio.ts'), src);
fs.copyFileSync(new URL('./envelope.ts', import.meta.url), path.join(dir, 'envelope.ts'));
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
assert.ok(made.every((p) => p.gone), 'leaving frees every player');
fs.rmSync(dir, { recursive: true, force: true });
console.log('players: all checks passed');
