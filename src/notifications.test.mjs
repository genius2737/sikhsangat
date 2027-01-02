// Tests for src/notifications.ts with the Expo modules faked (scripts/test-mocks). Tests only.
// Run: npm run test:notifications
import assert from 'node:assert/strict';
import './../scripts/test-mocks/register.mjs';

const N = await import('./notifications.ts');
const fake = await import('../scripts/test-mocks/expo-notifications.mjs');
const n = globalThis.__n;
const store = globalThis.__store;
const KEY = 'sangat-saathi:reminders:v1';

let passed = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
function fresh() {
  fake.reset(); store.clear();
  globalThis.__os = 'android'; globalThis.__storeFail = false; globalThis.__pushed = []; globalThis.__opened = []; globalThis.__pushThrows = false;
}
const on = (h, m) => ({ enabled: true, hour: h, minute: m });
const tick = () => new Promise((r) => setTimeout(r, 5));

test('cleanMessage tidies spaces, caps length, ignores non-text', () => {
  assert.equal(N.cleanMessage('  a \n\t b  '), 'a b');
  assert.equal(N.cleanMessage('x'.repeat(500)).length, N.MESSAGE_MAX);
  for (const v of [null, 5, {}, undefined]) assert.equal(N.cleanMessage(v), '');
});
test('formatTime pads', () => { assert.equal(N.formatTime(4, 5), '04:05'); assert.equal(N.formatTime(23, 59), '23:59'); });
test('loadReminders: nothing saved gives defaults, fallback seeds, bad JSON falls back', async () => {
  assert.deepEqual(await N.loadReminders(), N.DEFAULT_REMINDERS);
  const seeded = await N.loadReminders({ hukam: on(7, 30) });
  assert.deepEqual(seeded.hukam, on(7, 30));
  store.set(KEY, '{not json');
  assert.deepEqual(await N.loadReminders(), N.DEFAULT_REMINDERS);
  globalThis.__storeFail = true;
  assert.deepEqual(await N.loadReminders(), N.DEFAULT_REMINDERS);
});
test('saveReminders cleans values; load round-trips; storage failure is swallowed', async () => {
  await N.saveReminders({ hukam: { enabled: true, hour: 99, minute: -4.6 }, amrit: { enabled: 'yes', hour: 'x', minute: 5, message: '  hi   there ' } });
  const r = await N.loadReminders();
  assert.deepEqual(r.hukam, { enabled: true, hour: 23, minute: 0 });
  assert.deepEqual(r.amrit, { enabled: false, hour: 4, minute: 5, message: 'hi there' });
  globalThis.__storeFail = true;
  await N.saveReminders(N.DEFAULT_REMINDERS);
});
test('ensurePermission: granted, ask=false never prompts, can-ask, blocked, thrown error', async () => {
  assert.equal(await N.ensurePermission(true), 'granted');
  assert.deepEqual(n.channels[0][0], N.CHANNEL_ID);
  n.perm = { granted: false, canAskAgain: true };
  assert.equal(await N.ensurePermission(false), 'denied');
  assert.equal(n.requests, 0);
  n.perm = { granted: false, canAskAgain: false };
  assert.equal(await N.ensurePermission(true), 'blocked');
  assert.equal(n.requests, 0);
  n.perm = { granted: false, canAskAgain: true };
  n.requestResult = { granted: true };
  assert.equal(await N.ensurePermission(true), 'granted');
  n.requestResult = { granted: false, canAskAgain: true };
  assert.equal(await N.ensurePermission(true), 'denied');
  n.requestResult = { granted: false, canAskAgain: false };
  assert.equal(await N.ensurePermission(true), 'blocked');
  n.throwOn = 'channel';
  assert.equal(await N.ensurePermission(true), 'denied');
});
test('ensurePermission: iOS provisional counts as granted; no channel off Android', async () => {
  globalThis.__os = 'ios';
  n.perm = { granted: false, canAskAgain: true, ios: { status: 3 } };
  assert.equal(await N.ensurePermission(false), 'granted');
  assert.equal(n.channels.length, 0);
});
test('permissionHelp differs by platform and never mentions the web page sending reminders on a phone', () => {
  const t = {};
  for (const os of ['web', 'ios', 'android']) { globalThis.__os = os; t[os] = N.permissionHelp(); }
  assert.equal(new Set(Object.values(t)).size, 3);
  assert.match(t.web, /web page/);
  assert.match(t.ios, /Allow Notifications/);
});
test('scheduleOnce: past date and missing permission schedule nothing; good date schedules once with the id', async () => {
  const base = { id: 'x', title: 't', body: 'b' };
  assert.equal(await N.scheduleOnce({ ...base, date: new Date(Date.now() - 1000) }), false);
  assert.equal(await N.scheduleOnce({ ...base, date: 'soon' }), false);
  n.perm = { granted: false, canAskAgain: true };
  assert.equal(await N.scheduleOnce({ ...base, date: new Date(Date.now() + 9e5) }), false);
  assert.equal(n.scheduled.length, 0);
  n.perm = { granted: true };
  const date = new Date(Date.now() + 9e5);
  assert.equal(await N.scheduleOnce({ ...base, date, url: '/nitnem' }), true);
  assert.equal(n.scheduled.length, 1);
  assert.equal(n.scheduled[0].identifier, 'x');
  assert.equal(n.scheduled[0].content.data.url, '/nitnem');
  assert.deepEqual(n.scheduled[0].trigger, { type: 'date', date, channelId: N.CHANNEL_ID });
  assert.ok(n.cancelled.includes('x')); // an earlier one with the same id is replaced
});
test('cancel ignores a failure', async () => { n.throwOn = 'cancel'; await N.cancel('a'); });
test('applyReminders with both off cancels both, schedules nothing, saves', async () => {
  const res = await N.applyReminders(N.DEFAULT_REMINDERS);
  assert.equal(res.permission, 'granted');
  assert.deepEqual(n.cancelled.sort(), ['amrit-vela-reminder', 'hukam-reminder', 'nitnem-reminder']);
  assert.equal(n.scheduled.length, 0);
  assert.ok(store.has(KEY));
});
test('applyReminders schedules daily triggers, default Amrit Vela text, custom text', async () => {
  const r = { hukam: on(6, 15), amrit: { ...on(4, 0), message: '' } };
  const res = await N.applyReminders(r);
  assert.equal(res.permission, 'granted');
  const [h, a] = n.scheduled;
  assert.equal(h.identifier, 'hukam-reminder');
  assert.deepEqual(h.trigger, { type: 'daily', hour: 6, minute: 15, channelId: N.CHANNEL_ID });
  assert.equal(h.content.data.url, '/hukamnama');
  assert.equal(a.content.body, N.DEFAULT_AMRIT_MESSAGE);
  assert.equal(a.content.data.url, '/nitnem');
  fake.reset();
  await N.applyReminders({ hukam: { enabled: false, hour: 6, minute: 0 }, amrit: { ...on(4, 0), message: 'Wake up' } });
  assert.equal(n.scheduled.length, 1);
  assert.equal(n.scheduled[0].content.body, 'Wake up');
});
test('applyReminders without permission switches both off and saves that, no prompt when ask=false', async () => {
  n.perm = { granted: false, canAskAgain: true };
  const res = await N.applyReminders({ hukam: on(6, 0), amrit: { ...on(4, 0), message: '' } }, false);
  assert.equal(res.permission, 'denied');
  assert.equal(res.reminders.hukam.enabled, false);
  assert.equal(res.reminders.amrit.enabled, false);
  assert.equal(n.scheduled.length, 0);
  assert.equal(n.requests, 0);
  assert.equal(JSON.parse(store.get(KEY)).hukam.enabled, false);
});
test('applyReminders with ask=true prompts and schedules when allowed', async () => {
  n.perm = { granted: false, canAskAgain: true };
  const res = await N.applyReminders({ hukam: on(6, 0), amrit: { ...on(4, 0), message: '' } }, true);
  assert.equal(res.permission, 'granted');
  assert.equal(n.requests, 1);
  assert.equal(n.scheduled.length, 2);
});
test('quick successive changes run one after another', async () => {
  const a = N.applyReminders({ hukam: on(5, 0), amrit: { ...on(4, 0), message: '' } });
  const b = N.applyReminders({ hukam: on(8, 0), amrit: { ...on(4, 0), message: '' } });
  await Promise.all([a, b]);
  const hukam = n.scheduled.filter((s) => s.identifier === 'hukam-reminder');
  assert.equal(hukam.length, 2);
  assert.equal(hukam[1].trigger.hour, 8);
  assert.equal(JSON.parse(store.get(KEY)).hukam.hour, 8);
});
test('setFeatureDaily: off cancels, on schedules with a clean time, no permission returns the state', async () => {
  assert.equal(await N.setFeatureDaily('aff', { enabled: false, hour: 1, minute: 1 }, 't', 'b', '/affirmations'), 'granted');
  assert.deepEqual(n.cancelled, ['aff']);
  assert.equal(n.scheduled.length, 0);
  await N.setFeatureDaily('aff', { enabled: true, hour: 30, minute: 5 }, 't', 'b', '/affirmations');
  assert.equal(n.scheduled[0].trigger.hour, 23);
  assert.equal(n.scheduled[0].content.data.url, '/affirmations');
  fake.reset(); n.perm = { granted: false, canAskAgain: false };
  assert.equal(await N.setFeatureDaily('aff', on(1, 1), 't', 'b', '/calendar'), 'blocked');
  assert.equal(n.scheduled.length, 0);
});
test('syncRemindersOnStart reschedules from saved prefs and never prompts', async () => {
  await N.saveReminders({ hukam: on(7, 0), amrit: { ...on(4, 0), message: '' } });
  await N.syncRemindersOnStart();
  assert.equal(n.scheduled.length, 2);
  fake.reset(); n.perm = { granted: false, canAskAgain: true };
  await N.syncRemindersOnStart();
  assert.equal(n.requests, 0);
  assert.equal(JSON.parse(store.get(KEY)).hukam.enabled, false);
});
test('sendTestNotification: schedules a 5 second one; returns the state when not allowed', async () => {
  assert.equal(await N.sendTestNotification(), 'granted');
  assert.equal(n.scheduled[0].identifier, 'test-reminder');
  assert.equal(n.scheduled[0].trigger.seconds, 5);
  fake.reset(); n.perm = { granted: false, canAskAgain: false };
  assert.equal(await N.sendTestNotification(), 'blocked');
  assert.equal(n.scheduled.length, 0);
});
test('setHukamReminder returns whether the result is what was asked for', async () => {
  assert.equal(await N.setHukamReminder(true, 6, 0), true);
  assert.equal(n.scheduled.length, 1);
  fake.reset(); n.perm = { granted: false, canAskAgain: false };
  assert.equal(await N.setHukamReminder(true, 6, 0), false);
  assert.equal(await N.setHukamReminder(false, 6, 0), true);
});
test('the notification handler shows a banner and plays a sound', async () => {
  const h = await n.handler.handleNotification();
  assert.equal(h.shouldShowBanner, true);
  assert.equal(h.shouldPlaySound, true);
});

