// Lost updates (docs/BACKEND-SECURITY.md, "Writes that wait for a body"): a route that reads what is stored, then waits
// for the request body, then saves, writes over any change another request saved while that body was still arriving.
// Each check below sends one request whose body arrives slowly, makes a second change meanwhile, then lets the first
// one finish, and checks that the second change is still there (or that the first request is refused when its row or
// account went away). Each check failed against the code before the fix.
// Run: node racewrites.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs'); const os = require('os'); const path = require('path');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-race-'));
const port = pickPort(6300, 80), base = `http://localhost:${port}`;
const PASSWORD = 'a-long-test-password-for-races';
const env = { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: PASSWORD, REMIND_PUSH_NO_TICK: '1', HUKAMNAMA_SCHEDULER: 'off' };
delete env.TRUST_PROXY;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);

const j = async (m, p, b, t) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json, text };
};
// A request whose body is sent in two parts: the first now, the rest when finish() is called. The server has read the
// first part (and so is waiting inside its route) by the time this resolves.
const slow = async (m, p, b, t) => {
  const data = Buffer.from(JSON.stringify(b));
  let done;
  const answer = new Promise((resolve) => { done = resolve; });
  const req = http.request({ host: 'localhost', port, path: p, method: m, headers: { 'Content-Type': 'application/json', 'Content-Length': data.length, ...(t ? { Authorization: 'Bearer ' + t } : {}) } }, (res) => {
    let text = ''; res.on('data', (c) => text += c); res.on('end', () => { let json = {}; try { json = JSON.parse(text); } catch {} done({ s: res.statusCode, j: json, text }); });
  });
  req.on('error', (e) => done({ s: 0, j: {}, text: String(e) }));
  const half = Math.max(1, Math.floor(data.length / 2));
  req.write(data.subarray(0, half));
  await wait(300);
  return { finish: async () => { req.end(data.subarray(half)); return answer; } };
};

