// Calendar reminders (feat_reminders_fix): the pure part. No React Native imports, so `npm run test:reminders` can load it in Node.
// A reminder follows one calendar event (or is a custom date), fires at a chosen time on the day or 1 day before,
// and may repeat every year. Dates are plain month/day numbers, so nothing here depends on a time zone.
import { type CalEvent, dateInYear, parseDate } from './logic.ts';

export const MAX_REMINDERS = 50;
export const TITLE_MAX = 80;
export const LEADS = [0, 1] as const; // on the day, 1 day before
export type Lead = (typeof LEADS)[number];
export const NATIVE_SLOTS = 3; // how many future firings are scheduled on a phone at once, so a yearly reminder survives a year without opening the app
export const DEFAULT_TIME = { hour: 8, minute: 0 };

export type Reminder = {
  id: string;
  eventId: string | null; // the calendar event it follows; null for a custom date
  title: string;
  month: number;
  day: number;
  year: number | null; // null: every year; a number: that one year only
  hour: number;
  minute: number;
  leadDays: Lead;
  on: boolean;
};

export const yearly = (r: Reminder) => r.year === null;

const clampInt = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
export const cleanTitle = (s: unknown) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, TITLE_MAX) : '');

// One saved row, or null if it cannot be a real reminder. Never trusts what was stored.
export function cleanReminder(v: any): Reminder | null {
  if (!v || typeof v !== 'object') return null;
  const id = typeof v.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v.id) ? v.id : '';
  const title = cleanTitle(v.title);
  const inRange = (x: unknown, min: number, max: number) => (Number.isInteger(x) && (x as number) >= min && (x as number) <= max ? (x as number) : 0);
  const month = inRange(v.month, 1, 12);
  const day = inRange(v.day, 1, 31);
  const year = v.year === null ? null : inRange(v.year, 2000, 2200) || -1;
  if (!id || !title || !month || !day || year === -1) return null;
  if (year !== null && new Date(year, month - 1, day).getMonth() !== month - 1) return null; // 31 April, 30 February ...
  if (year === null && new Date(2024, month - 1, day).getMonth() !== month - 1) return null; // every year: 29 Feb allowed, 30 Feb not
  return {
    id, title, month, day, year,
    eventId: typeof v.eventId === 'string' && v.eventId.length <= 80 ? v.eventId : null,
    hour: clampInt(v.hour, 0, 23, DEFAULT_TIME.hour),
    minute: clampInt(v.minute, 0, 59, DEFAULT_TIME.minute),
    leadDays: v.leadDays === 0 ? 0 : 1,
    on: v.on !== false,
  };
}

export function cleanList(v: unknown): Reminder[] {
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  const out: Reminder[] = [];
  for (const row of v) {
    const r = cleanReminder(row);
    if (r && !seen.has(r.id)) { seen.add(r.id); out.push(r); }
    if (out.length >= MAX_REMINDERS) break;
  }
  return out;
}

export const newId = (now = Date.now(), rand = Math.random()) => `r${now.toString(36)}${Math.floor(rand * 36 ** 4).toString(36)}`;

// ---- Building a reminder ----

export type Draft = { eventId: string | null; title: string; date: string; yearly: boolean; hour: number; minute: number; leadDays: Lead };

// `date` is YYYY-MM-DD (a custom day) or MM-DD. Returns the reminder or the reason it cannot be made.
export function build(d: Draft, now: Date, id = newId()): { reminder: Reminder } | { error: 'title' | 'date' | 'past' } {
  const title = cleanTitle(d.title);
  if (!title) return { error: 'title' };
  const p = parseDate(d.date);
  if (!p) return { error: 'date' };
  let year: number | null = d.yearly ? null : p.year;
  if (!d.yearly && year === null) {
    // No year given: the next time this day comes round.
    const y = [now.getFullYear(), now.getFullYear() + 1, now.getFullYear() + 2, now.getFullYear() + 3, now.getFullYear() + 4].find((yy) => new Date(yy, p.month - 1, p.day).getMonth() === p.month - 1 && new Date(yy, p.month - 1, p.day, 23, 59).getTime() >= now.getTime());
    year = y ?? null;
    if (year === null) return { error: 'date' };
  }
  const r = cleanReminder({ id, eventId: d.eventId, title, month: p.month, day: p.day, year, hour: d.hour, minute: d.minute, leadDays: d.leadDays, on: true });
  if (!r) return { error: 'date' };
  if (!nextFires(r, now, 1).length) return { error: 'past' };
  return { reminder: r };
}

