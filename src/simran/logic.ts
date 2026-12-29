// Pure Simran helpers: day keys, history, streak, and cleaning saved data.
// No React Native imports, so `node scripts/test-simran.mjs` can run them directly.

export type SimranDays = Record<string, number>; // yyyy-mm-dd (device local date) -> count

export const GOALS = [11, 108, 324, 1008];
export const MIN_GOAL = 1;
export const MAX_GOAL = 100000;
export const NOTE_MAX = 80;

const pad = (n: number) => String(n).padStart(2, '0');

// The device's local calendar date. (toISOString() is UTC, which put early-morning taps in India on the day before.)
export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Local midnight of a day key, or null if the key is not a real yyyy-mm-dd date.
export function parseDayKey(key: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return dayKey(d) === key ? d : null;
}

// The key `delta` calendar days from `key`. Uses the Date constructor so DST days (23 or 25 hours) stay correct.
export function addDays(key: string, delta: number): string {
  const d = parseDayKey(key);
  if (!d) return key;
  return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta));
}

export function goalFor(day: string, goals: Record<string, number>, current: number): number {
  return goals[day] ?? current;
}

export type HistoryDay = { day: string; count: number; goal: number; met: boolean };

// The last `n` days, oldest first, ending with `today`.
export function history(days: SimranDays, goals: Record<string, number>, current: number, today: string, n = 7): HistoryDay[] {
  const out: HistoryDay[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const day = addDays(today, -i);
    const count = days[day] ?? 0;
    const goal = goalFor(day, goals, current);
    out.push({ day, count, goal, met: count >= goal && count > 0 });
  }
  return out;
}

// Consecutive days that reached their goal, ending today. If today has not reached it yet, the streak
// still counts up to yesterday, so it doesn't drop to 0 every morning.
export function streak(days: SimranDays, goals: Record<string, number>, current: number, today: string): number {
  const met = (day: string) => {
    const c = days[day] ?? 0;
    return c > 0 && c >= goalFor(day, goals, current);
  };
  let day = met(today) ? today : addDays(today, -1);
  let n = 0;
  while (met(day) && n < 100000) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

export function clampGoal(n: unknown): number | null {
  const v = typeof n === 'string' ? Number(n.trim()) : n;
  if (typeof v !== 'number' || !Number.isFinite(v)) return null;
  const r = Math.round(v);
  return r >= MIN_GOAL && r <= MAX_GOAL ? r : null;
}

// What was counted this month and since the first day on this phone (owner, 29 Dec 2026: Simran totals).
export function totals(days: SimranDays, today: string): { month: number; all: number } {
  let month = 0, all = 0;
  for (const [k, n] of Object.entries(days)) { all += n; if (k.slice(0, 7) === today.slice(0, 7)) month += n; }
  return { month, all };
}

// Keeps only valid day keys with whole, non-negative counts. Used when loading saved data of any version.
export function cleanDays(raw: unknown, isValue: (v: number) => boolean = (v) => v >= 0): SimranDays {
  const out: SimranDays = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!parseDayKey(k)) continue;
    const n = typeof v === 'string' ? Number(v) : v;
    if (typeof n !== 'number' || !Number.isFinite(n)) continue;
    const r = Math.round(n);
    if (isValue(r)) out[k] = r;
  }
  return out;
}

export const cleanGoals = (raw: unknown) => cleanDays(raw, (v) => clampGoal(v) !== null);

export function cleanNote(raw: unknown): string {
  return typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim().slice(0, NOTE_MAX) : '';
}

// Milliseconds until the next local midnight, so an open Simran screen can roll over to the new day.
export function msToMidnight(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return Math.max(1000, next.getTime() - now.getTime() + 500);
}

// Timed Simran (feat_simran_timer): today's seconds and the chosen goal in minutes, kept on the phone.
export const TIMER_GOALS = [5, 10, 15, 30];
export type SimranTimer = { date: string; seconds: number; goalMin: number };

// Saved data cleaned for `today`: yesterday's time is not carried over, the goal is.
export function cleanTimer(raw: unknown, today: string): SimranTimer {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<SimranTimer>;
  const seconds = r.date === today && typeof r.seconds === 'number' && Number.isFinite(r.seconds) ? Math.min(86400, Math.max(0, Math.floor(r.seconds))) : 0;
  return { date: today, seconds, goalMin: TIMER_GOALS.includes(r.goalMin as number) ? (r.goalMin as number) : TIMER_GOALS[0] };
}

// The time shown: what was counted before, and the stretch running since `started` (null: not running).
export const timerSeconds = (t: SimranTimer, started: number | null, now: number) => t.seconds + (started === null ? 0 : Math.max(0, Math.floor((now - started) / 1000)));

// Another goal while the timer runs. `shown` keeps the seconds from before the running stretch, because that stretch is still
// added on top (M13: it was counted twice). `saved` is what the phone keeps: all of it, in case the app is closed now.
export const timerWithGoal = (t: SimranTimer, goalMin: number, total: number): { shown: SimranTimer; saved: SimranTimer } =>
  ({ shown: { ...t, goalMin }, saved: { ...t, goalMin, seconds: total } });

// 130 -> "2:10"
export const timerClock = (seconds: number): string => `${Math.floor(seconds / 60)}:${pad(seconds % 60)}`;

// ---------- the counter's size ----------
// The lamp picture is 320 x 220. Everything else in the first view (padding, the goal line, the number, "tap to count",
// the line under the count, the progress bar with its line, and the Undo / Add 10 / Reset row) takes about 336 px at
// text size 100%, more with larger text.
export const SKY_RATIO = 220 / 320;
export const SIMRAN_FIXED = 336;
export const SKY_MIN = 120, SKY_MAX = 360;
// The lamp's width so the whole counter fits in `viewport`, the height the screen shows above the mini player (or the
// tab bar when nothing plays): never wider than the screen allows, never smaller than SKY_MIN (a tiny screen scrolls).
export function skyWidth(width: number, viewport: number, fontScale = 1): number {
  const room = viewport - SIMRAN_FIXED * Math.max(1, Number.isFinite(fontScale) ? fontScale : 1);
  return Math.floor(Math.max(SKY_MIN, Math.min(SKY_MAX, width - 40, room / SKY_RATIO)));
}
