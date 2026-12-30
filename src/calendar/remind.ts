// Calendar reminders (feat_reminders_fix): the pure part. No React Native imports, so `npm run test:reminders` can load it in Node.
// A reminder follows one calendar event (or is a custom date), fires at a chosen time on the day or 1 day before,
// and may repeat every year. Dates are plain month/day numbers, so nothing here depends on a time zone.
import { type CalEvent, eventTitle, nextOccurrence, parseDate } from './logic.ts';

// What the web page says about reminders while it is closed (RemindersPanel.tsx ReminderNote). push: the last sync with our
// server (remindStore.ts); offer: whether the server sends reminders; allowed: the browser's word on notifications.
//   closed   they come with the page closed          ask       they will, once notifications are allowed
//   blocked  the browser blocks notifications         later     the server was not reached just now
//   open     this browser or this server cannot: only while the page is open        null: not known yet
export type WebNote = 'closed' | 'ask' | 'blocked' | 'later' | 'open' | null;
export function webNoteFor(canPush: boolean, push: string, offer: string, allowed: string): WebNote {
  if (!canPush || push === 'unsupported' || offer === 'no') return 'open';
  if (push === 'on' || (allowed === 'granted' && push !== 'failed')) return 'closed';
  if (offer === 'unknown') return null;
  if (push === 'failed' || offer === 'failed') return 'later';
  return allowed === 'denied' ? 'blocked' : 'ask';
}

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
  // Only for a yearly reminder that follows a calendar day whose rows are for one year each (H12): every date the
  // calendar has for that day (YYYY-MM-DD), and whether the day moves from year to year (a moon or Bikrami day). A moving
  // day rings only on dates the calendar has; a fixed one goes on with the same month and day after them.
  days?: string[];
  moves?: boolean;
};

export const yearly = (r: Reminder) => r.year === null;

const clampInt = (v: unknown, min: number, max: number, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
export const cleanTitle = (s: unknown) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, TITLE_MAX) : '');

const isDays = (v: unknown[]) => v.length > 0 && v.every((d) => typeof d === 'string' && parseDate(d)?.year != null);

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
    ...(year === null && Array.isArray(v.days) && isDays(v.days) ? { days: v.days.slice(0, 40), moves: v.moves === true } : {}),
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

export function draftOf(r: Reminder, now = new Date()): Draft {
  // A yearly reminder with the calendar's own dates is edited at its next one, so switching the yearly choice off keeps that year.
  const next = r.year === null && r.days?.length ? nextFires({ ...r, on: true }, now, 1)[0]?.date : undefined;
  if (next) return { eventId: r.eventId, title: r.title, date: iso(next), yearly: true, hour: r.hour, minute: r.minute, leadDays: r.leadDays };
  const mm = String(r.month).padStart(2, '0'), dd = String(r.day).padStart(2, '0');
  return { eventId: r.eventId, title: r.title, date: r.year === null ? `${mm}-${dd}` : `${r.year}-${mm}-${dd}`, yearly: r.year === null, hour: r.hour, minute: r.minute, leadDays: r.leadDays };
}

// A one-off event (every generated calendar row is for one year) keeps its own year: without it, build() would take
// "the next time this day comes round", which for a 2027 row can be the same day of 2026 (docs/CALENDAR-AUDIT.md, bug 1).
export function draftForEvent(e: CalEvent, _now?: Date): Draft {
  const mmdd = `${String(e.month).padStart(2, '0')}-${String(e.day).padStart(2, '0')}`;
  return { eventId: e.id, title: e.title, date: e.year === null ? mmdd : `${e.year}-${mmdd}`, yearly: e.year === null, hour: DEFAULT_TIME.hour, minute: DEFAULT_TIME.minute, leadDays: 1 };
}

// The name of a reminder as the page shows it: a day of the calendar in the reader's own language, the person's own words as typed.
export const titleIn = (r: { eventId: string | null; title: string }, events: CalEvent[], lang: string): string => {
  const e = r.eventId ? events.find((x) => x.id === r.eventId) : undefined;
  return e ? eventTitle(e, lang) : r.title;
};

