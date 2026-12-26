// Harmonium teacher guide (feat_harm_teacher): the tutor's teacher voice. It greets the learner, picks the next lesson
// from the progress and weak notes saved on this phone, says what to practise and why, and gives feedback after each
// round. Fixed rules only: no network, no outside service, no key, nothing leaves the phone. Pure functions, so
// teacher.test.mjs runs them in Node. No Gurbani is in this file: only sargam note names and plain English.
import { missedList, noteName } from '../coach.ts';
import { ON_TIME_PASS } from '../logic.ts';
import type { Results, Verdict } from './engine.ts';
import { allPassed, currentLevel, LEVELS, practiceRound, type Level, type LevelBest, type TutorProgress } from './lessons.ts';

// ---------- the switch ----------
export const TEACHER_FLAG = 'feat_harm_teacher';
// `on` is useContent().on (it takes the name without feat_). The guide lives inside the tutor, so it needs both.
export const teacherOn = (on: (feature: string) => boolean) => on('harmonium') && on('harm_tutor') && on('harm_teacher');

// ---------- what the guide remembers (this phone only) ----------
// Only what the progress does not already hold: what the last round was, so a practice round is not offered twice
// running, and how many rounds have been played with the guide.
export type TeacherMemory = { v: 1; last: 'level' | 'practice' | null; lastLevel: string | null; rounds: number };
export const EMPTY_MEMORY: TeacherMemory = { v: 1, last: null, lastLevel: null, rounds: 0 };
export function parseTeacherMemory(raw: string | null | undefined): TeacherMemory {
  if (!raw) return EMPTY_MEMORY;
  let m: any;
  try { m = JSON.parse(raw); } catch { return EMPTY_MEMORY; }
  if (!m || typeof m !== 'object' || Array.isArray(m)) return EMPTY_MEMORY;
  const last = m.last === 'level' || m.last === 'practice' ? m.last : null;
  const lastLevel = typeof m.lastLevel === 'string' && LEVELS.some((l) => l.id === m.lastLevel) ? m.lastLevel : null;
  const rounds = typeof m.rounds === 'number' && Number.isFinite(m.rounds) ? Math.min(99999, Math.max(0, Math.round(m.rounds))) : 0;
  return { v: 1, last, lastLevel, rounds };
}
export function rememberRound(m: TeacherMemory, level: Level, practice: boolean): TeacherMemory {
  return { v: 1, last: practice ? 'practice' : 'level', lastLevel: level.id, rounds: Math.min(99999, m.rounds + 1) };
}

