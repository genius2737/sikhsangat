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

// Our own offline page, for the rare visit with no kept copy of the app yet (the switch went on while offline, or the
// browser cleared the copy): our words and colours instead of the browser's error page. Built here, never fetched.
const OFFLINE_PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sangat Saathi: offline</title>
<style>
:root{color-scheme:light dark}
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F5EFE4;color:#12303F;font-family:system-ui,sans-serif}
main{max-width:28rem;padding:24px;text-align:center}
h1{font-size:1.4rem;font-weight:600;margin:0 0 12px}
p{font-size:1rem;line-height:1.6;margin:0 0 24px}
button{min-width:48px;min-height:48px;padding:0 24px;border-radius:24px;border:1px solid #E3C06E;background:#E3C06E;color:#12303F;font-size:1rem;font-weight:600;cursor:pointer}
@media (prefers-color-scheme:dark){body{background:#0F1520;color:#EBE3D0}}
</style></head>
<body><main>
<h1>You are offline</h1>
<p>Sangat Saathi needs the internet to open this time. Connect to the internet, then tap Try again.</p>
<button type="button" onclick="location.reload()">Try again</button>
</main></body></html>`;
const offlinePage = () => new Response(OFFLINE_PAGE, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });

async function trim(cache) {
  const keys = await cache.keys();
  for (const k of keys.slice(0, Math.max(0, keys.length - LIMIT))) await cache.delete(k);
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || req.headers.has('range')) return;
  if (req.mode === 'navigate' && url.pathname.startsWith('/api/')) return; // a page or a download of the server (the Android app), never kept as the app itself
  event.respondWith((async () => {
    if (!(await caches.has(CACHE))) return fetch(req); // switched off: pass straight through
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') {
      try {
        const res = await fetch(req);
        if (res.ok && res.type === 'basic') cache.put('/', res.clone()).catch(() => {});
        return res;
      } catch (e) {
        return (await cache.match('/')) || offlinePage();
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
