// Pure date logic for the Sikh occasions calendar. No React, so it can be tested with plain Node.
// Dates are "MM-DD" (every year) or "YYYY-MM-DD" (that year only), always in the phone's local time.
import { AA_GRAPHIC, showOn } from '../theme.ts';
import { chromeText } from '../words/words.ts';
import { localDate, writtenDate } from '../chrome/dates.ts';
import { MONTHS, MONTHS_HINDI } from '../review/logic.ts';

// Same list and order as EVENT_CATEGORIES in backend/server.js.
export const CATEGORIES = ['Gurpurab', 'Historical', 'Shaheedi', 'Bhagat', 'Sangrand', 'Puranmashi', 'Masya', 'Panchami', 'Other'] as const;
export type Category = (typeof CATEGORIES)[number];

// Dot colours, readable on both the cream and the dark background. Always shown with a text label too.
export const CATEGORY_COLOR: Record<Category, string> = {
  Gurpurab: '#9A6B00', // marigold, deep enough to show on cream
  Historical: '#B4533C', // terracotta
  Shaheedi: '#D64550', // crimson
  Bhagat: '#8B72CF', // violet
  Sangrand: '#3E86B8', // blue
  Puranmashi: '#7C8894', // moon silver
  Masya: '#6F808E', // slate
  Panchami: '#728325', // olive
  Other: '#4F8A7B', // deep mint
};

// The dot's colour on the surfaces it sits on (the page, a card and its pressed wash, or the navy header): its own
// colour where that shows at 3:1 (WCAG 1.4.11, a mark that is not text), else the nearest deeper or lighter shade.
// The polish dark cards and the navy header need this; on the cream page and the dark page the colours already show.
export function dotColor(category: Category, surfaces: readonly string[]): string {
  return showOn(CATEGORY_COLOR[category] ?? CATEGORY_COLOR.Other, surfaces, AA_GRAPHIC);
}

// The type filter on the Calendar screen. Each choice is one or more categories; "Monthly" groups the days that
// come every month. A filter that would show nothing is still offered, so the choices never jump around.
export const FILTERS = [
  { key: 'all', label: 'All', cats: [...CATEGORIES] },
  { key: 'gurpurab', label: 'Gurpurab', cats: ['Gurpurab'] },
  { key: 'shaheedi', label: 'Shaheedi', cats: ['Shaheedi'] },
  { key: 'historical', label: 'Historical', cats: ['Historical', 'Other'] },
  { key: 'bhagat', label: 'Bhagat', cats: ['Bhagat'] },
  { key: 'sangrand', label: 'Sangrand', cats: ['Sangrand'] },
  { key: 'puranmashi', label: 'Puranmashi', cats: ['Puranmashi'] },
  { key: 'masya', label: 'Masya', cats: ['Masya'] },
  { key: 'panchami', label: 'Panchami', cats: ['Panchami'] },
] as const satisfies readonly { key: string; label: string; cats: readonly Category[] }[];
export type FilterKey = (typeof FILTERS)[number]['key'];
export function filterEvents(events: CalEvent[], key: FilterKey | string): CalEvent[] {
  const f = FILTERS.find((x) => x.key === key);
  if (!f || f.key === 'all') return events;
  const cats: readonly Category[] = f.cats;
  return events.filter((e) => cats.includes(e.category));
}

export type CalEvent = {
  id: string;
  title: string;
  date: string;
  month: number; // 1-12
  day: number;
  year: number | null; // null repeats every year
  category: Category;
  gurmukhi: string; // the title in Gurmukhi, may be empty
  note: string;
  checked: boolean; // false: the admin has not confirmed this date (starter data)
  needsReview: boolean; // published calendars differ on this day; a granthi should confirm it
};

const DAY_MS = 24 * 60 * 60 * 1000;
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
const daysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate();
const isLeap = (y: number) => daysInMonth(y, 2) === 29;

// Same rules as the server: real calendar dates only; yearly 02-29 is allowed (shown in leap years only).
export function parseDate(s: string): { year: number | null; month: number; day: number } | null {
  const m = /^(?:(\d{4})-)?(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const year = m[1] ? Number(m[1]) : null, month = Number(m[2]), day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1) return null;
  if (day > daysInMonth(year ?? 2000, month)) return null;
  return { year, month, day };
}

// Cleans admin rows. Rows with a bad date, no title or a repeated id are dropped.
export function toEvents(rows: unknown): CalEvent[] {
  if (!Array.isArray(rows)) return [];
  const seen = new Set<string>();
  const out: CalEvent[] = [];
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const id = str(o.id), title = str(o.title), date = str(o.date);
    const p = parseDate(date);
    if (!id || !title || !p || seen.has(id)) continue;
    seen.add(id);
    const cat = str(o.category);
    out.push({
      id, title, date, ...p,
      category: (CATEGORIES as readonly string[]).includes(cat) ? (cat as Category) : 'Other',
      gurmukhi: str(o.gurmukhi),
      note: str(o.note),
      checked: str(o.checked) !== 'no',
      needsReview: str(o.review) === 'needs review',
    });
  }
  return out;
}

