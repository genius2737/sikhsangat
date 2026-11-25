// Check link (dashboard, admin only): one plain request per link, and the HTTP result back to the dashboard.
//   POST /api/admin/check-links { urls: [up to 10 http(s) links] } -> { results: [{ url, ok, status, type, final, ms, error }] }
// Only the status line and headers are read: the body (a page, or a live stream that never ends) is never read, kept,
// stored or passed on, so nothing is downloaded or proxied. Redirects are followed (at most 5) and reported as `final`.
// Links to this machine or a private network are refused (the dashboard only checks public sources).
// Zero dependencies. Used by server.js; tested by backend/linkcheck.test.js.
const http = require('http');
const https = require('https');
const dns = require('dns');
const net = require('net');

const MAX_URLS = 10;
const MAX_REDIRECTS = 5;
const TIMEOUT_MS = 10000;

// 127.x, 10.x, 172.16-31.x, 192.168.x, 169.254.x, 0.x, 100.64-127.x (carrier NAT), ::1, fc00::/7, fe80::/10.
function isPrivateIp(ip) {
  const v = net.isIP(ip);
  if (v === 4) {
    const [a, b] = ip.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  if (v === 6) {
    const x = ip.toLowerCase();
    if (x.startsWith('::ffff:')) return isPrivateIp(x.slice(7));
    return x === '::' || x === '::1' || /^f[cd]/.test(x) || /^fe[89ab]/.test(x);
  }
  return true;
}

// '' when the link may be checked, otherwise why not.
function refuseScheme(url) {
  let u;
  try { u = new URL(String(url || '')); } catch { return 'not a web address'; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return 'only http and https links are checked';
  if (u.username || u.password) return 'links with a user name or password are not checked';
  return '';
}
function refuseAny(url) {
  const no = refuseScheme(url);
  if (no) return no;
  const host = new URL(String(url)).hostname.replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) return 'links to this machine or a private network are not checked';
  if (net.isIP(host) && isPrivateIp(host)) return 'links to this machine or a private network are not checked';
  return '';
}

// Resolve the host name and refuse private addresses (so a public name cannot point the check inside the network).
// Node may ask for every address (opts.all, for its happy-eyeballs connect): answer in the shape it asked for.
function safeLookup(host, opts, cb) {
  if (typeof opts === 'function') { cb = opts; opts = {}; }
  const o = typeof opts === 'number' ? { family: opts } : (opts || {});
  dns.lookup(host, { ...o, all: true }, (err, list) => {
    if (err) return cb(err);
    if (!list.length || list.some((a) => isPrivateIp(a.address))) return cb(Object.assign(new Error('private address'), { code: 'EPRIVATE' }));
    if (o.all) return cb(null, list);
    cb(null, list[0].address, list[0].family);
  });
}

// One request: resolves { status, type, location } from the headers alone, then drops the connection.
// allowPrivate is for the tests only (a server on this machine); the endpoint never sets it.
function headOnce(url, timeout, { allowPrivate = false } = {}) {
  return new Promise((resolve) => {
    const u = new URL(url);
    const lib = u.protocol === 'https:' ? https : http;
    let done = false;
    const finish = (v) => { if (!done) { done = true; resolve(v); } };
    const req = lib.request(u, { method: 'GET', ...(allowPrivate ? {} : { lookup: safeLookup }), timeout, headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; SangatSaathi-LinkCheck/1.0)', Accept: '*/*', 'Icy-MetaData': '0', Range: 'bytes=0-0' } }, (res) => {
      finish({ status: res.statusCode, type: String(res.headers['content-type'] || ''), location: String(res.headers.location || '') });
      res.destroy(); req.destroy();
    });
    req.on('timeout', () => { req.destroy(); finish({ error: 'timed out' }); });
    req.on('error', (e) => finish({ error: e.code === 'EPRIVATE' ? 'links to this machine or a private network are not checked' : (e.code || e.message || 'error') }));
    req.end();
  });
}

// Checks one link. ok: HTTP 2xx or 3xx at the end of the redirects.
async function checkLink(url, { timeout = TIMEOUT_MS, request = headOnce, allowPrivate = false } = {}) {
  const started = Date.now();
  const refuse = (u) => (allowPrivate ? refuseScheme(u) : refuseAny(u));
  const no = refuse(url);
  if (no) return { url, ok: false, status: 0, type: '', final: '', ms: 0, error: no };
  let at = String(url);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const r = await request(at, timeout, { allowPrivate });
    if (r.error) return { url, ok: false, status: 0, type: '', final: at === url ? '' : at, ms: Date.now() - started, error: r.error };
    if (r.status >= 300 && r.status < 400 && r.location) {
      if (hop === MAX_REDIRECTS) break;
      let next;
      try { next = new URL(r.location, at).toString(); } catch { next = ''; }
      const why = next ? refuse(next) : 'a bad redirect';
      if (why) return { url, ok: false, status: r.status, type: r.type, final: next, ms: Date.now() - started, error: why };
      at = next; continue;
    }
    return { url, ok: r.status >= 200 && r.status < 400, status: r.status, type: r.type, final: at === url ? '' : at, ms: Date.now() - started, error: '' };
  }
  return { url, ok: false, status: 0, type: '', final: at, ms: Date.now() - started, error: 'too many redirects' };
}

// The request body -> { urls } or { error }.
function parseBody(b) {
  const urls = b && Array.isArray(b.urls) ? b.urls : null;
  if (!urls || !urls.length) return { error: 'Send { urls: [...] } with at least one link' };
  if (urls.length > MAX_URLS) return { error: `At most ${MAX_URLS} links at a time` };
  if (urls.some((u) => typeof u !== 'string' || u.length > 2000)) return { error: 'Each link must be text, at most 2000 characters' };
  return { urls };
}

// Short words for the dashboard: "HTTP 200 · audio/mpeg", "HTTP 404", "no answer (timed out)".
function describe(r) {
  if (!r) return '';
  if (r.error && !r.status) return `no answer (${r.error})`;
  const type = r.type ? ` · ${r.type.split(';')[0].trim()}` : '';
  return `HTTP ${r.status}${type}${r.error ? ` (${r.error})` : ''}`;
}

module.exports = { MAX_URLS, isPrivateIp, refuse: refuseAny, checkLink, parseBody, describe };
