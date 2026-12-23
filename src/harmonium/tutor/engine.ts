// Harmonium tutor engine (feat_harm_tutor_core, off by default): teaches the keys the way a typing tutor teaches
// letters. Pure functions only (no React, no audio, no storage, no network), so engine.test.mjs runs them in Node.
//   - the next key to press, with the hand and finger for it
//   - each press is right or wrong; a wrong press gets the coach's plain help (src/harmonium/coach.ts)
//   - a note missed is played once more straight after (untimed rounds), like a typing tutor's retype
//   - timing: how long each right note took; on a steady-beat round also whether it came on the beat
//   - accuracy (right presses out of all presses) and speed (notes a minute)
//   - weak notes: the ones missed or found slowly, for a practice round made only of them
// Key numbers follow src/harmonium/logic.ts: key 0 is low Sa, key 12 middle Sa, key 24 high Sa.
// The right hand plays the keys; the left hand works the bellows. Finger numbers are 1 (thumb) to 5 (little finger)
// and come from the guided keyboard's hand plan (src/harmonium/guided.ts), which a teacher has not checked yet.
import { cheer, coachMiss, EMPTY_MISSES, logMiss, noteName, type MissLog } from '../coach.ts';
import { alankarFingers } from '../guided.ts';
import { beatMs, isBlack, midiOf, MIDDLE_SA, OCTAVE_LABEL, octaveOf, offsetText, ON_TIME_PASS, parseSargam, press, START_MATCH, stepsOf, westernName, type Match, type Step } from '../logic.ts';

// ---------- the switch ----------
export const TUTOR_CORE_FLAG = 'feat_harm_tutor_core';
// `on` is useContent().on (it takes the name without feat_). The tutor also needs Learn Harmonium.
export const tutorCoreOn = (on: (feature: string) => boolean) => on('harmonium') && on('harm_tutor_core');

// ---------- hands and fingers ----------
export type Hand = 'right' | 'left';
export const KEYS_HAND: Hand = 'right';
export const BELLOWS_HAND: Hand = 'left';
export const FINGER_NAMES = ['', 'thumb', 'index finger', 'middle finger', 'ring finger', 'little finger'];
export const fingerName = (f: number | null) => (f != null && f >= 1 && f <= 5 ? FINGER_NAMES[f] : '');
export function handWords(finger: number | null): string {
  return finger == null ? 'Right hand, any comfortable finger.' : `Right hand, finger ${finger} (${fingerName(finger)}).`;
}
export const BELLOWS_WORDS = 'Keep the bellows moving gently with your left hand.';

// ---------- a session ----------
export type TutorStep = Step & { finger: number | null; again: boolean };
export type KeyStat = { right: number; wrong: number; ms: number; timed: number };
export type Feedback =
  | { kind: 'right'; key: number; words: string }
  | { kind: 'wrong'; key: number; want: number; words: string; highlight: boolean; replaySlow: boolean; showMe: boolean }
  | { kind: 'done'; key: number; words: string };
export type Session = {
  id: string;
  steps: TutorStep[];
  shift: number; // the Sa selector, for Western names only; the keys pressed never change
  anyOctave: boolean;
  bpm: number | null; // a steady-beat round; null: the tutor waits for each key
  beatZero: number | null; // ms when beat 0 of a steady-beat round falls (after the count-in)
  repeatMissed: boolean;
  repeats: number;
  match: Match;
  startedAt: number | null; // the first press: the clock starts there, as in a typing tutor
  lastAt: number | null; // the last right note
  activeMs: number; // time between right notes, long pauses cut down to IDLE_CAP_MS
  intervals: number;
  right: number;
  wrong: number;
  missesHere: number; // wrong presses on the note wanted now
  stats: Record<number, KeyStat>;
  misses: MissLog; // the same shape as Practice what I missed (src/harmonium/coach.ts)
  feedback: Feedback | null;
  done: boolean;
};
export const IDLE_CAP_MS = 6000; // a pause longer than this counts as this long, so a break does not ruin the speed
export const REPEAT_MAX = 8; // at most this many "once more" notes in one round
export const COUNT_IN = 4; // beats of clicks before a steady-beat round starts

export type SessionOptions = {
  shift?: number; anyOctave?: boolean; bpm?: number | null; nowMs?: number; repeatMissed?: boolean;
  thumb?: number | null; // a fixed hand position: this white key under the thumb (a new-note drill); else the hand plan
};
// The finger for `key` with the thumb on the white key `thumb`: the next white keys are fingers 2 to 5.
export function fingerFromThumb(key: number, thumb: number): number | null {
  if (isBlack(key) || isBlack(thumb)) return null;
  let f = 1;
  for (let k = thumb; k < key; k++) if (!isBlack(k + 1)) f++;
  return key >= thumb && f <= 5 ? f : null;
}

