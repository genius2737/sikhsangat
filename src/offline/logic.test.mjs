// Job 110: the website's offline worker keeps only the app shell, and the switch is off by default. Run: npm run test:offline
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { OFFLINE_TEXT, SHELL_VERSION } from './logic.ts';

let n = 0;
const test = async (name, fn) => { try { await fn(); n++; } catch (e) { console.error('FAIL ' + name, e); process.exitCode = 1; } };
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const sw = read('../../public/app-sw.js');

await test('the switch is off in the app, listed in the dashboard, and not an MVP switch', () => {
  assert.match(read('../content.tsx'), /feat_web_offline: 'off'/);
  assert.match(read('../../backend/server.js'), /key: 'feat_web_offline'[^\n]*options: \['on', 'off'\]/);
  assert.match(read('../../docs/FEATURE-SWITCHES.md'), /`feat_web_offline` \| off/);
});
await test('the worker version matches the app', () => assert.ok(sw.includes(`const VERSION = '${SHELL_VERSION}'`)));
await test('the banner has English, Punjabi and Hindi text, and no emoji', () => {
  for (const l of ['en', 'pa', 'hi']) for (const k of ['banner', 'back']) assert.ok(OFFLINE_TEXT[l][k].length > 10 && !/\p{Extended_Pictographic}/u.test(OFFLINE_TEXT[l][k]));
});

// Run the worker against a small fake browser.
function boot({ online = true, switchedOn = true } = {}) {
  const store = new Map(); // cache name -> Map(url -> response)
  const listeners = {};
  const fetched = [];
  const mkRes = (body, type = 'basic') => ({ ok: true, type, body, clone() { return this; } });
  const caches = {
    has: async (k) => store.has(k), keys: async () => [...store.keys()], delete: async (k) => store.delete(k),
    open: async (k) => { if (!store.has(k)) store.set(k, new Map()); const m = store.get(k);
      return { match: async (r) => m.get(typeof r === 'string' ? new URL(r, 'https://x.test').href : r.url), put: async (r, v) => { m.set(typeof r === 'string' ? new URL(r, 'https://x.test').href : r.url, v); },
        add: async (r) => { m.set(new URL(r.url ?? r, 'https://x.test').href, mkRes('shell')); }, keys: async () => [...m.keys()].map((url) => ({ url })), delete: async (r) => m.delete(r.url) }; },
  };
  const ctx = {
    importScripts() {}, caches, Response: { error: () => ({ error: true }) }, Request: class { constructor(url) { this.url = new URL(url, 'https://x.test').href; } }, URL,
    self: { location: { origin: 'https://x.test' }, clients: { claim: async () => {} }, skipWaiting() {}, addEventListener: (t, f) => { listeners[t] = f; } },
    fetch: async (r) => { fetched.push(r.url); if (!online) throw new TypeError('offline'); return mkRes('net:' + r.url); },
  };
  vm.createContext(ctx); vm.runInContext(sw, ctx);
  const send = (type) => { let p; listeners.message({ data: { type }, waitUntil: (x) => { p = x; } }); return p; };
  const get = async (url, mode = 'cors', headers = new Map()) => { let p; const r = { method: 'GET', url: new URL(url, 'https://x.test').href, mode, headers }; listeners.fetch({ request: r, respondWith: (x) => { p = x; } }); return p ? await p : 'passthrough'; };
  const activate = async () => { let p; listeners.activate({ waitUntil: (x) => { p = x; } }); await p; };
  return { store, activate, send, get, fetched, setOnline: (v) => { online = v; } , ready: async () => { if (switchedOn) await send('enable'); } };
}

await test('before the switch is on it keeps nothing and passes everything through', async () => {
  const w = boot(); const r = await w.get('/_expo/static/js/web/a-123.js');
  assert.equal(r.body, 'net:https://x.test/_expo/static/js/web/a-123.js'); assert.equal(w.store.size, 0);
});
await test('the page and its build files are kept, and the page opens offline', async () => {
  const w = boot(); await w.ready();
  await w.get('/hukamnama', 'navigate'); await w.get('/_expo/static/js/web/a-123.js');
  await new Promise((r) => setTimeout(r, 5));
  w.setOnline(false);
  assert.equal((await w.get('/sggs', 'navigate')).body, 'net:https://x.test/hukamnama');
  assert.equal((await w.get('/_expo/static/js/web/a-123.js')).body, 'net:https://x.test/_expo/static/js/web/a-123.js');
});
await test('an online visit always gets the new page, not the kept one', async () => {
  const w = boot(); await w.ready(); await w.get('/', 'navigate'); w.setOnline(true);
  assert.equal((await w.get('/', 'navigate')).body, 'net:https://x.test/');
});
await test('API answers, audio, other addresses and byte ranges are never kept', async () => {
  const w = boot(); await w.ready();
  for (const u of ['/api/content', '/api/hukamnama/today', '/audio-library/files/a.mp3', '/assets/x/y.mp3', 'https://api.banidb.com/v2/angs/1/G']) await w.get(u);
  await w.get('/assets/z.png', 'cors', new Map([['range', 'bytes=0-1']]));
  await new Promise((r) => setTimeout(r, 5));
  const kept = [...w.store.get('ss-shell-' + SHELL_VERSION).keys()];
  assert.deepEqual(kept, ['https://x.test/']);
});
await test('turning the switch off removes every kept copy', async () => {
  const w = boot(); await w.ready(); await w.get('/_expo/static/a-1.js'); await w.send('disable');
  assert.equal(w.store.size, 0);
});
await test('an old version is dropped when a new worker starts', async () => {
  const w = boot(); await w.ready(); w.store.set('ss-shell-v0', new Map());
  await w.activate();
  assert.deepEqual([...w.store.keys()], ['ss-shell-' + SHELL_VERSION]);
});

console.log(`offline: ${n} checks`);
