// Owner request D (29 Nov 2026): may an outside page be shown inside the app on the web (in a frame)?
//
//   GET /api/framecheck?url=<https page>   { url, site, framing: 'allowed' | 'blocked' | 'unknown', reason, checkedAt }
//
// The server asks the page once and reads only its response headers (X-Frame-Options, Content-Security-Policy
// frame-ancestors). The body is never read or kept, nothing is proxied, and nothing about the page is changed. A
// site's framing block is always obeyed: 'blocked' and 'unknown' both mean the app shows its own card instead.
//
// Safety (review of 8181f90):
//  - Only sites named in the owner's published content lists (CONTENT_FILES in DATA_DIR and the starter data), plus
//    KNOWN_SITES, are checked. Files anyone can write to (feedback, logs, accounts) are never read for this.
//  - Ports 80 and 443 only. Every redirect must also go to a known site, on those ports.
//  - Addresses on this machine or a private network are refused, IPv4-mapped and NAT64 IPv6 forms included. The
//    address that was checked is the one connected to (the lookup is done once, inside the request), so a name
//    cannot change its answer between the check and the connection.
//  - One request at a time per address; 'unknown' answers are kept 10 minutes, others 12 hours.
const dns = require('dns');
const fs = require('fs');
const http = require('http');
const https = require('https');
const net = require('net');
const path = require('path');

// Sites the app's code links to that are not in any data list (Amritvela, maps credit, BaniDB, the Hukamnama source).
const KNOWN_SITES = ['youtube.com', 'soundcloud.com', 'openstreetmap.org', 'amritvela.org', 'banidb.com', 'sgpc.net', 'sikhnet.com'];
// The content lists the owner publishes (dashboard rows included). Never feedback, logs, accounts or the like.
const CONTENT_FILES = ['history_links', 'katha_links', 'kirtan_links', 'dhadi_links', 'speeches_links', 'videos_links', 'paath_links', 'amritvela_links', 'rakhya_links', 'meditative_links',
  'vyakhya', 'sources', 'radio', 'kirtan', 'bani_audio', 'granth_audio', 'news', 'library', 'announcements', 'events'];
const TTL_MS = 12 * 3600 * 1000;
const TTL_UNKNOWN_MS = 10 * 60 * 1000;
const MAX_REDIRECTS = 3;
const MAX_CACHE = 3000;
const SEED_DIR = path.join(__dirname, '..', 'src', 'data', 'seed');

const bare = (h) => String(h || '').toLowerCase().replace(/^\[|\]$/g, '').replace(/^www\./, '');

function framingFrom(xfo, csp) {
  const x = String(xfo || '').trim();
  const fa = (String(csp || '').match(/frame-ancestors[^;]*/i) || [''])[0].trim();
  // Browsers let frame-ancestors decide when both are sent; X-Frame-Options alone decides otherwise.
  if (fa) {
    const v = fa.replace(/^frame-ancestors\s*/i, '').trim();
    // Only a wildcard (or any https page) lets an unknown app frame it; a list of named sites does not include ours.
    if (!/(^|\s)(\*|https:)(\s|$)/.test(v)) return { framing: 'blocked', reason: fa };
    return { framing: 'allowed', reason: fa };
  }
  if (/deny|sameorigin/i.test(x)) return { framing: 'blocked', reason: `X-Frame-Options ${x}` };
  return { framing: 'allowed', reason: 'no framing block in the headers' };
}

