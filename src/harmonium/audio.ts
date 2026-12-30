// The harmonium's sound: one looping player per pitch, made from the bundled WAV files (src/harmonium/sounds.ts).
// The files are steady loops, so a note starts by fading its player in (soft attack) and stops by fading it out
// (soft release). Players are created ahead of time for the keys on screen, so a key press only sets a volume and
// calls play(): no file is opened while you play. The audio mode is set by the Listen player (silent switch on).
//
// A player repeats its file only while its key sounds. Android's player loads 50 seconds ahead; for these short loops that
// was about 4 MB in each of the forty waiting players, and the app closed for want of memory (seen on an emulator, 27 Dec 2026).
//
// Android gives one app 40 sound tracks and a waiting player already holds one, so there only MAX_KEYS keys wait, those around
// the middle of the keyboard. Any other key gets its player when it is pressed, and the idle one farthest from it makes room.
//
// Reed sound (feat_harm_reed_sound, off by default; set by useInstrument in hooks.ts): the keys and the drone use the
// richer reed loops in assets/harmonium/reed/ instead, a key swells in and trails off along the curves of
// envelope.ts instead of straight fades, and the bellows one-shots (the pallet opening and closing) play over them.
// Both sets are synthesised by scripts/make-harmonium-sounds.js; neither is a recording.
import { Platform } from 'react-native';
import { notePlayer, type NotePlayer } from './notePlayer';
import { freePlayer } from '@/listen/freePlayer';
import { BELLOWS_IN, BELLOWS_OUT, NOTE_FILES, NOTE_HIGH, NOTE_LOW, REED_FILES, TICK, TOCK } from './sounds';
import { BELLOWS_IN_SHARE, BELLOWS_OUT_SHARE, REED_ATTACK_MS, REED_RELEASE_MS, shapedLevel, shouldPuff } from './envelope';

const ATTACK_MS = 30;
const RELEASE_MS = 160;
const STEP_MS = 15;
const MAX_KEYS = Platform.OS === 'android' ? 24 : Infinity;
const VOICE_GAIN = 0.6; // headroom so a three-key chord over the drone does not clip

type Voice = { midi: number; player: NotePlayer; level: number; target: number; timer: ReturnType<typeof setInterval> | null; on: boolean };
const voices = new Map<string, Voice>(); // "k:<midi>" for keys, "d:<midi>" for the drone
const inRange = (midi: number) => midi >= NOTE_LOW && midi <= NOTE_HIGH && !!NOTE_FILES[midi];

let reed = false;
export const reedSoundOn = () => reed;
// The file of one pitch in the sound set now in use (the reed set has the same range as the first set).
export const noteFile = (midi: number) => (reed && REED_FILES[midi] ? REED_FILES[midi] : NOTE_FILES[midi]);

function drop(id: string, v: Voice) {
  if (v.timer) clearInterval(v.timer);
  freePlayer(v.player);
  voices.delete(id);
}
// Frees the idle keys farthest from this one until no more than `most` have a player. A key that sounds always stays; one that
// is still fading stays too, unless a very fast run has filled the few places above MAX_KEYS as well.
function makeRoom(midi: number, most: number) {
  if (most === Infinity) return;
  const far = (id: string) => Math.abs(Number(id.slice(2)) - midi);
  const keys = [...voices].filter(([id]) => id.startsWith('k:'));
  const free = keys.filter(([, v]) => !v.on && (!v.timer || keys.length >= MAX_KEYS + 6)).sort((a, b) => Number(!!a[1].timer) - Number(!!b[1].timer) || far(b[0]) - far(a[0]));
  for (let n = keys.length; n > most && free.length; n--) { const [id, v] = free.shift()!; drop(id, v); }
}

function voice(id: string, midi: number): Voice | null {
  if (!inRange(midi)) return null;
  let v = voices.get(id);
  if (!v) {
    if (id.startsWith('k:')) makeRoom(midi, MAX_KEYS - 1);
    try {
      const player = notePlayer(noteFile(midi));
      player.volume = 0;
      v = { midi, player, level: 0, target: 0, timer: null, on: false };
      voices.set(id, v);
    } catch {
      return null;
    }
  }
  return v;
}

// Moves the volume to its target in small steps, then pauses the player once it is silent.
// shaped (reed sound only): along the attack or release curve of envelope.ts instead of a straight line.
function ramp(v: Voice, ms: number, shaped = false) {
  if (v.timer) clearInterval(v.timer);
  const steps = Math.max(1, Math.round(ms / STEP_MS));
  const from = v.level;
  const delta = (v.target - v.level) / steps;
  let n = 0;
  v.timer = setInterval(() => {
    n++;
    v.level = n >= steps ? v.target : shaped ? shapedLevel(from, v.target, n / steps) : v.level + delta;
    try { v.player.volume = Math.max(0, Math.min(1, v.level)); } catch {}
    if (n >= steps) {
      if (v.timer) clearInterval(v.timer);
      v.timer = null;
      if (v.target === 0 && !v.on) { try { v.player.pause(); v.player.loop = false; } catch {} makeRoom(v.midi, MAX_KEYS); }
    }
  }, STEP_MS);
}