(async () => {
  for (const end = Date.now() + 60000; ; await wait(100)) {
    try { await fetch(base + '/api/version'); break; } catch (e) { if (Date.now() > end) throw e; }
  }
  const t = (await j('POST', '/api/admin/login', { password: PASSWORD })).j.token;
  ok(!!t, 'signed in to the dashboard');
  const cfg = (await j('GET', '/api/admin/config', null, t)).j;
  let r = await j('PUT', '/api/admin/config', { ...cfg, feat_feedback: 'on', feat_accounts: 'on', feat_points: 'on', feat_kirat: 'on' }, t);
  ok(r.s === 200, 'switched on Feedback, accounts, points and Kirat for the test');

  // ---------- content lists (server.js /api/admin/:collection) ----------
  {
    const a = await slow('POST', '/api/admin/sakhis', { title: 'Race A', body: 'Slow one' }, t);
    const b = await j('POST', '/api/admin/sakhis', { title: 'Race B', body: 'Fast one' }, t);
    const ra = await a.finish();
    const titles = (await j('GET', '/api/admin/sakhis', null, t)).j.map((x) => x.title);
    ok(b.s === 201 && ra.s === 201 && titles.includes('Race A') && titles.includes('Race B'), `two rows added at once are both kept (got ${titles.filter((x) => /^Race/.test(x)).join(', ') || 'none'})`);

    const x = (await j('POST', '/api/admin/sakhis', { title: 'Race X', body: 'x' }, t)).j;
    const y = (await j('POST', '/api/admin/sakhis', { title: 'Race Y', body: 'y' }, t)).j;
    const put = await slow('PUT', '/api/admin/sakhis/' + x.id, { title: 'Race X edited', body: 'x' }, t);
    const del = await j('DELETE', '/api/admin/sakhis/' + y.id, null, t);
    const rp = await put.finish();
    const ids = (await j('GET', '/api/admin/sakhis', null, t)).j.map((z) => z.id);
    ok(del.s === 200 && rp.s === 200 && !ids.includes(y.id), 'a row deleted while another row\'s edit was arriving stays deleted');
  }

  // ---------- Review queue switch (server.js /api/admin/review-queue) ----------
  {
    const flag = await slow('POST', '/api/admin/review-queue', { flag: 'feat_sangrand', value: 'on' }, t);
    const now = (await j('GET', '/api/admin/config', null, t)).j;
    const put = await j('PUT', '/api/admin/config', { ...now, maintenance: 'Race test message' }, t);
    const rf = await flag.finish();
    const after = (await j('GET', '/api/admin/config', null, t)).j;
    ok(put.s === 200 && rf.s === 200 && after.maintenance === 'Race test message' && after.feat_sangrand === 'on', `a settings change saved while a Review queue switch was arriving is kept (maintenance "${after.maintenance}", feat_sangrand ${after.feat_sangrand})`);
  }

  // ---------- Feedback inbox (backend/feedback.js) ----------
  {
    await j('POST', '/api/feedback', { category: 'bug', text: 'First message' });
    await j('POST', '/api/feedback', { category: 'bug', text: 'Second message' });
    const items = (await j('GET', '/api/admin/feedback', null, t)).j.items;
    const first = items.find((x) => /First/.test(x.text)), second = items.find((x) => /Second/.test(x.text));
    const put = await slow('PUT', '/api/admin/feedback/' + second.id, { status: 'done' }, t);
    await j('DELETE', '/api/admin/feedback/' + first.id, null, t);
    const rp = await put.finish();
    const left = (await j('GET', '/api/admin/feedback', null, t)).j.items;
    ok(rp.s === 200 && rp.j.id === second.id && left.length === 1 && left[0].id === second.id && left[0].status === 'done',
      `marking a message done while another is deleted changes that message, not the next one (got ${rp.s}, ${left.length} left: ${left.map((x) => `${x.id || 'no id'}=${x.status}`).join(', ')})`);
  }

  // ---------- Gurmukhi sound recorder codes (backend/gurmukhisound.js) ----------
  {
    const R = '/api/admin/gurmukhi-sound/recorders';
    const r1 = (await j('POST', R, { name: 'Recorder One' }, t)).j.recorder;
    const r2 = (await j('POST', R, { name: 'Recorder Two' }, t)).j.recorder;
    const up = await slow('POST', `${R}/${r1.id}`, { canPublish: true }, t);
    await j('POST', `${R}/${r2.id}`, { revoked: true }, t);
    await up.finish();
    let list = (await j('GET', R, null, t)).j.recorders;
    ok(list.find((x) => x.id === r2.id).revoked === true && list.find((x) => x.id === r1.id).canPublish === true, 'a code taken back while another code\'s change was arriving stays taken back');
    const add = await slow('POST', R, { name: 'Recorder Three' }, t);
    await j('POST', `${R}/${r1.id}`, { revoked: true }, t);
    const ra = await add.finish();
    list = (await j('GET', R, null, t)).j.recorders;
    ok(ra.s === 200 && list.find((x) => x.id === r1.id).revoked === true && list.some((x) => x.name === 'Recorder Three'), 'a code taken back while a new code was being made stays taken back');
  }

  // ---------- Kirat (backend/kirat.js) ----------
  {
    const post = { type: 'hiring', title: 'Race cook needed', description: 'Part time cook, weekends. Experience with langar preferred.', category: 'food', city: 'Surrey', country: 'Canada', contactName: 'Bhai Harjit Singh', phone: '+1 604 555 0123', whatsapp: '', email: '', consent: true };
    const made = await j('POST', '/api/kirat/posts', post);
    ok(made.s === 201, `a Kirat post is sent (got ${made.s} ${made.text.slice(0, 80)})`);
    const edit = await slow('PUT', '/api/admin/kirat/' + made.j.id, { title: 'Race cook needed now' }, t);
    const del = await j('POST', `/api/kirat/posts/${made.j.id}/delete`, { key: made.j.ownerKey });
    const re = await edit.finish();
    ok(del.s === 200 && re.s === 404, `an edit of a post its author deleted meanwhile answers 404, not saved (got ${re.s})`);
  }

  // ---------- Send to TV (backend/tvsync.js) ----------
  {
    const code = 'RACE23';
    const l = (await j('POST', `/api/tv/${code}/lists`, { name: 'Calm', lines: ['I am calm'] })).j;
    const put = await slow('PUT', `/api/tv/${code}/lists/${l.id}`, { lines: ['I am calm today'] });
    await j('DELETE', `/api/tv/${code}`);
    const rp = await put.finish();
    const left = (await j('GET', `/api/tv/${code}/lists`)).j.lists;
    ok(rp.s === 404 && left.length === 0, `a list edit after its TV code was cleared answers 404 and brings nothing back (got ${rp.s}, ${left.length} lists)`);
  }

  // ---------- News: your own items (backend/news.js) ----------
  {
    await j('POST', '/api/admin/news/own', { title: 'Race item A', text: 'First item' }, t);
    await j('POST', '/api/admin/news/own', { title: 'Race item B', text: 'Second item' }, t);
    const own = (await j('GET', '/api/admin/news', null, t)).j.own;
    const a = own.find((x) => x.title === 'Race item A'), b = own.find((x) => x.title === 'Race item B');
    const put = await slow('PUT', '/api/admin/news/own/' + a.id, { title: 'Race item A edited' }, t);
    await j('DELETE', '/api/admin/news/own/' + b.id, null, t);
    const rp = await put.finish();
    const left = (await j('GET', '/api/admin/news', null, t)).j.own;
    ok(rp.s === 200 && left.length === 1 && left[0].id === a.id && left[0].title === 'Race item A edited', `an edit while another item is deleted changes the right item (got ${rp.s}, ${left.map((x) => `${x.id}=${x.title}`).join(', ')})`);
  }

  // ---------- Save my progress online and points (backend/accounts.js, backend/pointsapi.js) ----------
  {
    const pw = 'race-password-123';
    let s = await j('POST', '/api/account/signup', { username: 'race-person', password: pw });
    ok(s.s === 201, `an account is made (got ${s.s})`);
    const sync = await slow('POST', '/api/account/sync', { progress: { harmonium: {} }, base: {} }, s.j.token);
    await fetch(base + '/api/account', { method: 'DELETE', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.j.token }, body: JSON.stringify({ password: pw }) });
    const rs = await sync.finish();
    const prog = path.join(dir, 'progress', s.j.account + '.json');
    ok(rs.s === 401 && !fs.existsSync(prog), `a sync that arrives after Delete account is refused and leaves no progress file (got ${rs.s}, file ${fs.existsSync(prog) ? 'there' : 'gone'})`);

    s = await j('POST', '/api/account/signup', { username: 'race-points', password: pw });
    const prof = await slow('PUT', '/api/points/profile', { optIn: false }, s.j.token);
    await fetch(base + '/api/account', { method: 'DELETE', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.j.token }, body: JSON.stringify({ password: pw }) });
    const rp = await prof.finish();
    const pts = path.join(dir, 'points', 'users', s.j.account + '.json');
    ok(rp.s === 401 && !fs.existsSync(pts), `a points profile change that arrives after Delete account is refused and leaves no points file (got ${rp.s} ${rp.text.slice(0, 80)})`);
  }

  ok(!/TypeError/.test(logs), 'no TypeError in the server log');
  srv.kill();
  if (fail) { console.error('RACE TESTS FAILED'); process.exit(1); }
  console.log('race tests passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