export function draftOf(r: Reminder): Draft {
  const mm = String(r.month).padStart(2, '0'), dd = String(r.day).padStart(2, '0');
  return { eventId: r.eventId, title: r.title, date: r.year === null ? `${mm}-${dd}` : `${r.year}-${mm}-${dd}`, yearly: r.year === null, hour: r.hour, minute: r.minute, leadDays: r.leadDays };
}

// A one-off event (every generated calendar row is for one year) keeps its own year: without it, build() would take
// "the next time this day comes round", which for a 2027 row can be the same day of 2026 (docs/CALENDAR-AUDIT.md, bug 1).
export function draftForEvent(e: CalEvent, _now?: Date): Draft {
  const mmdd = `${String(e.month).padStart(2, '0')}-${String(e.day).padStart(2, '0')}`;
  return { eventId: e.id, title: e.title, date: e.year === null ? mmdd : `${e.year}-${mmdd}`, yearly: e.year === null, hour: DEFAULT_TIME.hour, minute: DEFAULT_TIME.minute, leadDays: 1 };
}

// ---- When it fires ----

export type Fire = { at: Date; date: Date }; // `date` is the day itself; `at` is when the reminder shows

const fireAt = (date: Date, r: Reminder) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - r.leadDays, r.hour, r.minute, 0, 0);

// Firings with from < at <= to, soonest first, at most `limit`.
export function firesBetween(r: Reminder, from: Date, to: Date, limit = NATIVE_SLOTS): Fire[] {
  if (!r.on) return [];
  const out: Fire[] = [];
  // A one-off has its one year, however far ahead; a yearly reminder looks at most 12 years ahead.
  const first = from.getFullYear(), last = r.year !== null ? r.year : Math.min(to.getFullYear() + 1, first + 12);
  for (let y = r.year ?? first; y <= last && out.length < limit; y++) {
    if (r.year !== null && y !== r.year) continue;
    if (r.month === 2 && r.day === 29 && new Date(y, 1, 29).getMonth() !== 1) continue; // no 29 Feb this year
    const date = new Date(y, r.month - 1, r.day);
    const at = fireAt(date, r);
    if (at.getTime() > from.getTime() && at.getTime() <= to.getTime()) out.push({ at, date });
    if (r.year !== null) break;
  }
  return out;
}

// How far ahead the next firings are looked for: 12 years for a yearly reminder; a one-off's own year (it may be later,
// up to 2200, and was refused as "already passed" before: docs/CALENDAR-AUDIT.md, bug 5).
const far = (r: Reminder, now: Date) => new Date(Math.max(now.getFullYear() + 12, (r.year ?? 0) + 1), 11, 31);
export const nextFires = (r: Reminder, now: Date, limit = NATIVE_SLOTS) => firesBetween(r, now, far(r, now), limit);

// ---- When the phone's schedule must be made again ----

// A phone notification is set for one moment, worked out in the time zone the phone had when it was scheduled. After a
// move to another zone, or once notifications are allowed in the phone's settings, every reminder must be scheduled
// again. The key names the zone (and its winter and summer offsets, for an engine without zone names) and the permission;
// it does not change with daylight saving, which the scheduled moments already allow for.
export function scheduleKey(now: Date, permission: string, zone?: string): string {
  let name = zone;
  if (name === undefined) { try { name = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { name = ''; } }
  const y = now.getFullYear();
  return `${name}|${new Date(y, 0, 1).getTimezoneOffset()}|${new Date(y, 6, 1).getTimezoneOffset()}|${permission}`;
}

// ---- Keeping in step with the calendar ----

// A reminder that follows an event takes that event's date and name when the dashboard changes them.
// An event that has gone keeps its last known date, so the reminder is never lost silently.
export function refresh(list: Reminder[], events: CalEvent[]): Reminder[] {
  const byId = new Map(events.map((e) => [e.id, e]));
  return list.map((r) => {
    const e = r.eventId ? byId.get(r.eventId) : undefined;
    if (!e) return r;
    // Only a repeating event can keep a reminder yearly; a one-off event's year wins.
    const year = r.year === null && e.year === null ? null : e.year ?? r.year;
    const next = cleanReminder({ ...r, title: e.title, month: e.month, day: e.day, year });
    return next ?? r;
  });
}

// ---- Words ----

export type Words = { onTheDay: string; dayBefore: string; everyYear: string; once: string; at: string };

export function title(r: Reminder, w: { tomorrow: string; today: string }) {
  return `${r.leadDays === 1 ? w.tomorrow : w.today}: ${r.title}`;
}

export const hhmm = (hour: number, minute: number) => `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

// Fires inside the next minute-and-a-bit for a web page that is open (checked every 15 s).
export const WEB_TICK_MS = 15000;
export const WEB_MISSED_DAYS = 7;
