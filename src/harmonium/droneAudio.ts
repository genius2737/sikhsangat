// The sound of the drone screen (feat_harm_drone): a tanpura-style drone and a held drone, made from the same reed
// loops as the keys (src/harmonium/sounds.ts). Its players are its own, so it never fights the drone switches of the
// other harmonium screens. A tanpura-style pluck is a loop that rises fast and then fades over about three plucks.
// With the reed sound on (feat_harm_reed_sound) the strings use the reed loops, like the keys (noteFile in audio.ts).
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { freePlayer } from '@/listen/freePlayer';
import { NOTE_FILES, NOTE_HIGH, NOTE_LOW } from './sounds';
import { noteFile, reedSoundOn } from './audio';
import { heldShare, nextPluck, pluckLevel, stringKeys, type DroneStyle } from './drone';
import { midiOf } from './logic';

const GAIN = 0.6; // headroom, as in audio.ts
const STEP_MS = 40;

type Str = { player: AudioPlayer; plucked: number; peak: number; held: boolean };
const strings = new Map<number, Str>(); // by sound (midi)
let timer: ReturnType<typeof setTimeout> | null = null;
let fade: ReturnType<typeof setInterval> | null = null;
let running = false;
let style: DroneStyle = 'tanpura';
let tuning: string = 'pa';
let shift = 0;
let volume = 0.4;
let interval = 1200;
let startAt = 0;

const inRange = (midi: number) => midi >= NOTE_LOW && midi <= NOTE_HIGH && !!NOTE_FILES[midi];
let reedSet = reedSoundOn(); // the sound set the open string players were made from
function freeStrings() {
  for (const s of strings.values()) freePlayer(s.player);
  strings.clear();
}
function stringFor(midi: number): Str | null {
  if (!inRange(midi)) return null;
  if (reedSet !== reedSoundOn()) { freeStrings(); reedSet = reedSoundOn(); }
  let s = strings.get(midi);
  if (!s) {
    try {
      const player = createAudioPlayer(noteFile(midi));
      player.loop = true;
      player.volume = 0;
      s = { player, plucked: -Infinity, peak: 0, held: false };
      strings.set(midi, s);
    } catch {
      return null;
    }
  }
  return s;
}
const setVol = (s: Str, v: number) => { try { s.player.volume = Math.max(0, Math.min(1, v)); } catch {} };

// Opens the players for this Sa and tuning ahead of time, so the first pluck is not late.
export function prepareDrone(shiftNow: number, t: string) {
  for (const k of stringKeys(t)) stringFor(midiOf(k, shiftNow));
}

// Moves every ringing string to its place on its fade, about 25 times a second.
function tickFade() {
  const now = Date.now();
  let any = false;
  for (const s of strings.values()) {
    if (s.held) { any = true; continue; }
    const lvl = s.peak * volume * GAIN * pluckLevel(now - s.plucked, interval);
    if (lvl <= 0 && now - s.plucked > interval) {
      if (s.peak > 0) { setVol(s, 0); try { s.player.pause(); } catch {} s.peak = 0; }
      continue;
    }
    any = true;
    setVol(s, lvl);
  }
  if (!any && fade && !running) { clearInterval(fade); fade = null; }
}

function pluck(midi: number) {
  const s = stringFor(midi);
  if (!s) return;
  s.plucked = Date.now();
  s.peak = 1; // 1 while ringing; the volume is applied as it fades, so the volume control works at once
  try { s.player.play(); } catch {}
  setVol(s, 0);
}

function schedule(after = -1) {
  if (!running || style !== 'tanpura') return;
  const nx = nextPluck(startAt, interval, tuning, Date.now(), after);
  timer = setTimeout(() => {
    pluck(midiOf(nx.key, shift));
    schedule(nx.n);
  }, Math.max(0, nx.at - Date.now()));
}

function applyHeld() {
  for (const k of new Set(stringKeys(tuning))) {
    const s = stringFor(midiOf(k, shift));
    if (!s) continue;
    s.held = true;
    setVol(s, volume * GAIN * heldShare(k));
    try { s.player.play(); } catch {}
  }
}
function silenceAll() {
  for (const s of strings.values()) { s.held = false; s.peak = 0; s.plucked = -Infinity; setVol(s, 0); try { s.player.pause(); } catch {} }
}

export type DroneSettings = { style: DroneStyle; tuning: string; shift: number; volume: number; intervalMs: number };

// Starts the drone, or changes a running one to these settings (a new Sa or tuning replaces the strings at once).
export function startDrone(o: DroneSettings) {
  const changed = !running || o.style !== style || o.tuning !== tuning || o.shift !== shift || o.intervalMs !== interval || reedSet !== reedSoundOn();
  style = o.style; tuning = o.tuning; shift = o.shift; volume = o.volume; interval = o.intervalMs;
  if (running && !changed) { // volume only
    if (style === 'held') applyHeld();
    return;
  }
  if (timer) { clearTimeout(timer); timer = null; }
  silenceAll();
  running = true;
  if (!fade) fade = setInterval(tickFade, STEP_MS);
  if (style === 'held') applyHeld();
  else { startAt = Date.now() + 80; schedule(); }
}

export function stopDrone() {
  running = false;
  if (timer) { clearTimeout(timer); timer = null; }
  silenceAll();
  if (fade) { clearInterval(fade); fade = null; }
}
export const droneRunning = () => running;

// Leaving the screen: silence and free the players.
export function releaseDrone() {
  stopDrone();
  freeStrings();
}
