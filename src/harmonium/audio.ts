// The harmonium's sound: one looping player per pitch, made from the bundled WAV files (src/harmonium/sounds.ts).
// The files are steady loops, so a note starts by fading its player in (soft attack) and stops by fading it out
// (soft release). Players are created ahead of time for the keys on screen, so a key press only sets a volume and
// calls play(): no file is opened while you play. The audio mode is set by the Listen player (silent switch on).
//
// A player repeats its file only while its key sounds. Android's player loads 50 seconds ahead; for these short loops that
// was about 4 MB in each of the forty waiting players, and the app closed for want of memory (seen on an emulator, 27 Dec 2026).
//
// Reed sound (feat_harm_reed_sound, off by default; set by useInstrument in hooks.ts): the keys and the drone use the
// richer reed loops in assets/harmonium/reed/ instead, a key swells in and trails off along the curves of
// envelope.ts instead of straight fades, and the bellows one-shots (the pallet opening and closing) play over them.
// Both sets are synthesised by scripts/make-harmonium-sounds.js; neither is a recording.
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { BELLOWS_IN, BELLOWS_OUT, NOTE_FILES, NOTE_HIGH, NOTE_LOW, REED_FILES, TICK, TOCK } from './sounds';
import { BELLOWS_IN_SHARE, BELLOWS_OUT_SHARE, REED_ATTACK_MS, REED_RELEASE_MS, shapedLevel, shouldPuff } from './envelope';

const ATTACK_MS = 30;
const RELEASE_MS = 160;
const STEP_MS = 15;
const VOICE_GAIN = 0.6; // headroom so a three-key chord over the drone does not clip

type Voice = { player: AudioPlayer; level: number; target: number; timer: ReturnType<typeof setInterval> | null; on: boolean };
const voices = new Map<string, Voice>(); // "k:<midi>" for keys, "d:<midi>" for the drone
const inRange = (midi: number) => midi >= NOTE_LOW && midi <= NOTE_HIGH && !!NOTE_FILES[midi];

let reed = false;
export const reedSoundOn = () => reed;
// The file of one pitch in the sound set now in use (the reed set has the same range as the first set).
export const noteFile = (midi: number) => (reed && REED_FILES[midi] ? REED_FILES[midi] : NOTE_FILES[midi]);

function voice(id: string, midi: number): Voice | null {
  if (!inRange(midi)) return null;
  let v = voices.get(id);
  if (!v) {
    try {
      const player = createAudioPlayer(noteFile(midi));
      player.volume = 0;
      v = { player, level: 0, target: 0, timer: null, on: false };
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
      if (v.target === 0 && !v.on) { try { v.player.pause(); v.player.loop = false; } catch {} }
    }
  }, STEP_MS);
}

// Bellows one-shots (reed sound): one player each, played from the start. Keys pressed together share one.
const puffs = new Map<'in' | 'out', AudioPlayer>();
const lastPuff = { in: -Infinity, out: -Infinity };
function puff(k: 'in' | 'out', volume: number) {
  const now = Date.now();
  if (volume <= 0 || !shouldPuff(now, lastPuff[k])) return;
  lastPuff[k] = now;
  let p = puffs.get(k);
  if (!p) {
    try { p = createAudioPlayer(k === 'in' ? BELLOWS_IN : BELLOWS_OUT); puffs.set(k, p); } catch { return; }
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

export const noteOn = (midi: number, volume: number) => start('k:' + midi, midi, volume);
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

// Creates the players for these pitches now (the keys on screen and the drone), and releases players for pitches
// no longer needed after a Sa change, so only about forty are open at a time.
export function prepare(midis: number[]) {
  const want = new Set(midis.filter(inRange));
  for (const m of want) voice('k:' + m, m);
  for (const [id, v] of voices) {
    const m = Number(id.slice(2));
    if (id.startsWith('k:') && !want.has(m) && !v.on) {
      if (v.timer) clearInterval(v.timer);
      try { v.player.remove(); } catch {}
      voices.delete(id);
    }
  }
}

// Leaving the harmonium: silence everything and free the players.
export function release() {
  for (const v of voices.values()) {
    if (v.timer) clearInterval(v.timer);
    try { v.player.pause(); v.player.remove(); } catch {}
  }
  voices.clear();
  droneOn = new Set();
  for (const c of clicks.values()) { try { c.remove(); } catch {} }
  clicks.clear();
  for (const p of puffs.values()) { try { p.pause(); p.remove(); } catch {} }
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
const clicks = new Map<'tick' | 'tock', AudioPlayer>();
function clickPlayer(k: 'tick' | 'tock'): AudioPlayer | null {
  let p = clicks.get(k);
  if (!p) {
    try { p = createAudioPlayer(k === 'tock' ? TOCK : TICK); clicks.set(k, p); } catch { return null; }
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
