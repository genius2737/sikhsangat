// Points API on a real server in a temp dir: off by default, server-side points, duplicates, anti-cheat, opt-in
// leaderboard with a nickname, leaving, hiding, season reset, CSV, download-my-data and delete-account.
// Run: node pointsapi.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-pts-'));
const port = pickPort(6000, 900);
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const base = `http://localhost:${port}`;
const j = async (m, p, b, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch { /* csv */ } return { s: r.status, j: json, text }; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const PW = 'correct horse 42';
let n = 0;
const now = Date.now();
const japji = (minsAgo, extra = {}) => ({ id: 'evt' + String(++n).padStart(8, '0'), type: 'paath', baniId: 2, ts: now - minsAgo * 60000, durationSec: 900, tz: 'Asia/Kolkata', tzOffsetMin: 330, ...extra });

// The same person's figures on the next day, with nothing new sent: yesterday's paath is not today's.
{
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-pts-day-')), real = Date.now;
  const api = require('./pointsapi').routes({ dataDir: d, send: () => {}, body: async () => ({}), config: () => ({ feat_points: 'on' }), who: () => null, clientIp: () => '' });
  Date.now = () => Date.parse('2026-12-03T16:00:00Z');
  api.addEvents('person1', [{ ...japji(0), ts: Date.now() - 60000 }]);
  const first = api.meView('person1');
  Date.now = () => Date.parse('2026-12-03T18:31:00Z'); // 00:01 in India
  const next = api.meView('person1');
  Date.now = () => Date.parse('2026-12-07T06:00:00Z');
  const later = api.meView('person1');
  Date.now = real; fs.rmSync(d, { recursive: true, force: true });
  ok(first.overview.today.paath === 1 && next.overview.today.paath === 0 && next.today === 0 && next.streak.current === 1, 'me: after midnight where the person is, yesterday is not shown as today');
  ok(later.streak.current === 0, 'me: a streak that was not carried on ends by itself');
}

(async () => {
  for (const end = Date.now() + 60000; ; await wait(100)) { try { await j('GET', '/api/content'); break; } catch (e) { if (Date.now() > end) throw e; } }
  let r = await j('GET', '/api/content'); ok(r.j.config.feat_points === 'off', 'feat_points is off by default');
  r = await j('GET', '/api/points/config'); ok(r.s === 404 && r.j.off, 'points: every route says off while the switch is off');
  const t = (await j('POST', '/api/admin/login', { password: 'testpw' })).j.token;
  r = await j('GET', '/api/admin/schema', null, t); ok(r.j.configFields.some((f) => f.key === 'feat_points') && !r.j.mvpOn.includes('feat_points'), 'feat_points is a dashboard switch, off by default');
  r = await j('GET', '/api/admin/points/config'); ok(r.s === 401, 'admin points routes need sign-in');
  const cfg = (await j('GET', '/api/admin/config', null, t)).j;
  await j('PUT', '/api/admin/config', { ...cfg, feat_accounts: 'on', feat_points: 'on' }, t);

  const mk = async (name) => (await j('POST', '/api/account/signup', { username: name, password: PW })).j.token;
  const a = await mk('asha'), b = await mk('bikram');
  r = await j('POST', '/api/points/events', { events: [japji(30)] }); ok(r.s === 401, 'events: need an account');
  r = await j('GET', '/api/points/config'); ok(r.s === 200 && r.j.config.weights['2'] === 5, 'config: the app can read the weights');

  const e1 = japji(300);
  r = await j('POST', '/api/points/events', { events: [e1, { ...japji(200), points: 99999 }, japji(100, { durationSec: 30 })] }, a);
  ok(r.s === 200 && r.j.accepted === 2 && r.j.rejected.length === 1 && r.j.rejected[0].reason === 'too fast', 'events: two kept, a Japji in 30 seconds refused');
  ok(r.j.me.total >= 10 && r.j.me.total < 99999, 'points are worked out on the server, a points number from the app is ignored');
  const total1 = r.j.me.total;
  r = await j('POST', '/api/points/events', { events: [e1] }, a); ok(r.j.duplicates === 1 && r.j.accepted === 0 && r.j.me.total === total1, 'events: the same id twice is ignored');
  r = await j('POST', '/api/points/events', { events: [japji(300, { durationSec: 600, id: 'overlap0001' })] }, a); ok(r.j.rejected[0] && r.j.rejected[0].reason === 'overlaps another', 'events: two banis at the same time are refused');
  r = await j('POST', '/api/points/events', { events: [japji(30)] }, a); ok(r.j.accepted === 1, 'events: a later paath is accepted');
  r = await j('POST', '/api/points/events', { events: Array.from({ length: 101 }, () => japji(1)) }, a); ok(r.s === 400 && r.j.field === 'events', 'events: more than 100 in one call is refused');
  r = await j('POST', '/api/points/events', { events: [japji(5, { ts: now + 3600000 })] }, a); ok(r.j.rejected[0].reason === 'in the future', 'events: a time in the future is refused');

  r = await j('GET', '/api/points/me', null, a);
  ok(r.j.overview.breakdown.all.total === r.j.total && r.j.overview.days.length >= 1, 'me: carries the breakdown and the days for the Seva screen');
  r = await j('POST', '/api/admin/points/preview', { config: { z: 7 }, malas: 1 }, t); ok(r.s === 200 && r.j.mala === 7, 'admin: the calculator scores the unsaved form');
  r = await j('POST', '/api/admin/points/preview', { config: {} }); ok(r.s === 401, 'admin: the calculator needs sign-in');
  r = await j('GET', '/api/admin/points/config', null, t); ok(r.j.banis.length > 100 && r.j.banis[0].en, 'admin: bani names come with the config');

  // privacy: nobody is on the board until they opt in
  r = await j('GET', '/api/points/leaderboard?period=all'); ok(r.s === 200 && r.j.entries.length === 0, 'leaderboard: empty until someone opts in');
  r = await j('PUT', '/api/points/profile', { optIn: true, nickname: 'asha@example.com' }, a); ok(r.s === 400 && r.j.field === 'nickname', 'profile: an email address is not a nickname');
  r = await j('PUT', '/api/points/profile', { optIn: true, nickname: 'x' }, a); ok(r.s === 400, 'profile: a too short nickname is refused');
  r = await j('PUT', '/api/points/profile', { optIn: true, nickname: 'Chardi Kala', country: 'in' }, a); ok(r.s === 200 && r.j.profile.nickname === 'Chardi Kala' && r.j.profile.country === 'IN' && r.j.rank.all === 1, 'profile: opted in with a nickname');
  await j('POST', '/api/points/events', { events: [japji(500, { id: 'bikram00001' })] }, b);
  r = await j('PUT', '/api/points/profile', { optIn: true, nickname: 'chardi kala' }, b); ok(r.s === 409, 'profile: a nickname already taken is refused');
  r = await j('GET', '/api/points/leaderboard?period=week', null, a);
  ok(r.j.entries.length === 1 && r.j.entries[0].nickname === 'Chardi Kala' && !JSON.stringify(r.j).includes('asha') && r.j.me.rank === 1, 'leaderboard: shows the nickname only, never the account name; me is ranked');
  r = await j('GET', '/api/points/leaderboard?period=all&country=CA'); ok(r.j.entries.length === 0, 'leaderboard: per country filter');
  r = await j('GET', '/api/points/leaderboard?period=year'); ok(r.s === 400, 'leaderboard: unknown period refused');

  // admin
  r = await j('GET', '/api/admin/points/top?period=all&q=chardi', null, t); ok(r.j.matches === 1 && r.j.entries[0].place >= 1, 'admin: search the board by nickname');
  r = await j('GET', '/api/admin/points/top?period=all', null, t); ok(r.s === 200 && r.j.entries.length === 2 && !JSON.stringify(r.j).match(/asha|bikram/), 'admin: top list has ids and nicknames, no account names');
  const id = r.j.entries.find((x) => x.nickname === 'Chardi Kala').id;
  r = await j('POST', '/api/admin/points/hide', { id, hidden: true }, t); ok(r.s === 200, 'admin: hide a person');
  r = await j('GET', '/api/points/leaderboard?period=all'); ok(r.j.entries.length === 0, 'admin: a hidden person is off the board');
  r = await j('GET', '/api/points/me', null, a); ok(r.j.hiddenByAdmin === true && r.j.rank === null && r.j.total > 0, 'admin: the person still keeps their points');
  await j('POST', '/api/admin/points/hide', { id, hidden: false }, t);
  r = await j('PUT', '/api/admin/points/config', { z: 3, weights: { 2: 6 } }, t); ok(r.s === 200 && r.j.config.z === 3, 'admin: edit the config');
  { const was = r.j.config, k = Object.keys(was).find((x) => typeof was[x] === 'number' && x !== 'z'); // two people with the page open
    r = await j('PUT', '/api/admin/points/config', { ...was, z: 2, _was: was }, t); ok(r.s === 200 && r.j.config.z === 2, 'admin: a save from an up-to-date page goes through');
    r = await j('PUT', '/api/admin/points/config', { ...was, [k]: was[k] + 1, _was: was }, t); ok(r.s === 409 && (await j('GET', '/api/admin/points/config', null, t)).j.config.z === 2, 'admin: a page opened before does not write over the newer formula');
    r = await j('PUT', '/api/admin/points/config', { ...was, _was: (await j('GET', '/api/admin/points/config', null, t)).j.config }, t); ok(r.s === 200 && r.j.config.z === was.z, 'admin: the numbers are put back'); }
  r = await j('PUT', '/api/admin/points/config', { x: -5 }, t); ok(r.s === 400 && r.j.field === 'x', 'admin: a bad number is refused');
  r = await j('GET', '/api/points/me', null, a); ok(r.j.total > total1, 'admin: new weights change the points everywhere (Japji now 6)');
  r = await j('GET', '/api/admin/points/export.csv?period=all', null, t); ok(r.s === 200 && r.text.startsWith('rank,nickname') && r.text.includes('Chardi Kala') && !r.text.includes('asha'), 'admin: CSV export');
  r = await j('POST', '/api/admin/points/season/reset', null, t); ok(r.s === 200 && r.j.season === 2, 'admin: season reset');
  r = await j('GET', '/api/points/leaderboard?period=season'); ok(r.j.entries.length === 0, 'season: the season board starts again');
  r = await j('GET', '/api/points/leaderboard?period=all'); ok(r.j.entries.length === 1, 'season: all-time points stay');

  // leave, download, delete
  r = await j('PUT', '/api/points/profile', { optIn: false }, a); ok(r.s === 200 && r.j.profile.optIn === false, 'privacy: a person can leave the board');
  r = await j('GET', '/api/points/leaderboard?period=all'); ok(r.j.entries.length === 0, 'privacy: leaving hides the entries at once');
  r = await j('GET', '/api/account/export', null, a); ok(r.j.points && r.j.points.events.length === 3 && r.j.points.points.total > 0 && !JSON.stringify(r.j.points).includes('"at"'), 'download my data: includes the points events and totals');
  r = await j('DELETE', '/api/account', { password: PW }, a); ok(r.s === 200, 'delete account');
  ok(fs.readdirSync(path.join(dir, 'points', 'users')).length === 1, 'delete account: their points file is removed');
  ok(!logs.includes(PW), 'passwords are never logged');
  srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
