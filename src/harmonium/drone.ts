// Drone and practice reference (feat_harm_drone): the rules, with no sound and no screen, so they can be tested.
//  - the tanpura-style drone: which strings are plucked in which order, how fast, and how loud a pluck is at each moment
//  - the sargam pattern trainer: alankar patterns going up and down the shuddh scale, and which note sounds when
// Keys are the keyboard's own numbers (src/harmonium/logic.ts): middle Sa is key 12, so low Sa is key 0.
import { clampBpm, MIDDLE_SA, nextBeat, SWARAS } from './logic.ts';

// ---------- the drone ----------
// A tanpura has four strings. The first is tuned to Pa, Ma or Ni (a note below middle Sa), the next two to middle Sa
// and the last to the low Sa. They are plucked one after the other, over and over, and each rings into the next.
export type Tuning = 'pa' | 'ma' | 'ni';
export const TUNINGS: { id: Tuning; name: string; key: number; detail: string }[] = [
  { id: 'pa', name: 'Pa', key: MIDDLE_SA - 5, detail: 'The usual tuning: Pa, Sa, Sa, low Sa.' },
  { id: 'ma', name: 'Ma', key: MIDDLE_SA - 7, detail: 'Ma, Sa, Sa, low Sa, for a tune that leaves out Pa.' },
  { id: 'ni', name: 'Ni', key: MIDDLE_SA - 1, detail: 'Ni, Sa, Sa, low Sa, for a tune that leaves out Pa.' },
];
export const isTuning = (v: unknown): v is Tuning => TUNINGS.some((t) => t.id === v);
export const tuningOf = (id: unknown) => TUNINGS.find((t) => t.id === id) ?? TUNINGS[0];

export type DroneStyle = 'tanpura' | 'held';
export const STYLES: { id: DroneStyle; name: string; detail: string }[] = [
  { id: 'tanpura', name: 'Tanpura-style', detail: 'Four strings plucked in turn, each ringing into the next.' },
  { id: 'held', name: 'Held', detail: 'The same notes held steady, with no pulse.' },
];
export const isStyle = (v: unknown): v is DroneStyle => STYLES.some((s) => s.id === v);

// How fast the four strings are plucked: the time between two plucks.
export type Pace = 'slow' | 'medium' | 'fast';
export const PACES: { id: Pace; name: string; ms: number }[] = [
  { id: 'slow', name: 'Slow', ms: 1500 },
  { id: 'medium', name: 'Medium', ms: 1200 },
  { id: 'fast', name: 'Fast', ms: 900 },
];
export const isPace = (v: unknown): v is Pace => PACES.some((p) => p.id === v);
export const paceMs = (id: unknown) => (PACES.find((p) => p.id === id) ?? PACES[1]).ms;

// The keys of the four strings, in the order they are plucked.
export const stringKeys = (t: unknown): number[] => [tuningOf(t).key, MIDDLE_SA, MIDDLE_SA, MIDDLE_SA - 12];
// Every key the drone can sound, for preparing the players.
export const droneKeys = (t: unknown): number[] => [...new Set(stringKeys(t))];

// The pluck number `n` (0, 1, 2 ...) from a fixed start: which key, and when. Timing is worked out from the start, so a
// late timer never makes the drone drift.
export function pluckAt(startMs: number, intervalMs: number, t: unknown, n: number): { key: number; at: number; string: number } {
  const k = stringKeys(t);
  const i = Math.max(0, Math.floor(n));
  return { key: k[i % k.length], at: startMs + i * intervalMs, string: i % k.length };
}
// The next pluck to wait for, given the time now.
// `after` is the pluck made last, so a timer that fires a hair early does not pluck the same string again.
export function nextPluck(startMs: number, intervalMs: number, t: unknown, nowMs: number, after = -1) {
  const n = Math.max(0, after + 1, Math.ceil((nowMs - startMs) / intervalMs - 1e-9));
  return { ...pluckAt(startMs, intervalMs, t, n), n };
}

// A string's loudness `elapsedMs` after it was plucked: a quick rise, then a long fall that lasts about three plucks, so
// each string is still ringing when the next two are plucked. 0 once it has died away.
export const ATTACK_MS = 50;
export const RING_PLUCKS = 3;
export function pluckLevel(elapsedMs: number, intervalMs: number): number {
  if (!(elapsedMs >= 0)) return 0;
  if (elapsedMs < ATTACK_MS) return elapsedMs / ATTACK_MS;
  const ring = Math.max(1, intervalMs * RING_PLUCKS - ATTACK_MS);
  const x = (elapsedMs - ATTACK_MS) / ring;
  if (x >= 1) return 0;
  return (1 - x) * (1 - x); // fades quickly at first, then lingers
}
// The held style: the strings' steady shares of the volume (Sa strongest).
export const HELD_SHARE: Record<number, number> = { [MIDDLE_SA]: 1, [MIDDLE_SA - 12]: 0.6 };
export const heldShare = (key: number) => HELD_SHARE[key] ?? 0.7;

// The volume control: 10% steps from 10% to 100%.
export const DRONE_VOL_MIN = 0.1;
export const stepVolume = (v: number, up: boolean) =>
  Math.min(1, Math.max(DRONE_VOL_MIN, Math.round(((Number.isFinite(v) ? v : 0.4) + (up ? 0.1 : -0.1)) * 10) / 10));

