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
  .replace(/import \{ notePlayer, type NotePlayer \} from '\.\/notePlayer';/, 'type NotePlayer = any; const notePlayer = (globalThis as any).__player;')
  .replace(/import \{[^}]*\} from '\.\/sounds';/, 'const NOTE_LOW = 40, NOTE_HIGH = 90, NOTE_FILES: any = Object.fromEntries(Array.from({ length: 51 }, (_, i) => [40 + i, "n" + (40 + i)])), REED_FILES: any = {}, BELLOWS_IN = "in", BELLOWS_OUT = "out", TICK = "tick", TOCK = "tock";');
assert.ok(!/from 'expo-audio'|from 'react-native'|from '\.\/sounds'|from '\.\/notePlayer'/.test(src));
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

// ---------- in a browser: the sound engine's own player (notePlayer.web.ts), with a stand-in engine ----------
fs.copyFileSync(new URL('./noteLoop.ts', import.meta.url), path.join(dir, 'noteLoop.ts'));
const { threeRounds } = await import(pathToFileURL(path.join(dir, 'noteLoop.ts')).href);
const c4 = fs.readFileSync(new URL('../../assets/harmonium/C4.wav', import.meta.url)), wav = new Uint8Array(c4).buffer, three = threeRounds(wav);
const one = c4.subarray(44), all = Buffer.from(three.file).subarray(44);
assert.ok([0, 1, 2].every((i) => all.subarray(i * one.length, (i + 1) * one.length).equals(one)) && all.length === one.length * 3, 'three rounds of the same sound, nothing added between');
assert.equal(three.seconds, one.length / 2 / 22050, 'one round is as long as the file');
assert.equal(new DataView(three.file).getUint32(40, true), one.length * 3);
assert.equal(threeRounds(new ArrayBuffer(10)), null); assert.equal(threeRounds(new Uint8Array(100).buffer), null, 'not a WAV file: it is opened as it is');

const nodes = [], heard = () => nodes.filter((n) => n.on), listeners = {};
let net = true, fetched = 0;
class Ctx {
  constructor() { this.state = 'suspended'; this.currentTime = 0; Ctx.one = this; }
  resume() { this.state = 'running'; return Promise.resolve(); } suspend() { this.state = 'suspended'; return Promise.resolve(); }
  decodeAudioData(b, ok) { ok({ duration: (b.byteLength - 44) / 2 / 22050 }); }
  createGain() { const g = { gain: { value: 1, setTargetAtTime(v) { this.value = v; } }, connect() {}, disconnect() {} }; return g; }
  createBufferSource() { const n = { loop: false, connect(g) { n.g = g; }, start(...a) { n.on = true; n.args = a; }, stop() { n.on = false; } }; nodes.push(n); return n; }
}
globalThis.window = { AudioContext: Ctx, addEventListener: (e, f) => { listeners[e] = f; }, location: { pathname: '/harmonium' } };
globalThis.fetch = async () => { fetched++; if (!net) throw new Error('no internet'); return { ok: true, arrayBuffer: async () => wav.slice(0) }; };
fs.writeFileSync(path.join(dir, 'web.ts'), fs.readFileSync(new URL('./notePlayer.web.ts', import.meta.url), 'utf8').replace("import { Asset } from 'expo-asset';", 'const Asset = { fromModule: (m: any) => ({ uri: m }) };').replace("import type { NotePlayer } from './notePlayer';", 'type NotePlayer = any;').replace("'./noteLoop'", "'./noteLoop.ts'").replace('export type { NotePlayer };', ''));
const { notePlayer } = await import(pathToFileURL(path.join(dir, 'web.ts')).href);
const p1 = notePlayer('C4.wav'); p1.loop = true; p1.volume = 0; p1.play(); await wait(20);
assert.equal(heard().length, 1); const n1 = heard()[0];
assert.ok(n1.loop && n1.loopStart === three.seconds && Math.abs(n1.loopEnd - 2 * three.seconds) < 1e-9, 'the middle round repeats, with no seam');
p1.volume = 0.6; assert.equal(n1.g.gain.value, 0.6, 'the volume moves while it sounds');
p1.play(); assert.equal(heard().length, 1, 'play twice is one sound');
p1.pause(); assert.equal(heard().length, 0); p1.play(); assert.equal(heard().length, 1); p1.pause();
assert.equal(fetched, 1, 'the file is fetched once and kept');
const tick = notePlayer('tick.wav'); await wait(20); tick.volume = 0.8; tick.play(); assert.deepEqual(heard()[0].args, [0, 0, three.seconds], 'a click sounds once');
await tick.seekTo(0); tick.play(); assert.equal(heard().length, 1, 'struck again: from its start, once'); heard()[0].onended(); heard().forEach((n) => { n.on = false; });
net = false; const p2 = notePlayer('D4.wav'); await wait(20); p2.play(); await wait(20); assert.equal(heard().length, 0); p2.pause(); net = true; p2.loop = true; p2.play(); await wait(20); assert.equal(heard().length, 1, 'no internet, then back: the next press sounds');
p2.pause(); p2.play(); p2.pause(); const late = notePlayer('E4.wav'); late.play(); late.pause(); await wait(20); assert.equal(heard().length, 0, 'let go before the file came: it does not start afterwards');
Ctx.one.state = 'suspended'; listeners.pointerup(); assert.equal(Ctx.one.state, 'running', 'the first finger lifted lets it sound');
for (const x of [p1, p2, tick, late]) freePlayerLike(x); await wait(1100); assert.equal(Ctx.one.state, 'suspended', 'left: the engine rests');
function freePlayerLike(x) { x.pause(); x.remove(); }
fs.rmSync(dir, { recursive: true, force: true });
console.log('players: all checks passed');
