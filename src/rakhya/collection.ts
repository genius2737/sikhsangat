// Sankat Mochan Shabad (feat_rakhya; owner, 29 Dec 2026): the shabads people read for a need, by need and by collection, each with
// how the tradition reads it. The list is src/data/sankat_mochan.json (built from the two published books named on the Credits
// page and checked letter for letter with BaniDB, docs/RAKHYA.md): only numbers, the first line, the need in our own words and the
// way of reading as numbers. Every other word of Gurbani and every meaning is fetched from BaniDB.
// Pure, no React: run by src/rakhya/collection.test.mjs.

import { cleanSpeed } from '../listen/rounds.ts';
import { TITLE } from './logic.ts';

export type Way = {
  x?: number; // times in a sitting
  y?: number; // sittings a day (morning and evening: 2; morning, noon and evening: 3)
  d?: number; // days
  T?: number; // times in all, over those days
  M?: number; // malas (108 each) a day
  w?: number; // the weekday to begin on, 1 = Sunday
  l?: 1; // in the bright half of the month
  e?: number; r?: number; // only on this weekday; r: for so many weeks
  c?: 1; // every day, without an end
  k?: 1; // when it is needed
  h?: 1; // together with Nitnem
  g?: 1; // on the day of Sangrand
  t?: 'amrit' | 'morning' | 'noon' | 'afternoon' | 'evening' | 'night' | 'lastnight' | 'midnight';
  f?: 'east' | 'north' | 'south' | 'sun'; // facing
  u?: 1; // the common practice of today, not from an old gutka: the page says so
  o?: 'flow' | 'water' | 'silent'; // by flowing water; water beside you; without moving the lips
};
export type Entry = { id: string; s: number; ang: number; line: string; n: number; a: [string, number]; k?: [string, number, number]; b?: 1; v?: Way; v0?: number; v1?: number };
// a: the paath of exactly these words, one recording of its own on our server, and its length in seconds; b: a reader whose own pace is brisk (docs/RAKHYA.md, Paath).
// k: a kirtan of exactly this line and nothing else, on our server too: its file, its length and how many times the line is sung in it, evenly.
export const paathUrl = (server: string, r: Pick<Entry, 'a'>) => (server ? `${server}/api/rakhya/paath/${r.a[0]}` : '');
export const lineKirtanUrl = (server: string, r: Pick<Entry, 'k'>) => (server && r.k ? `${server}/api/rakhya/paath/${r.k[0]}` : '');
export type Need = { cat: string; en: string; pa: string; hi: string };

export type SetId = 'p' | 'j' | 'g' | 'm' | 'd' | 'r'; // r: Rakhiya de Shabad, which has a page of its own
export const SETS: { id: SetId; name: string; detail: string }[] = [
  { id: 'p', name: 'Prabh Kai Simran', detail: 'For wealth and for wisdom' },
  { id: 'm', name: 'Sankat Mochan', detail: '105 shabads for the needs of life' },
  { id: 'g', name: 'Gur Shabad Sidhi', detail: 'Shardha Puran Granth, 201 shabads' },
  { id: 'j', name: 'Japji Sahib, pauri by pauri', detail: 'What each pauri is read for' },
  { id: 'd', name: 'Dukh Bhanjani Sahib', detail: '34 shabads of Guru Arjan Dev Ji' },
];
export const CATS: { id: string; name: string; icon: string }[] = [
  { id: 'work', name: 'Job, business and respect', icon: 'business' },
  { id: 'money', name: 'Money and want', icon: 'bag' },
  { id: 'health', name: 'Illness and pain', icon: 'heart' },
  { id: 'home', name: 'Marriage, home and family', icon: 'home' },
  { id: 'children', name: 'Children', icon: 'people' },
  { id: 'protection', name: 'Protection and courage', icon: 'shield-checkmark' },
  { id: 'mind', name: 'Worry and peace of mind', icon: 'moon' },
  { id: 'court', name: 'Court cases and freedom', icon: 'scale' },
  { id: 'wishes', name: 'Wishes and important work', icon: 'star' },
  { id: 'meeting', name: 'Meeting loved ones, lost things', icon: 'person-add' },
  { id: 'spirit', name: 'Learning and inner life', icon: 'school' },
  { id: 'travel', name: 'Travel', icon: 'map' },
  { id: 'farm', name: 'Farming and rain', icon: 'leaf' },
];

