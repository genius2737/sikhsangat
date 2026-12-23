// Harmonium tutor lesson plan (feat_harm_tutor_core, off by default): fifteen levels from the first note to simple
// practice melodies, in the order a typing tutor brings in letters. One new note or one new idea a level; a level
// opens when the one before is passed. Pure functions only, so lessons.test.mjs runs them in Node.
// Everything is sargam on the shuddh (natural) notes in this app's own notation (src/harmonium/logic.ts). The two
// practice melodies at the end were written for Sangat Saathi: they are exercises, not shabad tunes, and no Gurbani
// is in this file. Progress is kept on this phone only.
import { EMPTY_MISSES, logFixed, logMiss, missedList, parseMisses, type MissLog } from '../coach.ts';
import { MIDDLE_SA, parseSargam, stepsOf } from '../logic.ts';
import { keysToNotation, results, sessionFromNotation, weakDrill, type Goal, type Results, type Session, type SessionOptions } from './engine.ts';

const S = MIDDLE_SA, R = S + 2, G = S + 4, M = S + 5, P = S + 7, D = S + 9, N = S + 11, S2 = S + 12;

export type LevelKind = 'first' | 'new-note' | 'pattern' | 'beat' | 'tune';
export type Level = {
  id: string;
  n: number; // 1 to LEVELS.length
  kind: LevelKind;
  title: string;
  goal: string; // one plain sentence: what this level teaches
  tip: string;
  keys: number[]; // the keys this level uses
  newKeys: number[]; // the keys met here for the first time
  notation: string | null; // a set piece; null: a drill made from keys and newKeys (different each try)
  length: number; // notes in a made drill
  pass: Goal;
  bpm: number | null; // steady beat with clicks; null: the tutor waits for every key
  thumb: number | null; // the hand stays put with this key under the thumb; null: the hand plan moves the hand
};

const drill = (n: number, title: string, goal: string, tip: string, keys: number[], newKeys: number[], speed: number): Level => ({
  id: `T${n}`, n, kind: 'new-note', title, goal, tip, keys, newKeys, notation: null, length: 16, pass: { accuracy: 85, speed, beat: false }, bpm: null, thumb: keys[0],
});
const notationKeys = (notation: string) => [...new Set(stepsOf(parseSargam(notation).events).flatMap((s) => s.keys))].sort((a, b) => a - b);
const piece = (n: number, kind: LevelKind, title: string, goal: string, tip: string, notation: string, pass: Goal, bpm: number | null): Level => ({
  id: `T${n}`, n, kind, title, goal, tip, keys: notationKeys(notation), newKeys: [], notation, length: 0, pass, bpm, thumb: null,
});

