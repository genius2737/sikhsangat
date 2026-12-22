// Tests for src/calendar/remindStore.ts with the Expo modules faked. Run: npm run test:reminders
import assert from 'node:assert/strict';
import './../../scripts/test-mocks/register.mjs';
const S = await import('./remindStore.ts');
const fake = await import('../../scripts/test-mocks/expo-notifications.mjs');
const n = globalThis.__n; const store = globalThis.__store;
globalThis.__os = 'android'; globalThis.__opened = []; globalThis.__pushed = [];
const draft = { eventId: null, title: 'Birthday', date: '12-25', yearly: true, hour: 7, minute: 5, leadDays: 1 };
// scheduleOnce (src/notifications.ts) refuses a time before the real clock, so the test's "now" is next year, not a fixed
// year that the real clock would one day pass (docs/CALENDAR-AUDIT.md).
const Y = new Date().getFullYear() + 1;
let passed = 0;
const test = async (name, fn) => { try { await fn(); passed++; } catch (e) { console.error('FAIL', name, e); process.exitCode = 1; } };

await test('save schedules 3 yearly firings on a phone, at the chosen time', async () => {
  const r = await S.saveDraft(draft, undefined, new Date(Y, 5, 1, 9, 0));
  assert.equal(r.ok, true);
  const mine = n.scheduled.filter((x) => x.identifier.startsWith('rem:'));
  assert.equal(mine.length, 3);
  assert.deepEqual([mine[0].trigger.date.getMonth(), mine[0].trigger.date.getDate(), mine[0].trigger.date.getHours(), mine[0].trigger.date.getMinutes()], [11, 24, 7, 5]);
  assert.equal(mine[0].content.data.url, '/calendar');
  assert.ok(store.has('sangat-saathi:reminders-fix:v1')); // saved, so it is rescheduled after a restart
});
await test('bad input is refused and nothing is scheduled', async () => {
  fake.reset();
  assert.equal((await S.saveDraft({ ...draft, title: '' })).error, 'title');
  assert.equal((await S.saveDraft({ ...draft, date: '2020-02-30', yearly: false })).error, 'date');
  assert.equal(n.scheduled.length, 0);
});
await test('switch off cancels; delete cancels and forgets; rescheduleAll after restart re-arms', async () => {
  const id = JSON.parse(store.get('sangat-saathi:reminders-fix:v1'))[0].id;
  fake.reset();
  await S.setOn(id, false);
  assert.ok(n.cancelled.includes(`rem:${id}:0`)); assert.equal(n.scheduled.length, 0);
  await S.setOn(id, true);
  assert.equal(n.scheduled.length, 3);
  fake.reset();
  await S.rescheduleAll(new Date(Y, 5, 2));
  assert.equal(n.scheduled.length, 3);
  fake.reset();
  await S.remove(id);
  assert.equal(n.scheduled.length, 0); assert.ok(n.cancelled.includes(`rem:${id}:2`));
  assert.deepEqual(JSON.parse(store.get('sangat-saathi:reminders-fix:v1')), []);
});
await test('permission missing: saved but nothing scheduled, permission reported', async () => {
  fake.reset(); n.perm = { granted: false, canAskAgain: false };
  const r = await S.saveDraft({ ...draft, title: 'Needs perm' });
  assert.equal(r.ok, true); assert.equal(r.permission, 'blocked'); assert.equal(n.scheduled.length, 0);
});
await test('test reminder is a 60 second timer', async () => {
  fake.reset();
  assert.equal(await S.sendTestIn1Minute(), 'granted');
  const t = n.scheduled.find((x) => x.identifier === 'rem-test');
  assert.equal(t.trigger.seconds, 60);
});
await test('web: no phone scheduling; permission API is used', async () => {
  globalThis.__os = 'web'; fake.reset();
  globalThis.Notification = { permission: 'default', requestPermission: async () => 'granted' };
  assert.equal(await S.askPermission(), 'granted');
  const r = await S.saveDraft({ ...draft, title: 'Web one' });
  assert.equal(r.ok, true); assert.equal(n.scheduled.length, 0);
  delete globalThis.Notification;
  assert.equal(await S.askPermission(), 'unsupported');
  globalThis.__os = 'android';
});
await test('the server is given every coming time of each reminder that is on, with the tag the page uses', async () => {
  const now = new Date(2026, 11, 20, 8, 0);
  const on = { id: 'r1', eventId: null, title: 'Birthday', month: 12, day: 25, year: null, hour: 7, minute: 5, leadDays: 0, on: true };
  const off = { ...on, id: 'r2', on: false };
  const f = S.pushFires([on, off], now, 'en');
  assert.equal(f.length, 2, 'within 399 days: 25 Dec this year and next year');
  assert.equal(f[0].tag, `r1:${f[0].at}`);
  assert.equal(new Date(f[0].at).getDate(), 25);
  assert.ok(f[0].title && f[0].body);
  assert.ok(f.every((x) => x.tag.startsWith('r1:')), 'a reminder that is off is not sent');
  assert.equal(S.pushFires([], now).length, 0);
});
// docs/CALENDAR-AUDIT.md, bug 1: the one-time move from the old switch keeps a one-off event's own year.
await test('old one-switch reminders move over with the event\'s own year', async () => {
  fake.reset();
  store.set('sangat-saathi:calendar:reminders:v1', JSON.stringify(['c30-x']));
  const ev = { id: 'c30-x', title: 'A day in 2030', date: '2030-05-10', month: 5, day: 10, year: 2030, category: 'Gurpurab', gurmukhi: '', note: '', checked: true, needsReview: false };
  await S.migrateOld([ev]);
  const moved = JSON.parse(store.get('sangat-saathi:reminders-fix:v1')).find((r) => r.eventId === 'c30-x');
  assert.ok(moved, 'moved into the new list');
  assert.equal(moved.year, 2030);
  assert.ok(n.cancelled.includes('calendar:c30-x'), 'the old schedule is cancelled');
});
// docs/CALENDAR-AUDIT.md, bug 2: coming back to the app after allowing notifications in the phone's settings (or after
// a move to another time zone) schedules every reminder again; nothing changed, nothing is redone.
await test('back in the app: reschedules only when the permission or the time zone changed', async () => {
  fake.reset();
  await S.rescheduleAll();
  fake.reset();
  assert.equal(await S.rescheduleIfChanged(), false);
  assert.equal(n.scheduled.length + n.cancelled.length, 0, 'nothing redone');
  n.perm = { granted: false, canAskAgain: true };
  assert.equal(await S.rescheduleIfChanged(), true);
  assert.equal(n.scheduled.length, 0, 'still not allowed: nothing scheduled');
  fake.reset(); // allowed again in the phone's settings
  assert.equal(await S.rescheduleIfChanged(), true);
  const on = JSON.parse(store.get('sangat-saathi:reminders-fix:v1')).filter((r) => r.on);
  assert.ok(on.length > 0);
  for (const r of on) assert.ok(n.scheduled.some((x) => x.identifier === `rem:${r.id}:0`), `rescheduled ${r.title}`);
  globalThis.__os = 'web'; fake.reset();
  assert.equal(await S.rescheduleIfChanged(), false, 'a web page has nothing to schedule');
  globalThis.__os = 'android';
});
// docs/CALENDAR-AUDIT.md, bug 3: reminders saved while notifications were refused are scheduled once they are allowed,
// for example when the next reminder is added, not only the one just added.
await test('allowing notifications on the next save schedules the reminders saved before', async () => {
  fake.reset();
  await S.rescheduleAll();
  n.perm = { granted: false, canAskAgain: false };
  const a = await S.saveDraft({ ...draft, title: 'Saved while refused' });
  assert.equal(a.permission, 'blocked');
  fake.reset(); // allowed now
  const b = await S.saveDraft({ ...draft, title: 'Added once allowed' });
  assert.equal(b.permission, 'granted');
  assert.ok(n.scheduled.some((x) => x.identifier === `rem:${a.reminder.id}:0`), 'the earlier reminder is scheduled too');
  assert.ok(n.scheduled.some((x) => x.identifier === `rem:${b.reminder.id}:0`));
  fake.reset(); // nothing changed: one more save schedules only its own reminder
  const c = await S.saveDraft({ ...draft, title: 'One more' });
  assert.ok(n.scheduled.length > 0 && n.scheduled.every((x) => x.identifier.startsWith(`rem:${c.reminder.id}:`)));
});
console.log(`reminders store: ${passed}/10 tests passed`);