export type Collection = { needs: Need[]; rows: Entry[]; byId: Map<string, Entry>; byPassage: Map<string, Entry[]> };
export function collection(raw: { needs: unknown; rows: unknown }): Collection {
  const needs = (raw.needs as string[][]).map(([cat, en, pa, hi]) => ({ cat, en, pa, hi }));
  const rows = raw.rows as Entry[];
  const byPassage = new Map<string, Entry[]>();
  for (const r of rows) byPassage.set(passageOf(r), [...(byPassage.get(passageOf(r)) || []), r]);
  return { needs, rows, byId: new Map(rows.map((r) => [r.id, r])), byPassage };
}

// ---------- one passage, once (owner, 2 Jan 2027: "a lot of redundancy") ----------
// The books share shabads: one passage (the same words, so the same shabad and the same part of it) can be in the list up to four
// times, each time with the need and the way of reading of its own book. Such a row is one WAY of reading the passage. A list that
// mixes the books shows the passage once; its page shows every way. Counts, goals, reminders and hearts stay with the way's own id.
export const passageOf = (r: Pick<Entry, 's' | 'v0' | 'v1'>) => `${r.s}:${r.v0 || ''}:${r.v1 || ''}`;
// Every way of the passage that this id is one of, the ways of one need side by side.
export function waysOf(c: Collection, id: string): Entry[] {
  const r = c.byId.get(id);
  return r ? byNeed(c.byPassage.get(passageOf(r)) || [r]).flatMap((x) => x.ways) : [];
}
// The needs of some rows, each need once, with the rows that are read for it.
export function byNeed(rows: Entry[]): { n: number; ways: Entry[] }[] {
  const out = new Map<number, Entry[]>();
  for (const r of rows) out.set(r.n, [...(out.get(r.n) || []), r]);
  return [...out].map(([n, ways]) => ({ n, ways }));
}
// fit: the ways that belong in this list (of its need, or found by the search); all: every way; more: how many needs beside those of fit.
export type Passage = { key: string; fit: Entry[]; all: Entry[]; more: number };
export function once(c: Collection, rows: Entry[]): Passage[] {
  const fits = new Map<string, Entry[]>();
  for (const r of rows) fits.set(passageOf(r), [...(fits.get(passageOf(r)) || []), r]);
  return [...fits].map(([key, fit]) => {
    const all = c.byPassage.get(key) || fit;
    return { key, fit, all, more: byNeed(all).length - byNeed(fit).length };
  });
}
export const rowsOfNeed = (c: Collection, cat: string) => c.rows.filter((r) => c.needs[r.n].cat === cat);
// The way a list opens, always one of those the list shows it for, so that what was pressed is what opens: the one the person chose, else
// the one they counted last, else the first. The page's line "Other ways of reading" tells what is done in the others.
export function wayToOpen(p: Practice, x: Pick<Passage, 'fit'>): string {
  const ids = x.fit.map((r) => r.id);
  return p.ways.find((id) => ids.includes(id)) || begun(p).find((id) => ids.includes(id)) || x.fit[0].id;
}
export function pickWay(c: Collection, p: Practice, id: string): Practice {
  const ids = waysOf(c, id).map((r) => r.id);
  if (ids.length < 2 || p.ways.includes(id)) return p;
  return { ...p, ways: [...p.ways.filter((x) => !ids.includes(x)), id] };
}
export const setOf = (id: string) => id[0] as SetId;
export const numberOf = (id: string) => Number(id.slice(1));
export const needText = (n: Need, lang: string) => (lang === 'pa' ? n.pa : lang === 'hi' ? n.hi : n.en);

// ---------- how often ----------
export const MALA = 108;
// Times in one sitting, as its reading says; a number given for all the days together is shared out over them.
export function sitting(v?: Way): number {
  if (!v) return 11;
  if (v.M) return v.M * MALA;
  if (v.x) return v.x;
  if (v.T && v.d) return Math.ceil(v.T / v.d);
  return v.T ? MALA : v.k ? 1 : 11;
}
export const dayGoal = (v?: Way) => sitting(v) * (v?.y || 1);
export const daysOf = (v?: Way) => (v?.e ? v.r || 0 : v?.d || (v?.x && v.T ? Math.ceil(v.T / v.x) : 0));

