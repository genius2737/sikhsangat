// The Gurbani alarm's scheduling (src/alarm/schedule.ts) with the phone modules faked (scripts/test-mocks): a snooze survives
// opening the app (H24), and an alarm that had to be switched off says so. Tests only.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/alarm/schedule.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './../../scripts/test-mocks/register.mjs';

const S = await import('./schedule.ts');
const { SNOOZE_ID, ALARM_IDS, exactState } = await import('./logic.ts');
const fake = await import('../../scripts/test-mocks/expo-notifications.mjs');
const n = globalThis.__n;
const store = globalThis.__store;
const track = { key: 'library:t1', title: 'Asa Di Vaar', url: 'https://example.org/a.mp3', kind: 'library' };
const alarm = { enabled: true, hour: 4, minute: 0, days: [2, 3], track, snooze: 10, routine: false };
let count = 0;
const test = async (name, fn) => {
  fake.reset(); store.clear(); globalThis.__os = 'android'; globalThis.__storeFail = false;
  await fn(); count++; console.log('ok  :', name);
};

await test('H24: opening the app keeps a snooze that is waiting; changing or stopping the alarm still ends it', async () => {
  await S.applyAlarm(alarm, true);
  assert.equal(await S.snoozeAlarm(alarm), true);
  assert.equal(n.scheduled.at(-1).identifier, SNOOZE_ID);
  n.cancelled = [];
  await S.syncAlarmOnStart();
  assert.ok(!n.cancelled.includes(SNOOZE_ID), 'the snooze still rings');
  assert.ok(ALARM_IDS.every((id) => n.cancelled.includes(id)), 'the weekly alarm is made again as before');
  n.cancelled = [];
  await S.applyAlarm({ ...alarm, enabled: false });
  assert.ok(n.cancelled.includes(SNOOZE_ID), 'switched off by the person: nothing rings');
});
await test('an alarm switched off because notifications are not allowed is remembered, and forgotten when it is on again', async () => {
  await S.applyAlarm(alarm, true);
  assert.equal(await S.loadAlarmStopped(), false);
  n.perm = { granted: false, canAskAgain: false };
  await S.syncAlarmOnStart();
  assert.equal((await S.loadAlarm()).enabled, false);
  assert.equal(await S.loadAlarmStopped(), true, 'Settings can say so');
  await S.syncAlarmOnStart();
  assert.equal(await S.loadAlarmStopped(), true, 'still said at the next start');
  n.perm = { granted: true };
  const back = await S.applyAlarm({ ...(await S.loadAlarm()), enabled: true }, true);
  assert.equal(back.alarm.enabled, true);
  assert.deepEqual(back.alarm.track, track, 'the kirtan and the days were kept');
  assert.equal(await S.loadAlarmStopped(), false);
});
await test('"Leave off" and a person who never had it on: nothing is said', async () => {
  n.perm = { granted: false, canAskAgain: true }; n.requestResult = { granted: false, canAskAgain: true };
  await S.applyAlarm(alarm, true);
  assert.equal(await S.loadAlarmStopped(), false, 'refused just now: the screen has told them');
  n.perm = { granted: true };
  await S.applyAlarm(alarm, true);
  n.perm = { granted: false, canAskAgain: false };
  await S.syncAlarmOnStart();
  await S.forgetAlarmStopped();
  assert.equal(await S.loadAlarmStopped(), false);
});
await test('when the phone gives no answer about permission the alarm is not switched off', async () => {
  await S.applyAlarm(alarm, true);
  n.scheduled = []; n.cancelled = []; n.throwOn = 'channel';
  await S.syncAlarmOnStart();
  assert.equal((await S.loadAlarm()).enabled, true);
  assert.deepEqual(n.cancelled, [], 'the alarm that is already set is left alone');
  assert.equal(await S.loadAlarmStopped(), false);
});
await test('H24: exact alarms: warned only when the phone says no', async () => {
  assert.equal(exactState(true), 'ok');
  assert.equal(exactState(false), 'late');
  assert.equal(exactState(null), 'unknown', 'a build that cannot ask says nothing');
  const set = fs.readFileSync(new URL('../../app/settings.tsx', import.meta.url), 'utf8');
  assert.match(set, /exact === 'late'/);
  assert.match(set, /loadAlarmStopped/);
  const mod = fs.readFileSync(new URL('../../modules/sangat-bgvoice/android/src/main/java/expo/modules/sangatbgvoice/BgVoiceModule.kt', import.meta.url), 'utf8');
  assert.match(mod, /canScheduleExactAlarms\(\)/);
  // One tap from the warning to the phone's own page where it is allowed.
  assert.match(set, /onPress=\{openExact\}/);
  assert.match(mod, /Function\("openExactAlarmSettings"\)[\s\S]{0,160}ACTION_REQUEST_SCHEDULE_EXACT_ALARM/);
});
await test('the alarm\'s own line in the phone\'s notification settings is in the app language', async () => {
  const { alarmText } = await import('./strings.ts');
  n.channels = [];
  await S.syncAlarmOnStart();
  await S.applyAlarm(alarm, true, (en, v) => alarmText('pa', en, v));
  const [, c] = n.channels.filter(([id]) => id === 'kirtan-alarm').at(-1);
  assert.match(c.name, /[\u0A00-\u0A7F]/); assert.match(c.description, /[\u0A00-\u0A7F]/);
  assert.doesNotMatch(c.name + c.description, /[A-Za-z]/);
});
console.log(`alarm schedule: ${count} tests passed`);