// A day named in a link (?date=YYYY-MM-DD): a real date with its year, or null.
export function linkedDay(v: unknown): { year: number; month: number; day: number } | null {
  const p = typeof v === 'string' ? parseDate(v.trim()) : null;
  return p && p.year !== null ? { year: p.year, month: p.month, day: p.day } : null;
}

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// The event's date in `year`, or null if it doesn't happen that year.
export function dateInYear(e: CalEvent, year: number): Date | null {
  if (e.year !== null && e.year !== year) return null;
  if (e.month === 2 && e.day === 29 && !isLeap(year)) return null;
  return new Date(year, e.month - 1, e.day);
}

// First day on or after `from` (by date) that the event falls on, or null for a one-off in the past.
export function nextOccurrence(e: CalEvent, from: Date): Date | null {
  const today = startOfDay(from);
  if (e.year !== null) {
    const d = dateInYear(e, e.year);
    return d && d >= today ? d : null;
  }
  for (let y = today.getFullYear(); y <= today.getFullYear() + 8; y++) {
    const d = dateInYear(e, y);
    if (d && d >= today) return d;
  }
  return null;
}

// Whole days from today to `d` (0 today, 1 tomorrow). Rounded so daylight-saving days still count as one.
export const daysUntil = (d: Date, now: Date) => Math.round((startOfDay(d).getTime() - startOfDay(now).getTime()) / DAY_MS);

// Words handed in by a screen that shows them in the app language (ct from useChrome); English when none is given.
export type Tr = (en: string, values?: Record<string, string | number>) => string;
const plain: Tr = (en, values) => (values ? en.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m)) : en);

export function countdown(days: number, trIn: Tr = plain): string {
  const tr = typeof trIn === 'function' ? trIn : plain; // [..].map(countdown) hands in the index as the second argument
  if (days <= 0) return tr('Today');
  if (days === 1) return tr('Tomorrow');
  return tr('in {n} days', { n: days });
}

export type Occurrence = { event: CalEvent; date: Date; days: number };

// Upcoming events from today, soonest first; same-day events keep the admin's order.
export function upcoming(events: CalEvent[], now: Date, limit = 20): Occurrence[] {
  const out: Occurrence[] = [];
  for (const event of events) {
    const date = nextOccurrence(event, now);
    if (date) out.push({ event, date, days: daysUntil(date, now) });
  }
  return out.sort((a, b) => a.date.getTime() - b.date.getTime()).slice(0, limit);
}

// The Calendar screen's "Next 10" list.
export const NEXT_COUNT = 10;
export const nextEvents = (events: CalEvent[], now: Date) => upcoming(events, now, NEXT_COUNT);

// The next day among the dates the owner has checked. Home's "Next up" has its own rule now (src/home/today.ts homeNextUp).
export const nextUp = (events: CalEvent[], now: Date): Occurrence | undefined => upcoming(events.filter((e) => e.checked), now, 1)[0];
// The next day of all, confirmed or not, for the top of the Calendar (H11): the Chhote Sahibzade's shaheedi or a Prakash
// Purab is not passed over for want of a check; it is shown with dateCaution's words until a granthi confirms the date.
export const nextDay = (events: CalEvent[], now: Date): Occurrence | undefined => upcoming(events, now, 1)[0];
// What is said beside a day that is not confirmed ('' for one that is). English, for ct() of the screen.
export const dateCaution = (e: Pick<CalEvent, 'checked' | 'needsReview'>): '' | 'Day to be confirmed with your Gurdwara' | 'Date to be confirmed' =>
  (e.needsReview ? 'Day to be confirmed with your Gurdwara' : e.checked ? '' : 'Date to be confirmed');
// Owner-only wording that must not reach people, even if it is typed into a note in the dashboard.
export const publicNote = (note: string) => note.replace(/^\s*starter date:?\s*verify before publishing\.?\s*/i, '');

// Events by day of the month (1-31) for a month grid. `month` is 1-12.
export function eventsInMonth(events: CalEvent[], year: number, month: number): Map<number, CalEvent[]> {
  const byDay = new Map<number, CalEvent[]>();
  for (const e of events) {
    if (e.month !== month || !dateInYear(e, year)) continue;
    byDay.set(e.day, [...(byDay.get(e.day) ?? []), e]);
  }
  return byDay;
}

// Whether the calendar has this year's dates (L9). The generated rows are for one year each, so a year with none of them
// has not been added yet, even if a day that comes every year still shows in it. A calendar with only yearly days has no such gap.
export function yearAdded(events: CalEvent[], year: number): boolean {
  const dated = events.filter((e) => e.year !== null);
  return !dated.length || dated.some((e) => e.year === year);
}

// 6 rows of 7 cells (Sunday first); null cells are outside the month.
export function monthGrid(year: number, month: number): (number | null)[] {
  const first = new Date(year, month - 1, 1).getDay();
  const n = daysInMonth(year, month);
  return Array.from({ length: 42 }, (_, i) => (i >= first && i < first + n ? i - first + 1 : null));
}

