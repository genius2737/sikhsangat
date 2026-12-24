// EXAMPLE ONLY. This file is not used by the app, not deployed by anything in this repo, and has never run on Cloudflare.
//
// The Worker at the preview address (it sends visitors on to the app's files and to the backend) is not in this repo.
// "Error 1101: Worker threw exception" is Cloudflare's own page for an error that such a Worker did not catch. This is
// a small Worker with the same job that catches every error and shows a plain "back soon" page instead. Whoever holds
// the real one can put it in its place, or copy the parts: the try/catch in fetch(), backSoon(), and the time limit.
//
// Settings (Cloudflare: Workers > the Worker > Settings > Variables; the names are ours, change them to match):
//   API_ORIGIN   the backend, for example https://<words>.trycloudflare.com   (needed)
//   WEB_ORIGIN   where the app's web files are served (backend/webstatic.js). Leave it out when the files are the
//                Worker's own static assets, bound as ASSETS.
//   PROXY_KEY    optional secret, the same long random text as PROXY_KEY on the backend: the backend then knows each
//                visitor's own address, so one person's wrong passwords never slow down another (docs/DEPLOY.md).
//   LIMIT_MS     optional: how long the backend may take to begin its answer, in milliseconds.
// Tested in code only: node backend/webstatic.test.js

const LIMIT_MS = 50_000; // just over the backend's own 45 s limit, well under Cloudflare's 100 s
const BACKEND = /^\/(api|admin|tv)(\/|$)/;
const DOWN = new Set([502, 503, 504, 520, 521, 522, 523, 524, 525, 526, 527, 530]);

const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>We will be back soon</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;padding:24px;background:#F5EFE4;color:#12303F;font:18px/1.6 system-ui,sans-serif;text-align:center}[lang=pa]{line-height:1.9}</style></head>
<body><main><h1>We will be back soon</h1><p>Please try again in a few minutes.</p>
<p lang="pa"><b>ਅਸੀਂ ਛੇਤੀ ਵਾਪਸ ਆਵਾਂਗੇ</b><br>ਕਿਰਪਾ ਕਰਕੇ ਕੁਝ ਮਿੰਟਾਂ ਬਾਅਦ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।</p>
<p lang="hi"><b>हम जल्द वापस आएँगे</b><br>कृपया कुछ मिनट बाद फिर कोशिश करें।</p></main></body></html>`;

function backSoon(request) {
  const page = !new URL(request.url).pathname.startsWith('/api') && /text\/html/.test(request.headers.get('accept') || '');
  return new Response(page ? PAGE : JSON.stringify({ error: 'We will be back soon. Please try again in a few minutes.', backSoon: true }), {
    status: 503, headers: { 'Content-Type': page ? 'text/html; charset=utf-8' : 'application/json', 'Cache-Control': 'no-store', 'Retry-After': '30' },
  });
}

// How long a browser may keep a file of the web build (H1; the same rule as backend/webstatic.js cacheFor): a file whose
// name carries its content's number, a year; everything else, index.html first of all, is asked for again every time.
export function cacheFor(path) {
  if (/^\/_expo\/static\/.+[-.][0-9a-f]{8,}\.[a-z0-9]+$/i.test(path) || /^\/assets\/.+\.[0-9a-f]{32}\.[a-z0-9]+$/i.test(path)) return 'public, max-age=31536000, immutable';
  return 'no-cache';
}

async function sendOn(request, origin, env, withVisitor) {
  const url = new URL(request.url);
  const headers = new Headers(request.headers);
  // Never let a visitor write these two themselves.
  headers.delete('x-sangat-visitor'); headers.delete('x-sangat-proxy-key');
  if (withVisitor && env.PROXY_KEY) { headers.set('x-sangat-visitor', request.headers.get('cf-connecting-ip') || ''); headers.set('x-sangat-proxy-key', env.PROXY_KEY); }
  // The answer is passed through as it comes. It is never read here (no .json(), no .text()): an error page where JSON
  // was expected is the usual way a Worker throws.
  // The time limit is for the answer to begin. It is taken off then: a recording that plays for an hour is one answer. A
  // request with a body has none, because a slow upload is no fault of the backend (which has limits of its own).
  const plain = request.method === 'GET' || request.method === 'HEAD';
  const stop = new AbortController(), timer = plain ? setTimeout(() => stop.abort(), Number(env.LIMIT_MS) || LIMIT_MS) : 0;
  try {
    return await fetch(new URL(url.pathname + url.search, origin), {
      method: request.method, headers, redirect: 'manual', signal: stop.signal,
      body: plain ? undefined : request.body,
      duplex: 'half', // Node (the test) asks for it with a body; Cloudflare does not need it
    });
  } finally { clearTimeout(timer); }
}

async function route(request, env) {
  const path = new URL(request.url).pathname;
  if (BACKEND.test(path)) {
    const r = await sendOn(request, env.API_ORIGIN, env, true);
    // The backend's own "back soon" and its plain errors go through; Cloudflare's page for a tunnel that is down does not.
    return DOWN.has(r.status) && !/json/.test(r.headers.get('content-type') || '') ? backSoon(request) : r;
  }
  const r = env.ASSETS ? await env.ASSETS.fetch(request) : await sendOn(request, env.WEB_ORIGIN, env, false);
  if (DOWN.has(r.status)) return backSoon(request);
  const out = new Response(r.body, r);
  out.headers.set('Cache-Control', r.ok || r.status === 304 ? cacheFor(path) : 'no-store');
  return out;
}

export default {
  async fetch(request, env) {
    try {
      return await route(request, env); // "await" matters: without it an error would slip past this catch
    } catch (e) {
      console.error(new URL(request.url).pathname, e && e.stack ? e.stack : String(e)); // shows in the Worker's log
      return backSoon(request);
    }
  },
};
