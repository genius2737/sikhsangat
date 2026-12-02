// The TV app's page at /tv, served by the backend, with its "Before you start" notice decided on the server.
//
// The notice is a genuine photosensitivity warning and needs a deliberate OK, once. Its OK button is a native form
// submit (GET /tv?ack=1), so it works with no JavaScript at all: Enter, the remote's OK (DPAD centre) and a pointer
// click all press a focused submit button in every browser, old TV WebKit included. On ack=1 the server sets the
// tv_ack cookie (1 year, SameSite=Lax) and renders the page without the notice; with the cookie the notice is skipped.
// Without the cookie it shows again. It is never skipped any other way and never dismisses itself.
//
// Caching: the page itself is no-store, so a TV can never keep an old copy. JS and CSS built by tv/scripts/copy-app.js
// have content-hashed names (app.1a2b3c4d5e.js) and are cached for a year; anything else is revalidated every time.
//
//   const tvGate = require('./tvgate');
//   const tv = tvGate.create({ dir: '/path/to/built/tv' });   // a folder made by copy-app.js, or tv/app itself
//   if (tv.handle(req, res)) return;                           // true when the request was for /tv
'use strict';
const fs = require('fs');
const path = require('path');

const ACK_COOKIE = 'tv_ack';
const ACK_MAX_AGE = 365 * 24 * 60 * 60; // one year, in seconds
const MOUNT = '/tv';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8',
};
const HASHED = /\.[0-9a-f]{10}\.(js|css)$/;

// tv_ack=1 in a Cookie header (any position, exact value).
function hasAck(cookieHeader) {
  return String(cookieHeader || '').split(';').some((c) => c.trim() === `${ACK_COOKIE}=1`);
}
function ackCookie(now = Date.now()) {
  // Expires as well as Max-Age, for older TV browsers. Not HttpOnly: Settings > "Show the flashing warning again"
  // clears it from the page so the notice comes back.
  return `${ACK_COOKIE}=1; Max-Age=${ACK_MAX_AGE}; Expires=${new Date(now + ACK_MAX_AGE * 1000).toUTCString()}; Path=${MOUNT}; SameSite=Lax`;
}

// The page for one request. html: tv/app/index.html as built. ack: the notice was acknowledged (cookie or ?ack=1).
function renderPage(html, { ack }) {
  let out = String(html);
  // Tell the page the server decides the notice, and whether it was acknowledged.
  out = out.replace('data-gate="static"', `data-gate="server" data-ack="${ack ? 1 : 0}"`);
  // /tv and /tv/ load the same files: with no script running, relative links still resolve under /tv/.
  out = out.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<base href="${MOUNT}/">`);
  // Acknowledged: render without the notice (it stays in the page, hidden, for Settings > Show the warning again).
  if (ack) out = out.replace('<section id="warn" class="screen"', '<section id="warn" class="screen" hidden');
  return out;
}

const media = require('./mediaresolve');
const PAGE_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  // Frames only from the four allowed official players, media from https or our own blob:/data: (owner v5, part 1.3;
  // the lists are in backend/mediaresolve.js). The TV page itself frames nothing and plays only sound it makes.
  'Content-Security-Policy': `${media.CSP_FRAME_SRC}; ${media.CSP_MEDIA_SRC}; frame-ancestors 'self'`,
};

function create({ dir }) {
  const root = path.resolve(dir);
  function sendFile(res, file, method) {
    const ext = path.extname(file).toLowerCase();
    const cache = HASHED.test(file) ? 'public, max-age=31536000, immutable' : 'no-cache';
    const data = fs.readFileSync(file);
    res.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff', 'Content-Length': data.length });
    res.end(method === 'HEAD' ? undefined : data);
  }
  function notFound(res) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }); res.end('Not found'); }

  // true when the request was for /tv (answered here), false otherwise.
  function handle(req, res) {
    const url = new URL(req.url, 'http://x');
    const p = url.pathname;
    if (p !== MOUNT && !p.startsWith(MOUNT + '/')) return false;
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); res.end(); return true; }
    const rest = p.slice(MOUNT.length);
    if (rest === '' || rest === '/' || rest === '/index.html') {
      const index = path.join(root, 'index.html');
      if (!fs.existsSync(index)) { notFound(res); return true; }
      const fromForm = url.searchParams.get('ack') === '1';
      const ack = fromForm || hasAck(req.headers.cookie);
      const headers = { ...PAGE_HEADERS };
      if (fromForm) headers['Set-Cookie'] = ackCookie();
      const body = renderPage(fs.readFileSync(index, 'utf8'), { ack });
      res.writeHead(200, { ...headers, 'Content-Length': Buffer.byteLength(body) });
      res.end(req.method === 'HEAD' ? undefined : body);
      return true;
    }
    let rel;
    try { rel = decodeURIComponent(rest); } catch { notFound(res); return true; }
    const file = path.resolve(root, '.' + rel);
    if (!file.startsWith(root + path.sep) || rel.split('/').some((s) => s.startsWith('.'))) { notFound(res); return true; }
    let st = null; try { st = fs.statSync(file); } catch { st = null; }
    if (!st || !st.isFile()) { notFound(res); return true; }
    sendFile(res, file, req.method);
    return true;
  }
  return { handle, root };
}

module.exports = { ACK_COOKIE, ACK_MAX_AGE, MOUNT, hasAck, ackCookie, renderPage, create };
