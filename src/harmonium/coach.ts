// Learn Harmonium coach: Listen to me (the note heard by the microphone) and the helper for wrong keys.
// Pure functions only (no React, no audio, no storage), so src/harmonium/coach.test.mjs can run them in Node.
// Everything happens on the phone: a buffer of samples comes in, a pitch and a few plain words come out. Nothing is
// recorded, kept or sent anywhere. No value imports, so Node can load this file on its own; key numbers follow
// src/harmonium/logic.ts (key 0 is low Sa, key 12 middle Sa, the Sa selector shifts the sound in semitones).

const BASE_MIDI = 48; // logic.ts: the sound of key 0 when Sa is C
const KEYS = 37;
const NAMES = ['Sa', 'komal Re', 'Re', 'komal Ga', 'Ga', 'Ma', 'tivra Ma', 'Pa', 'komal Dha', 'Dha', 'komal Ni', 'Ni'];
const BLACK = [1, 3, 6, 8, 10];
const OCTAVE = ['low', 'middle', 'high', 'top'];
const pc = (key: number) => ((key % 12) + 12) % 12;
export const noteName = (key: number) => NAMES[pc(key)];
const black = (key: number) => BLACK.includes(pc(key));
const octaveWord = (key: number) => OCTAVE[Math.min(3, Math.max(0, Math.floor(key / 12)))];

// ---------- microphone samples ----------
// The phone delivers raw PCM: float32 (-1 to 1) or int16, channels interleaved. Only the first channel is used.
export function toMono(data: ArrayBuffer, channels = 1, encoding: 'float32' | 'int16' = 'float32'): Float32Array {
  const ch = Math.max(1, Math.floor(channels) || 1);
  const src = encoding === 'int16' ? new Int16Array(data, 0, Math.floor(data.byteLength / 2)) : new Float32Array(data, 0, Math.floor(data.byteLength / 4));
  const out = new Float32Array(Math.floor(src.length / ch));
  const scale = encoding === 'int16' ? 1 / 32768 : 1;
  for (let i = 0; i < out.length; i++) out[i] = src[i * ch] * scale;
  return out;
}

// Gathers samples into a window of WINDOW samples and hands one out every HOP new samples (about ten a second).
// High sample rates are halved first: a voice or a harmonium needs far less, and the check runs twice as fast.
export const WINDOW = 2048;
export class Collector {
  private buf = new Float32Array(WINDOW);
  private filled = 0;
  private fresh = 0;
  private hop: number;
  rate = 0;
  constructor(hop = 1024) { this.hop = hop; }
  push(samples: Float32Array, sampleRate: number): Float32Array | null {
    let s = samples, rate = sampleRate;
    if (rate > 30000) {
      const half = new Float32Array(Math.floor(s.length / 2));
      for (let i = 0; i < half.length; i++) half[i] = (s[2 * i] + s[2 * i + 1]) / 2;
      s = half; rate /= 2;
    }
    if (rate !== this.rate) { this.rate = rate; this.filled = 0; this.fresh = 0; }
    if (s.length >= WINDOW) { this.buf.set(s.subarray(s.length - WINDOW)); this.filled = WINDOW; }
    else {
      const keep = Math.min(this.filled, WINDOW - s.length);
      this.buf.copyWithin(0, this.filled - keep, this.filled);
      this.buf.set(s, keep);
      this.filled = keep + s.length;
    }
    this.fresh += s.length;
    if (this.filled < WINDOW || this.fresh < this.hop) return null;
    this.fresh = 0;
    return this.buf.slice();
  }
}

