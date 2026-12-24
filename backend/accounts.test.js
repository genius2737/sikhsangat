// Save my progress online: the merge rule (backend/progress.js), password and code helpers (backend/accounts.js), and
// the endpoints on a real server in a temp dir. Run: node accounts.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const P = require('./progress');
const A = require('./accounts');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- the merge rule, no server ----------
{
  const phone = { harmonium: { reached: 4, passed: ['H1', 'H2', 'H3'], steps: ['s1', 's2', 's3'], days: ['2026-10-01', '2026-10-03'],
    pieces: { scale: { passed: true, tries: 3, best: 0.6 }, alankar: { passed: false, tries: 9, best: 0.4 } }, settings: { volume: 0.2 } } };
  const server = { harmonium: { reached: 2, passed: ['H1', 'H4'], steps: ['s1', 's9'], days: ['2026-10-02'],
    pieces: { scale: { passed: false, tries: 7, best: 0.9 }, drone: { passed: true, tries: 1, best: 1 } } } };
  const m = P.merge(server, phone, {}).harmonium;
  ok(m.reached === 4, 'merge: the furthest lesson reached is kept');
  ok(same([...m.passed].sort(), ['H1', 'H2', 'H3', 'H4']) && same([...m.steps].sort(), ['s1', 's2', 's3', 's9']), 'merge: lessons and steps done on either copy stay done');
  ok(same(m.days, ['2026-10-01', '2026-10-02', '2026-10-03']), 'merge: practice days from both copies, in order');
  ok(same(m.pieces.scale, { passed: true, tries: 7, best: 0.9 }) && m.pieces.alankar.tries === 9 && m.pieces.drone.passed, 'merge: each piece keeps its best score, most tries and passed');
  ok(!('settings' in m), 'merge: sound settings are not synced');
  ok(same(P.merge(phone, server, {}).harmonium.reached, m.reached) && same([...P.merge(phone, server, {}).harmonium.passed].sort(), [...m.passed].sort()), 'merge: progress is the same whichever copy is called the server');
}
{
  const it = (box, right, seen) => ({ box, due: '2026-11-01', seen, right });
  const phone = { learn: { reached: 3, placed: null, answers: { 1: [1, 1, 1, 0], 2: [0, 0] }, items: { a: it(4, 8, 9), b: it(1, 1, 3) }, age: 'kids', mode: 'slow' },
    learn_course: { passed: ['c1', 'c2'], page: { c3: 2 }, best: { c1: 0.75, c2: 1 }, items: {} },
    learn_adapt: { items: { k1: { r: [[1, 1, 4]], m: true }, k2: { r: [[0, 0, 1]], m: false } },
      tracks: { letters: { tier: 2, run: [], best: 3, rights: 40, intro: 6, movedAt: 0, askAt: 0, choice: null } } } };
  const server = { learn: { reached: 6, placed: 5, answers: { 1: [1, 0], 2: [1, 1, 1] }, items: { a: it(2, 9, 12), b: it(3, 2, 4), c: it(0, 0, 1) } },
    learn_course: { passed: ['c1', 'c4'], page: { c3: 5 }, best: { c1: 0.9 }, items: {} },
    learn_adapt: { items: { k1: { r: [[1, 1, 4], [1, 1, 4]], m: false }, k2: { r: [[1, 1, 3]], m: false } },
      tracks: { letters: { tier: 4, run: [], best: 4, rights: 30, intro: 4, movedAt: 0, askAt: 0, choice: 'go' } } } };
  const m = P.merge(server, phone, {});
  ok(m.learn.reached === 6 && m.learn.placed === 5, 'merge: Learn Gurmukhi / Punjabi keeps the furthest level and placement');
  ok(same(m.learn.answers['1'], [1, 1, 1, 0]) && same(m.learn.answers['2'], [1, 1, 1]), 'merge: each level keeps the answers with more right');
  ok(m.learn.items.a.box === 4 && m.learn.items.b.box === 3 && m.learn.items.c, 'merge: each word or letter keeps its best mastery (higher review box)');
  ok(!('age' in m.learn) && !('mode' in m.learn), 'merge: age group and slow mode stay on each phone');
  ok(same([...m.learn_course.passed].sort(), ['c1', 'c2', 'c4']) && m.learn_course.page.c3 === 5 && m.learn_course.best.c1 === 0.9 && m.learn_course.best.c2 === 1, 'merge: course steps passed on either copy, furthest page, best check score');
  ok(m.learn_adapt.items.k1.m === true && m.learn_adapt.items.k2.r[0][0] === 1, 'merge: a mastered game item stays mastered; otherwise the better score wins');
  const tr = m.learn_adapt.tracks.letters;
  ok(tr.tier === 4 && tr.best === 4 && tr.rights === 40 && tr.intro === 6, 'merge: a game keeps its highest tier, most right answers and most items open');
}
{
  // Mistakes to practise are changes since the last sync, so one fixed on this phone does not come back.
  const base = { harmonium_misses: { notes: { 5: 3, 7: 1 }, steps: { s2: 2 } }, learn_coach: { miss: { 'ਕ': { n: 2, last: '2026-10-01' } } } };
  const phone = { harmonium_misses: { notes: { 5: 1, 9: 2 }, steps: {} }, learn_coach: { miss: { 'ਕ': { n: 1, last: '2026-10-01' }, 'ਖ': { n: 1, last: '2026-10-05' } } } };
  const server = { harmonium_misses: { notes: { 5: 3, 7: 1, 11: 4 }, steps: { s2: 2 } }, learn_coach: { miss: { 'ਕ': { n: 3, last: '2026-10-04' } } } };
  const m = P.merge(server, phone, base);
  ok(same(m.harmonium_misses.notes, { 5: 1, 9: 2, 11: 4 }), 'merge: harmonium notes practised away here leave the list, new slips and the other phone\'s are kept');
  ok(same(m.harmonium_misses.steps, {}), 'merge: a step finished cleanly here leaves the list');
  ok(m.learn_coach.miss['ਕ'].n === 2 && m.learn_coach.miss['ਕ'].last === '2026-10-04' && m.learn_coach.miss['ਖ'].n === 1, 'merge: Punjabi coach misses count changes from both phones');
  const fresh = P.merge(server, {}, {});
  ok(same(fresh.harmonium_misses.notes, server.harmonium_misses.notes), 'merge: a new phone (nothing saved, no base) gets the server\'s list');
}
{
  const m = P.merge({}, { familytree: { people: [{ name: 'Nani ji', phone: '123' }] }, 'sangat-saathi:familytree:v1': 'x', gurmukhi: { learned: ['ੳ'], best: 7, rounds: 2 } }, {});
  ok(!JSON.stringify(m).includes('Nani') && Object.keys(m).join() === 'gurmukhi', 'merge: the Family Tree (and anything unknown) is never kept');
  ok(same(P.merge({ gurmukhi: { learned: ['ਅ'], best: 9, rounds: 1 } }, { gurmukhi: { learned: ['ੳ'], best: 7, rounds: 2 } }, {}).gurmukhi, { learned: ['ੳ', 'ਅ'], best: 9, rounds: 2 }), 'merge: Alphabet and sounds letters learned on either copy, best score');
  let threw = false;
  try { for (const junk of [null, 1, 'x', [], { harmonium: 'x', learn: [], learn_adapt: { items: { a: { r: 'x' } } } }, { learn: { items: { __proto__: 1, a: { due: 'no' } }, answers: { 99: [1] } } }]) P.merge(junk, junk, junk); } catch { threw = true; }
  ok(!threw && same(P.merge(null, { learn: { reached: 99, answers: { 99: [1] } } }, 'x').learn.reached, 10), 'merge: bad input is cleaned, never thrown');
  ok(P.summary({ harmonium: { passed: ['H1', 'H2'], steps: ['a'] }, learn: { reached: 3 } }).harmoniumLessons === 2, 'summary counts lessons');
}
{
  let e = null;
  for (const [v, good] of [['ab', false], ['abc', true], ['Harpreet_K', true], ['has space', false], ['kaur@example.com', true], ['x@y', false], ['a'.repeat(31), false]]) {
    try { A.cleanName(v); e = true; } catch { e = false; }
    ok(e === good, `username "${v}" is ${good ? 'accepted' : 'refused'}`);
  }
  ok(A.cleanName(' Harpreet ').key === 'harpreet', 'usernames are trimmed and matched without capitals');
  let short = null; try { A.checkPassword('1234567'); } catch (x) { short = x; }
  ok(short && short.field === 'password' && /8 characters/.test(short.message), 'a password under 8 characters is refused in plain words');
  const code = A.newCode();
  ok(/^[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){3}$/.test(code) && A.newCode() !== code, 'recovery codes: 16 easy-to-read characters, different each time');
  ok(A.normCode(' abcd efgh-jkmn ') === 'ABCDEFGHJKMN', 'recovery codes are typed in any case, with or without dashes');
}