export const LEVELS: Level[] = [
  { ...piece(1, 'first', 'Your first note: Sa', 'Find middle Sa and press it eight times, calmly.', 'Rest your right thumb on Sa. Keep the bellows moving gently with your left hand.', 'S S S S S S S S', { accuracy: 80, speed: 0, beat: false }, null), keys: [S], newKeys: [S], thumb: S },
  drill(2, 'Sa and Re', 'Re is the next white key to the right of Sa. Move between the two.', 'Thumb on Sa, index finger on Re. Let the fingers stay curved.', [S, R], [R], 10),
  drill(3, 'Ga joins', 'Ga is one white key to the right of Re.', 'Middle finger on Ga. Your hand does not move: only the fingers do.', [S, R, G], [G], 12),
  drill(4, 'Ma joins', 'Ma is the white key just right of Ga, with no black key between them.', 'Ring finger on Ma. Press with the tip of the finger, not the flat.', [S, R, G, M], [M], 14),
  drill(5, 'Pa joins: five notes under one hand', 'Pa completes the five notes your hand covers without moving.', 'Little finger on Pa. Thumb to little finger: Sa Re Ga Ma Pa.', [S, R, G, M, P], [P], 16),
  { ...piece(6, 'pattern', 'Up and down', 'Climb from Sa to Pa and come back down, one finger after another.', 'Lift each finger as the next one presses, so the notes do not blur.', 'S R G M P M G R S', { accuracy: 90, speed: 18, beat: false }, null) },
  { ...piece(7, 'pattern', 'Little skips', 'Skip over a note and step back: the fingers learn their places.', 'Look at the next note before you press. Slow and right beats fast and wrong.', 'S G R M G P M G R S', { accuracy: 90, speed: 18, beat: false }, null) },
  drill(8, 'Dha, Ni and high Sa: the hand moves up', 'Move your hand so your thumb sits on Ma; then Dha, Ni and high Sa are under your fingers.', 'Thumb on Ma, then index on Pa, middle on Dha, ring on Ni, little finger on high Sa.', [M, P, D, N, S2], [D, N, S2], 18),
  { ...piece(9, 'pattern', 'The whole scale', 'Sa to high Sa and back: all eight notes of the scale.', 'Your hand moves once going up and once coming down. Take your time at each move.', "S R G M P D N S' S' N D P M G R S", { accuracy: 90, speed: 20, beat: false }, null) },
  { ...piece(10, 'pattern', 'Alankar in threes', 'Three notes, then start again one note higher: the first alankar.', 'Say the names in your head as you play: Sa Re Ga, Re Ga Ma.', "S R G R G M G M P M P D P D N D N S'", { accuracy: 90, speed: 22, beat: false }, null) },
  { ...piece(11, 'pattern', 'Alankar in threes, coming down', 'The same pattern from high Sa down to Sa.', 'Coming down, lead with the little finger and let the others follow.', "S' N D N D P D P M P M G M G R G R S", { accuracy: 90, speed: 22, beat: false }, null) },
  { ...piece(12, 'beat', 'With the beat: five notes', 'Play each note on a click. Four clicks first, then begin.', 'Listen to the clicks and press as each one sounds. Waiting is part of the music.', 'S R G M P M G R S', { accuracy: 90, speed: 0, beat: true }, 60) },
  { ...piece(13, 'beat', 'With the beat: the whole scale', 'The scale up and down, one note on each click.', 'Keep pumping the bellows evenly, so every note is as strong as the last.', "S R G M P D N S' S' N D P M G R S", { accuracy: 90, speed: 0, beat: true }, 60) },
  { ...piece(14, 'tune', 'Practice melody 1 (written for this app)', 'A short tune on the five notes, with one held note at the end.', 'Hold Sa for its two beats: keep the key down and keep the bellows moving.', 'S R G R G M G R S R G M P M G R S:2', { accuracy: 90, speed: 0, beat: true }, 66) },
  { ...piece(15, 'tune', 'Practice melody 2 (written for this app)', 'A tune that climbs to high Sa and comes home, with held notes.', 'Two hand moves in this tune. Watch the lit key and keep with the clicks.', "S G P G M P D P M G R:2 P D N S':2 N D P M G R S:2", { accuracy: 90, speed: 0, beat: true }, 66) },
];
export const levelById = (id: string) => LEVELS.find((l) => l.id === id) ?? null;

