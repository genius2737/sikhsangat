// The one month and Sangrand calculation, shared by Home, Hukamnama, Calendar and the Sangrand page. The main calendar is
// Nanakshahi (2003), the one the app's Calendar events already follow; the Bikrami solar date (src/calendar/astro.ts) is
// always given beside it. The Sangrand reading is the pauri of Barah Maha Majh for the main calendar's month
// (src/review/logic.ts pauriRange). Both take the calendar day of the date given (the phone's own day, as the Calendar
// grid does).
import { addDays, buildDays, ymdKey, type Ymd } from '../calendar/astro.ts';
import { nanakshahi } from '../calendar/nanakshahi.ts';
import { dateIn } from '../chrome/dates.ts';
import { MONTHS, MONTHS_GURMUKHI } from './logic.ts';

// `ct` is the screen's translator (src/chrome), plain English without one.
type Words = (en: string, values?: Record<string, string | number>) => string;
const english: Words = (en, v) => en.replace(/\{(\w+)\}/g, (m, k) => String(v?.[k] ?? m));

export type SangrandNow = {
  month: number; // 0 (Chet) to 11 (Phagun), Nanakshahi
  name: string; gurmukhi: string; day: number; year: number; sangrand: Ymd; sangrandKey: string; isToday: boolean;
  bikrami: { day: number; month: number; name: string; year: number; sangrand: Ymd }; // the Bikrami solar date today, and the Bikrami Sangrand of `name`
  lunar: { month: number; adhik: boolean }; // the lunar (tithi) month today, purnimanta naming as the Calendar's Puranmashi, Masya and Panchami
};

// ---- month names that say which calendar they are from ----
// Three calendars name months with the same twelve words, so on one day the Nanakshahi month can be Poh while the
// Bikrami solar month and the lunar month are still Maghar. Every month name the app shows next to a date goes through
// this one helper, so it always carries its calendar: "Poh (Nanakshahi)", "Maghar (Bikrami)", "Maghar (lunar month)".
// The Calendar's generated titles use it too (scripts/calendar/rules.mjs): "Sangrand of Poh (Nanakshahi)",
// "Panchami of Maghar (lunar month)".
export type MonthCalendar = 'nanakshahi' | 'bikrami' | 'lunar';
export const MONTH_LABEL: Record<MonthCalendar, string> = { nanakshahi: '{month} (Nanakshahi)', bikrami: '{month} (Bikrami)', lunar: '{month} (lunar month)' };
// The same words in Gurmukhi, for the Gurmukhi titles of calendar rows (drafts, to be read by a Punjabi speaker:
// docs/NATIVE-CHECK-217.csv has them for the app's Punjabi words too).
const MONTH_LABEL_GURMUKHI: Record<MonthCalendar, string> = { nanakshahi: '{month} (ਨਾਨਕਸ਼ਾਹੀ)', bikrami: '{month} (ਬਿਕ੍ਰਮੀ)', lunar: '{month} (ਚੰਦਰ ਮਹੀਨਾ)' };

// month: 0 (Chet) to 11 (Phagun). adhik: the extra lunar month ("Adhik Jeth"). In Punjabi the month is the Gurmukhi name, in Hindi the Devanagari one.
// DRAFTS, native check needed (24 Dec 2026): the twelve months in Devanagari, for a page in Hindi.
export const MONTHS_HINDI = ['चेत', 'वैसाख', 'जेठ', 'हाड़', 'सावन', 'भादों', 'अस्सू', 'कत्तक', 'मग्घर', 'पोह', 'माघ', 'फग्गण'] as const;
const monthIn = (month: number, lang: string) => (lang === 'pa' ? MONTHS_GURMUKHI : lang === 'hi' ? MONTHS_HINDI : MONTHS)[month];
const ADHIK: Record<string, string> = { pa: 'ਅਧਿਕ ', hi: 'अधिक ' };
export function monthLabel(month: number, cal: MonthCalendar, ct: Words = english, lang = 'en', adhik = false): string {
  const name = `${adhik ? ADHIK[lang] ?? 'Adhik ' : ''}${monthIn(month, lang)}`;
  return ct(MONTH_LABEL[cal], { month: name });
}
// The Gurmukhi form, whatever the app language (for a row's Gurmukhi title).
export const monthLabelGurmukhi = (month: number, cal: MonthCalendar, adhik = false) =>
  MONTH_LABEL_GURMUKHI[cal].replace('{month}', `${adhik ? 'ਅਧਿਕ ' : ''}${MONTHS_GURMUKHI[month]}`);

