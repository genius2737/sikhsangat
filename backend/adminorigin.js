// Which web pages may talk to the dashboard's own addresses, /api/admin/... (H28, docs/BACKEND-SECURITY.md).
// Before, the server told every website in the world that it may. Now, with nothing set:
//   - the dashboard's own page may, whatever address it is on today: a tunnel, a Worker in front, a domain, localhost;
//   - a program that is no web page may (the phone app, a script): it still needs the sign-in, as always;
//   - any other website may not.
// "Its own page" is what the browser itself says in Sec-Fetch-Site, a header no web page can write. It stays right when a
// Worker or proxy changes the Host on the way, so a new tunnel address needs no change here. An older browser that does
// not send it is judged by Origin and Host being the same.
// ADMIN_ORIGINS: more addresses that may, with commas between them, for example when the app's website has another
// address than this server and My private library is used there: ADMIN_ORIGINS=https://app.example.org
// Whole addresses only. "https://*.trycloudflare.com" is not taken: anybody can get such an address.
function parseOrigins(text, warn = () => {}) {
  const out = new Set();
  for (const raw of String(text || '').split(/[\s,]+/).filter(Boolean)) {
    let u = null; try { u = new URL(raw); } catch { /* said below */ }
    if (u && /^https?:$/.test(u.protocol) && !raw.includes('*') && u.pathname === '/' && !u.search && !u.username) out.add(u.origin);
    else warn(`ADMIN_ORIGINS: "${raw}" is not a whole web address like https://app.example.org; it is left out`);
  }
  return out;
}

// Is this address one of the dashboard's? Read the way the server reads it: "//x/api/admin/login" and "/api\\admin" are too.
function isAdmin(address) {
  try { const p = new URL(String(address), 'http://x').pathname.split('/').filter(Boolean); return p[0] === 'api' && p[1] === 'admin'; } catch { return false; }
}
// A recording of My private library, asked for by an <audio> player with the sign-in in the address. Such a player names no
// Origin, so an app website named in ADMIN_ORIGINS could list the recordings and never play one. Another website has no
// sign-in to put there, and cannot read the answer.
function isPlayer(req) {
  return (req.method === 'GET' || req.method === 'HEAD') && !req.headers.origin && /^\/api\/admin\/local-library\/audio\/[0-9a-f]{16}\?t=[^&]+$/.test(String(req.url));
}

// { ok, cors }: cors is the origin to name in Access-Control-Allow-Origin, '' for none.
function judge(headers, listed = new Set()) {
  const origin = String(headers.origin || ''), site = String(headers['sec-fetch-site'] || '').toLowerCase();
  if (origin && listed.has(origin)) return { ok: true, cors: origin };
  if (site) {
    if (site === 'same-origin') return { ok: true, cors: '' };
    if (site === 'none' && !origin) return { ok: true, cors: '' }; // typed in the address bar
    return { ok: false, cors: '' };
  }
  if (!origin) return { ok: true, cors: '' };
  let host = ''; try { host = new URL(origin).host; } catch { /* "null" */ }
  return { ok: !!host && host.toLowerCase() === String(headers.host || '').toLowerCase(), cors: '' };
}

// Every answer under /api/admin goes out with the right header, whichever module writes it.
function guardAnswer(res, cors) {
  const write = res.writeHead;
  res.writeHead = function writeHead(code, ...rest) {
    const at = rest.findIndex((x) => x && typeof x === 'object'), head = {};
    for (const [k, v] of Object.entries(at < 0 ? {} : rest[at])) if (k.toLowerCase() !== 'access-control-allow-origin') head[k] = v;
    if (cors) head['Access-Control-Allow-Origin'] = cors;
    head.Vary = [head.Vary, 'Origin', 'Sec-Fetch-Site'].filter(Boolean).join(', ');
    if (at < 0) rest.push(head); else rest[at] = head;
    return write.call(this, code, ...rest);
  };
}
const REFUSED = 'This page may not use the dashboard: it is on another address than this server. Open the dashboard at this server\'s own address, or name the page\'s address in ADMIN_ORIGINS (docs/DEPLOY.md, section 4).';

module.exports = { parseOrigins, isAdmin, isPlayer, judge, guardAnswer, REFUSED };
