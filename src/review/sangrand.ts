// The one month and Sangrand calculation, shared by Home, Hukamnama, Calendar and the Sangrand page. The main calendar is
// Nanakshahi (2003), the one the app's Calendar events already follow; the Bikrami solar date (src/calendar/astro.ts) is
// always given beside it. The Sangrand reading is the pauri of Barah Maha Majh for the main calendar's month
// (src/review/logic.ts pauriRange). Both take the calendar day of the date given (the phone's own day, as the Calendar
// grid does).
import { addDays, buildDays, ymdKey, type Ymd } from '../calendar/astro.ts';
import { nanakshahi } from '../calendar/nanakshahi.ts';
import { MONTHS, MONTHS_GURMUKHI } from './logic.ts';

export type SangrandNow = {
  month: number; // 0 (Chet) to 11 (Phagun), Nanakshahi
  name: string; gurmukhi: string; day: number; year: number; sangrand: Ymd; sangrandKey: string; isToday: boolean;
  bikrami: { day: number; name: string; sangrand: Ymd }; // the Bikrami date today, and the Bikrami Sangrand of `name`
};

const civil = (date: Date): Ymd => ({ y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() });

export function sangrandNow(date: Date = new Date()): SangrandNow {
  const today = civil(date);
  const n = nanakshahi(date), month = n.month - 1;
  const sangrand = addDays(today, -(n.day - 1));
  const [b] = buildDays(today, today);
  // The Bikrami Sangrand of the same month falls within a few days of the Nanakshahi one.
  const same = buildDays(addDays(sangrand, -6), addDays(sangrand, 6)).find((d) => d.solar.month === month && d.solar.day === 1);
  return {
    month, name: n.name, gurmukhi: n.gurmukhi, day: n.day, year: n.year, sangrand, sangrandKey: ymdKey(sangrand), isToday: n.day === 1,
    bikrami: { day: b.solar.day, name: MONTHS[b.solar.month], sangrand: same ? { y: same.y, m: same.m, d: same.d } : sangrand },
  };
}

// "Nanakshahi 2 Poh 558 (Bikrami: 30 Maghar)": the line every screen puts beside a date. In Punjabi the month names are
// the Gurmukhi ones already in the app; `ct` is the screen's translator (src/chrome), English without one.
type Words = (en: string, values?: Record<string, string | number>) => string;
const english: Words = (en, v) => en.replace(/\{(\w+)\}/g, (m, k) => String(v?.[k] ?? m));
export function calendarLine(date: Date = new Date(), ct: Words = english, lang = 'en'): string {
  const s = sangrandNow(date), pa = lang === 'pa';
  const bikrami = pa ? MONTHS_GURMUKHI[(MONTHS as readonly string[]).indexOf(s.bikrami.name)] : s.bikrami.name;
  return ct('Nanakshahi {date} (Bikrami: {bikrami})', { date: `${s.day} ${pa ? s.gurmukhi : s.name} ${s.year}`, bikrami: `${s.bikrami.day} ${bikrami}` });
}

const dayMonth = (d: Ymd, locale?: string) => new Date(d.y, d.m - 1, d.d).toLocaleDateString(locale, { day: 'numeric', month: 'long' });
// Under a Sangrand title: which calendar the day is from, and the other one.
export const sangrandDates = (s: SangrandNow, ct: Words = english, locale?: string) =>
  ct('Nanakshahi: {a}. Bikrami: {b}.', { a: dayMonth(s.sangrand, locale), b: dayMonth(s.bikrami.sangrand, locale) });
