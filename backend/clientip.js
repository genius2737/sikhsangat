// Address used for every per-address limit (sign-in, posts, reports, feedback, sign-up...).
// An IPv6 customer normally holds a whole /64 (2^64 addresses), so counting each full address would let one person
// walk round every limit. An IPv6 address is therefore counted as its /64 prefix. IPv4, IPv4-mapped (::ffff:a.b.c.d)
// and the loopback address ::1 stay exactly as they are (the sign-in rule for the default password compares ::1).
function limitKey(addr) {
  const a = String(addr || '').split('%')[0].trim().toLowerCase();
  if (!a.includes(':') || a === '::1' || a.startsWith('::ffff:') || a.includes('.')) return a;
  const [head, tail] = a.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = a.includes('::') ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right] : left;
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return a; // not a clean address: leave it alone
  return groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(':') + '::/64';
}

// The visitor's own address as our Worker or proxy names it: only believed when the request also carries PROXY_KEY, a
// secret set on both sides (docs/examples/worker-proxy.mjs). Without it every visitor behind a Worker has one address,
// Cloudflare's, and one person's wrong tries count for all. '' when there is no key, a wrong one or no clean address.
const crypto = require('crypto');
const net = require('net');
function namedVisitor(headers, proxyKey) {
  const given = headers['x-sangat-proxy-key'], ip = String(headers['x-sangat-visitor'] || '').trim();
  if (typeof given !== 'string' || typeof proxyKey !== 'string' || proxyKey.length < 16 || !net.isIP(ip)) return '';
  const h = (s) => crypto.createHash('sha256').update(s).digest();
  return crypto.timingSafeEqual(h(given), h(proxyKey)) ? ip : '';
}

// Visitors nobody names. Behind a Worker or tunnel that sends no PROXY_KEY every visitor has one address: this computer's own
// (cloudflared) or the one Cloudflare gives a Worker. Counted as one person, the sixth sign-up of the hour and the 61st "Show
// phone" would be refused for everybody. They are told apart by what their browser says of itself instead. That is a weak
// sign: two phones of one kind still count as one, and a program can change it. So a limit also holds for the whole group
// (`limiter` below, and GROUP_CHANGES in server.js), and signing in to the dashboard never uses it. PROXY_KEY is the real cure.
const GROUP = 'shared/';
const WORKER = '2a06:98c0:3600:0::/64'; // what Cloudflare writes for a Worker that asks another zone, as limitKey gives it
const isShared = (address, viaTunnel) => address === WORKER || (viaTunnel && /^(127\.0\.0\.1|::1|::ffff:127\.0\.0\.1)$/.test(address));
const SAYS = ['user-agent', 'accept-language', 'sec-ch-ua', 'sec-ch-ua-platform', 'sec-ch-ua-mobile'];
const unnamed = (headers) => GROUP + crypto.createHash('sha256').update(SAYS.map((h) => String(headers[h] || '')).join('\n')).digest('hex').slice(0, 16);
const inGroup = (key) => /^shared\/[0-9a-f]{16}$/.test(String(key));

// At most `max` in `windowMs` for one key; for all the unnamed visitors together `group` times as many.
function limiter(max, windowMs, { group = 20, now: clock = Date.now } = {}) {
  const seen = new Map();
  const room = (k, most) => {
    const now = clock();
    if (seen.size > 10000) for (const [x, v] of seen) if (!v.some((t) => t <= now && now - t < windowMs)) seen.delete(x);
    while (seen.size > 20000) seen.delete(seen.keys().next().value); // made-up browsers without end: the oldest are forgotten
    const a = (seen.get(k) || []).filter((t) => t <= now && now - t < windowMs); // a time still to come: the clock was put back
    seen.set(k, a);
    return a.length < most ? () => a.push(now) : null;
  };
  return { take(k) {
    const own = room(k, max), all = inGroup(k) && group !== Infinity ? room(GROUP, max * group) : () => {};
    if (!own || !all) return false;
    own(); all(); return true;
  } };
}
// Opening one entry with a phone number in it: `max` an hour for one key. The unnamed visitors together may open `entries`
// different ones in that time. An entry somebody opened already goes on opening for everybody, so one program that changes
// what it says of itself gets fewer numbers than before and cannot shut the others out of what is being read.
function viewLimiter(max, windowMs, { entries = 300, now: clock = Date.now } = {}) {
  const own = limiter(max, windowMs, { group: Infinity, now: clock }), opened = new Map();
  return { take(k, id) {
    if (!own.take(k)) return false;
    if (!id || !inGroup(k)) return true;
    const now = clock();
    for (const [x, t] of opened) if (t > now || now - t >= windowMs) opened.delete(x);
    if (!opened.has(id)) { if (opened.size >= entries) return false; opened.set(id, now); }
    return true;
  } };
}
module.exports = { viewLimiter, limitKey, namedVisitor, isShared, unnamed, inGroup, limiter };