// ---- Taps ----
let seq = 0;
const tap = (data, over = {}) => ({
  actionIdentifier: 'default',
  notification: { date: 1000 + ++seq, request: { identifier: 'id' + seq, content: { data } } },
  ...over,
});
test('a tap on a reminder opens its route; a route outside the list opens Hukamnama', async () => {
  N.handleNotificationResponse(tap({ kind: 'sangat-saathi-reminder', url: '/nitnem' }));
  N.handleNotificationResponse(tap({ kind: 'sangat-saathi-reminder', url: '/admin' }));
  N.handleNotificationResponse(tap({ kind: 'sangat-saathi-reminder' }));
  await tick();
  assert.deepEqual(globalThis.__pushed, ['/nitnem', '/hukamnama', '/hukamnama']);
});
test('the reminder of one shabad opens that shabad, of every book; a number that is none opens the page of them all', async () => {
  for (const shabad of ['p1', 'j0', 'g186', 'm49', 'd20', 'r4', 'x1', 'p1/../..', 5]) N.handleNotificationResponse(tap({ kind: 'sangat-saathi-reminder', url: '/rakhya', shabad }));
  await tick();
  assert.deepEqual(globalThis.__pushed, [...['p1', 'j0', 'g186', 'm49', 'd20', 'r4'].map((id) => ({ pathname: '/rakhya/shabad', params: { id } })), '/rakhya', '/rakhya', '/rakhya']);
});
test('taps that are not ours, not the default action, or empty do nothing', async () => {
  N.handleNotificationResponse(tap({ kind: 'other', url: '/nitnem' }));
  N.handleNotificationResponse(tap(undefined));
  N.handleNotificationResponse(tap({ kind: 'sangat-saathi-reminder' }, { actionIdentifier: 'dismiss' }));
  N.handleNotificationResponse(null);
  N.handleNotificationResponse(undefined);
  await tick();
  assert.deepEqual(globalThis.__pushed, []);
});
test('the same tap delivered twice (cold start) is handled once', async () => {
  const r = tap({ kind: 'sangat-saathi-reminder', url: '/calendar' });
  N.handleNotificationResponse(r); N.handleNotificationResponse(r);
  await tick();
  assert.deepEqual(globalThis.__pushed, ['/calendar']);
});
test('a news alert opens the in-app viewer, once; an unsafe link does not', async () => {
  const r = tap({ kind: 'sangat-saathi-news', url: 'https://example.com/story' });
  N.handleNotificationResponse(r); N.handleNotificationResponse(r);
  assert.deepEqual(globalThis.__opened, ['https://example.com/story']);
  N.handleNotificationResponse(tap({ kind: 'sangat-saathi-news', url: 'javascript:alert(1)' }));
  assert.deepEqual(globalThis.__opened, ['https://example.com/story']);
  assert.deepEqual(globalThis.__pushed, []);
});
test('a router failure on a tap is swallowed', async () => {
  globalThis.__pushThrows = true;
  N.handleNotificationResponse(tap({ kind: 'sangat-saathi-reminder' }));
  await tick();
});
test('listenForNotificationTaps handles the cold-start tap, subscribes, and unsubscribes', async () => {
  n.last = tap({ kind: 'sangat-saathi-reminder', url: '/affirmations' });
  const off = N.listenForNotificationTaps();
  assert.equal(n.listeners.length, 1);
  n.listeners[0](tap({ kind: 'sangat-saathi-reminder', url: '/nitnem' }));
  await tick();
  assert.deepEqual(globalThis.__pushed, ['/affirmations', '/nitnem']);
  off();
  assert.equal(n.removed, true);
});
test('listenForNotificationTaps does nothing on the web', () => {
  globalThis.document = {};
  try { const off = N.listenForNotificationTaps(); off(); assert.equal(n.listeners.length, 0); } finally { delete globalThis.document; }
});
test('daily Nitnem reminder (feat_reminders_fix) schedules daily to /nitnem; off by default; denied permission switches it off', async () => {
  assert.equal(N.DEFAULT_REMINDERS.nitnem.enabled, false);
  await N.applyReminders({ ...N.DEFAULT_REMINDERS, nitnem: on(7, 15) });
  const s = n.scheduled.find((x) => x.identifier === 'nitnem-reminder');
  assert.equal(s.trigger.hour, 7); assert.equal(s.trigger.minute, 15); assert.equal(s.content.data.url, '/nitnem');
  fake.reset(); n.perm = { granted: false, canAskAgain: false };
  const res = await N.applyReminders({ ...N.DEFAULT_REMINDERS, nitnem: on(7, 15) });
  assert.equal(res.reminders.nitnem.enabled, false);
});