function v4Private(ip) {
  const [a, b] = ip.split('.').map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || (a === 198 && (b === 18 || b === 19)) || a >= 224;
}
// The IPv4 address inside an IPv4-mapped (::ffff:a.b.c.d or ::ffff:7f00:1) or NAT64 (64:ff9b::) IPv6 address.
function embeddedV4(v) {
  const m = v.match(/^(?:::ffff:|::|64:ff9b::)(?:0:)?(\d+\.\d+\.\d+\.\d+)$/);
  if (m) return m[1];
  const h = v.match(/^(?:::ffff:|64:ff9b::)([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (h) { const x = parseInt(h[1], 16), y = parseInt(h[2], 16); return `${x >> 8}.${x & 255}.${y >> 8}.${y & 255}`; }
  return null;
}
function privateAddress(ip) {
  if (net.isIPv4(ip)) return v4Private(ip);
  const v = String(ip).toLowerCase();
  const inner = embeddedV4(v);
  if (inner) return v4Private(inner);
  return v === '::1' || v === '::' || /^(fc|fd|fe[89ab]|fec|fed|fee|fef|ff)/.test(v) || v.startsWith('::ffff:') || v.startsWith('64:ff9b:') || v.startsWith('2001:db8');
}

function create({ dataDir, allowPrivate = false, now = () => Date.now(), seedDir = SEED_DIR }) {
  const cache = new Map();
  const pending = new Map();
  let sites = { at: -Infinity, set: new Set() };
  function knownSites() {
    if (now() - sites.at < 60000) return sites.set;
    const set = new Set(KNOWN_SITES);
    for (const dir of [seedDir, dataDir]) {
      for (const name of CONTENT_FILES) {
        let text = '';
        try { text = fs.readFileSync(path.join(dir, `${name}.json`), 'utf8'); } catch { continue; }
        for (const m of text.matchAll(/https?:\/\/([^/\s"'?#\\:]+)/g)) set.add(bare(m[1]));
      }
    }
    sites = { at: now(), set };
    return set;
  }
  const isKnown = (host) => {
    const h = bare(host), set = knownSites();
    if (set.has(h)) return true;
    for (const s of set) if (h.endsWith('.' + s)) return true;
    return false;
  };
  const portOk = (u) => !u.port || u.port === '80' || u.port === '443' || allowPrivate;

  // The lookup used for the connection itself: it refuses private answers, so what is checked is what is used.
  const lookup = (host, opts, cb) => {
    dns.lookup(host, { ...opts, all: true }, (err, all) => {
      if (err) return cb(err);
      const list = Array.isArray(all) ? all : [{ address: all, family: opts && opts.family }];
      if (!allowPrivate && (!list.length || list.some((a) => privateAddress(a.address)))) return cb(Object.assign(new Error('address not allowed'), { code: 'ENOTALLOWED' }));
      if (opts && opts.all) return cb(null, list);
      cb(null, list[0].address, list[0].family);
    });
  };

  // Headers only: the response is destroyed as soon as they arrive.
  function head(u) {
    return new Promise((resolve, reject) => {
      if (!allowPrivate && net.isIP(bare(u.hostname)) && privateAddress(bare(u.hostname))) return reject(Object.assign(new Error('address not allowed'), { code: 'ENOTALLOWED' }));
      const mod = u.protocol === 'https:' ? https : http;
      const req = mod.request(u, { method: 'GET', lookup, timeout: 10000, headers: { 'User-Agent': 'Mozilla/5.0 (Sangat Saathi frame check)', Accept: 'text/html' } }, (res) => {
        resolve({ status: res.statusCode || 0, headers: res.headers });
        res.destroy();
      });
      req.on('timeout', () => req.destroy(Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' })));
      req.on('error', reject);
      req.end();
    });
  }

  async function run(u) {
    let target = u;
    for (let i = 0; i <= MAX_REDIRECTS; i++) {
      if (!isKnown(target.hostname) || !portOk(target) || !/^https?:$/.test(target.protocol)) return { framing: 'unknown', reason: 'it leads to a site that is not in the app content' };
      let res;
      try { res = await head(target); }
      catch (e) { return { framing: 'unknown', reason: e && e.code === 'ENOTALLOWED' ? 'address not allowed' : 'could not be checked' }; }
      const loc = res.headers.location;
      if (res.status >= 300 && res.status < 400 && loc) { try { target = new URL(String(loc), target); } catch { return { framing: 'unknown', reason: 'could not be checked' }; } continue; }
      if (res.status >= 400) return { framing: 'unknown', reason: 'could not be checked' };
      const one = (v) => (Array.isArray(v) ? v.join(', ') : v);
      return framingFrom(one(res.headers['x-frame-options']), one(res.headers['content-security-policy']));
    }
    return { framing: 'unknown', reason: 'too many redirects' };
  }

  async function check(raw) {
    let u;
    try { u = new URL(String(raw || '')); } catch { return { status: 400, body: { error: 'url must be a web address', field: 'url' } }; }
    if (!/^https?:$/.test(u.protocol)) return { status: 400, body: { error: 'Only web pages (http or https) can be checked', field: 'url' } };
    if (!isKnown(u.hostname) || !portOk(u)) return { status: 403, body: { error: 'This site is not in the app content', field: 'url' } };
    u.hash = '';
    const key = u.href;
    const hit = cache.get(key);
    if (hit && now() - hit.at < (hit.body.framing === 'unknown' ? TTL_UNKNOWN_MS : TTL_MS)) return { status: 200, body: hit.body };
    if (!pending.has(key)) pending.set(key, run(u).finally(() => pending.delete(key)));
    const r = await pending.get(key);
    const body = { url: key, site: bare(u.hostname), ...r, checkedAt: new Date(now()).toISOString() };
    cache.delete(key);
    cache.set(key, { at: now(), body });
    while (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value); // the oldest goes first
    return { status: 200, body };
  }
  return { check, isKnown };
}

module.exports = { create, framingFrom, privateAddress, KNOWN_SITES, CONTENT_FILES };
