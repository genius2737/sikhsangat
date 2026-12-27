// Pure helpers for the Gurus screens. No React Native imports, so Node can test them.

import { writtenDate } from '../chrome/dates.ts';

export type Guru = {
  id: string; name: string; years: string; gurgaddi: string; born: string; place: string;
  essence: string; summary: string; teachings: string;
  texts: Record<'essence' | 'summary' | 'teachings', { en: string; pa: string; hi: string }>; // all three, for the Guru's own page
  summaryEn: string; // the English life summary, kept for finding the banis a summary names
};

// The Guru's own place, 1 to 10. The starter rows carry it in their id (g1 to g10), so a Guru hidden or moved in the
// dashboard never makes the ones after count one short; a row added there takes its place in the list.
export function guruNumber(g: { id: string }, list: { id: string }[]): number {
  const n = Number(/^g(\d{1,2})$/.exec(g.id)?.[1]);
  return n >= 1 && n <= 10 ? n : list.findIndex((x) => x.id === g.id) + 1;
}

// Axis of the timeline strip: Guru Nanak Dev Ji's birth to Guru Gobind Singh Ji's passing.
export const TIMELINE = { start: 1469, end: 1708 };

const str = (v: unknown) => (v == null ? '' : String(v).trim());

// Rows come from the admin dashboard (or the bundled seed); anything without an id or name is skipped.
// lang 'pa' or 'hi': the Punjabi or Hindi text of a row where it has one, else its English.
export function toGurus(rows: unknown, lang = 'en'): Guru[] {
  if (!Array.isArray(rows)) return [];
  const out: Guru[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const pick = (k: string) => (lang === 'pa' || lang === 'hi') && str(o[k + (lang === 'pa' ? 'Pa' : 'Hi')]) ? str(o[k + (lang === 'pa' ? 'Pa' : 'Hi')]) : str(o[k]);
    const all = (k: string) => ({ en: str(o[k]), pa: str(o[k + 'Pa']), hi: str(o[k + 'Hi']) });
    const g = {
      id: str(o.id), name: str(o.name), years: str(o.years), gurgaddi: str(o.gurgaddi), born: str(o.born), place: str(o.place),
      essence: pick('essence'), summary: pick('summary'), teachings: pick('teachings'), summaryEn: str(o.summary),
      texts: { essence: all('essence'), summary: all('summary'), teachings: all('teachings') },
    };
    if (!g.id || !g.name || seen.has(g.id)) continue;
    seen.add(g.id);
    out.push(g);
  }
  return out;
}

const fourDigits = (s: string) => (s.match(/\b\d{4}\b/g) || []).map(Number);

// "1469 – 1539" → { born: 1469, died: 1539 }; missing years are null.
export function lifeYears(g: Guru): { born: number | null; died: number | null } {
  const [born = null, died = null] = fourDigits(g.years);
  return { born, died };
}

// Guruship runs from the gurgaddi year (birth for the founder) to the Guru's passing.
export function guruship(g: Guru): { start: number; end: number } | null {
  const { born, died } = lifeYears(g);
  const start = fourDigits(g.gurgaddi)[0] ?? born;
  if (start == null || died == null || died < start) return null;
  return { start, end: died };
}

// A screen's translator (src/chrome); plain English without one.
export type Tr = (en: string, values?: Record<string, string | number>) => string;
export const plain: Tr = (en, v) => en.replace(/\{(\w+)\}/g, (m, k) => (v && k in v ? String(v[k]) : m));

// "April 1469 (approx.)" in the page's language: the day, the month's name and the word "approx.", nothing else.
export function bornText(born: string, tr: Tr = plain, lang = 'en'): string {
  return lang === 'en' ? born : born.replace(/(?:\d{1,2} )?[A-Z][a-z]{2,8} \d{4}/g, (d) => writtenDate(d, lang)).replace('(approx.)', tr('(approx.)')).replace('(approx. date)', tr('(approx. date)'));
}

export function gurushipLabel(g: Guru, tr: Tr = plain): string {
  const p = guruship(g);
  if (!p) return g.gurgaddi;
  const span = p.end - p.start;
  const length = span < 1 ? tr('under a year') : span === 1 ? tr('about 1 year') : tr('about {n} years', { n: span });
  return `${p.start} – ${p.end} (${length})`;
}

// Position on the timeline as fractions 0..1, clamped so admin typos can't draw outside the strip.
export function toFraction(year: number): number {
  const f = (year - TIMELINE.start) / (TIMELINE.end - TIMELINE.start);
  return Math.max(0, Math.min(1, f));
}

// Blank lines in the admin textarea become paragraphs.
export function paragraphs(text: string): string[] {
  return text.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
}

// One teaching per line; list markers typed in the admin are dropped.
export function teachingsList(text: string): string[] {
  return text.split('\n').map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim()).filter(Boolean);
}

// "Guru Nanak Dev Ji", "guru nanak" and "Sri Guru Nanak Dev Ji" all match each other.
const HONORIFICS = new Set(['sri', 'shri', 'dev', 'ji', 'sahib']);
export function nameKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => w && !HONORIFICS.has(w)).join(' ');
}

export function relatedTo<T extends { guru: string }>(g: Guru, sakhis: T[]): T[] {
  const key = nameKey(g.name);
  return key ? sakhis.filter((s) => nameKey(s.guru) === key) : [];
}

export function neighbours(list: Guru[], id: string): { prev: Guru | null; next: Guru | null } {
  const i = list.findIndex((g) => g.id === id);
  if (i < 0) return { prev: null, next: null };
  return { prev: list[i - 1] ?? null, next: list[i + 1] ?? null };
}