// A round from this app's sargam notation (src/harmonium/logic.ts NOTATION_KEY). Null when the notation has errors.
export function sessionFromNotation(id: string, notation: string, o: SessionOptions = {}): Session | null {
  const parsed = parseSargam(notation);
  if (parsed.errors.length) return null;
  const fingers = alankarFingers('alankar', parsed);
  const thumb = o.thumb;
  const fingerAt = (keys: number[], i: number) => {
    if (keys.length !== 1) return null;
    if (thumb != null) return fingerFromThumb(keys[0], thumb);
    return fingers ? fingers[i] : null;
  };
  const steps: TutorStep[] = stepsOf(parsed.events).map((s, i) => ({ ...s, finger: fingerAt(s.keys, i), again: false }));
  const bpm = o.bpm && o.bpm > 0 ? o.bpm : null;
  const now = o.nowMs ?? 0;
  return {
    id, steps, shift: o.shift ?? 0, anyOctave: o.anyOctave === true, bpm,
    beatZero: bpm ? now + COUNT_IN * beatMs(bpm) : null,
    // Repeating a note moves every later note off its beat, so steady-beat rounds never repeat.
    repeatMissed: o.repeatMissed !== false && !bpm, repeats: 0,
    match: START_MATCH, startedAt: null, lastAt: null, activeMs: 0, intervals: 0,
    right: 0, wrong: 0, missesHere: 0, stats: {}, misses: EMPTY_MISSES, feedback: null, done: false,
  };
}

// ---------- what to press next ----------
export type Target = {
  index: number; // 0-based step
  total: number;
  keys: number[]; // every key of the step (two or more for a chord)
  key: number; // the key to press now (the first one of a chord still to press)
  name: string; // sargam name, e.g. "komal Re"
  octave: string; // low, middle, high, top
  western: string; // e.g. C4 for the chosen Sa
  hand: Hand;
  finger: number | null;
  again: boolean; // a missed note played once more
  dueMs: number | null; // when it falls on a steady-beat round
  words: string; // "Press Ga (middle octave). Right hand, finger 3 (middle finger)."
};
export function nextTarget(s: Session): Target | null {
  if (s.done || s.match.i >= s.steps.length) return null;
  const step = s.steps[s.match.i];
  const left = step.keys.filter((k) => !s.match.got.includes(k));
  const key = left[0] ?? step.keys[0];
  const octave = OCTAVE_LABEL[octaveOf(key)];
  const name = noteName(key);
  const dueMs = s.bpm && s.beatZero != null ? s.beatZero + step.start * beatMs(s.bpm) : null;
  const lead = step.again ? 'Once more: press' : 'Press';
  return {
    index: s.match.i, total: s.steps.length, keys: step.keys, key, name, octave,
    western: westernName(midiOf(key, s.shift)), hand: KEYS_HAND, finger: step.finger, again: step.again, dueMs,
    words: `${lead} ${name} (${octave} octave). ${handWords(step.finger)}`,
  };
}

// ---------- a key press ----------
const stat = (st: Record<number, KeyStat>, k: number): KeyStat => st[k] ?? { right: 0, wrong: 0, ms: 0, timed: 0 };
export function pressKey(s: Session, key: number, atMs: number): Session {
  if (s.done) return s;
  const target = nextTarget(s);
  if (!target) return { ...s, done: true };
  const opts = { anyOctave: s.anyOctave, timing: s.bpm && s.beatZero != null ? { bpm: s.bpm, startMs: s.beatZero } : undefined };
  const m = press(s.steps, s.match, key, atMs, opts);
  const startedAt = s.startedAt ?? atMs;
  if (m === s.match) return { ...s, startedAt }; // another key of the same chord again: neither right nor wrong
  if (m.slips > s.match.slips) {
    const want = target.key;
    const missesHere = s.missesHere + 1;
    const help = coachMiss(want, key, missesHere);
    return {
      ...s, match: m, startedAt, wrong: s.wrong + 1, missesHere,
      stats: { ...s.stats, [want]: { ...stat(s.stats, want), wrong: stat(s.stats, want).wrong + 1 } },
      misses: logMiss(s.misses, want, s.id),
      feedback: { kind: 'wrong', key, want, words: help.hint, highlight: help.highlight, replaySlow: help.replaySlow, showMe: help.showMe },
    };
  }
  // Right. The time it took counts from the last right note, long pauses cut short.
  const gap = s.lastAt == null ? null : Math.max(0, Math.min(IDLE_CAP_MS, atMs - s.lastAt));
  const own = stat(s.stats, target.key);
  const stats = { ...s.stats, [target.key]: { ...own, right: own.right + 1, ms: own.ms + (gap ?? 0), timed: own.timed + (gap == null ? 0 : 1) } };
  const right = s.right + 1;
  const base = { ...s, startedAt, lastAt: atMs, activeMs: s.activeMs + (gap ?? 0), intervals: s.intervals + (gap == null ? 0 : 1), right, stats };
  if (m.i === s.match.i) return { ...base, match: m, feedback: { kind: 'right', key, words: 'Good. Now the next key of the chord.' } };
  // The step is finished. A note that was missed is played once more straight after.
  let steps = s.steps, repeats = s.repeats;
  const step = s.steps[s.match.i];
  if (s.missesHere > 0 && s.repeatMissed && !step.again && repeats < REPEAT_MAX) {
    steps = [...s.steps.slice(0, m.i), { ...step, again: true }, ...s.steps.slice(m.i)];
    repeats++;
  }
  const done = m.i >= steps.length;
  const match = { ...m, done };
  const words = done ? finishLine(s.wrong) : cheer(s.missesHere, right);
  return { ...base, steps, repeats, match, missesHere: 0, done, feedback: { kind: done ? 'done' : 'right', key, words } };
}
function finishLine(wrong: number): string {
  if (wrong === 0) return 'Round finished. Every note right.';
  return `Round finished, with ${wrong} ${wrong === 1 ? 'slip' : 'slips'}. The notes you missed come back in the practice round.`;
}