export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const i = year * 12 + (month - 1) + delta;
  return { year: Math.floor(i / 12), month: (i % 12) + 1 };
}

// ---- Reminders ----

export const REMINDER_HOUR = 8;
export const reminderId = (eventId: string) => `calendar:${eventId}`;

// 8 AM the day before the next occurrence whose reminder time is still ahead.
// An event today (or tomorrow after 8 AM) gets next year's reminder if it repeats.
export function nextReminder(e: CalEvent, now: Date): { at: Date; date: Date } | null {
  let from = startOfDay(now);
  for (let i = 0; i < 10; i++) {
    const date = nextOccurrence(e, from);
    if (!date) return null;
    const at = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1, REMINDER_HOUR, 0, 0, 0);
    if (at.getTime() > now.getTime()) return { at, date };
    from = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  }
  return null;
}

// `w` is reminderWords(lang) (remindStrings.ts) in Punjabi and Hindi, with the event's name as the calendar shows it.
export function reminderText(e: CalEvent, lang = 'en', w?: { tomorrow: string; bodyTomorrow: (t: string) => string }): { title: string; body: string } {
  if (lang !== 'en' && w) return { title: `${w.tomorrow}: ${eventTitle(e, lang)}`, body: w.bodyTomorrow(eventTitle(e, lang)) };
  return { title: `Tomorrow: ${e.title}`, body: e.category === 'Gurpurab' ? `${e.title} is tomorrow.` : `${e.title} is tomorrow. Take a moment to remember.` };
}

// ---- Formatting ----

// Dates follow the app language: Punjabi and Hindi month and day names, and the phone's own way of writing dates in English.
const locale = (lang: string) => (lang === 'en' ? undefined : `${lang}-IN`);
export const formatDate = (d: Date, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'long' }, lang = 'en') =>
  localDate(d, locale(lang), opts as Parameters<typeof localDate>[2]);

export const monthTitle = (year: number, month: number, lang = 'en') =>
  localDate(new Date(year, month - 1, 1), locale(lang), { month: 'long', year: 'numeric' });

// The name an event is shown by: in Punjabi its own Gurmukhi title, where the list has one. In Hindi the list has none: the
// drafts of src/chrome/pageStrings.ts ("src/data/seed/events.json"), with the month's Hindi name in its place. A title of
// the owner's own that has no draft stays as it was written.
const OF_MONTH = new RegExp(`^(Puranmashi|Masya|Panchami|Sangrand) of (Adhik )?(${MONTHS.join('|')}) \\((lunar month|Nanakshahi)\\)$`);
export const eventTitle = (e: Pick<CalEvent, 'title' | 'gurmukhi'>, lang = 'en'): string => {
  if (lang === 'pa' && e.gurmukhi) return e.gurmukhi;
  if (lang !== 'hi') return e.title;
  const m = OF_MONTH.exec(e.title);
  if (!m) return chromeText('hi', e.title);
  return chromeText('hi', `${m[1]} of {month} (${m[4]})`, { month: (m[2] ? 'अधिक ' : '') + MONTHS_HINDI[(MONTHS as readonly string[]).indexOf(m[3])] });
};

export const repeatLabel = (e: CalEvent, tr: Tr = plain) => (e.year === null ? tr('Every year') : tr('{year} only', { year: e.year }));

// Which calendar set an event's day, read from the "Date rule" the generator wrote in its note, with the other calendar's
// day where the note gives one. A row without a rule (the owner's own) says so rather than guessing.
export function calendarOf(note: string, tr: Tr = plain, lang = 'en'): string {
  const rule = /Date rule: ([^\n]*)/.exec(note)?.[1] ?? '';
  const main = /Nanakshahi/.test(rule) ? 'Nanakshahi (2003)'
    : /Bikrami solar/.test(rule) ? 'Bikrami solar calendar'
      : /historical date/i.test(rule) ? 'Historical date (common calendar)'
        : /tithi|sun and moon/.test(rule) ? 'Bikrami lunar calendar'
          : 'Calendar not stated';
  const other = otherDay(note, lang);
  return other ? tr('{main}. Bikrami (SGPC): {date}', { main: tr(main), date: other }) : tr(main);
}
// The day the SGPC jantri gives, where it is another one ('' where it is not): a row of the list says this alone.
export function otherDay(note: string, lang = 'en'): string {
  const other = /Other date: (?:\w{3}, )?(\d{1,2} \w{3,4} \d{4}) in the SGPC jantri/.exec(note)?.[1];
  return other ? writtenDate(other, lang) : '';
}
// A note in two parts: what the day is, and how its date was worked out (from "Date rule:" on; '' in the owner's own notes).
export function noteParts(note: string): [string, string] {
  const at = note.search(/(^|\n)Date rule: /);
  return at < 0 ? [note, ''] : [note.slice(0, at).trim(), note.slice(at).trim()];
}
