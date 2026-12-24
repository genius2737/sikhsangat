// Tests for the Sikh calendar date calculation: src/calendar/astro.ts and scripts/calendar/rules.mjs.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/calendar/astro.test.mjs (Node 22.18+)
//
// The expected days are what published Punjabi jantris (SGPC calendar as printed by punjabdata.com and dekho-ji.com,
// checked November 2026) show, kept in scripts/calendar/jantri.mjs. They are used only to test our own calculation and
// to mark the rows they confirm as checked; the app's calendar is made by the code, never from these lists.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A from './astro.ts';
import { EVENTS, generate } from '../../scripts/calendar/rules.mjs';
import { LUNAR_DAYS, MONTHLY as JANTRI, SGPC_DAYS, WHOLE_YEARS } from '../../scripts/calendar/jantri.mjs';
import { parseDate, toEvents } from './logic.ts';
import { CALENDAR_LABEL, MONTHS_HINDI, MONTH_LABEL, calendarLine, inOrder, monthLabel, sangrandDates, sangrandNow } from '../review/sangrand.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const jd = (iso) => A.jdFromMs(Date.parse(iso));
const minutes = (a, b) => Math.abs(a - b) * 1440;
const md = (list) => list.map((d) => d.key.slice(5)).join(' ');

const days = A.buildDays({ y: 2025, m: 7, d: 1 }, { y: 2028, m: 6, d: 30 });
const year = (y) => days.filter((d) => d.y === y);
const firstOf = (want) => (d, i, all) => (d.tithi === want && !(all[i - 1] && all[i - 1].tithi === want)) || d.skipped.includes(want);