const civil = (date: Date): Ymd => ({ y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() });

// The Nanakshahi samvat by the SGPC jantri, whose year begins on the Bikrami Sangrand of Chet: 9 Poh 558 on 24 Dec 2026,
// the date Sri Darbar Sahib's own post of that day carries.
const samvat = (d: Ymd, solarMonth: number) => d.y - (d.m < 3 || (d.m === 3 && solarMonth === 11) ? 1469 : 1468);

export function sangrandNow(date: Date = new Date()): SangrandNow {
  const today = civil(date);
  const n = nanakshahi(date), month = n.month - 1;
  const sangrand = addDays(today, -(n.day - 1));
  const [b] = buildDays(today, today);
  // The Bikrami Sangrand of the same month falls within a few days of the Nanakshahi one.
  const same = buildDays(addDays(sangrand, -6), addDays(sangrand, 6)).find((d) => d.solar.month === month && d.solar.day === 1);
  return {
    month, name: n.name, gurmukhi: n.gurmukhi, day: n.day, year: n.year, sangrand, sangrandKey: ymdKey(sangrand), isToday: n.day === 1,
    bikrami: { day: b.solar.day, month: b.solar.month, name: MONTHS[b.solar.month], year: samvat(today, b.solar.month), sangrand: same ? { y: same.y, m: same.m, d: same.d } : sangrand },
    lunar: { month: b.lunar.month, adhik: b.lunar.adhik },
  };
}

// Two calendars are called Nanakshahi: the one of 2003, and the SGPC's own jantri since 2010, whose months follow the
// Bikrami Sangrand. On 24 Dec 2026 they say 11 Poh and 9 Poh, so a date never says only "Nanakshahi".
export const CALENDAR_LABEL = { nanakshahi2003: 'Nanakshahi (2003): {date}', sgpc: 'SGPC jantri (Bikrami): {date}' } as const;
// Which of the two comes first beside a date, on every screen. Waiting for the owner with a granthi (docs/CALENDAR.md).
export const FIRST: keyof typeof CALENDAR_LABEL = 'nanakshahi2003';
export const inOrder = (a2003: string, sgpc: string, first: keyof typeof CALENDAR_LABEL = FIRST) => (first === 'sgpc' ? [sgpc, a2003] : [a2003, sgpc]).join(' · ');

// "Nanakshahi (2003): 11 Poh 558 · SGPC jantri (Bikrami): 9 Poh 558": the line every screen puts beside a date. In Punjabi
// the month names are the Gurmukhi ones already in the app, in Hindi the Devanagari ones; `ct` is the screen's translator (src/chrome), English without one.
export function calendarLine(date: Date = new Date(), ct: Words = english, lang = 'en'): string {
  const s = sangrandNow(date);
  const day = (d: number, month: number, year: number) => ({ date: `${d} ${monthIn(month, lang)} ${year}` });
  return inOrder(ct(CALENDAR_LABEL.nanakshahi2003, day(s.day, s.month, s.year)), ct(CALENDAR_LABEL.sgpc, day(s.bikrami.day, s.bikrami.month, s.bikrami.year)));
}

const dayMonth = (d: Ymd, locale?: string) => dateIn(d, locale);
// Under a Sangrand title: which calendar the day is from, and the other one.
export const sangrandDates = (s: SangrandNow, ct: Words = english, locale?: string) =>
  inOrder(ct(CALENDAR_LABEL.nanakshahi2003, { date: dayMonth(s.sangrand, locale) }), ct(CALENDAR_LABEL.sgpc, { date: dayMonth(s.bikrami.sangrand, locale) }));

// "Poh (Nanakshahi) · Maghar (Bikrami) · Maghar (lunar month)": the month of the day in each of the three calendars,
// under the date on the Calendar screen, so a lunar day such as "Panchami of Maghar (lunar month)" in the Poh of the
// Nanakshahi calendar is plainly not a clash.
export function monthsLine(date: Date = new Date(), ct: Words = english, lang = 'en'): string {
  const s = sangrandNow(date);
  return [monthLabel(s.month, 'nanakshahi', ct, lang), monthLabel(s.bikrami.month, 'bikrami', ct, lang), monthLabel(s.lunar.month, 'lunar', ct, lang, s.lunar.adhik)].join(' · ');
}