// The way of reading as short lines: [what, how, values]. Each is an English phrase the app has in Punjabi and Hindi.
export type Line = { what: string; how: string; values?: Record<string, string | number>; day?: number };
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIME: Record<NonNullable<Way['t']>, string> = {
  amrit: 'Amritvela, before dawn', morning: 'In the morning', noon: 'At midday', afternoon: 'In the afternoon', evening: 'In the evening',
  night: 'At night', lastnight: 'In the last part of the night', midnight: 'At midnight',
};
const FACE: Record<NonNullable<Way['f']>, string> = { east: 'Facing east', north: 'Facing north', south: 'Facing south', sun: 'Facing the sun' };
const PLACE: Record<NonNullable<Way['o']>, string> = {
  flow: 'Beside flowing water, such as a river, or a well', water: 'With a vessel of water beside you', silent: 'Within, without moving the lips',
};
export function wayLines(v?: Way): Line[] {
  if (!v) return [];
  const out: Line[] = [];
  const num = (n: number) => n.toLocaleString('en-IN');
  if (v.M) out.push({ what: 'How many', how: '{m} malas a day ({n} times)', values: { m: v.M, n: num(v.M * MALA) } });
  else if (v.T && v.d) out.push({ what: 'How many', how: '{total} times in {d} days, about {n} a day', values: { total: num(v.T), d: v.d, n: num(sitting(v)) } });
  else if (v.T && v.x) out.push({ what: 'How many', how: '{total} times in all, {n} a day', values: { total: num(v.T), n: num(v.x) } });
  else if (v.T) out.push({ what: 'How many', how: '{total} times in all', values: { total: num(v.T) } });
  else if (v.x && v.y === 2) out.push({ what: 'How many', how: '{n} times in the morning and {n} in the evening', values: { n: v.x } });
  else if (v.x && v.y === 3) out.push({ what: 'How many', how: '{n} times in the morning, at midday and in the evening', values: { n: v.x } });
  else if (v.x === 1) out.push({ what: 'How many', how: 'Once' });
  else if (v.x) out.push({ what: 'How many', how: '{n} times', values: { n: num(v.x) } });
  if (v.e) out.push(v.r ? { what: 'For how long', how: '{r} weeks, each {day}', values: { r: v.r }, day: v.e } : { what: 'For how long', how: 'Every {day}', day: v.e });
  else if (v.g) out.push({ what: 'For how long', how: 'On the day of Sangrand' });
  else if (v.d === 1 || v.k) out.push({ what: 'For how long', how: 'At the time it is needed' });
  else if (v.d) out.push({ what: 'For how long', how: '{d} days without a break', values: { d: v.d } });
  else if (v.c) out.push({ what: 'For how long', how: 'Every day' });
  if (v.w && v.l) out.push({ what: 'Begin on', how: 'A {day} in the bright half of the month', day: v.w });
  else if (v.w) out.push({ what: 'Begin on', how: '{day}', day: v.w });
  else if (v.l) out.push({ what: 'Begin on', how: 'A day in the bright half of the month' });
  if (v.t) out.push({ what: 'Time', how: TIME[v.t] });
  if (v.h) out.push({ what: 'Time', how: 'Along with your Nitnem' });
  if (v.f) out.push({ what: 'How to sit', how: FACE[v.f] });
  if (v.o) out.push({ what: 'How to sit', how: PLACE[v.o] });
  return out;
}

// ---------- the reminder ----------
export type Remind = { enabled: boolean; hour: number; minute: number; days: number[] };
const HOUR: Record<NonNullable<Way['t']>, number> = { amrit: 4, morning: 6, noon: 12, afternoon: 15, evening: 18, night: 21, lastnight: 3, midnight: 0 };
export const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];
export const firstReminder = (v?: Way): Remind => ({ enabled: false, hour: v?.t ? HOUR[v.t] : 6, minute: 0, days: v?.e ? [v.e] : ALL_DAYS });

