// Tests for src/calendar/remind.ts. Run: npm run test:reminders
import assert from 'node:assert/strict';
const R = await import('./remind.ts');
let n = 0;
const test = (name, fn) => { fn(); n++; };
const now = new Date(2026, 11, 14, 9, 0);
const base = { eventId: 'e1', title: 'Gurpurab', date: '12-25', yearly: true, hour: 8, minute: 30, leadDays: 1 };

test('build: yearly day-before fires 08:30 the day before', () => {
  const { reminder } = R.build(base, now, 'a1');
  const f = R.nextFires(reminder, now, 3);
  assert.equal(f.length, 3);
  assert.deepEqual([f[0].at.getFullYear(), f[0].at.getMonth(), f[0].at.getDate(), f[0].at.getHours(), f[0].at.getMinutes()], [2026, 11, 24, 8, 30]);
  assert.equal(f[1].at.getFullYear(), 2027);
});
test('on the day', () => {
  const { reminder } = R.build({ ...base, leadDays: 0 }, now, 'a2');
  assert.equal(R.nextFires(reminder, now, 1)[0].at.getDate(), 25);
});
test('once with no year picks the next time the day comes', () => {
  const { reminder } = R.build({ ...base, date: '03-01', yearly: false }, now, 'a3');
  assert.equal(reminder.year, 2027);
  assert.equal(R.nextFires(reminder, now, 3).length, 1);
});
test('past one-off is refused; bad date, empty title refused', () => {
  assert.equal(R.build({ ...base, date: '2020-01-05', yearly: false }, now).error, 'past');
  assert.equal(R.build({ ...base, date: '02-30' }, now).error, 'date');
  assert.equal(R.build({ ...base, date: 'x' }, now).error, 'date');
  assert.equal(R.build({ ...base, title: '  ' }, now).error, 'title');
});
test('own date from the lists: the next time the day comes, until a year is picked; no day the month does not have', () => {
  const at = (day, month, year = null) => R.dateOf({ day, month, year }, now);
  assert.equal(at(5, null), ''); assert.equal(at(null, 1), ''); assert.equal(R.build({ ...base, date: at(null, null) }, now).error, 'date');
  assert.equal(at(5, 1), '2027-01-05', 'passed this year: the next one');
  assert.equal(at(14, 12), '2026-12-14', 'today still counts');
  assert.equal(at(5, 1, 2026), '2026-01-05', 'a year that was picked is kept'); assert.equal(R.build({ ...base, date: at(5, 1, 2026), yearly: false }, now).error, 'past');
  assert.equal(at(30, 2, 2027), '2027-02-28'); assert.equal(at(31, 4), '2027-04-30'); assert.equal(at(29, 2), '2028-02-29');
  assert.deepEqual([R.daysIn({ month: 2, year: 2027 }), R.daysIn({ month: 2, year: null }), R.daysIn({ month: null, year: null })], [28, 29, 31]);
  assert.deepEqual(R.partsOf('2027-03-14'), { day: 14, month: 3, year: 2027 }); assert.deepEqual(R.partsOf('03-14'), { day: 14, month: 3, year: null });
  assert.deepEqual(R.partsOf(''), { day: null, month: null, year: null });
});
await (await import('../words/words.ts')).loadWords('hi');
test('a reminder of a calendar day is named in the reader\'s language, the person\'s own one as they typed it', () => {
  const ev = [{ id: 'e1', title: 'Prakash Purab: Guru Gobind Singh Ji', gurmukhi: 'ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਸ੍ਰੀ ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ' }], r = { eventId: 'e1', title: ev[0].title };
  assert.equal(R.titleIn(r, ev, 'pa'), ev[0].gurmukhi); assert.equal(R.titleIn(r, ev, 'en'), ev[0].title); assert.match(R.titleIn(r, ev, 'hi'), /[\u0900-\u097F]/);
  assert.equal(R.titleIn(r, [], 'pa'), ev[0].title, 'the day is not in the calendar any more'); assert.equal(R.titleIn({ eventId: null, title: 'Birthday' }, ev, 'pa'), 'Birthday');
});
test('a day is found by its name and kind as the page shows them, in Hindi too', () => {
  const ev = [{ id: 'e1', title: 'Hola Mohalla', gurmukhi: 'ਹੋਲਾ ਮਹੱਲਾ', category: 'Historical', month: 3, day: 24, year: 2027 }];
  const shown = () => 'होला मोहल्ला ऐतिहासिक';
  assert.equal(R.reminderChoices(ev, now, 'मोहल्ला').length, 0, 'the list itself holds no Hindi');
  assert.equal(R.reminderChoices(ev, now, 'मोहल्ला', shown).length, 1); assert.equal(R.reminderChoices(ev, now, 'hola', shown).length, 1); assert.equal(R.reminderChoices(ev, now, 'दीवाली', shown).length, 0);
});
test('yearly 29 Feb skips non-leap years', () => {
  const { reminder } = R.build({ ...base, date: '02-29', leadDays: 0 }, now, 'a4');
  const f = R.nextFires(reminder, now, 2);
  assert.deepEqual(f.map((x) => x.date.getFullYear()), [2028, 2032]);
});
test('reminder today but time already passed moves to next year when yearly', () => {
  const { reminder } = R.build({ ...base, date: '12-14', leadDays: 0, hour: 8 }, now, 'a5');
  assert.equal(R.nextFires(reminder, now, 1)[0].at.getFullYear(), 2027);
});
test('off gives nothing; firesBetween window', () => {
  const { reminder } = R.build(base, now, 'a6');
  assert.deepEqual(R.nextFires({ ...reminder, on: false }, now), []);
  assert.equal(R.firesBetween(reminder, new Date(2026, 11, 24), new Date(2026, 11, 25)).length, 1);
});
test('cleanList drops bad rows, duplicates and caps size', () => {
  const ok = { id: 'x1', title: 'T', month: 1, day: 5, year: null, hour: 99, minute: -3, leadDays: 7 };
  const l = R.cleanList([ok, ok, null, 5, { ...ok, id: 'x2', month: 13 }, { ...ok, id: '../a' }, { ...ok, id: 'x3', month: 4, day: 31 }]);
  assert.equal(l.length, 1);
  assert.deepEqual([l[0].hour, l[0].minute, l[0].leadDays], [23, 0, 1]);
  const many = Array.from({ length: 80 }, (_, i) => ({ ...ok, id: 'k' + i }));
  assert.equal(R.cleanList(many).length, R.MAX_REMINDERS);
  assert.deepEqual(R.cleanList('nope'), []);
});
test('refresh follows an event date and name change; missing event keeps the reminder', () => {
  const { reminder } = R.build(base, now, 'a7');
  const ev = { id: 'e1', title: 'New name', month: 12, day: 26, year: null };
  const [r] = R.refresh([reminder], [ev]);
  assert.deepEqual([r.title, r.day, r.year], ['New name', 26, null]);
  assert.deepEqual(R.refresh([reminder], [])[0], reminder);
});
test('draftOf round-trips', () => {
  const { reminder } = R.build({ ...base, date: '2027-01-05', yearly: false }, now, 'a8');
  const { reminder: r2 } = R.build(R.draftOf(reminder), now, 'a8');
  assert.deepEqual(r2, reminder);
});
// docs/CALENDAR-AUDIT.md, bug 1: a reminder made from a one-off event (the seed's rows are all for one year) must
// follow that event's own year, not "the next time this day comes round".
const oneOff = (date) => { const [y, m, d] = date.split('-').map(Number); return { id: 'c27-x', title: 'Shown in 2027', date, month: m, day: d, year: y, category: 'Gurpurab', gurmukhi: '', note: '', checked: true, needsReview: false }; };
test('a one-off event in a later year: the reminder is for that year, not this one', () => {
  const ev = oneOff('2027-12-25');
  const d = R.draftForEvent(ev, now);
  assert.equal(d.date, '2027-12-25');
  const { reminder } = R.build(d, now, 'a9');
  assert.equal(reminder.year, 2027);
  const f = R.nextFires(reminder, now, 3);
  assert.equal(f.length, 1);
  assert.deepEqual([f[0].at.getFullYear(), f[0].at.getMonth(), f[0].at.getDate()], [2027, 11, 24]);
});
test('a one-off event already past is refused, not moved to next year', () => {
  assert.equal(R.build(R.draftForEvent(oneOff('2026-03-14'), now), now, 'a10').error, 'past');
});
test('a repeating event still makes a yearly reminder; draftOf of an event reminder gives the same draft', () => {
  const ev = { ...oneOff('2026-12-25'), date: '12-25', year: null };
  const d = R.draftForEvent(ev, now);
  assert.deepEqual([d.date, d.yearly], ['12-25', true]);
  const { reminder } = R.build(R.draftForEvent(oneOff('2027-01-05'), now), now, 'a11');
  assert.deepEqual(R.draftOf(reminder), R.draftForEvent(oneOff('2027-01-05'), now));
});
test('a year boundary: 1 January, a day before, fires on 31 December of the year before', () => {
  const { reminder } = R.build(R.draftForEvent(oneOff('2027-01-01'), now), now, 'a12');
  const [f] = R.nextFires(reminder, now, 1);
  assert.deepEqual([f.at.getFullYear(), f.at.getMonth(), f.at.getDate(), f.at.getHours()], [2026, 11, 31, 8]);
  // Already 31 December after 8 AM: too late, refused.
  assert.equal(R.build(R.draftForEvent(oneOff('2027-01-01'), new Date(2026, 11, 31, 8, 1)), new Date(2026, 11, 31, 8, 1), 'a13').error, 'past');
});
test('the web clock window crosses midnight and the new year', () => {
  const { reminder } = R.build({ ...base, date: '01-01', leadDays: 0, hour: 0, minute: 0 }, now, 'a14');
  const f = R.firesBetween(reminder, new Date(2026, 11, 31, 23, 59, 50), new Date(2027, 0, 1, 0, 0, 5));
  assert.equal(f.length, 1);
  assert.equal(f[0].at.getFullYear(), 2027);
});
test('a one-off far ahead is not called "already passed" (docs/CALENDAR-AUDIT.md, bug 5)', () => {
  const made = R.build({ ...base, date: '2040-05-01', yearly: false, leadDays: 0 }, now, 'a15');
  assert.ok(made.reminder, JSON.stringify(made));
  const f = R.nextFires(made.reminder, now, 3);
  assert.equal(f.length, 1);
  assert.deepEqual([f[0].at.getFullYear(), f[0].at.getMonth(), f[0].at.getDate(), f[0].at.getHours(), f[0].at.getMinutes()], [2040, 4, 1, 8, 30]);
  // A yearly reminder still gives its next few years only.
  assert.equal(R.nextFires(R.build(base, now, 'a16').reminder, now, 20).length, 13);
});
test('the note on the website is true for every browser (reported 23 Dec 2026): before notifications are allowed it says that they come once allowed', () => {
  const note = R.webNoteFor;
  assert.equal(note(true, 'denied', 'yes', 'default'), 'ask'); assert.equal(note(true, 'denied', 'yes', 'denied'), 'blocked');
  assert.equal(note(true, 'on', 'yes', 'granted'), 'closed'); assert.equal(note(true, 'off', 'yes', 'granted'), 'closed'); assert.equal(note(true, 'unknown', 'unknown', 'granted'), 'closed');
  assert.equal(note(true, 'denied', 'unknown', 'default'), null, 'nothing is claimed before the server has answered');
  assert.equal(note(true, 'denied', 'no', 'default'), 'open'); assert.equal(note(true, 'unsupported', 'no', 'granted'), 'open'); assert.equal(note(false, 'unknown', 'unknown', 'default'), 'open');
  assert.equal(note(true, 'failed', 'yes', 'granted'), 'later'); assert.equal(note(true, 'denied', 'failed', 'default'), 'later');
});
test('the device time zone key changes with the zone, not with the season', () => {
  const k = R.scheduleKey(new Date(2026, 0, 10), 'granted');
  assert.equal(R.scheduleKey(new Date(2026, 6, 10), 'granted'), k, 'daylight saving alone does not need a reschedule');
  assert.notEqual(R.scheduleKey(new Date(2026, 0, 10), 'denied'), k);
  assert.notEqual(R.scheduleKey(new Date(2026, 0, 10), 'granted', 'Europe/London'), R.scheduleKey(new Date(2026, 0, 10), 'granted', 'Asia/Kolkata'));
});
// H12 (24 December 2026): the list offers coming days only, with their year; "Repeat every year" is kept.
const { toEvents } = await import('./logic.ts');
const { readFileSync } = await import('node:fs');
const seedEvents = toEvents(JSON.parse(readFileSync(new URL('../data/seed/events.json', import.meta.url), 'utf8')));
const dec24 = new Date(2026, 11, 24, 10);
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
test('the days offered are all ahead, soonest first, and each can be scheduled for a future moment', () => {
  const panel = readFileSync(new URL('./RemindersPanel.tsx', import.meta.url), 'utf8'); assert.match(panel, /\(\['en', 'pa', 'hi'\] as const\)\.map\(\(l\) => eventTitle\(e, l\)\)/, 'a day is found by its name in all three languages, as on the Calendar itself');
  assert.match(panel, /loadWords\('hi'\)\.then\(\(\) => setNamed\(true\)/); assert.match(panel, /lang, ct, named\]\);/, 'an English page looks again once the Hindi names are read');
  const c = R.reminderChoices(seedEvents, dec24);
  assert.equal(c.length, R.MAX_CHOICES);
  assert.equal(c[0].event.id, 'c26-chhote-sahibzade');
  assert.ok(c.every((x, i) => x.date >= new Date(2026, 11, 24) && (!i || x.date >= c[i - 1].date)));
  for (const x of c) {
    const made = R.build(R.draftForEvent(x.event, dec24), dec24, 'c1');
    assert.ok(made.reminder, x.event.id);
    const [f] = R.nextFires(made.reminder, dec24, 1);
    assert.ok(f.at > dec24 && ymd(f.date) === x.event.date, x.event.id);
  }
  assert.ok(R.reminderChoices(seedEvents, dec24, 'puranmashi').every((x) => x.date.getFullYear() === 2027), 'Puranmashi of 3 January 2026 is not offered');
});
const yearlyOf = (id) => {
  const e = seedEvents.find((x) => x.id === id);
  const { reminder } = R.build({ ...R.draftForEvent(e, dec24), yearly: true }, dec24, 'y1');
  return R.refresh([reminder], seedEvents)[0];
};
test('"Repeat every year" on a calendar day stays yearly after the calendar is read again, and after a restart', () => {
  const r = yearlyOf('c26-chhote-sahibzade');
  assert.equal(r.year, null, 'the choice is not undone');
  const again = R.refresh(R.cleanList(JSON.parse(JSON.stringify([r]))), seedEvents)[0];
  assert.deepEqual(again, r);
  assert.deepEqual(R.nextFires(again, dec24, 3).map((f) => ymd(f.date)), ['2026-12-26', '2027-12-26', '2028-12-26'], 'a Nanakshahi day goes on past the calendar');
});
test('a moon day rings only on the dates the calendar has: no date is made up', () => {
  const r = yearlyOf('c27-masya-10'); // 7 January 2027, and again 27 December 2027
  assert.deepEqual(R.nextFires(r, dec24, 5).map((f) => ymd(f.date)), ['2027-01-07', '2027-12-27']);
  assert.equal(r.moves, true);
  // Next year's rows arrive: the reminder has them without being touched.
  const more = [...seedEvents, { ...seedEvents.find((x) => x.id === 'c27-masya-10'), id: 'c28-masya-10', date: '2028-12-16', year: 2028, month: 12, day: 16 }];
  assert.deepEqual(R.nextFires(R.refresh([r], more)[0], dec24, 5).map((f) => ymd(f.date)).at(-1), '2028-12-16');
});
test('the old row gone from the calendar: a yearly reminder goes on with the day\'s other rows; a one-year one keeps its date', () => {
  const r = yearlyOf('c26-chhote-sahibzade');
  const only27 = seedEvents.filter((e) => e.year === 2027);
  assert.equal(ymd(R.nextFires(R.refresh([r], only27)[0], new Date(2027, 5, 1), 1)[0].date), '2027-12-26');
  const once = R.build(R.draftForEvent(seedEvents.find((x) => x.id === 'c27-g10-prakash')), dec24, 'o1').reminder;
  assert.equal(R.refresh([once], seedEvents)[0].year, 2027);
});
test('editing a yearly calendar reminder: switched to once, it keeps the next year it falls in', () => {
  const d = R.draftOf(yearlyOf('c27-g10-prakash'), dec24);
  assert.deepEqual([d.date, d.yearly], ['2027-01-05', true]);
  assert.equal(R.build({ ...d, yearly: false }, dec24, 'z').reminder.year, 2027);
});
console.log(`reminders logic: ${n} tests passed`);