// The own date of a reminder, chosen from a day, a month and a year list. Until a year is picked, the next time that day comes
// round is meant; a day the month does not have becomes the month's last one. '' until the day and the month are chosen.
export type DateParts = { day: number | null; month: number | null; year: number | null };
export function partsOf(date: string): DateParts {
  const p = parseDate(date);
  return { day: p?.day ?? null, month: p?.month ?? null, year: p?.year ?? null };
}
export const daysIn = (p: DateParts) => (p.month ? new Date(p.year ?? 2000, p.month, 0).getDate() : 31);
export function dateOf(p: DateParts, now = new Date()): string {
  if (!p.day || !p.month) return '';
  const day = Math.min(p.day, daysIn(p)), today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  let year = p.year ?? now.getFullYear();
  while (!p.year && (new Date(year, p.month - 1, day).getMonth() !== p.month - 1 || new Date(year, p.month - 1, day).getTime() < today)) year++;
  return `${year}-${String(p.month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// ---- When it fires ----

export type Fire = { at: Date; date: Date }; // `date` is the day itself; `at` is when the reminder shows

const fireAt = (date: Date, r: Reminder) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - r.leadDays, r.hour, r.minute, 0, 0);

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Firings with from < at <= to, soonest first, at most `limit`.
export function firesBetween(r: Reminder, from: Date, to: Date, limit = NATIVE_SLOTS): Fire[] {
  if (!r.on) return [];
  const out: Fire[] = [];
  const known = r.year === null ? r.days ?? [] : [];
  const add = (date: Date) => { const at = fireAt(date, r); if (at.getTime() > from.getTime() && at.getTime() <= to.getTime()) out.push({ at, date }); };
  // A one-off has its one year, however far ahead; a yearly reminder looks at most 12 years ahead.
  const first = from.getFullYear(), last = r.year !== null ? r.year : Math.min(to.getFullYear() + 1, first + 12);
  for (let y = r.year ?? first; y <= last && out.length < limit; y++) {
    if (r.year !== null && y !== r.year) continue;
    const mine = known.filter((d) => Number(d.slice(0, 4)) === y);
    if (mine.length) { for (const d of [...mine].sort()) if (out.length < limit) add(new Date(y, Number(d.slice(5, 7)) - 1, Number(d.slice(8)))); continue; }
    if (known.length && r.moves) continue; // a moving day: no date is made up for a year the calendar does not have
    if (r.month === 2 && r.day === 29 && new Date(y, 1, 29).getMonth() !== 1) continue; // no 29 Feb this year
    const date = new Date(y, r.month - 1, r.day);
    add(date);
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

// ---- Choosing a day ----

// The days "Add a reminder" offers: only those still ahead, the next one first, each with the year it falls in (H12: the
// list used to start in the past January and showed no year). Today counts while a reminder on the day could still ring.
// `shown`: a day's name and kind as the page shows them, so a search in Punjabi or Hindi finds them too.
export type Choice = { event: CalEvent; date: Date };
export const MAX_CHOICES = 30;
export function reminderChoices(events: CalEvent[], now: Date, query = '', shown: (e: CalEvent) => string = () => ''): Choice[] {
  const s = query.trim().toLowerCase();
  const out: Choice[] = [];
  for (const e of events) {
    if (s && !e.title.toLowerCase().includes(s) && !e.category.toLowerCase().includes(s) && !e.gurmukhi.includes(s) && !shown(e).toLowerCase().includes(s)) continue;
    const date = nextOccurrence(e, now);
    if (date) out.push({ event: e, date });
  }
  return out.sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, MAX_CHOICES);
}

// ---- Keeping in step with the calendar ----

// Whether the calendar's own note says the day follows the moon or the Bikrami sun, so its date changes from year to year.
export const movesEachYear = (e: Pick<CalEvent, 'note'>) => {
  const rule = /Date rule: ([^\n]*)/.exec(e.note)?.[1] ?? '';
  return !/Nanakshahi/.test(rule) && /tithi|sun and moon|Bikrami/.test(rule);
};

// A reminder that follows an event takes that event's date and name when the dashboard changes them.
// An event that has gone keeps its last known date, so the reminder is never lost silently.
export function refresh(list: Reminder[], events: CalEvent[]): Reminder[] {
  const byId = new Map(events.map((e) => [e.id, e]));
  return list.map((r) => {
    // The day it follows; once that year's row has gone from the calendar, a yearly reminder goes on with the day's other rows.
    const e = r.eventId ? byId.get(r.eventId) ?? (r.year === null ? events.find((x) => x.year !== null && x.title === r.title) : undefined) : undefined;
    if (!e) return r;
    // "Repeat every year" is the person's choice and is kept (H12). The calendar has one row for each year, so a yearly
    // reminder takes the dates of every row with that name; a reminder for one year follows its own row.
    if (r.year === null && e.year !== null) {
      const same = events.filter((x) => x.year !== null && x.title === e.title && x.category === e.category);
      const days = [...new Set(same.map((x) => x.date))].sort();
      return cleanReminder({ ...r, title: e.title, month: e.month, day: e.day, year: null, days, moves: same.some(movesEachYear) }) ?? r;
    }
    const year = r.year === null && e.year === null ? null : e.year ?? r.year;
    const next = cleanReminder({ ...r, title: e.title, month: e.month, day: e.day, year, days: undefined, moves: undefined });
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
