// Tests for src/calendar/logic.ts. Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/calendar/logic.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { yearAdded, addMonths, CATEGORIES, countdown, daysUntil, FILTERS, filterEvents, nextEvents, nextUp, publicNote, eventsInMonth, monthGrid, nextOccurrence, nextReminder, parseDate, reminderId, toEvents, upcoming } from './logic.ts';
import { nanakshahi, nanakshahiSpan } from './nanakshahi.ts';
await (await import('../words/words.ts')).loadWords('pa'); // the Punjabi and Hindi words are a file of their own: a page reads them in before it draws

const seed = JSON.parse(readFileSync(new URL('../data/seed/events.json', import.meta.url), 'utf8'));
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const ev = (date, extra = {}) => toEvents([{ id: 'x', title: 'X', date, ...extra }])[0];
const ymd = (d) => d && `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

test('seed loads; only days the jantri confirms are checked, and nothing checked still needs review', () => {
  const list = toEvents(seed);
  assert.equal(list.length, seed.length);
  assert.ok(list.every((e) => !/VERIFY BEFORE PUBLISHING/i.test(e.note)), 'the owner-only warning is not in the note people read (audit H3)');
  assert.ok(list.every((e) => e.checked === /^Checked: the published SGPC jantri/m.test(e.note)), 'a checked row says what checked it');
  assert.ok(list.every((e) => !(e.checked && e.needsReview)));
  const checked = list.filter((e) => e.checked);
  assert.ok(checked.length > 60 && checked.length < list.length, `${checked.length} checked`);
  assert.ok(checked.every((e) => e.date < '2028'), 'only years the jantri in the repo covers');
});
test('parseDate matches the server rules', () => {
  assert.deepEqual(parseDate('04-14'), { year: null, month: 4, day: 14 });
  assert.deepEqual(parseDate('2026-11-05'), { year: 2026, month: 11, day: 5 });
  assert.ok(parseDate('02-29'));
  for (const bad of ['4-14', '14/04', '13-01', '04-31', '2027-02-29', '04-14x', '']) assert.equal(parseDate(bad), null, bad);
});
test('admin rows are cleaned', () => {
  const rows = [{ id: 'a', title: ' T ', date: '01-02', category: 'Gurpurab' }, { id: 'a', title: 'dup', date: '01-02' }, { id: 'b', title: 'bad', date: '1-2' }, { id: 'c', date: '01-02' }, null, 'x', { id: 'd', title: 'D', date: '2026-03-04', category: 'Mela', checked: 'yes' }];
  const list = toEvents(rows);
  assert.deepEqual(list.map((e) => [e.id, e.title, e.category, e.checked]), [['a', 'T', 'Gurpurab', true], ['d', 'D', 'Other', true]]);
  assert.deepEqual(toEvents(undefined), []);
});
test('next occurrence: yearly rolls over, today counts, one-offs expire', () => {
  const now = new Date(2026, 9, 22, 15, 0); // 22 Oct 2026, 3 PM
  assert.equal(ymd(nextOccurrence(ev('10-22'), now)), '2026-10-22');
  assert.equal(ymd(nextOccurrence(ev('10-21'), now)), '2027-10-21');
  assert.equal(ymd(nextOccurrence(ev('2026-12-01'), now)), '2026-12-1');
  assert.equal(nextOccurrence(ev('2026-10-21'), now), null);
  assert.equal(ymd(nextOccurrence(ev('02-29'), now)), '2028-2-29');
});
test('countdown labels', () => {
  const now = new Date(2026, 2, 28, 23, 30); // across a DST change in many zones
  assert.equal(daysUntil(new Date(2026, 3, 9), now), 12);
  assert.deepEqual([0, 1, 12].map(countdown), ['Today', 'Tomorrow', 'in 12 days']);
});
test('upcoming is sorted and limited', () => {
  const list = toEvents([{ id: 'a', title: 'A', date: '01-05' }, { id: 'b', title: 'B', date: '11-01' }, { id: 'c', title: 'C', date: '2025-11-01' }, { id: 'd', title: 'D', date: '10-23' }]);
  const u = upcoming(list, new Date(2026, 9, 22));
  assert.deepEqual(u.map((o) => [o.event.id, o.days]), [['d', 1], ['b', 10], ['a', 75]]);
  assert.equal(upcoming(list, new Date(2026, 9, 22), 1).length, 1);
});
test('month grid and dots', () => {
  const g = monthGrid(2026, 10); // 1 Oct 2026 is a Thursday
  assert.equal(g.length, 42);
  assert.equal(g.indexOf(1), 4);
  assert.equal(g.filter(Boolean).length, 31);
  const list = toEvents([{ id: 'a', title: 'A', date: '10-22' }, { id: 'b', title: 'B', date: '2027-10-22' }, { id: 'c', title: 'C', date: '2026-10-22' }, { id: 'd', title: 'D', date: '02-29' }]);
  assert.deepEqual(eventsInMonth(list, 2026, 10).get(22).map((e) => e.id), ['a', 'c']);
  assert.equal(eventsInMonth(list, 2027, 2).size, 0);
  assert.equal(eventsInMonth(list, 2028, 2).get(29)[0].id, 'd');
  assert.deepEqual(addMonths(2026, 12, 1), { year: 2027, month: 1 });
  assert.deepEqual(addMonths(2026, 1, -1), { year: 2025, month: 12 });
});
test('reminder is 8 AM the day before, skipping times already passed', () => {
  const e = ev('10-24');
  const at = (now) => { const r = nextReminder(e, now); return r && `${ymd(r.at)} ${r.at.getHours()}:${r.at.getMinutes()}`; };
  assert.equal(at(new Date(2026, 9, 22, 20, 0)), '2026-10-23 8:0');
  assert.equal(at(new Date(2026, 9, 23, 7, 59)), '2026-10-23 8:0');
  assert.equal(at(new Date(2026, 9, 23, 8, 1)), '2027-10-23 8:0');
  assert.equal(at(new Date(2026, 9, 24, 9, 0)), '2027-10-23 8:0');
  assert.equal(nextReminder(ev('2026-10-24'), new Date(2026, 9, 23, 9, 0)), null);
  assert.equal(ymd(nextReminder(ev('01-01'), new Date(2026, 11, 30)).at), '2026-12-31');
  assert.equal(reminderId('e1'), 'calendar:e1');
});

test('Home Next up shows only checked dates; owner-only wording is hidden from notes (audit H3, M12)', () => {
  const now = new Date(2026, 10, 1);
  const list = toEvents([
    { id: 'u', date: '11-05', title: 'Unchecked', category: 'Gurpurab', checked: 'no', note: '' },
    { id: 'c', date: '12-01', title: 'Checked', category: 'Gurpurab', checked: 'yes', note: '' },
  ]);
  assert.equal(nextUp(list, now).event.id, 'c');
  // With the shipped seed, Home shows the next day the jantri confirms, never an unchecked or disputed one.
  const all = toEvents(seed);
  assert.equal(nextUp(all, now).event.id, 'c26-bandi-chhor');
  const dec21 = nextUp(all, new Date(2026, 11, 21, 9));
  assert.deepEqual([dec21.event.id, dec21.event.title, dec21.days], ['c26-puran-09', 'Puranmashi of Maghar (lunar month)', 2]);
  assert.ok(dec21.event.checked && !dec21.event.needsReview);
  assert.equal(nextUp(all, new Date(2026, 11, 24)).event.id, 'c27-masya-10', 'the Shaheedi days of late December need review, so they are passed over');
  assert.equal(nextUp(all, new Date(2027, 11, 1)), undefined, 'nothing checked past the jantri the repo has');
  assert.equal(publicNote('STARTER DATE: VERIFY BEFORE PUBLISHING. Birth of the Khalsa.'), 'Birth of the Khalsa.');
  assert.equal(publicNote('A plain note.'), 'A plain note.');
});

test('Gurmukhi title and the "calendars differ" mark are read from the row', () => {
  const [a, b] = toEvents([{ id: 'a', title: 'A', date: '2026-11-24', gurmukhi: ' ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ', review: 'needs review' }, { id: 'b', title: 'B', date: '2026-11-25', review: 'checked' }]);
  assert.deepEqual([a.gurmukhi, a.needsReview, b.gurmukhi, b.needsReview], ['ਪ੍ਰਕਾਸ਼ ਪੁਰਬ', true, '', false]);
  assert.deepEqual(toEvents([{ id: 's', title: 'S', date: '2026-03-14', category: 'Sangrand' }])[0].category, 'Sangrand');
});
test('type filter and the next 10', () => {
  const list = toEvents(CATEGORIES.map((c, i) => ({ id: c, title: c, date: `2026-12-${String(i + 1).padStart(2, '0')}`, category: c })));
  assert.equal(filterEvents(list, 'all').length, CATEGORIES.length);
  assert.deepEqual(filterEvents(list, 'gurpurab').map((e) => e.id), ['Gurpurab']);
  assert.deepEqual(filterEvents(list, 'historical').map((e) => e.id), ['Historical', 'Other']);
  assert.equal(filterEvents(list, 'nonsense').length, list.length, 'an unknown filter shows everything');
  const covered = new Set(FILTERS.filter((f) => f.key !== 'all').flatMap((f) => f.cats));
  assert.ok(CATEGORIES.every((c) => covered.has(c)), 'every category can be filtered to');
  const many = toEvents(Array.from({ length: 15 }, (_, i) => ({ id: `m${i}`, title: 'M', date: `2026-12-${String(i + 1).padStart(2, '0')}` })));
  const next = nextEvents(many, new Date(2026, 11, 3, 9));
  assert.deepEqual([next.length, next[0].event.id, next[9].event.id], [10, 'm2', 'm11']);
});
test('the full seed: a year of days for 2026 and 2027, each kind present', () => {
  const list = toEvents(seed);
  assert.ok(list.length > 150);
  for (const c of CATEGORIES.filter((x) => x !== 'Other')) assert.ok(list.some((e) => e.category === c), c);
  assert.equal(nextEvents(list, new Date(2026, 10, 20)).length, 10);
  assert.equal(nextEvents(list, new Date(2026, 10, 20))[0].date.getDate(), 20, 'Bhagat Namdev Ji on 20 Nov 2026');
});

// Nanakshahi date (feat_calendar_nanakshahi), 2003 calendar.
const ns = (y, m, d) => { const r = nanakshahi(new Date(y, m - 1, d)); return `${r.day} ${r.name} ${r.year}`; };
assert.equal(ns(2026, 12, 14), '1 Poh 558');
assert.equal(ns(2026, 12, 13), '30 Maghar 558');
assert.equal(ns(2026, 4, 14), '1 Vaisakh 558');
assert.equal(ns(2027, 1, 1), '19 Poh 558', 'early January is still the old year');
assert.equal(ns(2027, 3, 13), '30 Phagun 558');
assert.equal(ns(2027, 3, 14), '1 Chet 559');
assert.equal(ns(2028, 3, 13), '31 Phagun 559', 'Phagun takes the leap day');
assert.equal(nanakshahiSpan(2026, 12).latin, 'Maghar - Poh 558');
assert.equal(nanakshahiSpan(2027, 3).latin, 'Phagun 558 - Chet 559');

console.log(`${n} calendar tests passed`);

// job 214: every event says which calendar set its day
{
  const { calendarOf } = await import('./logic.ts');
  const { default: a } = await import('node:assert/strict');
  a.equal(calendarOf('Date rule: 1 Poh of the Nanakshahi (2003) calendar.\nOther date: Wed, 16 Dec 2026 in the SGPC jantri (Bikrami), when'), 'Nanakshahi (2003). Bikrami (SGPC): 16 Dec 2026');
  a.equal(calendarOf('Date rule: Panchami of Maghar, the day that begins with the fifth tithi at sunrise'), 'Bikrami lunar calendar');
  a.equal(calendarOf('Date rule: 11 Harh of the Bikrami solar month, worked out by the app from the sun and moon.'), 'Bikrami solar calendar');
  a.equal(calendarOf('My own note'), 'Calendar not stated');
  const rows = (await import('node:fs')).readFileSync(new URL('../data/seed/events.json', import.meta.url), 'utf8');
  for (const r of [JSON.parse(rows)].flatMap((j) => j.events ?? j)) a.notEqual(calendarOf(r.note), 'Calendar not stated', r.id);
  console.log('ok  : the calendar of every shipped event is named');
}

// docs/CALENDAR-AUDIT.md, bug 4: "Today" and the countdowns turn over after midnight when the app comes back to the
// front, not only when the screen is opened again (a phone locked on the Calendar or Home overnight).
{
  const { default: a } = await import('node:assert/strict');
  const src = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  a.match(src('./hooks.ts'), /export function useNow\(\)[\s\S]*?useFocusEffect\([\s\S]*?AppState\.addEventListener\('change', \(a\) => \{ if \(a === 'active'\) setNow\(new Date\(\)\); \}\)/);
  for (const f of ['../../app/calendar.tsx', '../home/NextUp.tsx']) {
    a.match(src(f), /const now = useNow\(\);/, f);
    a.doesNotMatch(src(f), /useState\(\(\) => new Date\(\)\)/, `${f} keeps no date of its own`);
  }
  // The day turning over moves the countdown: an event on 1 January is "Tomorrow" on 31 December and "Today" after.
  const [e] = toEvents([{ id: 'ny', title: 'New year day', date: '2027-01-01' }]);
  a.equal(countdown(daysUntil(nextOccurrence(e, new Date(2026, 11, 31, 23, 59)), new Date(2026, 11, 31, 23, 59))), 'Tomorrow');
  a.equal(countdown(daysUntil(nextOccurrence(e, new Date(2027, 0, 1, 0, 1)), new Date(2027, 0, 1, 0, 1))), 'Today');
  console.log('ok  : the screens read the date again when the app comes back to the front');
}

// The Nanakshahi month starts are written twice (src/calendar/nanakshahi.ts for the date line, src/calendar/astro.ts for
// the generated rows): every day of three years, a leap year among them, must get the same month and day from both.
{
  const { default: a } = await import('node:assert/strict');
  const A = await import('./astro.ts');
  for (let t = new Date(2026, 0, 1); t < new Date(2029, 0, 1); t = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1)) {
    const n = nanakshahi(t);
    const back = new Date(t.getFullYear(), t.getMonth(), t.getDate() - (n.day - 1)); // the month start nanakshahi.ts implies
    const start = A.nanakshahiDate(n.month - 1, 1, back.getFullYear()); // the month start astro.ts gives
    a.equal(A.ymdKey(start), A.ymdKey({ y: back.getFullYear(), m: back.getMonth() + 1, d: back.getDate() }), `${t.toDateString()}: ${n.day} ${n.name}`);
  }
  console.log('ok  : both Nanakshahi month tables give the same day, 2026 to 2028');
}

// Month grids that need a sixth week, and one that fits in four (the screen draws 6 rows only when the last is used).
{
  const { default: a } = await import('node:assert/strict');
  const aug = monthGrid(2026, 8); // 1 Aug 2026 is a Saturday: 31 days run into a sixth week
  a.equal(aug.indexOf(1), 6); a.equal(aug.indexOf(31), 36); a.ok(aug.slice(35).some(Boolean));
  const feb = monthGrid(2026, 2); // 1 Feb 2026 is a Sunday: 28 days fill exactly four weeks
  a.equal(feb.indexOf(1), 0); a.equal(feb.indexOf(28), 27); a.ok(!feb.slice(28).some(Boolean));
  const leap = monthGrid(2028, 2); // 1 Feb 2028 is a Tuesday, 29 days
  a.equal(leap.indexOf(1), 2); a.equal(leap.filter(Boolean).length, 29);
  console.log('ok  : month grids of four, five and six weeks, and a leap February');
}
{ // Critique H22: in Punjabi and Hindi the calendar's dates are too, and in Punjabi an event is named by its own Gurmukhi title.
  const { eventTitle, formatDate, monthTitle } = await import('./logic.ts');
  const d = new Date(2026, 0, 5);
  assert.match(monthTitle(2026, 1, 'pa'), /[\u0A00-\u0A7F]/); assert.match(monthTitle(2026, 1, 'hi'), /[\u0900-\u097F]/);
  assert.match(formatDate(d, undefined, 'pa'), /[\u0A00-\u0A7F]/); assert.match(formatDate(d, undefined, 'hi'), /[\u0900-\u097F]/);
  assert.equal(formatDate(d), d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long' }), 'English is written as before');
  const e = { title: 'Hola Mohalla', gurmukhi: 'ਹੋਲਾ ਮਹੱਲਾ' };
  assert.equal(eventTitle(e, 'pa'), e.gurmukhi); assert.equal(eventTitle(e, 'hi'), 'होला मोहल्ला'); assert.equal(eventTitle(e), e.title);
  assert.equal(eventTitle({ title: 'My day', gurmukhi: '' }, 'pa'), 'My day', 'no Gurmukhi title: nothing is made up');
  assert.equal(eventTitle({ title: 'My day', gurmukhi: '' }, 'hi'), 'My day', 'no Hindi draft: nothing is made up');
  for (const f of ['app/calendar.tsx', 'src/calendar/Layout.tsx', 'src/calendar/EventDetail.tsx', 'src/calendar/RemindersPanel.tsx']) {
    const calls = [...readFileSync(new URL('../../' + f, import.meta.url), 'utf8').matchAll(/\b(formatDate|monthTitle)\((?:[^()]|\([^()]*\))*\)/g)].map((m) => m[0]);
    assert.ok(calls.length > 0 && calls.every((c) => /lang|useChromeLang\(/.test(c)), `${f}: a date that stays English: ${calls.filter((c) => !/lang|Lang/.test(c))}`);
  }
  console.log('ok  : calendar dates and event names follow the app language');
}
{
  // L9: a year the calendar has no dates for says so.
  const seed = toEvents(JSON.parse((await import('node:fs')).readFileSync(new URL('../data/seed/events.json', import.meta.url), 'utf8')));
  assert.equal(yearAdded(seed, 2026), true);
  assert.equal(yearAdded(seed, 2027), true);
  assert.equal(yearAdded(seed, 2028), false);
  assert.equal(yearAdded([...seed, ...toEvents([{ id: 'x', title: 'Every year', date: '04-14' }])], 2028), false, 'one yearly day is not a year of dates');
  assert.equal(yearAdded(toEvents([{ id: 'x', title: 'Every year', date: '04-14' }]), 2028), true);
  const screen = (await import('node:fs')).readFileSync(new URL('../../app/calendar.tsx', import.meta.url), 'utf8');
  assert.match(screen, /noYear \? <View accessibilityLiveRegion="polite"><P muted>\{ct\('Dates for this year are not added yet\.'\)\}/);
  console.log('ok  : a year without dates says so');
}