// Bellows one-shots (reed sound): one player each, played from the start. Keys pressed together share one.
const puffs = new Map<'in' | 'out', NotePlayer>();
const lastPuff = { in: -Infinity, out: -Infinity };
function puff(k: 'in' | 'out', volume: number) {
  const now = Date.now();
  if (volume <= 0 || !shouldPuff(now, lastPuff[k])) return;
  lastPuff[k] = now;
  let p = puffs.get(k);
  if (!p) {
    try { p = notePlayer(k === 'in' ? BELLOWS_IN : BELLOWS_OUT); puffs.set(k, p); } catch { return; }
  }
  const player = p;
  try {
    player.volume = Math.max(0, Math.min(1, volume));
    player.seekTo(0).catch(() => {}).finally(() => { try { player.play(); } catch {} });
  } catch {}
}

function start(id: string, midi: number, volume: number) {
  const v = voice(id, midi);
  if (!v) return;
  v.on = true;
  v.target = Math.max(0, Math.min(1, volume)) * VOICE_GAIN;
  try { v.player.loop = true; v.player.play(); } catch {}
  if (reed) {
    if (id.startsWith('k:')) puff('in', v.target * BELLOWS_IN_SHARE);
    ramp(v, REED_ATTACK_MS, true);
  } else ramp(v, ATTACK_MS);
}
// quiet: no bellows sound (everything going silent at once, e.g. the app going to the background).
function stop(id: string, quiet = false) {
  const v = voices.get(id);
  if (!v || !v.on) return;
  v.on = false;
  if (reed && !quiet && id.startsWith('k:')) puff('out', v.level * BELLOWS_OUT_SHARE);
  v.target = 0;
  if (reed) ramp(v, REED_RELEASE_MS, true);
  else ramp(v, RELEASE_MS);
}

// Told once, at the next key: a page that was quietened by another sound of the app takes its turn again (hooks.ts).
let nextKey: (() => void) | null = null;
export function onNextKey(f: () => void) { nextKey = f; return () => { if (nextKey === f) nextKey = null; }; }
export const noteOn = (midi: number, volume: number) => { const f = nextKey; nextKey = null; f?.(); start('k:' + midi, midi, volume); };
export const noteOff = (midi: number) => stop('k:' + midi);

// Bellows: change the loudness of every key that is down (and of the drone, by its own share).
export function setLevel(volume: number) {
  for (const [id, v] of voices) {
    if (!v.on || !id.startsWith('k:')) continue;
    v.target = Math.max(0, Math.min(1, volume)) * VOICE_GAIN;
    ramp(v, 60);
  }
}

// Drone: Sa and/or Pa, held until switched off. Separate players, so playing the same note on the keys still works.
let droneOn = new Set<number>();
export function setDrone(midis: number[], volume: number) {
  const next = new Set(midis.filter(inRange));
  for (const m of droneOn) if (!next.has(m)) stop('d:' + m);
  for (const m of next) {
    const v = voice('d:' + m, m);
    if (!v) continue;
    if (!v.on) start('d:' + m, m, volume);
    else { v.target = Math.max(0, Math.min(1, volume)) * VOICE_GAIN; ramp(v, 80); }
  }
  droneOn = next;
}

export function allOff() {
  for (const id of voices.keys()) stop(id, true);
  droneOn = new Set();
}

// Creates the players for these pitches now (the keys on screen), and frees players for pitches no longer needed after a
// Sa change. On Android only the MAX_KEYS around the middle.
export function prepare(midis: number[]) {
  const keys = midis.filter(inRange), middle = midis[Math.floor(midis.length / 2)] ?? 0;
  const want = new Set([...keys].sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle)).slice(0, MAX_KEYS));
  for (const [id, v] of voices) if (id.startsWith('k:') && !want.has(Number(id.slice(2))) && !v.on) drop(id, v);
  for (const m of want) voice('k:' + m, m);
}

// Leaving the harmonium: silence everything and free the players.
export function release() {
  for (const [id, v] of voices) drop(id, v);
  droneOn = new Set();
  for (const c of clicks.values()) freePlayer(c);
  clicks.clear();
  for (const p of puffs.values()) freePlayer(p);
  puffs.clear();
}

// Chooses the sound set (feat_harm_reed_sound). A change frees every player, so the next note, the drone and
// prepare() open the other set's files. useInstrument calls prepare() and setDrone() again after a change.
export function setReedSound(on: boolean) {
  if (on === reed) return;
  release();
  reed = on;
}

// Metronome clicks: "tock" on the first beat of a cycle, "tick" on the others.
const clicks = new Map<'tick' | 'tock', NotePlayer>();
function clickPlayer(k: 'tick' | 'tock'): NotePlayer | null {
  let p = clicks.get(k);
  if (!p) {
    try { p = notePlayer(k === 'tock' ? TOCK : TICK); clicks.set(k, p); } catch { return null; }
  }
  return p;
}
export const prepareClicks = () => { clickPlayer('tick'); clickPlayer('tock'); };
export function click(strong: boolean, volume = 0.8) {
  const p = clickPlayer(strong ? 'tock' : 'tick');
  if (!p) return;
  try {
    p.volume = Math.max(0, Math.min(1, volume));
    p.seekTo(0).catch(() => {}).finally(() => { try { p!.play(); } catch {} });
  } catch {}
}