test('web: nothing is scheduled with the phone API, the choice is still saved, and denied switches it off', async () => {
  globalThis.__os = 'web';
  const res = await N.applyReminders({ ...N.DEFAULT_REMINDERS, amrit: { ...on(4, 0), message: '' }, nitnem: on(7, 0) });
  assert.equal(n.scheduled.length + n.cancelled.length, 0);
  assert.equal(res.reminders.amrit.enabled && res.reminders.nitnem.enabled, true);
  assert.equal((await N.loadReminders()).nitnem.enabled, true);
  n.perm = { granted: false, canAskAgain: false };
  assert.equal((await N.applyReminders(res.reminders)).reminders.amrit.enabled, false);
});
test('dueDaily: only enabled times passed since the last look, over midnight, not after a long sleep', () => {
  const r = { ...N.DEFAULT_REMINDERS, amrit: { ...on(4, 0), message: 'Wake' }, nitnem: on(0, 0) };
  const at = (d, h, m, s = 0) => new Date(2026, 11, d, h, m, s);
  assert.deepEqual(N.dueDaily(r, at(14, 3, 59, 45), at(14, 4, 0, 15)).map((x) => [x.title, x.body]), [['Amrit Vela', 'Wake']]);
  assert.deepEqual(N.dueDaily(r, at(14, 4, 0, 15), at(14, 4, 0, 45)), []); // once only
  assert.deepEqual(N.dueDaily(r, at(14, 23, 59, 45), at(15, 0, 0, 15)).map((x) => x.title), ['Nitnem']);
  assert.deepEqual(N.dueDaily(r, at(14, 3, 0), at(14, 9, 0)), []); // slept for hours
  assert.deepEqual(N.dueDaily(N.DEFAULT_REMINDERS, at(14, 3, 59), at(14, 4, 1)), []);
});