// ---------- the pitch (YIN: de Cheveigne and Kawahara, 2002) ----------
export const MIN_HZ = 70, MAX_HZ = 1100; // a low man's voice to the top of the keyboard
export const QUIET = 0.01; // softer than this is treated as silence
export type Pitch = { hz: number; clarity: number };
export function loudness(buf: ArrayLike<number>): number {
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  return buf.length ? Math.sqrt(s / buf.length) : 0;
}
export function detectPitch(buf: Float32Array, sampleRate: number): Pitch | null {
  if (!(sampleRate > 0) || buf.length < 256 || loudness(buf) < QUIET) return null;
  const maxTau = Math.min(Math.floor(sampleRate / MIN_HZ), Math.floor(buf.length / 2));
  const minTau = Math.max(2, Math.floor(sampleRate / MAX_HZ));
  const w = buf.length - maxTau;
  if (maxTau <= minTau + 1) return null;
  // How different the sound is from itself shifted by tau samples, normalised so a clear repeat is near 0.
  const d = new Float32Array(maxTau + 1);
  let run = 0;
  d[0] = 1;
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < w; i++) { const x = buf[i] - buf[i + tau]; sum += x * x; }
    run += sum;
    d[tau] = run ? (sum * tau) / run : 1;
  }
  let tau = -1;
  for (let t = minTau; t <= maxTau; t++) {
    if (d[t] < 0.15) { while (t < maxTau && d[t + 1] < d[t]) t++; tau = t; break; }
  }
  if (tau < 0) {
    let best = minTau;
    for (let t = minTau; t <= maxTau; t++) if (d[t] < d[best]) best = t;
    if (d[best] > 0.35) return null; // noise, breath or a room full of talk: no clear note
    tau = best;
  }
  const a = d[tau - 1], b = d[tau], c = tau < maxTau ? d[tau + 1] : b;
  const den = a + c - 2 * b;
  const shift = den > 0 ? (a - c) / (2 * den) : 0;
  const hz = sampleRate / (tau + (Math.abs(shift) < 1 ? shift : 0));
  return hz >= MIN_HZ && hz <= MAX_HZ ? { hz, clarity: Math.max(0, Math.min(1, 1 - b)) } : null;
}

// ---------- comparing with the target note ----------
export const midiOfHz = (hz: number) => 69 + 12 * Math.log2(hz / 440);
export const hzOfKey = (key: number, shift: number) => 440 * 2 ** ((BASE_MIDI + key + shift - 69) / 12);
export const IN_TUNE = 35; // cents either side counted as right: kind to a beginner's voice
// The same note in another octave counts: men often sing an octave below the keys, and the note is what matters.
export function centsOff(hz: number, targetKey: number, shift: number): number {
  const c = (midiOfHz(hz) - (BASE_MIDI + targetKey + shift)) * 100;
  return ((((c + 600) % 1200) + 1200) % 1200) - 600;
}
export type Verdict = { kind: 'right' | 'low' | 'high'; cents: number; heard: number; words: string };
export function judgePitch(hz: number, targetKey: number, shift: number): Verdict {
  const cents = Math.round(centsOff(hz, targetKey, shift));
  const want = noteName(targetKey);
  if (Math.abs(cents) <= IN_TUNE) return { kind: 'right', cents, heard: targetKey, words: `Correct! That is ${want}.` };
  // Up to two notes away, the nearest way is clear. Further, the octave is a guess, so the heard note is taken to
  // be in the same octave as the target (Sa to Ni), which is where a beginner plays: Sa heard with Pa wanted is low.
  let steps = Math.round(cents / 100);
  if (Math.abs(steps) > 2) steps = pc(targetKey + steps) - pc(targetKey);
  const kind = steps < 0 || (steps === 0 && cents < 0) ? 'low' : 'high';
  const heard = targetKey + steps;
  const way = kind === 'low' ? 'up' : 'down', side = kind === 'low' ? 'right' : 'left';
  if (heard === targetKey) return { kind, cents, heard, words: `A bit ${kind}. Move ${way} a little to reach ${want}.` };
  const n = Math.abs(steps);
  return {
    kind, cents, heard,
    words: `Too ${kind}: that sounds like ${noteName(heard)}. Move ${way} to ${want}${n <= 2 ? ', just next to it' : ''}. On the keys, ${want} is to the ${side}.`,
  };
}
// What free play shows with no target: the nearest note for the chosen Sa, and how far off it is.
export function nearestNote(hz: number, shift: number): { key: number; cents: number } {
  const exact = midiOfHz(hz) - BASE_MIDI - shift;
  const key = Math.round(exact);
  return { key, cents: Math.round((exact - key) * 100) };
}

