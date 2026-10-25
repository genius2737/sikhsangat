// The harmonium's sound: one looping player per pitch, made from the bundled WAV files (src/harmonium/sounds.ts).
// The files are steady loops, so a note starts by fading its player in (soft attack) and stops by fading it out
// (soft release). Players are created ahead of time for the keys on screen, so a key press only sets a volume and
// calls play(): no file is opened while you play. The audio mode is set by the Listen player (silent switch on).
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { NOTE_FILES, NOTE_HIGH, NOTE_LOW, TICK, TOCK } from './sounds';

const ATTACK_MS = 30;
const RELEASE_MS = 160;
const STEP_MS = 15;
const VOICE_GAIN = 0.6; // headroom so a three-key chord over the drone does not clip

type Voice = { player: AudioPlayer; level: number; target: number; timer: ReturnType<typeof setInterval> | null; on: boolean };
const voices = new Map<string, Voice>(); // "k:<midi>" for keys, "d:<midi>" for the drone
const inRange = (midi: number) => midi >= NOTE_LOW && midi <= NOTE_HIGH && !!NOTE_FILES[midi];

function voice(id: string, midi: number): Voice | null {
  if (!inRange(midi)) return null;
  let v = voices.get(id);
  if (!v) {
    try {
      const player = createAudioPlayer(NOTE_FILES[midi]);
      player.loop = true;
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
function ramp(v: Voice, ms: number) {
  if (v.timer) clearInterval(v.timer);
  const steps = Math.max(1, Math.round(ms / STEP_MS));
  const delta = (v.target - v.level) / steps;
  let n = 0;
  v.timer = setInterval(() => {
    n++;
    v.level = n >= steps ? v.target : v.level + delta;
    try { v.player.volume = Math.max(0, Math.min(1, v.level)); } catch {}
    if (n >= steps) {
      if (v.timer) clearInterval(v.timer);
      v.timer = null;
      if (v.target === 0 && !v.on) { try { v.player.pause(); } catch {} }
    }
  }, STEP_MS);
}

function start(id: string, midi: number, volume: number) {
  const v = voice(id, midi);
  if (!v) return;
  v.on = true;
  v.target = Math.max(0, Math.min(1, volume)) * VOICE_GAIN;
  try { v.player.play(); } catch {}
  ramp(v, ATTACK_MS);
}
function stop(id: string) {
  const v = voices.get(id);
  if (!v || !v.on) return;
  v.on = false;
  v.target = 0;
  ramp(v, RELEASE_MS);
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
  for (const id of voices.keys()) stop(id);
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
