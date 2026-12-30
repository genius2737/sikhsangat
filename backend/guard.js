// Keeps the server answering (H36, docs/DEPLOY.md "When something goes wrong"). Three jobs, no dependencies:
//   listener(handler)  every request gets an answer: a request nobody answered in time, or one that arrives while too
//                      many are waiting, gets a plain "back soon" (a page for a browser, JSON for the app), never a
//                      connection that hangs or is dropped.
//   stayUp()           an error nobody caught is written to the log and the server goes on. Node's own rule is to stop
//                      the whole process, and then every page of every visitor is gone.
//   answers()          answers built from the data files are kept and used again until a file changes.
// Tested by guard.test.js and loadtest.test.js.
const crypto = require('crypto');
const zlib = require('zlib');

const GET_MS = 45_000; // longer than any outside call a page waits for (BaniDB 8 s, the model 25 s, SGPC 20 s)
const WORK_MS = 90_000; // after the whole body has arrived
const ARRIVE_MS = 310_000; // a body still arriving: Node itself ends the request at 300 s (server.requestTimeout)
const MAX_WAITING = 500;
const RETRY_SECONDS = 30;

const WORDS = {
  en: ['We will be back soon', 'Please try again in a few minutes.'],
  pa: ['ਅਸੀਂ ਛੇਤੀ ਵਾਪਸ ਆਵਾਂਗੇ', 'ਕਿਰਪਾ ਕਰਕੇ ਕੁਝ ਮਿੰਟਾਂ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।'],
  hi: ['हम जल्द वापस आएँगे', 'कृपया कुछ मिनट बाद फिर से कोशिश करें।'],
};
// Whole in itself: no script, font, picture or address of ours, so it shows while everything else is down.
const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${WORDS.en[0]}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;padding:24px;background:#F5EFE4;color:#12303F;font:18px/1.6 system-ui,sans-serif;text-align:center}h1{font-size:26px;margin:0 0 4px}p{margin:0 0 28px}[lang=pa]{line-height:1.9}@media(prefers-color-scheme:dark){body{background:#0F1520;color:#EBE3D0}}</style></head>
<body><main><h1>${WORDS.en[0]}</h1><p>${WORDS.en[1]}</p><p lang="pa"><b>${WORDS.pa[0]}</b><br>${WORDS.pa[1]}</p><p lang="hi"><b>${WORDS.hi[0]}</b><br>${WORDS.hi[1]}</p></main></body></html>`;

const wantsPage = (req) => (req.method === 'GET' || req.method === 'HEAD') && !/^\/api(\/|$)/.test(String(req.url).split('?')[0]) && /text\/html/.test(String(req.headers.accept || ''));

function backSoon(req, res, status = 503) {
  if (res.headersSent || res.destroyed) return;
  const page = wantsPage(req);
  const text = page ? PAGE : JSON.stringify({ error: `${WORDS.en[0]}. ${WORDS.en[1]}`, backSoon: true });
  res.writeHead(status, { 'Content-Type': page ? 'text/html; charset=utf-8' : 'application/json', 'Cache-Control': 'no-store', 'Retry-After': String(RETRY_SECONDS),
    'X-Content-Type-Options': 'nosniff', 'Access-Control-Allow-Origin': '*', 'Content-Length': Buffer.byteLength(text) });
  res.end(req.method === 'HEAD' ? undefined : text);
}

// After "back soon" went out, whatever the slow handler still writes goes nowhere and breaks nothing.
function silence(res) {
  res.writeHead = () => res; res.setHeader = () => res; res.write = () => true; res.end = () => res;
}

function listener(handler, { getMs = GET_MS, workMs = WORK_MS, arriveMs = ARRIVE_MS, maxWaiting = MAX_WAITING, log = console.error } = {}) {
  let waiting = 0;
  return function onRequest(req, res) {
    if (waiting >= maxWaiting) { backSoon(req, res); return; }
    waiting++;
    let timer = null, over = false;
    const hasBody = Number(req.headers['content-length']) > 0 || req.headers['transfer-encoding'] != null;
    const settle = () => { if (!over) { over = true; waiting--; clearTimeout(timer); } };
    const began = Date.now();
    const late = () => {
      if (hasBody && !req.complete && Date.now() - began < arriveMs) return arm(workMs); // a slow upload is not a slow server
      if (res.headersSent || over) return settle(); // already answering (a long recording, a download)
      log(`${req.method} ${String(req.url).split('?')[0].slice(0, 200)} got no answer in time: back soon`);
      backSoon(req, res); silence(res); settle();
    };
    const arm = (ms) => { clearTimeout(timer); if (!over) { timer = setTimeout(late, ms); if (timer.unref) timer.unref(); } };
    arm(hasBody ? workMs : getMs);
    if (hasBody) req.once('end', () => arm(workMs)); // counted from when everything has arrived
    res.once('finish', settle); res.once('close', settle);
    const failed = (e) => { log(`${req.method} ${String(req.url).split('?')[0].slice(0, 200)} failed:`, e && e.stack ? e.stack : e); if (res.headersSent) res.destroy(); else backSoon(req, res, 500); };
    try { Promise.resolve(handler(req, res)).catch(failed); } catch (e) { failed(e); }
  };
}

// Errors nobody caught. With backend/keepalive.js in front (SANGAT_KEPT=1) a storm of them ends this process, so a
// fresh one starts; without it nothing would start again, so the server always goes on.
function stayUp({ proc = process, log = console.error, kept = process.env.SANGAT_KEPT === '1', max = 20, windowMs = 60_000, now = Date.now } = {}) {
  let times = [];
  const caught = (what) => (e) => {
    log(`${what} (the server goes on):`, e && e.stack ? e.stack : e);
    times = [...times.filter((t) => now() - t < windowMs), now()];
    if (kept && times.length >= max) { log(`${times.length} such errors in a minute: starting afresh`); proc.exit(70); }
  };
  proc.on('uncaughtException', caught('Uncaught error'));
  proc.on('unhandledRejection', caught('Unhandled rejection'));
  // The log window was closed or its disk is full: losing a log line is no reason to stop.
  for (const s of [proc.stdout, proc.stderr]) if (s && s.on) s.on('error', () => {});
}

// Built answers, kept in memory: { body, gz, etag } by address, until sig (the state of the data files) changes or the
// answer is maxAgeMs old (some lists also follow folders that are looked at only now and then).
function answers({ maxAgeMs = 5000, maxEntries = 200, maxBytes = 40e6, now = Date.now } = {}) {
  const kept = new Map(); let bytes = 0;
  const drop = (k) => { const x = kept.get(k); if (x) { bytes -= x.size; kept.delete(k); } };
  return {
    get(key, sig, build) {
      const hit = kept.get(key);
      if (hit && hit.sig === sig && now() - hit.at < maxAgeMs) return hit;
      drop(key);
      const made = pack(build());
      const entry = { ...made, sig, at: now(), size: made.body.length + (made.gz ? made.gz.length : 0) };
      kept.set(key, entry); bytes += entry.size;
      for (const k of kept.keys()) { if (kept.size <= maxEntries && bytes <= maxBytes) break; if (k !== key) drop(k); }
      return entry;
    },
    size: () => kept.size,
  };
}
// Has the browser the newest already? Cloudflare marks the number as weak (W/"...") when it presses an answer itself, and the
// browser sends it back that way; compared letter for letter, no visitor behind a tunnel ever got the short "not changed".
const sameTag = (sent, etag) => String(sent || '').split(',').some((x) => x.trim().replace(/^W\//, '') === etag);
function pack(obj) {
  const body = Buffer.from(JSON.stringify(obj));
  return { body, etag: '"' + crypto.createHash('sha1').update(body).digest('base64url').slice(0, 20) + '"', gz: body.length > 1024 ? zlib.gzipSync(body) : null };
}

module.exports = { listener, stayUp, answers, pack, sameTag, backSoon, wantsPage, PAGE, WORDS, GET_MS, WORK_MS, MAX_WAITING };
