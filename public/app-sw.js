// Sangat Saathi on the web (feat_web_offline): keeps only the app shell so the app opens with no network.
// Never kept: /api answers, audio, anything on another address, Gurbani text answers (the app caches those itself).
// Kept: the page (index.html, network first, so a new build always wins when online) and the build's own files
// (/_expo/static and /assets, whose names change with their content, so a kept copy can never be stale).
// Off by default: it keeps nothing until the page sends 'enable'; 'disable' (the switch turned off) removes everything.
// To force a fresh start for everyone, raise VERSION here and in src/offline/logic.ts.
importScripts('/news-sw.js'); // news alerts share this one registration (a website has one worker per scope)

const VERSION = 'v1';
const CACHE = 'ss-shell-' + VERSION;
const LIMIT = 200;
const KEPT = /^\/(_expo\/static\/|assets\/)/;

self.addEventListener('install', () => { self.skipWaiting(); });

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('ss-shell-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const type = event.data && event.data.type;
  if (type === 'enable') event.waitUntil(caches.open(CACHE).then((c) => c.add(new Request('/', { cache: 'reload' }))).catch(() => {}));
  if (type === 'disable') event.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ss-shell-')).map((k) => caches.delete(k)))));
});

async function trim(cache) {
  const keys = await cache.keys();
  for (const k of keys.slice(0, Math.max(0, keys.length - LIMIT))) await cache.delete(k);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || req.headers.has('range')) return;
  event.respondWith((async () => {
    if (!(await caches.has(CACHE))) return fetch(req); // switched off: pass straight through
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') {
      try {
        const res = await fetch(req);
        if (res.ok && res.type === 'basic') cache.put('/', res.clone()).catch(() => {});
        return res;
      } catch (e) {
        return (await cache.match('/')) || Response.error();
      }
    }
    if (KEPT.test(url.pathname) && !/\.(mp3|m4a|ogg|wav|mp4)$/i.test(url.pathname)) {
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') { cache.put(req, res.clone()).then(() => trim(cache)).catch(() => {}); }
      return res;
    }
    return fetch(req);
  })());
});
