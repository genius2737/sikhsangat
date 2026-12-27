// Tests for news alerts and the Hukamnama alert in the app: the pure pieces (logic.ts), the store against a made-up server and
// browser (store.ts, webpush.ts), and the web worker that shows an alert and opens the right screen (public/news-sw.js).
// Run: npm run test:alerts. The server's side: backend/alerts.test.js.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import './../../scripts/test-mocks/register.mjs';

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
let passed = 0;
const test = async (name, fn) => { try { await fn(); passed++; console.log('ok  :', name); } catch (e) { console.error('FAIL:', name, e); process.exitCode = 1; } };

// ---------- a browser and a server ----------
const store = (globalThis.__store ??= new Map());
const calls = []; // what reached the server
let server = { up: true, offer: { news: true, hukamnama: true, important: false, papers: [{ id: 'sgpc', name: 'SGPC (official)', lang: 'Punjabi' }, { id: 'sikhpa', name: 'Sikh Press Association', lang: 'English' }], perDay: 6, vapidKey: 'BAAB' } };
globalThis.fetch = async (url, o = {}) => {
  const method = o.method ?? 'GET';
  if (!server.up) throw new Error('offline');
  assert.ok(String(url).endsWith('/api/alerts'), url);
  if (method === 'GET') return { ok: true, json: async () => server.offer };
  calls.push({ method, body: JSON.parse(o.body) });
  return { ok: true, json: async () => ({ ok: true }) };
};
const bytes = (s) => Uint8Array.from(Buffer.from(s, 'base64url'));
const push = { sub: null, made: 0 };
const makeSub = (key) => ({ options: { applicationServerKey: key.buffer ? key.buffer.slice(key.byteOffset, key.byteOffset + key.byteLength) : key }, endpoint: 'https://fcm.googleapis.com/fcm/send/' + ++push.made, toJSON() { return { endpoint: this.endpoint, keys: { p256dh: 'p', auth: 'a' } }; }, unsubscribe: async () => { push.sub = null; push.gone = (push.gone ?? 0) + 1; return true; } });
const reg = { pushManager: { getSubscription: async () => push.sub, subscribe: async (o) => { assert.equal(o.userVisibleOnly, true); return (push.sub = makeSub(o.applicationServerKey)); } } };
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'Chrome', serviceWorker: { getRegistration: async () => reg, register: async () => reg, ready: Promise.resolve(reg) } }, configurable: true, writable: true });
globalThis.PushManager = class {};
const perm = { now: 'default', answer: 'granted', asked: 0 };
globalThis.Notification = { get permission() { return perm.now; }, requestPermission: async () => { perm.asked++; return (perm.now = perm.answer); } };
globalThis.window = { location: { origin: 'https://app.example.org' }, PushManager: globalThis.PushManager };
process.env.EXPO_PUBLIC_API_URL = 'https://api.example.org';
globalThis.__os = 'web';

const L = await import('./logic.ts');
const S = await import('./store.ts');
const N = await import('../notifications.ts');
const { webSubscription } = await import('./webpush.ts');
const saved = () => JSON.parse(store.get('sangat-saathi:alerts:v1')).alerts;
const last = () => calls.at(-1);

