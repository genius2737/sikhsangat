// Audit 83 recheck (docs/AUDIT83-RECHECK.md). Run: npm run test:audit83
// (h) is fixed here: the website's worker answers an offline visit that has no kept app copy with our own page.
// The other checks keep the items found already fixed from coming back.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

let n = 0;
const test = async (name, fn) => { try { await fn(); n++; } catch (e) { console.error('FAIL ' + name, e); process.exitCode = 1; } };
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

// A small fake browser for public/app-sw.js. `add` fails while offline, as it does in a browser: the cache is opened
// (so the switch counts as on) but the page is not kept.
function boot() {
  let online = true;
  const store = new Map();
  const listeners = {};
  const key = (r) => new URL(typeof r === 'string' ? r : r.url, 'https://x.test').href;
  class Response {
    constructor(body, init = {}) { this.body = body; this.status = init.status ?? 200; this.headers = new Map(Object.entries(init.headers || {})); this.ok = this.status < 300; }
    static error() { return { error: true }; }
  }
  const caches = {
    has: async (k) => store.has(k), keys: async () => [...store.keys()], delete: async (k) => store.delete(k),
    open: async (k) => {
      if (!store.has(k)) store.set(k, new Map());
      const m = store.get(k);
      return {
        match: async (r) => m.get(key(r)), put: async (r, v) => { m.set(key(r), v); }, keys: async () => [...m.keys()].map((url) => ({ url })), delete: async (r) => m.delete(r.url),
        add: async (r) => { if (!online) throw new TypeError('offline'); m.set(key(r), { ok: true, type: 'basic', body: 'shell' }); },
      };
    },
  };
  const ctx = {
    importScripts() {}, caches, Response, Request: class { constructor(url) { this.url = key(url); } }, URL,
    self: { location: { origin: 'https://x.test' }, clients: { claim: async () => {} }, skipWaiting() {}, addEventListener: (t, f) => { listeners[t] = f; } },
    fetch: async (r) => { if (!online) throw new TypeError('offline'); return { ok: true, type: 'basic', body: 'net:' + r.url, clone() { return this; } }; },
  };
  vm.createContext(ctx);
  vm.runInContext(read('public/app-sw.js'), ctx);
  const send = async (type) => { let p; listeners.message({ data: { type }, waitUntil: (x) => { p = x; } }); await p; };
  const get = async (url, mode = 'navigate') => { let p; listeners.fetch({ request: { method: 'GET', url: key(url), mode, headers: new Map() }, respondWith: (x) => { p = x; } }); return p ? await p : 'passthrough'; };
  return { send, get, setOnline: (v) => { online = v; } };
}

await test('(h) offline with no kept app copy: our own offline page, not the browser error', async () => {
  const w = boot();
  w.setOnline(false);
  await w.send('enable'); // the switch went on while offline: nothing could be kept
  const r = await w.get('/sggs');
  assert.ok(!r.error, 'not Response.error()');
  assert.equal(r.status, 503);
  assert.match(r.headers.get('Content-Type'), /^text\/html/);
  assert.match(r.body, /You are offline/);
  assert.match(r.body, /Connect to the internet, then tap Try again/);
  assert.match(r.body, /<button type="button" onclick="location\.reload\(\)">Try again<\/button>/);
  assert.match(r.body, /min-height:48px/, 'the button is a 48 px touch target');
  assert.ok(!/\p{Extended_Pictographic}/u.test(r.body), 'no emoji');
  assert.ok(!/[ੴ☬]/.test(r.body), 'no Ik Onkar or Khanda');
  assert.ok(!/gradient|https?:|src=/i.test(r.body), 'no gradient and nothing loaded from anywhere');
});
await test('(h) a kept app copy still wins over the offline page', async () => {
  const w = boot();
  await w.send('enable');
  w.setOnline(false);
  assert.equal((await w.get('/hukamnama')).body, 'shell');
});
await test('(h) with the switch off the worker still passes everything through', async () => {
  const w = boot();
  w.setOnline(false);
  await assert.rejects(w.get('/'), TypeError);
});

await test('(b) the Pothi shabad screen keeps the screen on only through the safe hook', () => {
  assert.match(read('app/pothi/shabad.tsx'), /useSafeKeepAwake\('pothi-shabad'\)/);
  assert.ok(!/from 'expo-keep-awake'/.test(read('app/pothi/shabad.tsx')));
  const safe = read('src/safeKeepAwake.ts');
  assert.match(safe, /activateKeepAwakeAsync\(tag\)\.catch\(/);
  assert.match(safe, /deactivateKeepAwake\(tag\)\.catch\(\(\) => \{\}\)/);
});
await test('(f) an address ending in /index goes to its screen, not the not-found page', () => {
  const nf = read('app/+not-found.tsx');
  assert.match(nf, /if \(\/\^\\\/\.\+\\\/index\\\/\?\$\/\.test\(path\)\) return <Redirect href=\{path\.replace\(\/\\\/index\\\/\?\$\/, ''\)/);
  const re = /^\/.+\/index\/?$/;
  assert.ok(re.test('/granths/index') && re.test('/granths/index/') && !re.test('/granths') && !re.test('/index'));
  assert.equal('/granths/index'.replace(/\/index\/?$/, ''), '/granths');
});
await test('(a) word and line timing for a known track without any is a 200 "none", never a 404', () => {
  const s = read('backend/server.js');
  assert.match(s, /parts\[4\] === 'words'\) \{[\s\S]{0,400}\? 200 : 404, index && index\.track\(parts\[3\]\) \? \{ id: parts\[3\], none: true \}/);
  // Known: a track of the Library, or one of the owner's own recordings.
  assert.match(s, /parts\[4\] === 'lines'\) \{\s*const known = !!\(index && index\.track\(parts\[3\]\)\) \|\| !!ownKirtan\(parts\[3\]\);[\s\S]{0,200}known \? 200 : 404, known \? \{ id: parts\[3\], none: true \}/);
});
await test('(c) a station that failed or stalled shows the plain message and a Try again button', () => {
  const np = read('src/listen/NowPlaying.tsx');
  assert.match(np, /station \? \(retrying \? PLAY_TEXT\.retrying : PLAY_TEXT\.failed\)/);
  // Failed: it stands in the place of Play. Stalled (still trying): under the controls, which stay.
  assert.match(np, /\{phase === 'error' \? unsilent && !canTryAgain\(silent\.why\) \? null : <Button title=\{ct\('Try again'\)\} [^\n]*onPress=\{retry\}/);
  assert.match(np, /\{phase !== 'error' && stalled \? <Button title=\{ct\('Try again'\)\} [^\n]*onPress=\{retry\}/);
});

console.log(`audit83: ${n} checks`);
