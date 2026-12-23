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
test('the device time zone key changes with the zone, not with the season', () => {
  const k = R.scheduleKey(new Date(2026, 0, 10), 'granted');
  assert.equal(R.scheduleKey(new Date(2026, 6, 10), 'granted'), k, 'daylight saving alone does not need a reschedule');
  assert.notEqual(R.scheduleKey(new Date(2026, 0, 10), 'denied'), k);
  assert.notEqual(R.scheduleKey(new Date(2026, 0, 10), 'granted', 'Europe/London'), R.scheduleKey(new Date(2026, 0, 10), 'granted', 'Asia/Kolkata'));
});
console.log(`reminders logic: ${n} tests passed`);
