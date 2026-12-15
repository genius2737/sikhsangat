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
console.log(`reminders logic: ${n} tests passed`);
