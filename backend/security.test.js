// Security review of public input (docs/SECURITY-REVIEW.md): the address used for limits, admin routes without sign-in,
// odd request bodies on every public POST, private fields, and the sign-in lock.
// Run: node security.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { limitKey } = require('./clientip');
const LF = require('./listenfail');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// ---------- the address a limit counts ----------
ok(limitKey('203.0.113.9') === '203.0.113.9' && limitKey('::1') === '::1' && limitKey('127.0.0.1') === '127.0.0.1', 'IPv4 and the loopback address are kept as they are');
ok(limitKey('::ffff:203.0.113.9') === '::ffff:203.0.113.9', 'an IPv4 address in IPv6 form is kept');
ok(limitKey('2001:db8:aaaa:bbbb:1:2:3:4') === limitKey('2001:DB8:aaaa:bbbb:ffff:ffff:ffff:ffff') && limitKey('2001:db8:aaaa:bbbb:1:2:3:4') === '2001:db8:aaaa:bbbb::/64', 'two IPv6 addresses in one /64 count as one person');
ok(limitKey('2001:db8:aaaa:bbbb::5') === limitKey('2001:db8:aaaa:bbbb:0:0:0:9') && limitKey('2001:db8:aaaa:bbbb::5') === '2001:db8:aaaa:bbbb::/64', 'a short (::) form gives the same /64');
ok(limitKey('2001:db8:aaaa:bbbb::1') !== limitKey('2001:db8:aaaa:cccc::1'), 'another /64 is another person');
ok(limitKey('fe80::1%eth0') === 'fe80:0:0:0::/64', 'a zone id is dropped');
ok(limitKey('') === '' && limitKey(undefined) === '' && limitKey('not an address') === 'not an address' && limitKey('1:2:3') === '1:2:3', 'text that is not an address is left alone');

// ---------- the Listen failure counter forgets old addresses ----------
{
  const DAY = 24 * 3600 * 1000, now = 10 * DAY;
  const m = new Map([['old', [now - 2 * DAY]], ['fresh', [now - 1000]], ['mixed', [now - 2 * DAY, now - 5]]]);
  LF.pruneDaily(m, now, 10);
  ok(m.size === 3, 'pruneDaily: a small map is left alone');
  LF.pruneDaily(m, now, 2);
  ok(!m.has('old') && m.has('fresh') && m.has('mixed'), 'pruneDaily: a big map loses the addresses with nothing in the last day');
}

// ---------- the server ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-sec-'));
const port = pickPort(6300, 90), base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-security', HUKAMNAMA_SCHEDULER: 'off' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t, raw) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: t.startsWith('Bearer') ? t : 'Bearer ' + t } : {}) }, body: raw != null ? raw : b ? JSON.stringify(b) : undefined });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json, text, h: r.headers };
};