// ---------- the notes of one try ----------
// A small seeded number source, so a drill is the same for the same seed (tests, a replay) and changes each try.
function rng(seed: number): () => number {
  let a = (Math.floor(Math.abs(seed)) || 1) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// A new-note drill: every other note is a new one (as a typing tutor gives "f j f j"); the notes between come from
// all the level's keys, never the note just played, so no key comes three times running.
export function drillKeys(keys: number[], newKeys: number[], length: number, seed: number): number[] {
  if (!keys.length || !newKeys.length) return [];
  const r = rng(seed), out: number[] = [];
  const pick = (from: number[]) => from[Math.floor(r() * from.length)];
  for (let i = 0; i < length; i++) {
    if (i % 2 === 0) { out.push(pick(newKeys)); continue; }
    const others = keys.filter((k) => k !== out[i - 1]);
    out.push(pick(others.length ? others : keys));
  }
  return out;
}
export function levelNotation(level: Level, seed: number): string {
  return level.notation ?? keysToNotation(drillKeys(level.keys, level.newKeys, level.length, seed));
}
// Start a try at a level. `seed` changes the drill on new-note levels; set pieces are the same every time.
export function startLevel(level: Level, seed: number, o: SessionOptions = {}): Session {
  const s = sessionFromNotation(level.id, levelNotation(level, seed), { ...o, bpm: level.bpm, thumb: level.thumb });
  if (!s) throw new Error(`Tutor level ${level.id} has bad notation`); // lessons.test.mjs parses every level
  return s;
}

// ---------- progress (this phone only) ----------
export type LevelBest = { passed: boolean; accuracy: number; speed: number; tries: number };
export type TutorProgress = { v: 1; reached: number; best: Record<string, LevelBest>; weak: MissLog };
export const EMPTY_PROGRESS: TutorProgress = { v: 1, reached: 1, best: {}, weak: EMPTY_MISSES };
const num = (v: unknown, lo: number, hi: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : lo);
export function parseTutorProgress(raw: string | null | undefined): TutorProgress {
  if (!raw) return EMPTY_PROGRESS;
  let p: any;
  try { p = JSON.parse(raw); } catch { return EMPTY_PROGRESS; }
  if (!p || typeof p !== 'object' || Array.isArray(p)) return EMPTY_PROGRESS;
  const best: Record<string, LevelBest> = {};
  if (p.best && typeof p.best === 'object' && !Array.isArray(p.best)) {
    for (const l of LEVELS) {
      const b = p.best[l.id];
      if (!b || typeof b !== 'object') continue;
      best[l.id] = { passed: b.passed === true, accuracy: num(b.accuracy, 0, 100), speed: num(b.speed, 0, 600), tries: num(b.tries, 0, 9999) };
    }
  }
  let weak = EMPTY_MISSES;
  try { weak = parseMisses(JSON.stringify(p.weak ?? null)); } catch { weak = EMPTY_MISSES; }
  return { v: 1, reached: Math.max(1, num(p.reached, 1, LEVELS.length)), best, weak };
}
export const levelOpen = (p: TutorProgress, n: number) => n >= 1 && n <= LEVELS.length && n <= p.reached;
export const currentLevel = (p: TutorProgress) => LEVELS[Math.min(LEVELS.length, Math.max(1, p.reached)) - 1];
export const allPassed = (p: TutorProgress) => LEVELS.every((l) => p.best[l.id]?.passed);

// After a finished try: the best marks are kept, a pass opens the next level, and the notes missed are added to the
// weak list (a note played right with no slip this time comes off it by one).
export function recordTry(p: TutorProgress, level: Level, s: Session, passed: boolean): TutorProgress {
  const r: Results = results(s);
  const old = p.best[level.id] ?? { passed: false, accuracy: 0, speed: 0, tries: 0 };
  const best = {
    ...p.best,
    [level.id]: { passed: old.passed || passed, accuracy: Math.max(old.accuracy, r.accuracy ?? 0), speed: Math.max(old.speed, r.speed ?? 0), tries: Math.min(9999, old.tries + 1) },
  };
  let weak = p.weak;
  for (const [k, st] of Object.entries(s.stats)) {
    const key = Number(k);
    if (st.wrong) for (let i = 0; i < st.wrong; i++) weak = logMiss(weak, key);
    else if (st.right) weak = logFixed(weak, key);
  }
  const reached = passed ? Math.max(p.reached, Math.min(LEVELS.length, level.n + 1)) : p.reached;
  return { v: 1, reached, best, weak };
}

// The practice round: the weak notes saved on this phone that this level (or an earlier one) uses, each repeated
// with a steady neighbour. Null when there is nothing weak to practise.
export function practiceRound(p: TutorProgress, level: Level): Session | null {
  const known = new Set(LEVELS.filter((l) => l.n <= level.n).flatMap((l) => l.keys));
  const weak = missedList(p.weak, 5).notes.map((n) => n.key).filter((k) => known.has(k));
  if (!weak.length) return null;
  const pool = [...known].sort((a, b) => a - b);
  return sessionFromNotation(`${level.id}-practice`, keysToNotation(weakDrill(weak, pool)));
}
// A practice round played right takes each note it got right off the weak list once.
export function recordPractice(p: TutorProgress, s: Session): TutorProgress {
  let weak = p.weak;
  for (const [k, st] of Object.entries(s.stats)) if (st.right && !st.wrong) weak = logFixed(weak, Number(k));
  return { ...p, weak };
}