// ---------- results ----------
export type WeakNote = { key: number; name: string; wrong: number; avgMs: number | null; why: 'missed' | 'slow' | 'missed and slow' };
export type Results = {
  notes: number; // right presses
  slips: number;
  accuracy: number | null; // 0 to 100
  speed: number | null; // notes a minute
  avgMs: number | null; // average time from one right note to the next
  onTime: number | null; // share of notes on the beat (steady-beat rounds only), 0 to 1
  weak: WeakNote[];
  done: boolean;
};
export const SLOW_FACTOR = 1.6; // a note found this many times slower than the round's average is weak
export function weakNotes(stats: Record<number, KeyStat>, limit = 5): WeakNote[] {
  const keys = Object.keys(stats).map(Number);
  let ms = 0, timed = 0;
  for (const k of keys) { ms += stats[k].ms; timed += stats[k].timed; }
  const avg = timed ? ms / timed : null;
  const out: (WeakNote & { score: number })[] = [];
  for (const k of keys) {
    const st = stats[k];
    const own = st.timed ? st.ms / st.timed : null;
    // A slow note needs two timings and other notes to compare with, so one long look at the keys is not "weak".
    const slow = avg != null && own != null && st.timed >= 2 && timed > st.timed && own > avg * SLOW_FACTOR;
    if (!st.wrong && !slow) continue;
    const why = st.wrong && slow ? 'missed and slow' : st.wrong ? 'missed' : 'slow';
    out.push({ key: k, name: noteName(k), wrong: st.wrong, avgMs: own == null ? null : Math.round(own), why, score: st.wrong * 2 + (slow ? 1 : 0) });
  }
  return out.sort((a, b) => b.score - a.score || (b.avgMs ?? 0) - (a.avgMs ?? 0) || a.key - b.key).slice(0, limit).map(({ score: _s, ...w }) => w);
}
export function results(s: Session): Results {
  const presses = s.right + s.wrong;
  return {
    notes: s.right, slips: s.wrong,
    accuracy: presses ? Math.round((100 * s.right) / presses) : null,
    speed: s.intervals && s.activeMs > 0 ? Math.round((s.intervals * 60000) / s.activeMs) : null,
    avgMs: s.intervals ? Math.round(s.activeMs / s.intervals) : null,
    onTime: s.match.timed ? Math.round((100 * s.match.onTime) / s.match.timed) / 100 : null,
    weak: weakNotes(s.stats), done: s.done,
  };
}

// ---------- pass or try again ----------
export type Goal = { accuracy: number; speed: number; beat: boolean }; // percent, notes a minute (0: none), on the beat
export type Verdict = { passed: boolean; words: string[] };
export function judge(goal: Goal, r: Results): Verdict {
  if (!r.done) return { passed: false, words: ['Finish the round first.'] };
  const words: string[] = [];
  const acc = r.accuracy ?? 0;
  if (acc < goal.accuracy) words.push(`Aim for ${goal.accuracy}% right; you had ${acc}%. Go slowly: speed comes by itself.`);
  if (goal.speed > 0 && (r.speed ?? 0) < goal.speed) words.push(`Right notes. Now a little quicker: aim for ${goal.speed} notes a minute; you played ${r.speed ?? 0}.`);
  if (goal.beat && (r.onTime ?? 0) < ON_TIME_PASS) words.push(`Stay with the clicks: aim for ${Math.round(ON_TIME_PASS * 100)}% of notes on the beat; you had ${Math.round((r.onTime ?? 0) * 100)}%.`);
  if (words.length) return { passed: false, words };
  return { passed: true, words: [`Passed: ${acc}% right${r.speed ? `, ${r.speed} notes a minute` : ''}.`] };
}

// ---------- the practice round of weak notes ----------
// Each weak note (up to five) three times, with a steady neighbour between, so the same key never comes three
// times running: G S G S G for a weak Ga. The neighbour is the nearest key of `pool` that is not weak.
export function weakDrill(weak: number[], pool: number[]): number[] {
  const ws = [...new Set(weak)].slice(0, 5);
  if (!ws.length) return [];
  const calm = pool.filter((k) => !ws.includes(k));
  const out: number[] = [];
  for (const w of ws) {
    const n = calm.length ? calm.reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a)) : null;
    out.push(...(n == null ? [w, w] : [w, n, w, n, w]));
  }
  return out;
}
export const keysToNotation = (keys: number[]) => keys.map((k) => offsetText(k - MIDDLE_SA)).join(' ');
