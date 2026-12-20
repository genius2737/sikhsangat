// Tests for src/calendar/remindStore.ts with the Expo modules faked. Run: npm run test:reminders
import assert from 'node:assert/strict';
import './../../scripts/test-mocks/register.mjs';
const S = await import('./remindStore.ts');
const fake = await import('../../scripts/test-mocks/expo-notifications.mjs');
const n = globalThis.__n; const store = globalThis.__store;
globalThis.__os = 'android'; globalThis.__opened = []; globalThis.__pushed = [];
const draft = { eventId: null, title: 'Birthday', date: '12-25', yearly: true, hour: 7, minute: 5, leadDays: 1 };
let passed = 0;
const test = async (name, fn) => { try { await fn(); passed++; } catch (e) { console.error('FAIL', name, e); process.exitCode = 1; } };

await test('save schedules 3 yearly firings on a phone, at the chosen time', async () => {
  const r = await S.saveDraft(draft, undefined, new Date(2026, 5, 1, 9, 0));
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
  await S.rescheduleAll(new Date(2026, 5, 2));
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
console.log(`reminders store: ${passed}/7 tests passed`);
