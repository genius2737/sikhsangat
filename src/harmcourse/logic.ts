// The 30-day harmonium course (feat_harm_course): the rules. Pure functions, no React, so logic.test.mjs runs them in Node.
// Progress is one small record on the phone only. A day opens only when the day before it is finished.
import { DAYS, type Day, type L3, type Tool } from './days.ts';
import { linePieceId, wholePieceId, type ShabadLesson } from '../harmonium/shabads.ts';

export const COURSE_DAYS = DAYS.length;
export const HARM_COURSE_KEY = 'sangat-saathi:harmcourse:v1';

export type CourseProgress = { v: 1; done: Record<number, string> }; // day number -> the date it was finished (YYYY-MM-DD)
export const EMPTY_COURSE: CourseProgress = { v: 1, done: {} };
export type DayStatus = 'done' | 'today' | 'locked';

// Damaged or old saved data is cleaned, never thrown. Only an unbroken run from day 1 is kept: a day cannot be done
// while an earlier one is not.
export function parseCourse(raw: string | null | undefined): CourseProgress {
  let o: any = null;
  try { o = raw ? JSON.parse(raw) : null; } catch { o = null; }
  const src = o && typeof o === 'object' && o.done && typeof o.done === 'object' ? o.done : {};
  const done: Record<number, string> = {};
  for (let n = 1; n <= COURSE_DAYS; n++) {
    const d = src[n];
    if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) break;
    done[n] = d;
  }
  return { v: 1, done };
}

export const daysDone = (p: CourseProgress) => Object.keys(p.done).length;
export const courseFinished = (p: CourseProgress) => daysDone(p) >= COURSE_DAYS;
/** The day to do next: the first one not finished. null when all thirty are done. */
export const todayDay = (p: CourseProgress): number | null => (courseFinished(p) ? null : daysDone(p) + 1);
export function dayStatus(p: CourseProgress, n: number): DayStatus {
  if (p.done[n]) return 'done';
  return n === todayDay(p) ? 'today' : 'locked';
}
export const dayOpen = (p: CourseProgress, n: number) => dayStatus(p, n) !== 'locked';
export const dayOf = (n: number): Day | null => DAYS.find((d) => d.n === n) ?? null;
export const checkpoints = () => DAYS.filter((d) => d.checkpoint);

// ---------- pieces: which exercise or shabad line each day asks for ----------
export type ResolvedPiece = { id: string; from: 'exercise' | 'shabad' | 'fallback'; shabadId?: string };

/** The shabads that have a tune guide on this phone, in a fixed order, so "the first shabad" is the same every time. */
export const orderShabads = (lessons: ShabadLesson[]): ShabadLesson[] =>
  [...lessons].filter((l) => l.lines.some((x) => x.notation)).sort((a, b) => (a.shabad - b.shabad) || a.id.localeCompare(b.id));

export function resolvePieces(day: Day, shabads: ShabadLesson[]): ResolvedPiece[] {
  const ordered = orderShabads(shabads);
  return day.pieces.map((ref): ResolvedPiece => {
    if (ref.kind === 'piece') return { id: ref.id, from: 'exercise' };
    const l = ordered[ref.slot];
    if (!l) return { id: ref.fallback, from: 'fallback' };
    if (ref.part === 'all') return { id: wholePieceId(l.id), from: 'shabad', shabadId: l.id };
    const withNotes = l.lines.map((x, i) => ({ i, ok: !!x.notation })).filter((x) => x.ok);
    const pick = ref.part === 'second' ? withNotes[1] ?? withNotes[0] : withNotes[0];
    return { id: linePieceId(l.id, pick.i + 1), from: 'shabad', shabadId: l.id };
  });
}
/** A day needs its pieces passed, if it has any; a day with none (reading, bellows, loud and soft) is finished by the learner. */
export const needsPieces = (day: Day) => day.pieces.length > 0;
export const piecesLeft = (resolved: ResolvedPiece[], passedIds: ReadonlySet<string>) => resolved.filter((p) => !passedIds.has(p.id));
export const canFinish = (day: Day, resolved: ResolvedPiece[], passedIds: ReadonlySet<string>) => !needsPieces(day) || piecesLeft(resolved, passedIds).length === 0;

/** Finishes day n and saves today's date. Nothing changes for a locked day, a finished day or a day whose pieces are not passed. */
export function finishDay(p: CourseProgress, n: number, today: string, can: boolean): CourseProgress {
  if (!can || dayStatus(p, n) !== 'today') return p;
  return { v: 1, done: { ...p.done, [n]: today } };
}

// ---------- the tools a day points to ----------
// Other workers build exercise screens at their own routes. A tool uses the preferred route only once that screen exists in
// this app (listed in AVAILABLE_ROUTES, which the test keeps equal to the files in app/); otherwise the screen that
// exists today stands in, so a link is never dead.
export const FALLBACK_ROUTE = '/harmonium/instrument';
export const TOOL_ROUTES: Record<Tool, { preferred: string; fallback: string }> = {
  instrument: { preferred: '/harmonium/instrument', fallback: FALLBACK_ROUTE },
  bellows: { preferred: '/harmonium/bellows', fallback: FALLBACK_ROUTE },
  dynamics: { preferred: '/harmonium/dynamics', fallback: FALLBACK_ROUTE },
  rhythm: { preferred: '/harmonium/rhythm', fallback: FALLBACK_ROUTE },
  drone: { preferred: '/harmonium/drone', fallback: FALLBACK_ROUTE },
};
export const AVAILABLE_ROUTES: readonly string[] = ['/harmonium/instrument', '/harmonium/drone'];
export const toolRoute = (tool: Tool, available: readonly string[] = AVAILABLE_ROUTES) => {
  const r = TOOL_ROUTES[tool];
  return available.includes(r.preferred) ? r.preferred : r.fallback;
};
export const pieceRoute = (id: string) => `/harmonium/play?id=${encodeURIComponent(id)}`;
export const shabadRoute = (shabadId: string) => `/harmonium/shabad?id=${encodeURIComponent(shabadId)}`;

// ---------- words ----------
export type Lang = 'en' | 'pa' | 'hi';
/** The text in the learner's language; English when it is off or has no text for that language. */
export const pick = (x: L3, lang: Lang, enabled = true): string => (enabled && lang !== 'en' && x[lang] ? x[lang] : x.en);