(async () => {
  for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }

  // Admin routes: nothing answers without the sign-in token, whatever the method
  const adminPaths = ['stats', 'schema', 'config', 'export', 'import', 'accounts', 'feedback', 'feedback/export.csv', 'feedback/abc', 'kirat', 'kirat/abc', 'kirat/abc/approve', 'kirat/abc/reject', 'kirat/abc/clear-reports',
    'points', 'tv-codes', 'ask', 'news', 'library', 'search?q=a', 'hukamnama', 'gurmukhi-sound/recorders', 'listen-failures', 'harmonium-shabads', 'onboarding', 'kirtan-removed', 'review-queue', 'cannot-play', 'structure',
    'titles', 'words', 'hidden', 'bani-audio', 'amritvela-local', 'pothi', 'logout-all', 'probe', 'check-links', 'sakhis', 'sakhis/abc', 'announcements', 'nonsense'];
  let open = [];
  for (const p of adminPaths) for (const m of ['GET', 'POST', 'PUT', 'DELETE']) { const r = await j(m, '/api/admin/' + p, m === 'GET' ? null : {}); if (r.s !== 401) open.push(`${m} ${p} -> ${r.s}`); }
  ok(open.length === 0, 'every admin route answers 401 without a token (GET, POST, PUT, DELETE)' + (open.length ? ': ' + open.join('; ') : ''));
  const real = (await j('POST', '/api/admin/login', { password: 'testpw-security' })).j.token;
  ok(typeof real === 'string' && (await j('GET', '/api/admin/stats', null, real)).s === 200, 'a real token opens the dashboard routes');
  const [exp, sig] = real.split('.');
  const forged = [`Bearer ${exp}.${'0'.repeat(sig.length)}`, `Bearer ${Date.now() + 99999999}.${sig}`, 'Bearer ', 'Bearer Infinity.x', 'Bearer .', 'Bearer a.b.c', 'Basic ' + real, real.slice(0, -1) + (sig.endsWith('0') ? '1' : '0')];
  const bad = []; for (const h of forged) { const r = await fetch(base + '/api/admin/stats', { headers: { Authorization: h } }); if (r.status !== 401) bad.push(h.slice(0, 20)); }
  ok(bad.length === 0, 'a forged, stretched, empty or other-scheme token is refused' + (bad.length ? ': ' + bad.join(', ') : ''));
  const expired = `${Date.now() - 1000}.${'a'.repeat(64)}`;
  ok((await j('GET', '/api/admin/stats', null, expired)).s === 401, 'an expired-looking token is refused');

  // Done first: the odd bodies below use up the per-address allowance of Feedback
  await j('PUT', '/api/admin/config', { ...(await j('GET', '/api/admin/config', null, real)).j, feat_kirat: 'on', feat_feedback: 'on' }, real);
  const flood = await j('POST', '/api/feedback', null, null, '{"category":"bug","text":"' + 'x'.repeat(20000) + '"}');
  ok(flood.s === 413 || flood.s === 400, 'an oversized body is refused');
  const mark = 'ZZpendingmarkZZ';
  const sent = await j('POST', '/api/kirat/posts', { type: 'hiring', title: mark + ' cook', description: 'Part time cook needed on weekends.', category: 'food', city: 'Surrey', country: 'Canada', phone: '+1 604 555 0199', consent: true });
  const fb = await j('POST', '/api/feedback', { category: 'bug', text: mark + ' feedback text' });
  ok(sent.s === 201 && fb.s === 201, 'a post and a feedback message are stored');

  // Public POST routes: a body that is not an object, or is full of odd keys, never causes a server error or leaks internals
  const bodies = ['[]', 'null', '"x"', '1', 'true', '{"__proto__":{"admin":true}}', '{"constructor":{"prototype":{"x":1}}}', '{"type":"hiring","title":["a"],"description":{"a":1},"phone":5,"consent":"yes"}', '{"reason":["spam"],"note":{"a":1}}', '{"category":{},"text":[]}', '{"username":[],"password":{}}', '{"endpoint":{},"keys":[]}'];
  const posts = ['/api/kirat/posts', '/api/kirat/posts/abc/report', '/api/feedback', '/api/listen/failed', '/api/account/signup', '/api/account/signin', '/api/account/recover', '/api/ask', '/api/ask/feedback', '/api/news/push', '/api/alerts', '/api/reminders/push', '/api/gurmukhi-sound/recorder/x', '/api/account/sync'];
  const broke = [];
  for (const p of posts) for (const b of bodies) {
    const r = await j('POST', p, null, null, b);
    if (r.s >= 500 || /TypeError|ReferenceError|RangeError|Cannot read|is not a function|\bat [\w.<>]+ \(/.test(r.text)) broke.push(`${p} ${b.slice(0, 30)} -> ${r.s} ${r.text.slice(0, 80)}`);
  }
  ok(broke.length === 0, 'odd request bodies on every public POST give a plain 4xx, never a 5xx or an internal message' + (broke.length ? ': ' + broke.join('; ') : ''));
  ok(!/__proto__|admin/.test(JSON.stringify((await j('GET', '/api/kirat')).j)) && ({}).admin === undefined, 'a __proto__ key in a body does not pollute the server');

  // Pending posts, feedback and private fields stay out of every public reply
  const seen = [];
  for (const p of ['/api/content', '/api/kirat/posts', '/api/kirat/posts?q=' + mark, '/api/kirat', '/api/feedback', '/api/version', '/api/events', '/api/radio', '/api/names']) { const r = await j('GET', p); if (r.text.includes(mark) || r.text.includes('604 555 0199')) seen.push(p); }
  ok(seen.length === 0, 'a pending post and a feedback message appear in no public reply' + (seen.length ? ': ' + seen.join(', ') : ''));
  const pubText = (await Promise.all(['/api/content', '/api/bani_audio'].map((p) => j('GET', p)))).map((r) => r.text).join('');
  ok(!/"permission|"licenceNote|"proof"|"adminNote|"password"|"secret"/i.test(pubText), 'public content carries no permission note, proof, password or secret field');

  // Paths that try to climb out of a folder
  const climb = [];
  for (const p of ['/api/fonts/..%2f..%2fpackage.json', '/api/sehaj/audio/..%2f..%2f.secret', '/api/kirtan-local/..%2f.secret', '/api/amritvela/audio/..%2f..%2f.secret', '/api/saved-pages/..%2f..%2f.secret', '/api/gurmukhi-sound/file/..%2f..%2fkirat', '/api/kirat/posts/..%2f..%2fx', '/api/library/track/..%2f..%2fx']) {
    const r = await j('GET', p); if (r.s === 200) climb.push(p);
  }
  ok(climb.length === 0, 'a path with ..%2f never returns a file' + (climb.length ? ': ' + climb.join(', ') : ''));

  // Browser headers on the dashboard and on replies
  const page = await fetch(base + '/admin');
  const csp = page.headers.get('content-security-policy') || '';
  ok(/frame-ancestors 'none'/.test(csp) && /script-src 'nonce-/.test(csp) && !/script-src[^;]*unsafe-inline/.test(csp) && page.headers.get('x-frame-options') === 'DENY' && page.headers.get('x-content-type-options') === 'nosniff', 'the dashboard has a nonce-only script policy, no framing and no sniffing');

  // Sign-in lock: 10 wrong passwords lock the address, and the right password is then refused as well
  let last; for (let i = 0; i < 12; i++) last = await j('POST', '/api/admin/login', { password: 'wrong-' + i });
  ok(last.s === 429, 'after 10 wrong passwords the sign-in answers 429');
  ok((await j('POST', '/api/admin/login', { password: 'testpw-security' })).s === 429, 'while locked, even the right password is refused');
  ok(!/wrong-\d|testpw-security/.test(logs), 'passwords are not written to the log');

  srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  if (fail) { console.error(logs.slice(-2000)); process.exit(1); }
  console.log('security tests passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