// ---------- what the person has done, on this phone only ----------
export type Practice = {
  counts: Record<string, Record<string, number>>; // entry -> day -> times
  goals: Record<string, number>; // entry -> the times a day the person chose
  saved: string[]; // an older version's own list: put into the app's Saved list, then emptied (./saved.ts)
  remind: Record<string, Remind>;
  paathSpeed: number; // of the paath (src/listen/rounds.ts SPEEDS); 0: not chosen yet (paathSpeed below)
  songSpeed: number; // of the kirtan: as it was sung
  ways: string[]; // of a passage with more than one way of reading: the one the person chose (one id for each passage)
};
export const EMPTY: Practice = { counts: {}, goals: {}, saved: [], remind: {}, paathSpeed: 0, songSpeed: 1, ways: [] };
// To begin with a little faster than it was read, not very fast (the owner, 29 Dec 2026); a brisk reading as it is.
export const paathSpeed = (p: Practice, r: Pick<Entry, 'b'>) => p.paathSpeed || (r.b ? 1 : 1.5);
const ID = /^[pjgmdr]\d{1,3}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const int = (v: unknown, lo: number, hi: number) => (typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi ? v : null);
const obj = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
export const MAX_GOAL = 999999999; // no limit anyone would meet (owner, 29 Dec 2026)

export function cleanPractice(raw: string | null | undefined): Practice {
  let p: Record<string, unknown>;
  try { p = obj(JSON.parse(raw || 'null')); } catch { return EMPTY; }
  const out: Practice = { counts: {}, goals: {}, saved: [], remind: {}, paathSpeed: p.paathSpeed ? cleanSpeed(p.paathSpeed) : 0, songSpeed: cleanSpeed(p.songSpeed), ways: [] };
  for (const [id, days] of Object.entries(obj(p.counts))) {
    if (!ID.test(id)) continue;
    const d = Object.entries(obj(days)).filter(([k, n]) => DAY.test(k) && int(n, 1, MAX_GOAL) !== null);
    if (d.length) out.counts[id] = Object.fromEntries(d) as Record<string, number>;
  }
  for (const [id, n] of Object.entries(obj(p.goals))) if (ID.test(id) && int(n, 1, MAX_GOAL) !== null) out.goals[id] = n as number;
  if (Array.isArray(p.saved)) out.saved = [...new Set(p.saved.filter((x): x is string => typeof x === 'string' && ID.test(x)))];
  if (Array.isArray(p.ways)) out.ways = [...new Set(p.ways.filter((x): x is string => typeof x === 'string' && ID.test(x)))];
  for (const [id, r] of Object.entries(obj(p.remind))) {
    const x = obj(r), hour = int(x.hour, 0, 23), minute = int(x.minute, 0, 59);
    const days = Array.isArray(x.days) ? x.days.filter((d): d is number => int(d, 1, 7) !== null) : [];
    if (ID.test(id) && hour !== null && minute !== null && days.length) out.remind[id] = { enabled: x.enabled === true, hour, minute, days };
  }
  return out;
}
// The person's own number as it is typed: nine digits at most. The digits of a Punjabi or Hindi keyboard count too.
export const typedCount = (s: string) => s.replace(/[੦-੯]/g, (c) => String(c.charCodeAt(0) - 0x0a66)).replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 0x0966))
  .replace(/[^0-9]/g, '').slice(0, 9);