// ---- The app language, and reminders that switch themselves off (critique M48) ----
const OFF = 'sangat-saathi:reminders-off:v1';
test('notifications are in the app language; a new language writes them again; your own message stays as written', async () => {
  await N.applyReminders({ hukam: on(6, 0), amrit: { ...on(4, 0), message: 'Wake up' }, nitnem: on(7, 0) });
  assert.deepEqual(n.scheduled.map((s) => s.content.title), ['Daily Hukamnama', 'Amrit Vela', 'Nitnem']);
  for (const [lang, script] of [['pa', /[\u0A00-\u0A7F]/], ['hi', /[\u0900-\u097F]/]]) {
    fake.reset();
    await N.setDailyLang(lang);
    assert.equal(n.scheduled.length, 3, lang);
    for (const s of n.scheduled) { assert.match(s.content.title, script); if (s.identifier !== 'amrit-vela-reminder') assert.match(s.content.body, script); }
    assert.equal(n.scheduled.find((s) => s.identifier === 'amrit-vela-reminder').content.body, 'Wake up');
    assert.match(n.channels[0][1].name, script, "the name in the phone's own notification settings");
    fake.reset();
    await N.setDailyLang(lang);
    assert.equal(n.scheduled.length, 0, 'the same language: nothing to do');
    await N.syncRemindersOnStart();
    assert.match(n.scheduled[0].content.body, script, 'after a restart too');
    await N.sendTestNotification();
    assert.match(n.scheduled.at(-1).content.body, script);
  }
  const at = (h, m, s) => new Date(2026, 11, 14, h, m, s);
  assert.match(N.dueDaily({ ...N.DEFAULT_REMINDERS, nitnem: on(7, 0) }, at(6, 59, 45), at(7, 0, 15), 'pa')[0].title, /[\u0A00-\u0A7F]/, 'the web clock');
});
test('permission taken away: the reminders that were on are remembered, so Settings can say which stopped', async () => {
  await N.applyReminders({ ...N.DEFAULT_REMINDERS, hukam: on(6, 0), nitnem: on(7, 0) });
  assert.deepEqual(await N.loadTurnedOff(), []);
  n.perm = { granted: false, canAskAgain: false };
  await N.syncRemindersOnStart();
  assert.deepEqual(await N.loadTurnedOff(), ['hukam', 'nitnem']);
  await N.syncRemindersOnStart();
  assert.deepEqual(await N.loadTurnedOff(), ['hukam', 'nitnem'], 'still said after another start');
  n.perm = { granted: true };
  await N.applyReminders({ ...(await N.loadReminders()), hukam: on(6, 0) }, true);
  assert.deepEqual(await N.loadTurnedOff(), ['nitnem'], 'one that is on again is no longer listed');
  await N.forgetTurnedOff();
  assert.deepEqual(await N.loadTurnedOff(), []);
});
test('switching a reminder on and being refused is not "turned off": the switch says so at once', async () => {
  n.perm = { granted: false, canAskAgain: false };
  await N.applyReminders({ ...N.DEFAULT_REMINDERS, hukam: on(6, 0) }, true);
  assert.deepEqual(await N.loadTurnedOff(), []);
});
test('switching one off yourself is not listed either', async () => {
  await N.applyReminders({ ...N.DEFAULT_REMINDERS, hukam: on(6, 0) });
  await N.applyReminders(N.DEFAULT_REMINDERS);
  assert.deepEqual(await N.loadTurnedOff(), []);
});
test('no answer about permission at app start: nothing is switched off and nothing already set is cancelled', async () => {
  await N.applyReminders({ ...N.DEFAULT_REMINDERS, hukam: on(6, 0) });
  fake.reset(); n.throwOn = 'channel';
  await N.syncRemindersOnStart();
  assert.equal((await N.loadReminders()).hukam.enabled, true);
  assert.equal(n.cancelled.length, 0);
  assert.deepEqual(await N.loadTurnedOff(), []);
});
test('a broken list of turned-off reminders is read as none', async () => {
  for (const v of ['{', '"x"', '{"a":1}', '["nope"]']) { store.set(OFF, v); assert.deepEqual(await N.loadTurnedOff(), []); }
});

for (const [name, fn] of tests) {
  fresh();
  try { await fn(); passed++; } catch (e) { console.error(`FAIL ${name}\n`, e); process.exitCode = 1; }
}
console.log(`${passed}/${tests.length} notifications tests passed`);