// ---------- the pattern trainer ----------
// The shuddh scale going up: Sa Re Ga Ma Pa Dha Ni and the high Sa, as semitones above middle Sa.
export const SCALE = [0, 2, 4, 5, 7, 9, 11, 12];
export type Direction = 'up' | 'down' | 'both';
export const DIRECTIONS: { id: Direction; name: string }[] = [
  { id: 'up', name: 'Going up' },
  { id: 'down', name: 'Coming down' },
  { id: 'both', name: 'Up and down' },
];
export const isDirection = (v: unknown): v is Direction => DIRECTIONS.some((d) => d.id === v);

// A pattern is a shape: the steps of the scale it plays from each starting note, 0 being the starting note itself.
// It is played from the first note of the scale while the whole shape still fits below the high Sa, then from the next.
export type AlankarId = 'two' | 'three' | 'four' | 'five' | 'skip' | 'back';
export type Alankar = { id: AlankarId; name: string; shape: number[]; detail: string };
export const ALANKARS: Alankar[] = [
  { id: 'two', name: 'Two notes', shape: [0, 1], detail: 'Sa-Re, Re-Ga, Ga-Ma, and on up the scale.' },
  { id: 'three', name: 'Three notes', shape: [0, 1, 2], detail: 'Sa-Re-Ga, Re-Ga-Ma, Ga-Ma-Pa, and on.' },
  { id: 'four', name: 'Four notes', shape: [0, 1, 2, 3], detail: 'Sa-Re-Ga-Ma, Re-Ga-Ma-Pa, and on.' },
  { id: 'five', name: 'Five notes', shape: [0, 1, 2, 3, 4], detail: 'Sa-Re-Ga-Ma-Pa, Re-Ga-Ma-Pa-Dha, and on.' },
  { id: 'skip', name: 'Every other note', shape: [0, 2], detail: 'Sa-Ga, Re-Ma, Ga-Pa, and on.' },
  { id: 'back', name: 'Step and back', shape: [0, 1, 0], detail: 'Sa-Re-Sa, Re-Ga-Re, Ga-Ma-Ga, and on.' },
];
export const isAlankar = (v: unknown): v is AlankarId => ALANKARS.some((a) => a.id === v);
export const alankarOf = (id: unknown) => ALANKARS.find((a) => a.id === id) ?? ALANKARS[1];

export type Run = { semis: number[]; down: boolean }[]; // one entry per group of notes
// Going up: the shape from each scale note while it fits. Coming down: the shape mirrored, from each scale note
// going down, so Sa-Re-Ga becomes (high) Sa-Ni-Dha, then Ni-Dha-Pa, and on.
export function runOf(id: unknown, dir: 'up' | 'down'): Run {
  const shape = alankarOf(id).shape;
  const top = Math.max(...shape), last = SCALE.length - 1;
  const out: Run = [];
  if (dir === 'up') {
    for (let s = 0; s + top <= last; s++) out.push({ semis: shape.map((d) => SCALE[s + d]), down: false });
  } else {
    for (let s = last; s - top >= 0; s--) out.push({ semis: shape.map((d) => SCALE[s - d]), down: true });
  }
  return out;
}
// Everything to play, in order, as groups.
export function trainerGroups(id: unknown, dir: unknown): Run {
  const d: Direction = isDirection(dir) ? dir : 'both';
  return [...(d !== 'down' ? runOf(id, 'up') : []), ...(d !== 'up' ? runOf(id, 'down') : [])];
}
export const trainerNotes = (id: unknown, dir: unknown): number[] => trainerGroups(id, dir).flatMap((g) => g.semis);

// What to show for a note: its name, and a dot above for the high Sa.
export function noteWord(semis: number): { name: string; high: boolean } {
  const s = SWARAS[((semis % 12) + 12) % 12];
  return { name: s.name, high: semis >= 12 };
}
export const spokenNote = (semis: number) => { const w = noteWord(semis); return w.high ? `high ${w.name}` : w.name; };
export function groupText(g: { semis: number[] }): string {
  return g.semis.map(spokenNote).join('-');
}

// The note to sound now: `n` notes from a fixed start, at `bpm` notes a minute. The loop wraps if repeat is on.
export type Tick = { n: number; at: number; index: number; round: number; done: boolean };
export function trainerTick(startMs: number, bpm: number, nowMs: number, count: number, repeat: boolean, after = -1): Tick {
  const b = nextBeat(startMs, clampBpm(bpm), nowMs, after);
  if (count <= 0) return { n: b.index, at: b.at, index: 0, round: 0, done: true };
  if (!repeat && b.index >= count) return { n: b.index, at: b.at, index: 0, round: 0, done: true };
  return { n: b.index, at: b.at, index: b.index % count, round: Math.floor(b.index / count), done: false };
}
// Slow, steady beginners' tempos first.
export const TRAINER_TEMPOS = [40, 60, 80, 100, 120, 160];
// How long each note is held before it lets go, so repeated notes are heard one by one.
export const holdMs = (bpm: number) => Math.round((60000 / clampBpm(bpm)) * 0.85);
