// Loaded into the private server (node --require): nothing outside this computer is ever asked. Every request to another
// site goes to the stand-in on STANDIN_PORT, which writes down the real address and answers from the repo's own samples.
const http = require('http'), https = require('https'), net = require('net'), dns = require('dns');
const PORT = Number(process.env.STANDIN_PORT);
const LOCAL = /^(localhost|127\.\d+\.\d+\.\d+|\[?::1\]?)$/i;
const shift = Number(process.env.CLOCK_SHIFT_MS || 0); // so that News is never tested in its quiet hours
if (shift) { const D = Date, now = D.now.bind(D); globalThis.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(now() + shift); } static now() { return now() + shift; } }; }
const realFetch = globalThis.fetch;
const to = (u) => new URL(`http://127.0.0.1:${PORT}/?u=${encodeURIComponent(u)}`);
globalThis.fetch = (u, o = {}) => {
  const url = typeof u === 'string' ? u : u instanceof URL ? u.href : u.url, h = new URL(url).hostname;
  return LOCAL.test(h) ? realFetch(u, o) : realFetch(to(url), o);
};
const wrap = (mod, scheme) => {
  const real = mod.request;
  const request = (a, b, c) => {
    let u, opts = {}, cb = c;
    if (typeof a === 'string' || a instanceof URL) { u = new URL(a); if (typeof b === 'function') cb = b; else opts = b || {}; } else { opts = a || {}; cb = b; u = new URL(`${scheme}//${opts.hostname || opts.host || 'localhost'}${opts.port ? ':' + opts.port : ''}${opts.path || '/'}`); }
    if (LOCAL.test(u.hostname)) return typeof a === 'string' || a instanceof URL ? real.call(mod, a, b, c) : real.call(mod, a, b);
    const { lookup, agent, hostname, host, port, path, protocol, ...rest } = opts;
    return httpRequest.call(http, to(u.href), rest, cb);
  };
  return { request, get: (...x) => { const r = request(...x); r.end(); return r; } };
};
const httpRequest = http.request;
Object.assign(http, wrap(http, 'http:')); Object.assign(https, wrap(https, 'https:'));
// The last word: a socket to anywhere else is refused.
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...a) {
  const o = Array.isArray(a[0]) ? a[0][0] : a[0], host = o && typeof o === 'object' ? o.host || (o.path ? 'localhost' : 'localhost') : typeof a[1] === 'string' ? a[1] : 'localhost';
  if (!LOCAL.test(String(host))) { const e = Object.assign(new Error(`blocked here: ${host}`), { code: 'EBLOCKED' }); process.nextTick(() => this.destroy(e)); return this; }
  return connect.apply(this, a);
};
const lookup = dns.lookup;
dns.lookup = (h, o, cb) => { if (typeof o === 'function') { cb = o; o = {}; } if (LOCAL.test(h)) return lookup(h, o, cb); cb(Object.assign(new Error('blocked here'), { code: 'EBLOCKED' })); };