// A note only counts once it is steady: Listen to me needs HOLD readings in a row that are right (about half a
// second). One quiet reading is forgiven, so a breath or a pump of the bellows does not start it again.
export const HOLD = 4;
export type Listening = { right: number; quiet: number };
export const START_LISTENING: Listening = { right: 0, quiet: 0 };
export function listenStep(l: Listening, v: Verdict | null): { next: Listening; accept: boolean } {
  if (!v) {
    const quiet = l.quiet + 1;
    return { next: quiet > 1 ? START_LISTENING : { ...l, quiet }, accept: false };
  }
  if (v.kind !== 'right') return { next: START_LISTENING, accept: false };
  const right = l.right + 1;
  return right >= HOLD ? { next: START_LISTENING, accept: true } : { next: { right, quiet: 0 }, accept: false };
}

// ---------- the coach: kind, specific help for a wrong key ----------
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
const count = (n: number) => WORDS[n] ?? String(n);
// White keys passed going from `from` to `to`, counting `to` and not `from`.
function whitesBetween(from: number, to: number): number {
  const dir = to > from ? 1 : -1;
  let n = 0;
  for (let k = from + dir; dir > 0 ? k <= to : k >= to; k += dir) if (!black(k)) n++;
  return n;
}
// Where `want` is, said from the key that was pressed: "the white key just left of Ga".
export function whereFrom(want: number, got: number): string {
  if (want === got) return 'the same key';
  const side = want > got ? 'right' : 'left';
  const from = noteName(got);
  if (pc(want) === pc(got)) return `the same note in the ${octaveWord(want)} octave, further to the ${side}`;
  if (black(want)) {
    if (Math.abs(want - got) === 1) return `the black key just ${side} of ${from}`;
    return `the black key between ${noteName(want - 1)} and ${noteName(want + 1)}, to the ${side}`;
  }
  const n = whitesBetween(got, want);
  if (n === 1) return `the white key just ${side} of ${from}`;
  return `${count(n)} white keys to the ${side} of ${from}`;
}
export function wrongKeyHint(want: number, got: number): string {
  return `You pressed ${noteName(got)}. The next note is ${noteName(want)}, ${whereFrom(want, got)}.`;
}

// Tutor mode on the sideways screens (feat_harmonium_tutor_landscape): the one line shown above the keys.
// `want` is the key the screen is lit on (null when nothing is lit), `got` the last key pressed (null before any).
export function tutorLine(want: number | null, got: number | null): { say: string; ok: boolean } {
  if (want == null) return { say: 'Press any key. Nothing is lit on this screen.', ok: true };
  if (got == null) return { say: `Press ${noteName(want)} (${octaveWord(want)} octave), the lit key.`, ok: false };
  if (got === want) return { say: `${noteName(want)}: right. Well done.`, ok: true };
  return { say: wrongKeyHint(want, got), ok: false };
}

// Misses on the note being learned now set how much help comes: 1 a hint, 2 the key is lit brighter and the
// note is played again slowly, 3 or more Show me is offered (play it slowly with the lights, then try again).
export const SLOW_AFTER = 2, SHOW_AFTER = 3;
export type Help = { hint: string; highlight: boolean; replaySlow: boolean; showMe: boolean };
export function coachMiss(want: number, got: number, missesHere: number): Help {
  const m = Math.max(1, missesHere);
  const base = wrongKeyHint(want, got);
  if (m >= SHOW_AFTER) return { hint: `${base} Tap Show me: I will play it slowly, then you try again.`, highlight: true, replaySlow: false, showMe: true };
  if (m >= SLOW_AFTER) return { hint: `${base} Listen: here it is again, slowly. Press the bright key.`, highlight: true, replaySlow: true, showMe: false };
  return { hint: base, highlight: false, replaySlow: false, showMe: false };
}