test('new and full moons agree with known times to within 5 minutes', () => {
  const known = [['2024-04-08T18:21Z', 0], ['2025-03-14T06:55Z', 180], ['2026-01-18T19:52Z', 0], ['2026-11-24T14:53Z', 180], ['2027-08-02T10:05Z', 0]];
  for (const [iso, angle] of known) {
    const got = A.nextElongation(angle, jd(iso) - 3);
    assert.ok(minutes(got, jd(iso)) < 5, `${iso}: got ${new Date(A.msFromJd(got)).toISOString()}`);
  }
});
test('sunrise in Amritsar is in the right place across the year', () => {
  const at = (y, m, d) => A.istTime(A.sunrise({ y, m, d })).slice(11, 16);
  assert.match(at(2026, 6, 21), /^05:2[0-9]$/);
  assert.match(at(2026, 12, 21), /^07:2[0-9]$/);
  assert.match(at(2026, 3, 20), /^06:3[0-9]$/);
  assert.ok(A.sunset({ y: 2026, m: 6, d: 21 }) - A.sunrise({ y: 2026, m: 6, d: 21 }) > 14 / 24, 'long summer day');
});
test('days are India dates: a moment late in the UTC evening is the next day in India', () => {
  assert.deepEqual(A.istDateOf(jd('2026-01-18T19:52Z')), { y: 2026, m: 1, d: 19 });
  assert.deepEqual(A.istDateOf(jd('2026-01-18T18:29Z')), { y: 2026, m: 1, d: 18 });
  assert.equal(A.ymdKey(A.addDays({ y: 2027, m: 12, d: 31 }, 1)), '2028-01-01');
});
// The jantri days of one kind in one year, and ours: the whole year where the jantri was read for the whole year,
// otherwise as many of our first days as the jantri lists.
const jantriYear = (kind, y) => JANTRI[kind].filter((k) => k.startsWith(`${y}-`));
const ours = (list, kind, y) => { const keys = list.map((d) => d.key); return WHOLE_YEARS.includes(y) ? keys : keys.slice(0, jantriYear(kind, y).length); };
test('Sangrand (Bikrami solar month) matches the jantris for 2026 and early 2027', () => {
  assert.equal(md(year(2026).filter((d) => d.solar.day === 1)), '01-14 02-12 03-14 04-14 05-15 06-15 07-16 08-17 09-17 10-17 11-16 12-16');
  assert.deepEqual(year(2026).filter((d) => d.solar.day === 1).map((d) => A.MONTHS[d.solar.month]), ['Magh', 'Phagun', 'Chet', 'Vaisakh', 'Jeth', 'Harh', 'Sawan', 'Bhadon', 'Assu', 'Katak', 'Maghar', 'Poh']);
  for (const y of [2026, 2027]) assert.deepEqual(ours(year(y).filter((d) => d.solar.day === 1), 'Sangrand', y), jantriYear('Sangrand', y), `Sangrand ${y}`);
  assert.equal(jantriYear('Sangrand', 2027).length, 3);
});
test('Puranmashi, Masya and Panchami match the jantris for 2026 (and early 2027)', () => {
  for (const [kind, t] of [['Puranmashi', 15], ['Masya', 30], ['Panchami', 5]]) for (const y of [2026, 2027]) {
    const yd = year(y);
    assert.deepEqual(ours(yd.filter((d, i) => firstOf(t)(d, i, yd)), kind, y), jantriYear(kind, y), `${kind} ${y}`);
  }
  assert.equal(md(year(2026).filter((d, i, all) => firstOf(5)(d, i, all))), '01-23 02-22 03-23 04-21 05-21 06-19 07-18 08-17 09-16 10-15 11-14 12-14');
  assert.deepEqual(jantriYear('Puranmashi', 2027), ['2027-01-22', '2027-02-20'], 'Magh Puranmashi 2027 is a skipped (kshaya) tithi, still found');
});
test('lunar months: purnimanta names and the extra (adhik) Jeth of 2026', () => {
  const at = (k) => days.find((d) => d.key === k).lunar;
  assert.deepEqual(at('2026-03-04'), { month: A.monthIndex('Chet'), adhik: false, paksh: 'vadi', tithi: 1 }, 'Hola Mohalla: the day after Holi is Chet vadi 1');
  assert.equal(at('2026-05-31').adhik, true, 'Puranmashi of 31 May 2026 is in Adhik Jeth');
  assert.equal(at('2026-06-08').adhik, true);
  assert.equal(at('2026-05-10').adhik, false, 'the dark half before the adhik month is the regular Jeth');
  assert.equal(at('2026-06-29').adhik, false);
  assert.equal(A.MONTHS[at('2026-11-24').month], 'Katak');
  assert.equal(A.findLunar(days, A.monthIndex('Katak'), 'sudi', 15).map((d) => d.key).filter((k) => k >= '2026').join(), '2026-11-24,2027-11-14');
});
test('Nanakshahi (2003) months are fixed', () => {
  assert.equal(A.ymdKey(A.nanakshahiDate(A.monthIndex('Chet'), 1, 2026)), '2026-03-14');
  assert.equal(A.ymdKey(A.nanakshahiDate(A.monthIndex('Poh'), 23, 2026)), '2027-01-05', '23 Poh of the year that starts in March 2026');
  assert.equal(A.ymdKey(A.nanakshahiDate(A.monthIndex('Magh'), 19, 2027)), '2027-01-31');
});

const rows = generate([2026, 2027]);
const row = (id) => rows.find((r) => r.id === id);
const other = (id) => (/Other date: \w+, (\d+ \w+ \d{4})/.exec(row(id).note) || [])[1];

