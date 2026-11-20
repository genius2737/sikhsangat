// Tests for the Sikh calendar date calculation: src/calendar/astro.ts and scripts/calendar/rules.mjs.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/calendar/astro.test.mjs (Node 22.18+)
//
// The expected days below are what published Punjabi jantris (SGPC calendar as printed by punjabdata.com and
// dekho-ji.com, checked November 2026) show. They are used only to test our own calculation; the app's calendar is
// made by the code, never from these lists.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A from './astro.ts';
import { EVENTS, generate } from '../../scripts/calendar/rules.mjs';
import { parseDate, toEvents } from './logic.ts';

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
test('Sangrand (Bikrami solar month) matches the jantris for 2026 and early 2027', () => {
  assert.equal(md(year(2026).filter((d) => d.solar.day === 1)), '01-14 02-12 03-14 04-14 05-15 06-15 07-16 08-17 09-17 10-17 11-16 12-16');
  assert.deepEqual(year(2026).filter((d) => d.solar.day === 1).map((d) => A.MONTHS[d.solar.month]), ['Magh', 'Phagun', 'Chet', 'Vaisakh', 'Jeth', 'Harh', 'Sawan', 'Bhadon', 'Assu', 'Katak', 'Maghar', 'Poh']);
  assert.equal(md(year(2027).filter((d) => d.solar.day === 1).slice(0, 3)), '01-14 02-13 03-15');
});
test('Puranmashi, Masya and Panchami match the jantris for 2026', () => {
  const y = year(2026);
  const pick = (t) => md(y.filter((d, i) => firstOf(t)(d, i, y)));
  assert.equal(pick(15), '01-03 02-01 03-03 04-02 05-01 05-31 06-29 07-29 08-28 09-26 10-26 11-24 12-23');
  assert.equal(pick(30), '01-18 02-17 03-19 04-17 05-16 06-15 07-14 08-12 09-11 10-10 11-09 12-08');
  assert.equal(pick(5), '01-23 02-22 03-23 04-21 05-21 06-19 07-18 08-17 09-16 10-15 11-14 12-14');
  const y7 = year(2027);
  assert.equal(md(y7.filter((d, i) => firstOf(15)(d, i, y7)).slice(0, 2)), '01-22 02-20', 'Magh Puranmashi 2027 is a skipped (kshaya) tithi, still found');
  assert.equal(md(y7.filter((d, i) => firstOf(30)(d, i, y7)).slice(0, 3)), '01-07 02-06 03-08');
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
  assert.equal(row('c26-g1-prakash').date, '2026-11-24');
  assert.equal(row('c27-g1-prakash').date, '2027-11-14');
  assert.equal(row('c26-bandi-chhor').date, '2026-11-08', 'Diwali evening, the day before Masya at sunrise');
  assert.equal(row('c27-bandi-chhor').date, '2027-10-29');
  assert.equal(row('c26-hola-mohalla').date, '2026-03-04');
  for (const [id, date] of [['c26-bhagat-ravidas', '2026-02-01'], ['c26-bhagat-dhanna', '2026-04-21'], ['c26-bhagat-kabir', '2026-06-29'], ['c26-bhagat-namdev', '2026-11-20']]) assert.equal(row(id).date, date, id);
});
test('the SGPC date named in each note matches the 2026 jantri', () => {
  const sgpc = {
    'c26-g7-gurgaddi': '17 Mar 2026', 'c26-g3-gurgaddi': '19 Mar 2026', 'c26-g2-jotijot': '22 Mar 2026', 'c26-g6-jotijot': '23 Mar 2026',
    'c26-g8-jotijot': '1 Apr 2026', 'c26-g9-gurgaddi': '1 Apr 2026', 'c26-g9-prakash': '7 Apr 2026', 'c26-g5-prakash': '9 Apr 2026',
    'c26-g3-prakash': '30 Apr 2026', 'c26-g6-gurgaddi': '10 May 2026', 'c26-g5-shaheedi': '18 Jun 2026', 'c26-g6-prakash': '30 Jun 2026',
    'c26-g8-prakash': '7 Aug 2026', 'c26-granth-prakash': '12 Sept 2026', 'c26-g5-gurgaddi': '13 Sept 2026', 'c26-g4-jotijot': '14 Sept 2026',
    'c26-g4-gurgaddi': '24 Sept 2026', 'c26-g3-jotijot': '26 Sept 2026', 'c26-g2-gurgaddi': '1 Oct 2026', 'c26-g1-jotijot': '5 Oct 2026',
    'c26-g4-prakash': '27 Oct 2026', 'c26-g7-jotijot': '3 Nov 2026', 'c26-g8-gurgaddi': '3 Nov 2026', 'c26-granth-gurgaddi': '11 Nov 2026',
    'c26-g10-jotijot': '14 Nov 2026', 'c26-g10-gurgaddi': '12 Dec 2026', 'c26-g9-shaheedi': '14 Dec 2026', 'c26-vade-sahibzade': '23 Dec 2026',
    'c26-chhote-sahibzade': '28 Dec 2026', 'c26-maghi': '14 Jan 2026', 'c27-g10-prakash': '15 Jan 2027',
  };
  for (const [id, date] of Object.entries(sgpc)) assert.equal(other(id), date, id);
  // Same day in both calendars, so no "other date" and no review flag.
  for (const id of ['c26-g7-prakash', 'c26-g2-prakash', 'c26-vaisakhi']) { assert.equal(other(id), undefined, id); assert.equal(row(id).review, '', id); }
});
test('fixed days follow the 2003 Nanakshahi calendar', () => {
  for (const [id, date] of [['c27-g10-prakash', '2027-01-05'], ['c26-g10-prakash', '2026-01-05'], ['c26-g5-shaheedi', '2026-06-16'], ['c26-g9-shaheedi', '2026-11-24'],
    ['c26-g4-prakash', '2026-10-09'], ['c26-vaisakhi', '2026-04-14'], ['c26-chhote-sahibzade', '2026-12-26'], ['c26-sangrand-01', '2026-03-14'], ['c27-sangrand-11', '2027-01-13']]) assert.equal(row(id).date, date, id);
});
test('every row is a valid dashboard event: unique short ids, Gurmukhi title, review marked where calendars differ', () => {
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
  for (const r of rows) {
    assert.match(r.id, /^[A-Za-z0-9_-]{1,40}$/, r.id);
    assert.ok(parseDate(r.date) && r.title && /[਀-੿]/.test(r.gurmukhi), r.id);
    assert.equal(r.checked, 'no', 'the owner confirms each date (audit H3)');
    assert.equal(r.review === 'needs review', /Needs review:/.test(r.note), r.id);
    if (/Other date:/.test(r.note)) assert.equal(r.review, 'needs review', r.id);
  }
  assert.equal(toEvents(rows).length, rows.length);
  // Each listed event happens once a year (every rule here falls once per Gregorian year in 2026 and 2027).
  for (const e of EVENTS) for (const y of ['26', '27']) assert.ok(row(`c${y}-${e.key}`) && !row(`c${y}-${e.key}-2`), `${e.key} 20${y}`);
  for (const cat of ['Sangrand', 'Puranmashi', 'Masya', 'Panchami']) assert.ok(rows.filter((r) => r.category === cat && r.date.startsWith('2026')).length >= 12, cat);
});
test('the seed file is exactly what the generator makes (run npm run calendar:generate -- 2026 2027 after changing a rule)', () => {
  const seed = JSON.parse(readFileSync(new URL('../data/seed/events.json', import.meta.url), 'utf8'));
  assert.deepEqual(seed.filter((r) => /^c2[67]-/.test(r.id)), rows);
  assert.deepEqual(generate([2026, 2027]), rows, 'same input, same output');
});

console.log(`${n} calendar date tests passed`);
