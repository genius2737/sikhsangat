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
module.exports = { limitKey, namedVisitor };