// ---------- the endpoints ----------
const tmp = [];
function start(env = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-acc-')); tmp.push(dir);
  const port = pickPort(5000, 900);
  const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw', ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  const s = { dir, srv, logs: '', base: `http://localhost:${port}` };
  srv.stdout.on('data', (d) => s.logs += d); srv.stderr.on('data', (d) => s.logs += d);
  s.j = async (m, p, b, t) => { const r = await fetch(s.base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})), h: r.headers }; };
  return s;
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const PW = 'correct horse 42', PW2 = 'a brand new one 7';

// Waits until the server answers, however slow the PC is (up to 60 seconds).
async function ready(s) {
  for (const end = Date.now() + 60000; ; await wait(100)) {
    try { await s.j('GET', '/api/content'); return; } catch (e) { if (Date.now() > end) throw e; }
  }
}
// Short sessions, but long enough that a busy PC finishes a few requests before one runs out.
const SHORT_MS = 10000;

const one = start(), two = start({ ACCOUNT_SESSION_MS: String(SHORT_MS) });
(async () => {
  await Promise.all([ready(one), ready(two)]);
  const { j } = one;
  let r = await j('GET', '/api/content'); ok(r.j.config.feat_accounts === 'off', 'feat_accounts is off by default');
  r = await j('POST', '/api/account/signup', { username: 'harpreet', password: PW }); ok(r.s === 403 && r.j.off, 'sign-up is refused while feat_accounts is off');
  const t = (await j('POST', '/api/admin/login', { password: 'testpw' })).j.token;
  r = await j('GET', '/api/admin/schema', null, t); ok(r.j.configFields.some((f) => f.key === 'feat_accounts') && !r.j.mvpOn.includes('feat_accounts'), 'feat_accounts is a dashboard switch, off by default');
  const cfgNow = (await j('GET', '/api/admin/config', null, t)).j;
  ok(cfgNow.feat_sync_saved_simran === 'on', 'Saved and Simran sync is on by default (owner request, 19 Dec 2026); it still needs Save my progress online');
  const cfg = { ...cfgNow, feat_sync_saved_simran: 'off' }; // the steps below switch it on and off themselves
  await j('PUT', '/api/admin/config', { ...cfg, feat_accounts: 'on' }, t);

  // sign-up
  r = await j('POST', '/api/account/signup', { username: 'harpreet', password: 'short' }); ok(r.s === 400 && r.j.field === 'password', 'sign-up: a short password is refused');
  r = await j('POST', '/api/account/signup', { username: 'no spaces please', password: PW }); ok(r.s === 400 && r.j.field === 'username', 'sign-up: a bad username is refused');
  r = await j('POST', '/api/account/signup', { username: 'Harpreet', password: PW });
  ok(r.s === 201 && r.j.token && r.j.username === 'Harpreet' && /^[A-Z2-9]{4}-/.test(r.j.recoveryCode) && r.j.expiresAt > Date.now(), 'sign-up: gives a sign-in token and a one-time recovery code');
  ok(r.h.get('cache-control') === 'no-store', 'account answers are never cached');
  const code = r.j.recoveryCode; let tokA = r.j.token;
  r = await j('POST', '/api/account/signup', { username: 'HARPREET', password: PW }); ok(r.s === 409 && r.j.field === 'username', 'sign-up: the same name in other capitals is taken');
  const file = fs.readFileSync(path.join(one.dir, 'accounts.json'), 'utf8'), sess = fs.readFileSync(path.join(one.dir, 'account-sessions.json'), 'utf8');
  ok(!file.includes(PW) && !file.includes(code) && !file.includes(code.replace(/-/g, '')) && (file.match(/scrypt\$/g) || []).length === 2, 'the password and recovery code are stored only as scrypt hashes');
  ok(!sess.includes(tokA), 'sign-in tokens are stored only as hashes');
  const user = JSON.parse(file).users; const u0 = Object.values(user)[0];
  ok(u0.pw.split('$')[4] !== u0.rc.split('$')[4], 'each hash has its own random salt');

  // sign-in, wrong password, lockout
  r = await j('POST', '/api/account/signin', { username: 'harpreet', password: PW }); ok(r.s === 200 && r.j.token && r.j.token !== tokA, 'sign-in works (name without capitals)');
  const tokB = r.j.token;
  r = await j('POST', '/api/account/signin', { username: 'harpreet', password: 'not my password' }); ok(r.s === 401 && r.j.error === 'That username and password do not match.', 'sign-in: wrong password refused');
  r = await j('POST', '/api/account/signin', { username: 'nobody-here', password: PW }); ok(r.s === 401 && r.j.error === 'That username and password do not match.', 'sign-in: an unknown name gets the same answer');
  for (let i = 0; i < 4; i++) await j('POST', '/api/account/signin', { username: 'harpreet', password: 'still wrong ' + i });
  r = await j('POST', '/api/account/signin', { username: 'harpreet', password: PW }); ok(r.s === 429 && /15 minutes/.test(r.j.error), 'lockout: after 5 wrong tries even the right password waits');
  r = await j('POST', '/api/account/recover', { username: 'harpreet', code: 'AAAA-BBBB-CCCC-DDDD', password: PW2 });
  ok(r.s === 401 && r.j.field === 'code', 'lockout: wrong passwords do not lock the recovery code (it has its own count)');

  // sync and merge
  r = await j('GET', '/api/account/me'); ok(r.s === 401, 'my account needs a sign-in');
  r = await j('POST', '/api/account/sync', { progress: {} }, 'made-up-token'); ok(r.s === 401, 'a made-up token is refused');
  const phoneA = { harmonium: { reached: 3, passed: ['H1', 'H2'], steps: ['s1'], pieces: {}, days: [], settings: { volume: 0.1 } },
    learn: { reached: 2, items: { w1: { box: 4, due: '2026-11-01', seen: 5, right: 5 } }, age: 'seniors' },
    harmonium_misses: { notes: { 4: 2 }, steps: {} },
    familytree: { people: [{ name: 'Dadi ji' }] } };
  r = await j('POST', '/api/account/sync', { progress: phoneA, base: {} }, tokA);
  ok(r.s === 200 && r.j.progress.harmonium.reached === 3 && r.j.syncedAt > 0, 'sync: the first phone saves its progress');
  const saved = fs.readFileSync(path.join(one.dir, 'progress', u0.id + '.json'), 'utf8');
  ok(!saved.includes('Dadi') && !saved.includes('familytree') && !saved.includes('seniors') && !saved.includes('volume'), 'sync: the Family Tree and personal settings never reach the server');
  const baseA = r.j.progress;
  const phoneB = { harmonium: { reached: 5, passed: ['H3'], steps: ['s2'], pieces: {}, days: [] }, learn: { reached: 1, items: { w1: { box: 1, due: '2026-10-20', seen: 9, right: 4 } } } };
  r = await j('POST', '/api/account/sync', { progress: phoneB, base: {} }, tokB);
  const mB = r.j.progress;
  ok(mB.harmonium.reached === 5 && same([...mB.harmonium.passed].sort(), ['H1', 'H2', 'H3']) && mB.learn.reached === 2 && mB.learn.items.w1.box === 4, 'sync: a second phone gets both phones\' progress, furthest step and best mastery');
  ok(same(mB.harmonium_misses.notes, { 4: 2 }), 'sync: mistakes to practise come to the new phone');
  r = await j('POST', '/api/account/sync', { progress: { ...phoneA, harmonium_misses: { notes: {}, steps: {} } }, base: baseA }, tokA);
  ok(same(r.j.progress.harmonium_misses.notes, {}) && r.j.progress.harmonium.reached === 5, 'sync: a mistake practised away on the first phone leaves the list');
  r = await j('POST', '/api/account/sync', { progress: { learn: { items: Object.fromEntries(Array.from({ length: 5000 }, (_, i) => ['k'.repeat(70) + i, { box: 1, due: '2026-10-20', seen: 1e6, right: 1e6, x: 'y'.repeat(300) }])) } } }, tokA);
  ok(r.s === 200, 'sync: a large but valid copy is cleaned and saved');
  // Saved items and Simran (feat_sync_saved_simran): dropped while the switch is off, taken while it is on.
  const simA = { devices: { phoneAphoneA: { at: 5, days: { '2026-12-19': 11 } } }, goals: {} };
  const extra = { saved: { favorites: ['bani:2'], folders: [], meta: {} }, simran: simA };
  r = await j('POST', '/api/account/sync', { progress: extra, base: {} }, tokA);
  ok(r.s === 200 && !r.j.progress.saved && !r.j.progress.simran && same(r.j.skipped, ['saved', 'simran']), 'sync: Saved and Simran are not taken while feat_sync_saved_simran is off, and the phone is told');
  await j('PUT', '/api/admin/config', { ...cfg, feat_accounts: 'on', feat_sync_saved_simran: 'on' }, t);
  r = await j('POST', '/api/account/sync', { progress: extra, base: {} }, tokA);
  r = await j('POST', '/api/account/sync', { progress: extra, base: {} }, tokA); // the same copy again: an answer lost on the way
  ok(r.s === 200 && same(r.j.progress.saved.favorites, ['bani:2']) && same(P.simranTotals(r.j.progress.simran), { '2026-12-19': 11 }) && r.j.progress.harmonium.reached === 5, 'sync: Saved and Simran are kept in the account, and a copy sent twice counts once');
  r = await j('POST', '/api/account/sync', { progress: { simran: { devices: { phoneBphoneB: { at: 9, days: { '2026-12-19': 20 } } }, goals: {} } }, base: {} }, tokB);
  ok(r.s === 200 && same(P.simranTotals(r.j.progress.simran), { '2026-12-19': 31 }) && same(r.j.progress.saved.favorites, ['bani:2']), 'sync: Simran from two phones adds up; Saved items reach the other phone');
  const huge = { saved: { favorites: Array.from({ length: 5000 }, (_, i) => 'track:' + 'z'.repeat(200) + i), folders: [], meta: {} }, harmonium: { reached: 5, passed: [], steps: ['s9'], pieces: {}, days: [] } };
  r = await j('POST', '/api/account/sync', { progress: huge, base: {} }, tokB);
  ok(r.s === 200 && same(r.j.skipped, ['saved']) && same(r.j.tooBig, ['saved']) && same(r.j.progress.saved.favorites, ['bani:2']) && r.j.progress.harmonium.steps.includes('s9'), 'sync: a Saved list over its own limit is left out and the account keeps its last one; learning progress still saves');
  await j('PUT', '/api/admin/config', { ...cfg, feat_accounts: 'on' }, t);
  r = await j('GET', '/api/account/me', null, tokA); ok(r.s === 200 && r.j.username === 'Harpreet' && r.j.summary.harmoniumLessons === 3, 'my account shows the name and what is saved');

  // Download my data
  r = await j('GET', '/api/account/export', null, tokA);
  ok(r.s === 200 && r.j.format === 'sangat-saathi-my-data' && r.j.username === 'Harpreet' && r.j.progress.harmonium.reached === 5 && /attachment/.test(r.h.get('content-disposition')), 'Download my data gives everything saved');
  ok(!JSON.stringify(r.j).includes('scrypt'), 'the download has no password hashes');

  // admin sees counts only
  r = await j('GET', '/api/admin/accounts'); ok(r.s === 401, 'admin account counts need the admin sign-in');
  r = await j('GET', '/api/admin/accounts', null, t);
  ok(r.s === 200 && r.j.accounts === 1 && r.j.withProgress === 1 && r.j.signedIn === 1, 'admin sees how many accounts there are');
  ok(!/harpreet|scrypt|H1|reached/i.test(JSON.stringify(r.j)), 'admin never sees names, passwords or progress');
  r = await j('GET', '/api/admin/stats', null, t); ok(r.j.accounts === 1, 'dashboard stats count accounts');

  // switched off: no new sign-ups or syncs, but people can still take their data and leave
  await j('PUT', '/api/admin/config', { ...cfg, feat_accounts: 'off' }, t);
  r = await j('POST', '/api/account/sync', { progress: phoneA }, tokA); ok(r.s === 403 && r.j.off, 'switched off: sync is refused');
  r = await j('GET', '/api/account/export', null, tokA); ok(r.s === 200, 'switched off: Download my data still works');
  await j('PUT', '/api/admin/config', { ...cfg, feat_accounts: 'on' }, t);

  // sign out, then recover with the code on a fresh server (the lockout above is per server)
  r = await j('POST', '/api/account/signout', null, tokB); ok(r.s === 200, 'sign out');
  r = await j('GET', '/api/account/me', null, tokB); ok(r.s === 401, 'a signed-out token no longer works');

  // delete
  r = await j('DELETE', '/api/account', { password: PW }, tokA); ok(r.s === 429, 'delete: waits while the name is locked');

  // second server: token expiry, recovery and delete, without the lockout
  const k = two.j;
  const t2 = (await k('POST', '/api/admin/login', { password: 'testpw' })).j.token;
  await k('PUT', '/api/admin/config', { ...cfg, feat_accounts: 'on' }, t2);
  r = await k('POST', '/api/account/signup', { username: 'kaur@example.com', password: PW });
  const tok1 = r.j.token, code2 = r.j.recoveryCode, runsOut = r.j.expiresAt;
  ok(r.s === 201 && r.j.expiresAt - Date.now() <= SHORT_MS, 'sign-up on a server with short sessions');
  r = await k('GET', '/api/account/me', null, tok1); ok(r.s === 200, 'token works before it runs out');
  await wait(Math.max(0, runsOut - Date.now()) + 200);
  r = await k('GET', '/api/account/me', null, tok1); ok(r.s === 401 && r.j.expired === true && /run out/.test(r.j.error), 'token expiry: an old token is refused and says why');
  r = await k('POST', '/api/account/recover', { username: 'KAUR@example.com', code: 'AAAA-BBBB-CCCC-DDDD', password: PW2 }); ok(r.s === 401 && r.j.field === 'code', 'recover: a wrong code is refused');
  for (let i = 0; i < 5; i++) await k('POST', '/api/account/signin', { username: 'kaur@example.com', password: 'someone else guessing ' + i });
  r = await k('POST', '/api/account/signin', { username: 'kaur@example.com', password: PW }); ok(r.s === 429, 'lockout: 5 wrong passwords lock signing in');
  r = await k('POST', '/api/account/recover', { username: 'kaur@example.com', code: code2.toLowerCase(), password: PW2 });
  ok(r.s === 200 && r.j.token && r.j.recoveryCode && r.j.recoveryCode !== code2, 'recover: the code sets a new password and gives a new code');
  let tok2 = r.j.token;
  r = await k('POST', '/api/account/recover', { username: 'kaur@example.com', code: code2, password: PW }); ok(r.s === 401, 'recover: each code works once');
  r = await k('POST', '/api/account/signin', { username: 'kaur@example.com', password: PW }); ok(r.s === 401, 'recover: the old password no longer works');
  r = await k('POST', '/api/account/signin', { username: 'kaur@example.com', password: PW2 }); ok(r.s === 200, 'recover: the new password works');
  tok2 = r.j.token;
  await k('POST', '/api/account/sync', { progress: { gurmukhi: { learned: ['ੳ'], best: 3, rounds: 1 } } }, tok2);
  const kid = Object.keys(JSON.parse(fs.readFileSync(path.join(two.dir, 'accounts.json'), 'utf8')).users)[0];
  ok(fs.existsSync(path.join(two.dir, 'progress', kid + '.json')), 'progress file exists before delete');
  r = await k('DELETE', '/api/account', { password: 'wrong password' }, tok2);
  ok(r.s === 403 && r.j.field === 'password' && !r.j.expired && /password is not right/.test(r.j.error), 'delete: a wrong password is refused with 403, not a signed-out 401');
  r = await k('GET', '/api/account/me', null, tok2); ok(r.s === 200, 'delete: a wrong password keeps the sign-in');
  r = await k('DELETE', '/api/account', { password: PW2 }, tok2); ok(r.s === 200, 'Delete my account');
  ok(!fs.existsSync(path.join(two.dir, 'progress', kid + '.json')), 'delete: the saved progress is removed');
  ok(!fs.readFileSync(path.join(two.dir, 'accounts.json'), 'utf8').includes('kaur') && !fs.readFileSync(path.join(two.dir, 'account-sessions.json'), 'utf8').includes(kid), 'delete: the account and its sign-ins are removed');
  r = await k('POST', '/api/account/signin', { username: 'kaur@example.com', password: PW2 }); ok(r.s === 401, 'delete: the account can no longer sign in');
  r = await k('GET', '/api/account/me', null, tok2); ok(r.s === 401, 'delete: its token no longer works');
  r = await k('GET', '/api/admin/accounts', null, t2); ok(r.j.accounts === 0, 'delete: admin count goes down');

  // A stranger's wrong passwords for somebody's name lock out the stranger, never the person (each has an address).
  {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-acc-lock-')); tmp.push(dir);
    const api = require('./accounts').routes({ dataDir: dir, config: () => ({ feat_accounts: 'on' }), clientIp: (q) => q.ip, body: async (q) => q.b, send: (res, s, j) => { res.s = s; res.j = j; } });
    const from = async (ip, what, b) => { const res = {}; await api.publicRoute({ method: 'POST', ip, b, headers: {} }, res, ['api', 'account', what]); return res; };
    const person = { username: 'simran', password: PW };
    const made = await from('home', 'signup', person); ok(made.s === 201, 'lock test: account made at home');
    let last; for (let i = 0; i < 6; i++) last = await from('stranger', 'signin', { username: 'simran', password: 'guess ' + i });
    ok(last.s === 429, 'a stranger who guesses waits after 5 tries');
    ok((await from('home', 'signin', person)).s === 200 && (await from('office', 'signin', person)).s === 200, 'the person still signs in, at home and at a new place');
    for (let a = 0; a < 11; a++) for (let i = 0; i < 5; i++) await from('net' + a, 'signin', { username: 'simran', password: 'guess ' + i });
    ok((await from('net99', 'signin', { username: 'simran', password: 'one more' })).s === 429, 'guesses spread over many addresses stop at 50');
    ok((await from('home', 'signin', person)).s === 200, 'and the person still gets in from a usual place');
    ok((await from('net99', 'recover', { username: 'simran', code: made.j.recoveryCode, password: PW2 })).s === 200, 'and with the recovery code from anywhere');
  }

  ok(![one.logs, two.logs].some((l) => l.includes(PW) || l.includes(PW2) || l.includes(code)), 'passwords and codes are never logged');
  for (const s of [one, two]) s.srv.kill();
  for (const d of tmp) fs.rmSync(d, { recursive: true, force: true });
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); for (const s of [one, two]) s.srv.kill(); process.exit(1); });
