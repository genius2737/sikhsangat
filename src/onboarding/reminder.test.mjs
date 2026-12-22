// The tour's reminder switch really schedules and cancels the daily reminders (task "unchecked",
// docs/UNCHECKED-AUDIT.md). Runs the same functions src/onboarding/ReminderStep.tsx calls, with expo-notifications and
// AsyncStorage faked by scripts/test-mocks (the fake records every schedule and cancel).
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/onboarding/reminder.test.mjs (also part of backend npm test).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../../scripts/test-mocks/register.mjs';

const N = await import('../notifications.ts');
const O = await import('./logic.ts');
const fake = await import('../../scripts/test-mocks/expo-notifications.mjs');
const n = globalThis.__n;
const store = globalThis.__store;
const KEY = 'sangat-saathi:reminders:v1';

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const fresh = () => { fake.reset(); store.clear(); globalThis.__os = 'android'; globalThis.__storeFail = false; };
const daily = () => n.scheduled.filter((s) => s.trigger.type === 'daily').map((s) => `${s.identifier}@${s.trigger.hour}:${s.trigger.minute}`).sort();
const saved = () => JSON.parse(store.get(KEY));

// What the switch does, step by step, as ReminderStep runs it: check, maybe ask, then update(withTourReminders(...)).
async function switchOn(r) {
  const first = O.stageOnSwitch(await N.ensurePermission(false));
  let stage = first;
  if (first === 'ask') {
    stage = O.stageAfterAsk(await N.ensurePermission(true, false));
    n.perm = n.requestResult; // a real phone remembers the answer; the shared fake does not do this by itself
  }
  if (stage !== 'turnOn') return { stage, res: null };
  return { stage, res: await N.applyReminders(O.withTourReminders(r, true), false) };
}

test('switch on, permission already given: Amrit Vela and Nitnem are scheduled daily at their times', async () => {
  fresh();
  const r = await N.loadReminders();
  const { stage, res } = await switchOn({ ...r, amrit: { ...r.amrit, hour: 4, minute: 0 }, nitnem: { ...r.nitnem, hour: 7, minute: 15 } });
  assert.equal(stage, 'turnOn');
  assert.equal(res.permission, 'granted');
  assert.deepEqual(daily(), ['amrit-vela-reminder@4:0', 'nitnem-reminder@7:15']);
  assert.equal(n.requests, 0, 'nothing asked when already allowed');
  assert.ok(saved().amrit.enabled && saved().nitnem.enabled, 'saved on, so Settings shows them on');
});

test('switch on, not yet asked: the phone asks once, then both are scheduled', async () => {
  fresh();
  n.perm = { granted: false, canAskAgain: true };
  n.requestResult = { granted: true, canAskAgain: true };
  const { stage } = await switchOn(await N.loadReminders());
  assert.equal(O.stageOnSwitch('denied'), 'ask', 'the reason and Continue show first');
  assert.equal(stage, 'turnOn');
  assert.equal(n.requests, 1);
  assert.deepEqual(daily().map((x) => x.split('@')[0]), ['amrit-vela-reminder', 'nitnem-reminder']);
});

test('switch on, the person says no: nothing is scheduled, nothing saved as on, an honest line', async () => {
  fresh();
  n.perm = { granted: false, canAskAgain: true };
  n.requestResult = { granted: false, canAskAgain: true };
  const { stage } = await switchOn(await N.loadReminders());
  assert.equal(stage, 'notAllowed');
  assert.deepEqual(daily(), []);
  assert.equal(store.get(KEY), undefined, 'nothing saved');
});

test('switch on, notifications blocked in the phone settings: says so at once, no dead Continue button', async () => {
  fresh();
  n.perm = { granted: false, canAskAgain: false };
  const { stage } = await switchOn(await N.loadReminders());
  assert.equal(stage, 'blocked');
  assert.equal(n.requests, 0, 'no question the phone would not show');
  assert.deepEqual(daily(), []);
});

test('switch off cancels both daily reminders and saves them off', async () => {
  fresh();
  const r = await N.loadReminders();
  await switchOn(r);
  assert.equal(daily().length, 2);
  n.scheduled.length = 0; n.cancelled.length = 0;
  const res = await N.applyReminders(O.withTourReminders(saved(), false), false);
  assert.ok(n.cancelled.includes('amrit-vela-reminder') && n.cancelled.includes('nitnem-reminder'));
  assert.deepEqual(daily(), [], 'nothing scheduled again');
  assert.ok(!res.reminders.amrit.enabled && !res.reminders.nitnem.enabled);
  assert.ok(!saved().amrit.enabled && !saved().nitnem.enabled);
});

test('switch off keeps a Hukamnama reminder set in Settings', async () => {
  fresh();
  const r = await N.loadReminders({ hukam: { enabled: true, hour: 6, minute: 30 } });
  await N.applyReminders(O.withTourReminders(r, true), false);
  n.scheduled.length = 0;
  await N.applyReminders(O.withTourReminders(saved(), false), false);
  assert.deepEqual(daily(), ['hukam-reminder@6:30']);
});

test('the switch only touches Amrit Vela and Nitnem, and every permission answer has a stage', () => {
  const r = { hukam: { enabled: true, hour: 1, minute: 2 }, amrit: { enabled: false, hour: 4, minute: 0, message: 'x' }, nitnem: { enabled: false, hour: 7, minute: 0 } };
  const on = O.withTourReminders(r, true);
  assert.deepEqual(on.hukam, r.hukam);
  assert.equal(on.amrit.message, 'x');
  assert.ok(on.amrit.enabled && on.nitnem.enabled && !r.amrit.enabled, 'a copy, not changed in place');
  for (const p of ['granted', 'denied', 'blocked', 'unsupported', 'default']) {
    assert.ok(['turnOn', 'ask', 'blocked', 'noBrowser'].includes(O.stageOnSwitch(p)), p);
    assert.ok(['turnOn', 'notAllowed', 'blocked', 'noBrowser'].includes(O.stageAfterAsk(p)), p);
  }
  assert.equal(O.stageOnSwitch('unsupported'), 'noBrowser');
});

test('ReminderStep is wired to these functions and to the same reminders Settings uses', () => {
  const src = readFileSync(new URL('./ReminderStep.tsx', import.meta.url), 'utf8');
  assert.match(src, /useReminders\(/);
  assert.match(src, /withTourReminders\(r, on\)/);
  assert.match(src, /update\(both\(false\)/);
  assert.match(src, /update\(both\(true\)/);
  assert.match(src, /stageOnSwitch\(await currentPermission\(\)\)/);
  assert.match(src, /stageAfterAsk\(p\)/);
});

let passed = 0;
for (const [name, fn] of tests) {
  try { await fn(); passed++; console.log('ok  : ' + name); } catch (e) { console.error('FAIL: ' + name + '\n' + e.stack); process.exitCode = 1; }
}
console.log(`${passed} of ${tests.length} onboarding reminder tests passed`);
if (passed !== tests.length) process.exit(1);