// The numbers above the strip, laid out so every one shows (Guru 4, 8 and 9 sit on narrow bands close together).
// Each number is a box `box` px wide centred over its band and kept inside the strip; a box that would come closer
// than `gap` to the last box of a row drops to the next row. The screen passes a box and a row height scaled by the
// person's text size, so large text never makes two numbers touch.
export type LabelSpot = { row: number; left: number };
export function labelLayout(centres: number[], width: number, box = 22, gap = 4): LabelSpot[] {
  const ends: number[] = []; // right edge of the last box in each row
  const room = Math.max(0, width - box);
  return centres.map((x) => {
    const left = Math.max(0, Math.min(room, x - box / 2));
    let row = 0;
    while (ends[row] !== undefined && left < ends[row] + gap) row++;
    ends[row] = left + box;
    return { row, left };
  });
}
// The number's box and row height for the person's text size: type.overline is 13 px on an 18 px line, and rows sit
// a full line apart (plus 2 px), so a number in one row never runs into the one above or below it.
export function labelBox(fontScale: number, line = 18, width = 22): { box: number; rowH: number } {
  const s = Number.isFinite(fontScale) && fontScale > 1 ? fontScale : 1;
  return { box: Math.ceil(width * s), rowH: Math.ceil(line * s) + 2 };
}

// ---------- Gurpurabs and historical Gurdwaras on a Guru's page ----------
// Only what the app already holds: the calendar's own events and the Historical Gurdwaras list, matched by the Guru's
// name. Nothing about the Gurus is written here.

// "Prakash Purab: Guru Arjan Dev Ji" -> its kind ("Prakash Purab") and whose day it is ("Guru Arjan Dev Ji").
// A title without "kind: name" is not a Guru's day (for example "Maghi: Chali Mukte" names no Guru after the colon).
export function eventGuru(title: string): { kind: string; name: string } | null {
  const i = title.indexOf(':');
  if (i <= 0) return null;
  const kind = title.slice(0, i).trim(), name = title.slice(i + 1).trim();
  return kind && name ? { kind, name } : null;
}

// One Guru's name as a key for matching: honorifics dropped, a note in brackets dropped ("Guru Har Rai Sahib Ji (from
// Guru Hargobind Sahib Ji)" is Guru Har Rai's), and spaces ignored so "Harkrishan" / "Har Krishan" and "Hargobind" /
// "Har Gobind" are the same Guru. The ten keys stay apart (guruharrai, guruharkrishan, guruhargobind...). Text that
// names more than one person ("Guru Har Krishan Sahib Ji and Guru Tegh Bahadur Sahib Ji") is nobody's, so a day or a
// place is never put on the wrong Guru's page.
export function guruKey(name: string): string {
  const plain = name.replace(/\([^)]*\)/g, ' ');
  if (namesIn(plain).length !== 1) return '';
  return nameKey(plain).replace(/\s+/g, '');
}

type DatedEvent = { id: string; title: string };
export type GuruDay<E> = { event: E; kind: string; date: Date; past: boolean };

// The Guru's own days from the calendar: one row per kind (Prakash Purab, Gurgaddi, Jyoti Jot, Shaheedi), each at its
// next date on or after `now`. A kind with no date left in the calendar shows its latest date, marked past, so the
// page still says when it was kept. Sorted by date. `occurs(event, from)` is the calendar's own nextOccurrence and
// `dateOf(event)` its date for a one-off event (null for a yearly one), so the dates are the Calendar's.
export function guruDays<E extends DatedEvent>(
  g: Guru, events: E[], now: Date,
  occurs: (e: E, from: Date) => Date | null, dateOf: (e: E) => Date | null,
): GuruDay<E>[] {
  const key = guruKey(g.name);
  if (!key) return [];
  const best = new Map<string, GuruDay<E>>();
  for (const e of events) {
    const m = eventGuru(e.title);
    if (!m || guruKey(m.name) !== key) continue;
    const next = occurs(e, now);
    const row: GuruDay<E> | null = next ? { event: e, kind: m.kind, date: next, past: false }
      : (() => { const d = dateOf(e); return d ? { event: e, kind: m.kind, date: d, past: true } : null; })();
    if (!row) continue;
    const k = m.kind.toLowerCase();
    const have = best.get(k);
    // An upcoming date beats a past one; among upcoming the nearest wins; among past the latest wins.
    if (!have || (have.past && !row.past) || (have.past === row.past && (row.past ? row.date > have.date : row.date < have.date))) best.set(k, row);
  }
  return [...best.values()].sort((a, b) => Number(a.past) - Number(b.past) || (a.past ? b.date.getTime() - a.date.getTime() : a.date.getTime() - b.date.getTime()));
}

// "Guru Ram Das Ji and Guru Arjan Dev Ji" names two Gurus; "Guru Hargobind Sahib Ji, Guru Har Rai Sahib Ji" too.
export function namesIn(text: string): string[] {
  return text.split(/\s*(?:,|&|\band\b)\s*/i).map((s) => s.trim()).filter(Boolean);
}

// The historical Gurdwaras whose Guru field names this Guru, in the list's own order.
export function gurdwarasOf<T extends { guru: string }>(g: Guru, list: T[]): T[] {
  const key = guruKey(g.name);
  return key ? list.filter((p) => namesIn(p.guru.replace(/\([^)]*\)/g, ' ')).some((n) => guruKey(n) === key)) : [];
}

// The other way round: the Gurus a historical Gurdwara names, for the links on its own page.
export const gurusOf = <T extends { guru: string }>(place: T, gurus: Guru[]): Guru[] => gurus.filter((g) => gurdwarasOf(g, [place]).length > 0);

// YYYY-MM-DD in local time, for the Calendar's `date` link.
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