// ---------- the pure pieces ----------
await test('choosing papers: all stands alone, papers add up, the last one off means no alerts', () => {
  assert.equal(L.addPaper(null, 'all'), 'all'); assert.deepEqual(L.addPaper('all', 'sgpc'), ['sgpc']); assert.deepEqual(L.addPaper(['sgpc'], 'sikhpa'), ['sgpc', 'sikhpa']); assert.deepEqual(L.addPaper(['sgpc'], 'sgpc'), ['sgpc']);
  assert.equal(L.addPaper(['sgpc'], 'important'), 'important'); assert.deepEqual(L.dropPaper(['sgpc', 'sikhpa'], 'sgpc'), ['sikhpa']); assert.equal(L.dropPaper(['sikhpa'], 'sikhpa'), null);
});
await test('what is kept and what comes from the server is checked: nothing else gets through', () => {
  assert.deepEqual(L.cleanAlerts(null), L.NONE); assert.deepEqual(L.cleanAlerts({ news: ['sgpc', 'sgpc', '<x>', 5], hukamnama: 'yes', quiet: false, x: 1 }), { news: ['sgpc'], hukamnama: false, quiet: false });
  assert.equal(L.parseOffer({}), null); const o = L.parseOffer({ news: true, vapidKey: 'k', papers: [{ id: 'a', name: 'A' }, { id: 'b c', name: 'B' }, { id: 'c' }] }); assert.deepEqual(o.papers, [{ id: 'a', name: 'A', lang: '' }]); assert.equal(o.hukamnama, false);
});
await test('hidden sources count for "all papers" only: a paper chosen by name is told', () => {
  const prefs = { hiddenSources: ['sikhpa'], hiddenTopics: ['punjab'], calm: true };
  assert.deepEqual(L.choiceFor({ news: 'all', hukamnama: false, quiet: true }, prefs).news, { papers: 'all', except: ['sikhpa'], skip: ['punjab'], calm: true });
  assert.deepEqual(L.choiceFor({ news: ['sikhpa'], hukamnama: false, quiet: true }, prefs).news.except, []); assert.equal(L.choiceFor({ news: null, hukamnama: true, quiet: true }, prefs).news, null);
});
await test('what this browser can do is said truly: an iPhone page needs the Home Screen, a blocked one its settings', () => {
  const ok = { serviceWorker: {}, userAgent: 'x' }, PM = {}, at = (permission) => L.webPushState({ navigator: ok, PushManager: PM, Notification: { permission } });
  assert.deepEqual([at('granted'), at('default'), at('denied')], ['ready', 'ask', 'blocked']);
  assert.equal(L.webPushState({ navigator: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', serviceWorker: {} } }), 'iphone');
  assert.equal(L.webPushState({ navigator: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', maxTouchPoints: 5, serviceWorker: {} } }), 'iphone', 'an iPad calls itself a Mac');
  assert.equal(L.webPushState({ navigator: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)', maxTouchPoints: 0 } }), 'none');
});
await test('a tap opens only the app\'s own screens', () => {
  const p = (kind, path) => L.alertPath({ kind, path });
  assert.equal(p('sangat-saathi-news', '/news'), '/news'); assert.equal(p('sangat-saathi-news', '/news-item?id=own-a1'), '/news-item?id=own-a1'); assert.equal(p('sangat-saathi-hukamnama', '/hukamnama'), '/hukamnama');
  for (const bad of ['/account', 'https://evil.example', '//evil.example', '/news-item?id=a&x=1', '/news/../account']) assert.equal(p('sangat-saathi-news', bad), null, bad);
  assert.equal(p('other', '/news'), null); assert.equal(L.alertPath(null), null);
});

// ---------- the store, on the website ----------
await test('switching news alerts on asks once, takes this browser\'s push address and gives the server the whole choice', async () => {
  store.set('sangat-saathi:news:v1', JSON.stringify({ hiddenSources: ['sikhpa'], hiddenTopics: [], calm: false }));
  assert.equal(await S.changeAlerts({ news: 'all' }), 'on'); assert.equal(perm.asked, 1);
  const b = last().body; assert.equal(last().method, 'POST'); assert.equal(b.kind, 'web'); assert.equal(b.subscription.endpoint, push.sub.endpoint); assert.deepEqual(b.news, { papers: 'all', except: ['sikhpa'], skip: [], calm: false });
  assert.equal(b.hukamnama, false); assert.equal(b.quiet, true); assert.ok(b.tz.length > 0); assert.equal(b.lang, 'en'); assert.equal(saved().news, 'all');
});
await test('changing the papers and the quiet hours reaches the server; when it cannot, nothing changes and it says so', async () => {
  assert.equal(await S.changeAlerts({ news: ['sgpc'] }), 'on'); assert.deepEqual(last().body.news.papers, ['sgpc']); assert.equal(await S.changeAlerts({ quiet: false }), 'on'); assert.equal(last().body.quiet, false);
  server.up = false; const n = calls.length; assert.equal(await S.changeAlerts({ news: 'all' }), 'failed'); server.up = true; assert.equal(calls.length, n); assert.deepEqual(saved().news, ['sgpc']);
});
await test('the News page\'s own choices follow, and an unchanged choice is not sent again', async () => {
  let n = calls.length; await S.syncAlerts(); assert.equal(calls.length, n, 'nothing changed');
  store.set('sangat-saathi:news:v1', JSON.stringify({ hiddenTopics: ['punjab'], calm: true })); await S.syncAlerts(); assert.deepEqual(last().body.news.skip, ['punjab']); n = calls.length;
  await S.syncAlerts('pa'); assert.equal(calls.length, n + 1); assert.equal(last().body.lang, 'pa'); await S.syncAlerts('en');
});
await test('one Hukamnama, one alert: this alert and the daily reminder at a fixed time switch each other off', async () => {
  await N.applyReminders({ ...(await N.loadReminders()), hukam: { enabled: true, hour: 6, minute: 0 } }, false).catch(() => {});
  store.set('sangat-saathi:reminders:v1', JSON.stringify({ hukam: { enabled: true, hour: 6, minute: 0 }, amrit: { enabled: true, hour: 4, minute: 0, message: '' }, nitnem: { enabled: false, hour: 7, minute: 0 } }));
  assert.equal(await S.changeAlerts({ hukamnama: true }), 'on'); let r = await N.loadReminders(); assert.equal(r.hukam.enabled, false); assert.equal(r.amrit.enabled, true, 'the other reminders stay');
  await N.applyReminders({ ...r, hukam: { enabled: true, hour: 6, minute: 0 } }, false); await S.syncAlerts(); assert.equal(saved().hukamnama, false); assert.equal(last().body.hukamnama, false); r = await N.loadReminders(); assert.equal(r.hukam.enabled, true); assert.deepEqual(saved().news, ['sgpc'], 'the news alerts stay');
});
await test('all off: the server deletes the row; the browser\'s push address stays for the calendar reminders', async () => {
  const at = push.sub.endpoint; assert.equal(await S.changeAlerts({ news: null }), 'off'); assert.deepEqual(last(), { method: 'DELETE', body: { endpoint: at } }); assert.ok(push.sub, 'not unsubscribed'); const n = calls.length; await S.syncAlerts(); assert.equal(calls.length, n);
});
await test('no to the browser\'s question, or blocked: nothing is on and nothing is sent', async () => {
  const n = calls.length; perm.now = 'default'; perm.answer = 'default'; assert.equal(await S.changeAlerts({ news: 'all' }), 'denied'); perm.answer = 'denied'; assert.equal(await S.changeAlerts({ news: 'all' }), 'blocked'); assert.equal(S.canGetAlerts(), 'blocked'); assert.equal(await S.changeAlerts({ hukamnama: true }), 'blocked'); assert.equal(calls.length, n); assert.equal(saved().news, null);
  perm.now = 'granted';
});
await test('one push address for the website: used again, and made new only when the server\'s key is another one', async () => {
  push.sub = null; const a = await webSubscription('BAAB'); assert.equal(await webSubscription('BAAB'), a); const b = await webSubscription('BBBB'); assert.notEqual(b.endpoint, a.endpoint); assert.equal(push.gone, 1); assert.deepEqual([...new Uint8Array(b.options.applicationServerKey)], [...bytes('BBBB')]); push.sub = null; assert.equal(await webSubscription('BAAB', false), null);
  assert.match(read('../calendar/remindStore.ts'), /await webSubscription\(info\.vapidKey/, 'the calendar reminders use the same one');
});

// ---------- on a phone ----------
await test('a phone build without an Expo project number says so; with one it signs up with a push token', async () => {
  globalThis.__os = 'android'; assert.equal(S.canGetAlerts(), 'build'); const n = calls.length; assert.equal(await S.changeAlerts({ hukamnama: true }), 'build'); assert.equal(calls.length, n);
  globalThis.__projectId = 'abc-123'; assert.equal(S.canGetAlerts(), 'ok'); assert.equal(await S.changeAlerts({ hukamnama: true }), 'on'); assert.equal(last().body.token, 'ExponentPushToken[abc-123]'); assert.equal(last().body.kind, 'expo'); assert.ok(globalThis.__n.channels.some(([id]) => id === 'news'));
  assert.equal(await S.changeAlerts({ hukamnama: false }), 'off'); assert.deepEqual(last(), { method: 'DELETE', body: { token: 'ExponentPushToken[abc-123]' } }); globalThis.__os = 'web';
});
await test('taps on a phone: one story in the in-app viewer, several on News, the Hukamnama on its page', async () => {
  globalThis.__pushed = []; globalThis.__opened = []; let i = 0; const tap = (data) => N.handleNotificationResponse({ actionIdentifier: 'default', notification: { date: ++i, request: { identifier: 'a' + i, content: { data } } } });
  tap({ kind: 'sangat-saathi-news', url: 'https://sgpc.net/x', path: '/news-item?id=a1' }); tap({ kind: 'sangat-saathi-news', path: '/news' }); tap({ kind: 'sangat-saathi-hukamnama', path: '/hukamnama' }); tap({ kind: 'sangat-saathi-news', path: '/account' });
  await new Promise((r) => setTimeout(r, 5)); assert.deepEqual(globalThis.__opened, ['https://sgpc.net/x']); assert.deepEqual(globalThis.__pushed, ['/news', '/hukamnama']);
});

// ---------- the web worker ----------
await test('the web worker shows the alert, and a tap opens the right screen inside the app, in an open tab when there is one', async () => {
  const on = {}, shown = [], opened = [], moved = []; let tabs = [];
  const self = { addEventListener: (k, f) => { on[k] = f; }, location: { origin: 'https://app.example.org' }, registration: { scope: 'https://app.example.org/', showNotification: async (t, o) => { shown.push([t, o]); } }, clients: { matchAll: async () => tabs, openWindow: async (u) => { opened.push(u); } } };
  vm.runInNewContext(read('../../public/news-sw.js'), { self, URL, String, Promise });
  const send = async (d) => { let p; on.push({ data: { json: () => { if (d === 'bad') throw new Error('x'); return d; } }, waitUntil: (x) => { p = x; } }); await p; return shown.at(-1); };
  const click = async (data) => { let p, closed = false; on.notificationclick({ notification: { data, close: () => { closed = true; } }, waitUntil: (x) => { p = x; } }); await p; assert.ok(closed); };
  let [t, o] = await send({ kind: 'sangat-saathi-news', title: 'SGPC (official)', body: 'A headline', url: 'https://sgpc.net/x', path: '/news-item?id=ab12', tag: 'news:ab12' });
  assert.equal(t, 'SGPC (official)'); assert.equal(o.body, 'A headline'); assert.equal(o.tag, 'news:ab12'); await click(o.data); assert.equal(opened.at(-1), 'https://app.example.org/news-item?id=ab12');
  [, o] = await send({ kind: 'sangat-saathi-hukamnama', title: 'Daily Hukamnama', path: '/hukamnama' }); await click(o.data); assert.equal(opened.at(-1), 'https://app.example.org/hukamnama');
  [, o] = await send({ kind: 'sangat-saathi-reminder', title: 'Gurpurab', tag: 'r:1', path: '/calendar' }); assert.equal(o.tag, 'r:1'); await click(o.data); assert.equal(opened.at(-1), 'https://app.example.org/calendar');
  [, o] = await send({ kind: 'sangat-saathi-news', title: 'x', path: 'https://evil.example/' }); await click(o.data); assert.equal(opened.at(-1), 'https://app.example.org/news', 'never another site');
  [t] = await send('bad'); assert.equal(t, 'Sangat Saathi');
  const tab = { url: 'https://app.example.org/more', focus: async () => tab, navigate: async (u) => { moved.push(u); } }; tabs = [tab]; const n = opened.length; await click({ path: '/news' }); assert.deepEqual(moved, ['https://app.example.org/news']); assert.equal(opened.length, n);
});

await test('wired: both switches on in the bundled settings, the pages, Settings and the app start', () => {
  const c = read('../content.tsx'); assert.match(c, /feat_news_alerts: 'on'/); assert.match(c, /feat_hukamnama_alert: 'on'/);
  assert.match(read('../../app/news.tsx'), /<NewsAlerts /); for (const f of ['../../app/hukamnama.tsx']) assert.match(read(f), /<HukamAlert \/>/, f); assert.match(read('../../app/settings.tsx'), /<SettingsAlerts /); assert.match(read('../calendar/ReminderEngine.tsx'), /syncAlerts\(pageLang\)/);
  assert.match(read('./NewsAlerts.tsx'), /<Dropdown /);
});
await test('the title in Settings stands only over something: an alert that is offered, or one that is on', () => {
  const offer = { hukamnama: true }, off = { alerts: L.NONE, offer: null, server: true };
  assert.equal(L.showsHukam(off, true), false, 'not offered'); assert.equal(L.showsHukam({ ...off, offer }, true), true);
  assert.equal(L.showsHukam({ ...off, offer }, false), false, 'switched off'); assert.equal(L.showsHukam({ ...off, offer, server: false }, true), false);
  assert.equal(L.showsHukam({ ...off, alerts: { ...L.NONE, hukamnama: true } }, true), true, 'on already: it can be switched off');
  const s = read('./SettingsAlerts.tsx'); assert.ok(s.indexOf('return null;') > 0 && s.indexOf('return null;') < s.indexOf('<SectionTitle title={title} />')); assert.match(read('./HukamAlert.tsx'), /if \(!showsHukam\(a, on\('hukamnama_alert'\)\)\) return null;/);
});
console.log(`alerts (app): ${passed} tests passed`);