export const localDay = (d: Date = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function addCount(p: Practice, id: string, by: number, day = localDay()): Practice {
  const days = p.counts[id] || {}, n = Math.max(0, (days[day] || 0) + by);
  const { [day]: _, ...rest } = days;
  const next = n ? { ...rest, [day]: n } : rest;
  const { [id]: _x, ...others } = p.counts;
  return { ...p, counts: Object.keys(next).length ? { ...others, [id]: next } : others };
}
// Which day of the reading today is: the days already read, and today. A day that was missed is not counted against anyone.
export function dayNumber(p: Practice, id: string, day = localDay()): number {
  return Object.keys(p.counts[id] || {}).filter((d) => d < day).length + 1;
}
// The latest day first; of one day, the one counted last (addCount puts it at the end) before the others.
export const begun = (p: Practice) => Object.keys(p.counts).reverse().sort((a, b) => last(p, b).localeCompare(last(p, a)));
const last = (p: Practice, id: string) => Object.keys(p.counts[id] || {}).sort().pop() || '';

// ---------- search: the need in three languages, the first line, the Ang, the names of the need's tile and of the collection ----------
// Numbers may be typed in Gurmukhi or Devanagari figures. say: a name in the app's language.
const flat = (s: string) => s.replace(/[੦-੯०-९]/g, (d) => String((d.charCodeAt(0) & 15) - 6)).toLowerCase().normalize('NFC').replace(/[॥।,.]/g, ' ').replace(/\s+/g, ' ').trim();
// Everyday words for a need, in the app's three languages: people type "loan" or "exam", and the old gutkas' needs say it otherwise.
const SAID: [RegExp, string][] = [
  [/poverty|money|wealth|income|savings|\bwant\b/i, 'loan debt loans debts salary cash rich ਪੈਸਾ ਪੈਸੇ ਕਰਜ਼ਾ ਕਰਜ਼ ਕਰਜਾ ਤਨਖ਼ਾਹ ਗਰੀਬੀ पैसा पैसे कर्ज कर्ज़ कर्जा क़र्ज़ वेतन गरीबी'],
  [/stud(y|ies)|school|learning|clear and quick mind/i, 'exam exams test results marks education college ਪੜ੍ਹਾਈ ਇਮਤਿਹਾਨ ਪ੍ਰੀਖਿਆ ਸਕੂਲ पढ़ाई परीक्षा इम्तिहान स्कूल'],
  [/mind keeps wandering|unrest|steady mind|worr|peace of mind/i, 'sleep insomnia stress tension anxiety depression ਨੀਂਦ ਟੈਨਸ਼ਨ ਤਣਾਅ ਚਿੰਤਾ नींद टेंशन तनाव चिंता'],
  [/ill(ness)?\b|pain|fever|sickness|disease|unwell|health|trouble of the (eyes|stomach)/i, 'disease sick doctor hospital headache ਬਿਮਾਰੀ ਬੀਮਾਰੀ ਬਿਮਾਰ ਰੋਗ ਦਰਦ ਸਿਹਤ बीमारी बिमारी बीमार रोग दर्द सेहत'],
  [/marriage|wedding|engagement|good (husband|match)/i, 'shaadi shadi vivah rishta ਵਿਆਹ ਸ਼ਾਦੀ ਰਿਸ਼ਤਾ शादी विवाह ब्याह रिश्ता'],
  [/husband and wife|quarrels|harmony/i, 'fight divorce wife family problem ਝਗੜਾ ਲੜਾਈ ਪਤੀ ਪਤਨੀ झगड़ा लड़ाई पति पत्नी'],
  [/\bcase\b|cases|prison|sentence|acquittal/i, 'jail police lawyer bail ਕੇਸ ਮੁਕੱਦਮਾ ਕਚਹਿਰੀ ਜੇਲ੍ਹ केस मुकदमा कचहरी जेल'],
  [/job|promotion|higher post|high post|high position/i, 'naukri employment interview ਨੌਕਰੀ ਕੰਮ नौकरी काम'],
  [/business|trade|profit/i, 'shop company ਕਾਰੋਬਾਰ ਦੁਕਾਨ ਵਪਾਰ कारोबार दुकान व्यापार'],
  [/child|pregnan|son or daughter|birth/i, 'baby kids ਬੱਚਾ ਬੱਚੇ ਔਲਾਦ ਸੰਤਾਨ बच्चा बच्चे औलाद संतान'],
  [/journey|abroad/i, 'travel visa foreign flight ਸਫ਼ਰ ਵਿਦੇਸ਼ ਵੀਜ਼ਾ सफर यात्रा विदेश वीज़ा वीजा'],
  [/fear|spirits|enem|enmity|harm/i, 'afraid scared ghost ਡਰ ਭੂਤ ਦੁਸ਼ਮਣ डर भूत दुश्मन'],
];
export function search(c: Collection, q: string, say: (en: string) => string = (en) => en): Entry[] {
  const words = flat(q).split(' ').filter(Boolean);
  if (!words.length) return [];
  return c.rows.filter((r) => {
    const n = c.needs[r.n], names = [CATS.find((x) => x.id === n.cat)?.name || '', SETS.find((x) => x.id === setOf(r.id))?.name || TITLE];
    const hay = flat([...SAID.filter(([re]) => re.test(n.en)).map(([, w]) => w), n.en, n.pa, n.hi, r.line, 'ang ਅੰਗ अंग', ...names, ...names.map(say)].join(' '));
    return words.every((w) => (/^\d+$/.test(w) ? r.ang === Number(w) : hay.includes(w)));
  });
}
