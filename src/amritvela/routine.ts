// Amritvela routine (feat_amritvela_routine): the person's own morning Nitnem, in their order, with an optional simran
// step. Pure rules, no phone modules, so `npm run test:amritvela-routine` can load them in plain node.
//
// A routine is a list of BaniDB bani ids (from src/data/nitnem.ts, nothing else) and a number of simran minutes (0 = no
// simran step), placed before or after the banis. Today's progress is kept per day: where the person stopped, and whether
// the simran step was done. A bani counts as done when it is in the same "Read today" store the Nitnem tab uses
// (src/readerState.ts), so a bani read on its own today is done in the routine too.
import { ARDAS, NITNEM } from '../data/nitnem.ts';
import { baniKey as listedKey, isNitnem } from '../gutkas/logic.ts';

export const ROUTINE_KEY = 'sangat-saathi:amritvela-routine:v1';
export const SIMRAN_MINUTES = [0, 5, 10, 15, 30] as const;
export const MAX_BANIS = 12;

// The banis that can be in a routine: the seven Nitnem banis, and Ardas when the Nitnem tab shows it (feat_nitnem_ardas).
export type RoutineBani = { id: number; title: string; gurmukhi: string; when: string };
export const routineChoices = (ardas: boolean): RoutineBani[] => (ardas ? [...NITNEM, ARDAS] : [...NITNEM]);

// The usual morning five, in the order of src/data/nitnem.ts: Japji, Jaap, Tav Prasad Savaiye, Chaupai, Anand.
export const DEFAULT_BANIS: number[] = NITNEM.filter((b) => b.when === 'Morning').map((b) => b.id);

export type Routine = { banis: number[]; simran: number; simranAt: 'start' | 'end' };
export const DEFAULT_ROUTINE: Routine = { banis: DEFAULT_BANIS, simran: 0, simranAt: 'start' };

// Today's place in the routine. `day` is the phone's own date (yyyy-mm-dd); another day's progress is not used.
export type RoutineProgress = { day: string; at: number; simranDone: boolean; simranSeconds: number };
export type RoutineSaved = { routine: Routine; progress: RoutineProgress | null };

const KNOWN = new Set(routineChoices(true).map((b) => b.id));

// Anything read from storage goes through here. Unknown ids and repeats are dropped; an empty list falls back to the
// usual five, so Start always has something to open.
export function cleanRoutine(v: any): Routine {
  const ids = Array.isArray(v?.banis) ? v.banis.filter((id: unknown) => Number.isInteger(id) && KNOWN.has(id as number)) as number[] : [];
  const banis = [...new Set(ids)].slice(0, MAX_BANIS);
  const simran = (SIMRAN_MINUTES as readonly number[]).includes(v?.simran) ? v.simran : 0;
  return { banis: banis.length ? banis : [...DEFAULT_BANIS], simran, simranAt: v?.simranAt === 'end' ? 'end' : 'start' };
}

export function cleanProgress(v: any): RoutineProgress | null {
  if (!v || typeof v.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v.day)) return null;
  const at = Number.isInteger(v.at) && v.at >= 0 ? v.at : 0;
  const secs = typeof v.simranSeconds === 'number' && Number.isFinite(v.simranSeconds) ? Math.max(0, Math.min(3600, Math.floor(v.simranSeconds))) : 0;
  return { day: v.day, at, simranDone: v.simranDone === true, simranSeconds: secs };
}

export function parseSaved(raw: string | null): RoutineSaved {
  try {
    const v = raw ? JSON.parse(raw) : null;
    return { routine: cleanRoutine(v?.routine), progress: cleanProgress(v?.progress) };
  } catch { return { routine: { ...DEFAULT_ROUTINE, banis: [...DEFAULT_BANIS] }, progress: null }; }
}

export type Step = { kind: 'bani'; id: number } | { kind: 'simran'; minutes: number };

// The steps in the order they are walked: the simran step first or last, when it has minutes.
export function routineSteps(r: Routine): Step[] {
  const banis: Step[] = r.banis.map((id) => ({ kind: 'bani', id }));
  if (!r.simran) return banis;
  const simran: Step = { kind: 'simran', minutes: r.simran };
  return r.simranAt === 'end' ? [...banis, simran] : [simran, ...banis];
}

// The reader key of a bani, the same one the Nitnem tab reads and marks: bani:<id> for the seven daily banis (their own
// reader), and the Gutkas reader's key for Ardas, which the Nitnem tab opens as Gutkas does.
export const baniKey = (id: number) => listedKey(id);
// The seven open in the Nitnem reader; any other bani (Ardas) in the Gutkas reader's text, under that reader's key.
export const inNitnemReader = (id: number) => isNitnem(id);