test('lunar Gurpurab days match the jantris (2026, and 2027 where published)', () => {
  assert.equal(Object.keys(LUNAR_DAYS).length, 9);
  for (const [id, date] of Object.entries(LUNAR_DAYS)) assert.equal(row(id).date, date, id);
  assert.equal(row('c26-bandi-chhor').date, '2026-11-08', 'Diwali evening, the day before Masya at sunrise');
});
// "12 Sept 2026", as the notes write a date.
const noteDay = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
test('the SGPC date named in each note matches the 2026 jantri', () => {
  assert.equal(Object.keys(SGPC_DAYS).length, 31);
  for (const [id, date] of Object.entries(SGPC_DAYS)) assert.equal(other(id), noteDay(date), id);
  // Same day in both calendars, so no "other date" and no review flag.
  for (const id of ['c26-g7-prakash', 'c26-g2-prakash', 'c26-vaisakhi']) { assert.equal(other(id), undefined, id); assert.equal(row(id).review, '', id); }
});
test('fixed days follow the 2003 Nanakshahi calendar', () => {
  for (const [id, date] of [['c27-g10-prakash', '2027-01-05'], ['c26-g10-prakash', '2026-01-05'], ['c26-g5-shaheedi', '2026-06-16'], ['c26-g9-shaheedi', '2026-11-24'],
    ['c26-g4-prakash', '2026-10-09'], ['c26-vaisakhi', '2026-04-14'], ['c26-chhote-sahibzade', '2026-12-26'], ['c26-sangrand-01', '2026-03-14'], ['c27-sangrand-11', '2027-01-13']]) assert.equal(row(id).date, date, id);
});
// What the jantri in the repo says about a row: the day it gives for it, or undefined when it does not cover the row.
const jantriDay = (r) => {
  if (LUNAR_DAYS[r.id] || SGPC_DAYS[r.id]) return LUNAR_DAYS[r.id] === r.date || SGPC_DAYS[r.id] === r.date ? r.date : 'another day';
  if (r.category === 'Sangrand') { const b = sangrandNow(new Date(r.date + 'T12:00:00')).bikrami.sangrand; return JANTRI.Sangrand.includes(A.ymdKey(b)) ? r.date : undefined; }
  if (JANTRI[r.category]) return JANTRI[r.category].includes(r.date) ? r.date : undefined;
  return undefined;
};
test('every row is a valid dashboard event: unique short ids, Gurmukhi title, review marked where calendars really differ', () => {
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
  for (const r of rows) {
    assert.match(r.id, /^[A-Za-z0-9_-]{1,40}$/, r.id);
    assert.ok(parseDate(r.date) && r.title && /[਀-੿]/.test(r.gurmukhi), r.id);
    assert.equal(r.review === 'needs review', /Needs review:/.test(r.note), r.id);
    // A Gurpurab or other fixed day on two different days is a real choice for the sangat; a Sangrand is not (the two
    // calendars' months start on different days by design, and the note names both).
    if (/Other date:/.test(r.note)) assert.equal(r.review, r.category === 'Sangrand' ? '' : 'needs review', r.id);
    // Checked only when the jantri kept in the repo gives this same day and nothing about the row needs review; every
    // other row stays "Date to be verified" for the owner (audit H3).
    assert.equal(r.checked, !r.review && jantriDay(r) === r.date ? 'yes' : 'no', r.id);
    assert.equal(r.checked === 'yes', /^Checked: the published SGPC jantri/m.test(r.note), r.id);
  }
  // Every day the jantri lists is a checked row, unless a real review holds it back.
  for (const kind of ['Puranmashi', 'Masya', 'Panchami']) for (const d of JANTRI[kind]) {
    const r = rows.find((x) => x.category === kind && x.date === d);
    assert.ok(r && (r.checked === 'yes' || r.review), `${kind} ${d}`);
  }
  assert.ok(rows.every((r) => !(r.checked === 'yes' && r.review)), 'a checked row has nothing left to review');
  assert.equal(rows.filter((r) => r.category === 'Sangrand' && r.checked === 'yes').length, 15, 'all of 2026 and the first three of 2027');
  assert.ok(rows.filter((r) => r.category === 'Gurpurab' && r.review).length > 40, 'Gurpurabs the repo cannot settle keep their review');
  assert.equal(toEvents(rows).length, rows.length);
  // Each listed event happens once a year (every rule here falls once per Gregorian year in 2026 and 2027).
  for (const e of EVENTS) for (const y of ['26', '27']) assert.ok(row(`c${y}-${e.key}`) && !row(`c${y}-${e.key}-2`), `${e.key} 20${y}`);
  for (const cat of ['Sangrand', 'Puranmashi', 'Masya', 'Panchami']) assert.ok(rows.filter((r) => r.category === cat && r.date.startsWith('2026')).length >= 12, cat);
});
test('every Sangrand row is named with the month the app shows for that day (one helper for card, calendar and titles)', () => {
  const seed = JSON.parse(readFileSync(new URL('../data/seed/events.json', import.meta.url), 'utf8'));
  const sangrands = seed.filter((r) => r.category === 'Sangrand');
  assert.equal(sangrands.length, 24);
  for (const r of sangrands) {
    const s = sangrandNow(new Date(r.date + 'T12:00:00'));
    assert.ok(s.isToday, `${r.id} is the first day of a Nanakshahi month`);
    assert.equal(/^Sangrand of (\w+) \(Nanakshahi\)$/.exec(r.title)?.[1], s.name, r.id);
    assert.equal(r.title, `Sangrand of ${monthLabel(s.month, 'nanakshahi')}`, r.id);
  }
  // The lunar days say they are lunar, so "Panchami of Maghar (lunar month)" beside "Sangrand of Poh (Nanakshahi)" on
  // 14 December 2026 is plainly not a clash.
  for (const r of seed.filter((x) => ['Puranmashi', 'Masya', 'Panchami'].includes(x.category))) assert.match(r.title, /^(Puranmashi|Masya|Panchami) of (Adhik )?\w+ \(lunar month\)$/, r.id);
  const dec14 = seed.filter((r) => r.date === '2026-12-14').map((r) => r.title);
  assert.ok(dec14.includes('Sangrand of Poh (Nanakshahi)') && dec14.includes('Panchami of Maghar (lunar month)'), dec14.join(', '));
  assert.equal(monthLabel(9, 'nanakshahi'), 'Poh (Nanakshahi)');
  assert.equal(monthLabel(8, 'bikrami'), 'Maghar (Bikrami)');
  assert.equal(monthLabel(2, 'lunar', undefined, 'en', true), 'Adhik Jeth (lunar month)');
  assert.equal(monthLabel(9, 'nanakshahi', undefined, 'pa'), 'ਪੋਹ (Nanakshahi)', 'Punjabi month name; the words wait for a native reader');
  // The Hukamnama card, the Calendar screen and the generator all go through the same helper.
  const src = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  assert.match(src('app/hukamnama.tsx'), /Sangrand of \{name\}[^\n]*monthLabel\(month\.month, 'nanakshahi'/);
  assert.match(src('app/calendar.tsx'), /monthsLine\(now, ct, lang\)/);
  // The Sangrand screen the card opens names the month the same way, in both scripts.
  // The headline goes through ct() (Punjabi and Hindi drafts); {name} is the month named with its calendar.
  assert.match(src('app/sangrand.tsx'), /const name = monthLabel\(now\.month, 'nanakshahi', ct, words\);/);
  assert.match(src('app/sangrand.tsx'), /ct\('Today is the Sangrand of \{name\}', \{ name \}\)/);
  assert.match(src('app/sangrand.tsx'), /ct\('\{name\} began on \{date\}', \{ name, /);
  assert.match(src('app/sangrand.tsx'), /monthLabelGurmukhi\(now\.month, 'nanakshahi'\)\} ਦੀ ਸੰਗਰਾਂਦ/);
  assert.doesNotMatch(src('app/sangrand.tsx'), /Sangrand of \$\{now\.name\}|\$\{now\.name\} began/);
  assert.match(src('app/calendar.tsx'), /monthsLine\(new Date\(view\.year, view\.month - 1, selected\), ct, lang\)/);
  assert.match(src('src/review/sangrand.ts'), /export function monthsLine[\s\S]*monthLabel\(s\.month, 'nanakshahi'/);
  assert.match(src('scripts/calendar/rules.mjs'), /Sangrand of \$\{monthLabel\(m, 'nanakshahi'\)\}/);
  assert.match(src('scripts/calendar/rules.mjs'), /monthLabel\(month, 'lunar'/);
  assert.deepEqual(Object.keys(MONTH_LABEL), ['nanakshahi', 'bikrami', 'lunar']);
});
test('a date names both calendars called Nanakshahi, on every screen (H8)', () => {
  const at = (d) => calendarLine(new Date(d + 'T12:00:00'));
  assert.equal(at('2026-12-24'), 'Nanakshahi (2003): 11 Poh 558 · SGPC jantri (Bikrami): 9 Poh 558', "9 Poh 558 is the date on Sri Darbar Sahib's own post of that day");
  // The SGPC year turns on the Bikrami Sangrand of Chet: 15 March in 2027, a day after the 2003 calendar's.
  assert.equal(at('2027-03-14'), 'Nanakshahi (2003): 1 Chet 559 · SGPC jantri (Bikrami): 30 Phagun 558');
  assert.equal(at('2027-03-15'), 'Nanakshahi (2003): 2 Chet 559 · SGPC jantri (Bikrami): 1 Chet 559');
  assert.equal(at('2027-01-14'), 'Nanakshahi (2003): 2 Magh 558 · SGPC jantri (Bikrami): 1 Magh 558');
  assert.match(sangrandDates(sangrandNow(new Date('2026-12-24T12:00:00')), undefined, 'en-GB'), /^Nanakshahi \(2003\): 14 December · SGPC jantri \(Bikrami\): 16 December$/);
  // A Punjabi or Hindi page has no English month in the line (M4).
  const words = { pa: 'ਜੰਤਰੀ', hi: 'जंत्री' };
  for (const l of ['pa', 'hi']) assert.doesNotMatch(calendarLine(new Date('2026-12-24T12:00:00'), (en, v) => (en.includes('SGPC') ? words[l] : '') + v.date, l), /[A-Za-z]/, l);
  assert.equal(monthLabel(9, 'nanakshahi', undefined, 'hi'), 'पोह (Nanakshahi)'); assert.equal(MONTHS_HINDI.length, 12);
  assert.doesNotMatch(sangrandDates(sangrandNow(new Date('2026-12-24T12:00:00')), (_, v) => v.date, 'pa-IN'), /[A-Za-z]/);
  assert.equal(inOrder('a', 'b', 'sgpc'), 'b · a', 'the order is one word, for the owner and a granthi');
  const src = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
  for (const k of Object.values(CALENDAR_LABEL)) assert.ok(src('src/chrome/strings.ts').includes(`'${k}': { pa:`), k);
  for (const f of ['app/(tabs)/index.tsx', 'src/easy/EasyHome.tsx', 'app/hukamnama.tsx', 'app/daily-hukamnama.tsx', 'app/calendar.tsx']) {
    assert.match(src(f), /calendarLine\([^\n]*(ct|pageWords)/, `${f} says the date in the screen's own words`);
    assert.doesNotMatch(src(f), /['"`>]Nanakshahi \$?\{/, f);
  }
});
test('the seed file is exactly what the generator makes (run npm run calendar:generate -- 2026 2027 after changing a rule)', () => {
  const seed = JSON.parse(readFileSync(new URL('../data/seed/events.json', import.meta.url), 'utf8'));
  assert.deepEqual(seed.filter((r) => /^c2[67]-/.test(r.id)), rows);
  assert.deepEqual(generate([2026, 2027]), rows, 'same input, same output');
});

console.log(`${n} calendar date tests passed`);