// Short encouragement. `n` is any running count, so the words change from note to note.
const AFTER_MISS = ['There it is!', 'Yes, you found it.', 'That is the one. Well done.', 'Good, you kept going.'];
const STREAK = ['Lovely.', 'Nice and steady.', 'Good.', 'Keep going.'];
export function cheer(missesHere: number, n: number): string {
  const list = missesHere > 0 ? AFTER_MISS : STREAK;
  return list[((n % list.length) + list.length) % list.length];
}
// The harmonium score: right key presses out of all presses, 0 to 100. Only the playing; singing in karaoke has its
// own score (src/library/singing.ts) and the two are never added together.
export function harmoniumScore(notes: number, slips: number): { score: number | null; words: string } {
  const n = Math.max(0, Math.floor(notes)), s = Math.max(0, Math.floor(slips));
  if (n === 0) return { score: null, words: 'No notes played yet.' };
  const score = Math.round((100 * n) / (n + s));
  return { score, words: `Harmonium score: ${score} / 100 (${n} ${n === 1 ? 'note' : 'notes'}, ${s} ${s === 1 ? 'slip' : 'slips'}). Your playing only; singing is scored on its own.` };
}
export function finishWords(misses: number): string {
  if (misses === 0) return 'Every note right, first time. Wonderful!';
  if (misses <= 3) return 'Well done. Only a few slips, and you fixed every one.';
  return 'You got there, and that is how everyone learns. The notes you missed are saved in Practice what I missed.';
}
// A Punjabi word of praise, shown with its review note until a Punjabi speaker has checked it.
export const CHEER_PA = { pa: 'ਸ਼ਾਬਾਸ਼', say: 'shabaash', means: 'well done', review: 'needs review' };

// ---------- Practice what I missed (saved on this phone only) ----------
export type MissLog = { v: 1; notes: Record<string, number>; steps: Record<string, number> };
export const EMPTY_MISSES: MissLog = { v: 1, notes: {}, steps: {} };
export const MAX_MISS = 99, MAX_ENTRIES = 60;
const validKey = (k: number) => Number.isInteger(k) && k >= 0 && k < KEYS;
export function logMiss(log: MissLog, want: number, stepId?: string | null): MissLog {
  if (!validKey(want)) return log;
  const notes = { ...log.notes, [want]: Math.min(MAX_MISS, (log.notes[want] ?? 0) + 1) };
  const steps = stepId && stepId.length <= 40 ? { ...log.steps, [stepId]: Math.min(MAX_MISS, (log.steps[stepId] ?? 0) + 1) } : log.steps;
  return { v: 1, notes, steps };
}
// Played right in practice: the note's count goes down by one, and leaves the list at zero.
export function logFixed(log: MissLog, key: number): MissLog {
  const c = log.notes[key];
  if (!c) return log;
  const notes = { ...log.notes };
  if (c <= 1) delete notes[key]; else notes[key] = c - 1;
  return { ...log, notes };
}
// A step finished with no slips leaves the list.
export function logStepClean(log: MissLog, stepId: string): MissLog {
  if (!(stepId in log.steps)) return log;
  const steps = { ...log.steps };
  delete steps[stepId];
  return { ...log, steps };
}
export function parseMisses(raw: string | null | undefined): MissLog {
  if (!raw) return EMPTY_MISSES;
  let p: any;
  try { p = JSON.parse(raw); } catch { return EMPTY_MISSES; }
  if (!p || typeof p !== 'object' || Array.isArray(p)) return EMPTY_MISSES;
  const clean = (o: unknown, ok: (k: string) => boolean) => {
    const out: Record<string, number> = {};
    if (!o || typeof o !== 'object' || Array.isArray(o)) return out;
    for (const [k, v] of Object.entries(o as Record<string, unknown>).slice(0, MAX_ENTRIES)) {
      if (ok(k) && Number.isInteger(v) && (v as number) > 0) out[k] = Math.min(MAX_MISS, v as number);
    }
    return out;
  };
  return { v: 1, notes: clean(p.notes, (k) => /^\d{1,2}$/.test(k) && validKey(Number(k))), steps: clean(p.steps, (k) => k.length > 0 && k.length <= 40) };
}
export function missedList(log: MissLog, limit = 8): { notes: { key: number; count: number }[]; steps: { id: string; count: number }[] } {
  const notes = Object.entries(log.notes).map(([k, count]) => ({ key: Number(k), count })).sort((a, b) => b.count - a.count || a.key - b.key).slice(0, limit);
  const steps = Object.entries(log.steps).map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count || a.id.localeCompare(b.id)).slice(0, limit);
  return { notes, steps };
}
// The practice round: the most missed notes (up to five), each twice, mixed so the same key never comes twice in a row.
export function drillTargets(log: MissLog): number[] {
  const top = missedList(log, 5).notes.map((n) => n.key);
  return top.length === 1 ? [top[0], top[0]] : [...top, ...top];
}
// One line about a missed note for the list: "Re (middle octave), missed 3 times".
export const missLabel = (key: number, n: number) => `${noteName(key)} (${octaveWord(key)} octave), missed ${n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`}`;