// ---------- small helpers ----------
const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
const list = (names: string[]) => (names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
// The weak notes saved on this phone that `level` (or an earlier one) uses, most missed first.
export function weakFor(p: TutorProgress, level: Level): { key: number; name: string; count: number }[] {
  const known = new Set(LEVELS.filter((l) => l.n <= level.n).flatMap((l) => l.keys));
  return missedList(p.weak, 5).notes.filter((n) => known.has(n.key)).map((n) => ({ ...n, name: noteName(n.key) }));
}
export const PRACTICE_FIRST_AT = 3; // this many saved misses in all, or a level not passed yet, and practice comes first
export const STUCK_TRIES = 4; // tries at one level without a pass before the guide offers the level before it

// ---------- the greeting ----------
export function timeOfDay(hour: number): string {
  if (hour >= 4 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}
export function greet(p: TutorProgress, m: TeacherMemory, hour: number): string {
  const hello = timeOfDay(hour);
  const passed = LEVELS.filter((l) => p.best[l.id]?.passed).length;
  const tried = Object.keys(p.best).length;
  if (!tried && !m.rounds) return `${hello}. I am your harmonium teacher guide. We start with one note, Sa, and add one note at a time. I will say what to practise and why, and tell you how each round went.`;
  if (allPassed(p)) return `${hello}. Welcome back. You have passed all ${LEVELS.length} levels. Now we keep the notes clean and steady.`;
  const last = m.lastLevel ? LEVELS.find((l) => l.id === m.lastLevel) : null;
  const lastWords = last ? ` Last time you ${m.last === 'practice' ? 'practised your weak notes' : `played level ${last.n}`}.` : '';
  return `${hello}. Welcome back. You have passed ${passed} of ${LEVELS.length} levels.${lastWords}`;
}

// ---------- the next lesson ----------
export type PlanKind = 'start' | 'continue' | 'practice' | 'review' | 'easier';
export type Plan = {
  kind: PlanKind;
  level: Level; // the level to open (for practice: the level whose notes the round uses)
  practice: boolean;
  title: string; // the button: "Start level 1: Your first note: Sa"
  what: string; // what to do now
  why: string; // why this, from the saved marks and weak notes
  how: string[]; // how to practise it
};

function howFor(level: Level): string[] {
  const out = [level.tip];
  if (level.kind === 'new-note') out.push(`Keep your hand still. The new ${level.newKeys.length > 1 ? 'notes are' : 'note is'} ${list(level.newKeys.map(noteName))}: say the name in your head before you press.`);
  if (level.kind === 'pattern') out.push('Play it slowly the first time. Right notes first; the speed comes by itself.');
  if (level.bpm) out.push(`Listen to the four clicks first, then press one note on each click, at ${level.bpm} beats a minute.`);
  else out.push('The tutor waits for every key, so there is no hurry.');
  if (!/bellows/.test(level.tip)) out.push('Keep the bellows moving gently with your left hand.'); // the first level's own tip says it already
  return out;
}

// Why this level, from what is saved for it.
export function levelReason(level: Level, b: LevelBest | undefined): string {
  if (!b || !b.tries) {
    if (level.n === 1) return 'Every note on the harmonium is found from Sa, so Sa comes first.';
    if (level.kind === 'new-note') return `It brings in ${list(level.newKeys.map(noteName))}, next to the notes you already know.`;
    if (level.kind === 'pattern') return 'You know these notes now. This pattern teaches the fingers to move between them without looking.';
    if (level.kind === 'beat') return 'You can find the notes. Now they come on a steady click, as they do in kirtan.';
    return 'This short melody puts together everything from the levels before it.';
  }
  if (b.passed) return `You passed it before with ${b.accuracy}% right. Playing it again keeps it clean.`;
  if (b.accuracy < level.pass.accuracy) return `Your best so far is ${b.accuracy}% right, and it needs ${level.pass.accuracy}%. Slow down: one right note at a time.`;
  if (level.pass.speed && b.speed < level.pass.speed) return `Your notes are right (${b.accuracy}%). Now a little quicker: your best is ${b.speed} notes a minute, and it needs about ${level.pass.speed}.`;
  if (level.pass.beat) return `Your notes are right (${b.accuracy}%). Now keep them on the click: wait for each click, then press.`;
  return `You are close: ${b.tries === 1 ? 'one more try' : 'another try'} should do it.`;
}

export function nextPlan(p: TutorProgress, m: TeacherMemory): Plan {
  const finished = allPassed(p);
  const cur = finished ? LEVELS[LEVELS.length - 1] : currentLevel(p);
  const b = p.best[cur.id];
  const weak = weakFor(p, cur);
  const weakTotal = weak.reduce((a, w) => a + w.count, 0);
  const canPractise = !!practiceRound(p, cur);
  const failedHere = !!b && b.tries > 0 && !b.passed;

  // 1. Stuck on a level, and the round just played was that level: offer the one before as a warm-up. Only straight
  //    after a try at the current level, so the warm-up never comes twice running and the level itself comes back.
  if (!finished && failedHere && b.tries >= STUCK_TRIES && cur.n > 1 && m.last === 'level' && m.lastLevel === cur.id) {
    const prev = LEVELS[cur.n - 2];
    return {
      kind: 'easier', level: prev, practice: false,
      title: `Warm up with level ${prev.n}: ${prev.title}`,
      what: `Play level ${prev.n} once, then come back to level ${cur.n}.`,
      why: `Level ${cur.n} has taken ${b.tries} tries so far. That is normal. A round of the level before it, which you already passed, settles the fingers before you try again.`,
      how: howFor(prev),
    };
  }

  // 2. Weak notes first, when there are enough of them or the level is not passed yet, and the last round was not
  //    already a practice round (so the learner is never sent round and round the same practice).
  if (canPractise && m.last !== 'practice' && (failedHere || weakTotal >= PRACTICE_FIRST_AT)) {
    const names = weak.slice(0, 3).map((w) => `${w.name} (missed ${times(w.count)})`);
    return {
      kind: 'practice', level: cur, practice: true,
      title: 'Practise my weak notes first',
      what: `A short round of only the notes you miss most: ${list(weak.map((w) => w.name))}, each between steady neighbours.`,
      why: `Your saved marks show ${list(names)}. A few minutes on just those notes makes ${finished ? 'every level' : `level ${cur.n}`} easier straight after.`,
      how: ['Press the key that glows. Look at it before you press, not after.', 'Say each note name in your head as you press it.', 'Keep the bellows moving gently with your left hand.'],
    };
  }

  // 3. Every level passed: play again the level with the lowest best mark.
  if (finished) {
    const low = [...LEVELS].sort((a, z) => (p.best[a.id]?.accuracy ?? 0) - (p.best[z.id]?.accuracy ?? 0) || z.n - a.n)[0];
    const lb = p.best[low.id];
    return {
      kind: 'review', level: low, practice: false,
      title: `Play level ${low.n} again: ${low.title}`,
      what: `Play level ${low.n} again and aim for every note right.`,
      why: `All levels are passed. Level ${low.n} has your lowest best mark (${lb?.accuracy ?? 0}% right), so it gains the most from another round.`,
      how: howFor(low),
    };
  }

  // 4. The current level.
  return {
    kind: b && b.tries ? 'continue' : 'start', level: cur, practice: false,
    title: `${b && b.tries ? 'Try' : 'Start'} level ${cur.n}: ${cur.title}`,
    what: cur.goal,
    why: levelReason(cur, b),
    how: howFor(cur),
  };
}

// ---------- after a round ----------
export type RoundInput = {
  level: Level;
  practice: boolean;
  r: Results;
  verdict: Verdict | null; // null for a practice round
  before: LevelBest | undefined; // the level's best marks before this round
  weakBefore: number; // practice rounds: how many weak notes the round was made of
};
export type RoundFeedback = { headline: string; good: string[]; work: string[] };

export function roundFeedback(x: RoundInput): RoundFeedback {
  const { level, r, before } = x;
  const acc = r.accuracy ?? 0;
  const good: string[] = [];
  const work: string[] = [];

  if (r.slips === 0 && r.notes > 0) good.push('Every note right, first time.');
  else if (!x.practice && acc >= level.pass.accuracy) good.push(`${acc}% right: above the ${level.pass.accuracy}% this level needs.`);
  if (before && before.tries > 0 && acc > before.accuracy) good.push(`That is better than your best of ${before.accuracy}% right.`);
  if (!x.practice && level.pass.speed && r.speed != null && r.speed >= level.pass.speed) good.push(`A good pace: ${r.speed} notes a minute.`);
  if (r.onTime != null && r.onTime >= ON_TIME_PASS) good.push(`You stayed with the clicks: ${Math.round(r.onTime * 100)}% of notes on the beat.`);

  const missed = r.weak.filter((w) => w.wrong > 0);
  const slow = r.weak.filter((w) => w.why === 'slow');
  if (missed.length) work.push(`${list(missed.map((w) => `${w.name} (missed ${times(w.wrong)})`))}: look at the glowing key and say its name before you press.`);
  if (slow.length) work.push(`${list(slow.map((w) => w.name))} came slowly. Rest a finger over ${slow.length === 1 ? 'it' : 'them'} before ${slow.length === 1 ? 'it is' : 'they are'} due.`);
  if (!x.practice && level.pass.speed && (r.speed ?? 0) < level.pass.speed && acc >= level.pass.accuracy) work.push(`Next time a little quicker: about ${level.pass.speed} notes a minute.`);
  if (r.onTime != null && r.onTime < ON_TIME_PASS) work.push('Some notes came before or after the click. Count the clicks quietly and press on each one.');
  if (!x.practice && acc < level.pass.accuracy) work.push(`Go slower to get more notes right: ${level.pass.accuracy}% is needed, you had ${acc}%.`);

  let headline: string;
  if (x.practice) {
    headline = r.slips === 0 ? 'Well practised. Those notes are steadier now.' : 'Good practice. The notes you still missed stay on your list for next time.';
    if (!good.length && r.slips === 0) good.push('Every weak note played right.');
  } else if (x.verdict?.passed) {
    headline = before?.passed ? `Level ${level.n} again, and still passed.` : `Well done: level ${level.n} passed.`;
  } else {
    headline = before && before.tries > 0 && acc > before.accuracy ? 'Not passed yet, but better than before.' : 'Not passed yet. That is how learning goes: one more round.';
  }
  if (!good.length) good.push(r.notes > 0 ? `You played ${r.notes} ${r.notes === 1 ? 'note' : 'notes'} through to the end.` : 'You started the round.');
  if (!work.length) work.push('Nothing to fix. Keep the same calm pace.');
  return { headline, good, work };
}