// Done today: a bani in the "Read today" list of the day (reader keys), the simran step when today's progress says so.
export function stepDone(step: Step, readKeys: readonly string[], progress: RoutineProgress | null, today: string): boolean {
  if (step.kind === 'bani') return readKeys.includes(baniKey(step.id));
  return !!progress && progress.day === today && progress.simranDone;
}

export const doneFlags = (steps: Step[], readKeys: readonly string[], progress: RoutineProgress | null, today: string) =>
  steps.map((s) => stepDone(s, readKeys, progress, today));

// Where Start (or Resume) opens: from today's saved place, the first step not done yet. A step done elsewhere (a bani
// read from the Nitnem tab) is passed over. When every step from that place on is done but one before it was skipped,
// Resume goes back to that one, so "complete" is said only when every step is done today (null). Another day starts
// from the top.
export function resumeAt(done: boolean[], progress: RoutineProgress | null, today: string): number | null {
  if (!done.length) return null;
  const start = progress && progress.day === today ? Math.min(progress.at, done.length - 1) : 0;
  for (let i = start; i < done.length; i++) if (!done[i]) return i;
  for (let i = 0; i < start; i++) if (!done[i]) return i;
  return null;
}

// The step the person last opened today (where they stopped), so the list and the card can say so.
export const stoppedAt = (progress: RoutineProgress | null, today: string, steps: number): number | null =>
  progress && progress.day === today && steps > 0 ? Math.min(progress.at, steps - 1) : null;

// Started today: today's place is saved, or some step is already done.
export const startedToday = (done: boolean[], progress: RoutineProgress | null, today: string) =>
  (!!progress && progress.day === today) || done.some(Boolean);

export const doneCount = (done: boolean[]) => done.filter(Boolean).length;

// Today's progress after opening step `i` (kept so Resume comes back here). Simran seconds carry over within the day.
export function openedStep(progress: RoutineProgress | null, today: string, i: number): RoutineProgress {
  const same = progress && progress.day === today ? progress : null;
  return { day: today, at: Math.max(0, i), simranDone: same?.simranDone ?? false, simranSeconds: same?.simranSeconds ?? 0 };
}

export function simranProgress(progress: RoutineProgress | null, today: string, seconds: number, done: boolean): RoutineProgress {
  const same = progress && progress.day === today ? progress : { day: today, at: 0, simranDone: false, simranSeconds: 0 };
  return { ...same, simranSeconds: Math.max(0, Math.min(3600, Math.floor(seconds))), simranDone: same.simranDone || done };
}

// Read again from the start: today's place goes back to the first step. Read-today marks are not undone, so the walk
// shows each step as already read; it opens every step in turn (see `nextAfter`).
export const restartProgress = (today: string): RoutineProgress => ({ day: today, at: 0, simranDone: false, simranSeconds: 0 });

// The step after `i` (null at the end): the walk goes in order, one after another, whether or not a step was read before.
export const nextAfter = (steps: Step[], i: number): number | null => (i + 1 < steps.length ? i + 1 : null);

// Editing the list.
export function toggleBani(r: Routine, id: number): Routine {
  if (r.banis.includes(id)) return r.banis.length > 1 ? { ...r, banis: r.banis.filter((b) => b !== id) } : r; // never empty
  if (!KNOWN.has(id) || r.banis.length >= MAX_BANIS) return r;
  return { ...r, banis: [...r.banis, id] };
}

export function moveBani(r: Routine, id: number, by: -1 | 1): Routine {
  const i = r.banis.indexOf(id), j = i + by;
  if (i < 0 || j < 0 || j >= r.banis.length) return r;
  const banis = [...r.banis];
  [banis[i], banis[j]] = [banis[j], banis[i]];
  return { ...r, banis };
}

export const isDefault = (r: Routine) => r.simran === 0 && r.banis.join() === DEFAULT_BANIS.join();

// Morning hours, when Home offers the routine: from 2 AM until noon (the phone's own clock).
export const isMorning = (hour: number) => hour >= 2 && hour < 12;

// The minutes as a clock, for the simran step: 9:05.
const pad = (n: number) => String(n).padStart(2, '0');
export const clock = (seconds: number) => `${Math.floor(Math.max(0, seconds) / 60)}:${pad(Math.floor(Math.max(0, seconds) % 60))}`;
