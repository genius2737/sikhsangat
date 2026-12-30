// Tests for the helpers' own sign-ins (backend/helpers.js), the change log and Undo (backend/changelog.js), and settings
// that never write over somebody else's change (H38, H41, M57). Run: node helpers.test.js (part of npm test).
const assert = require('assert/strict');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const C = require('./changelog'); const H = require('./helpers'); const { pickPort } = require('./testport.js');
const tests = []; const test = (n, f) => tests.push([n, f]);

test('what changed is found, and taken back exactly', () => {
  const pairs = [
    [[{ id: 'a', t: 1 }, { id: 'b', t: 2 }, { id: 'c', t: 3 }], [{ id: 'a', t: 1 }, { id: 'c', t: 9 }, { id: 'd', t: 4 }]],
    [[{ id: 'a' }, { id: 'b' }, { id: 'c' }], [{ id: 'c' }, { id: 'a' }, { id: 'b' }]], [[], [{ id: 'a' }]], [[{ id: 'a' }], []],
    [{ x: 'on', y: 'off' }, { x: 'off', y: 'off', z: 'new' }], [{ tracks: { a: false }, m: {} }, { tracks: { b: false }, m: { k: { deep: 1 } } }], [{ a: { a: 1 } }, { a: {} }],
  ];
  for (const [b, a] of pairs) { assert.deepEqual(C.revert(a, C.diff(b, a)), b, JSON.stringify([b, a])); assert.deepEqual(C.diff(b, b), []); }
});
test('undo keeps what others changed elsewhere, and refuses when the same thing was changed again', () => {
  const b = [{ id: 'a', t: 1 }, { id: 'b', t: 2 }], a = [{ id: 'a', t: 5 }, { id: 'b', t: 2 }], steps = C.diff(b, a);
  assert.deepEqual(C.revert([{ id: 'a', t: 5 }, { id: 'b', t: 7 }, { id: 'n' }], steps), [{ id: 'a', t: 1 }, { id: 'b', t: 7 }, { id: 'n' }]);
  assert.equal(C.revert([{ id: 'a', t: 6 }, { id: 'b', t: 2 }], steps), null); assert.equal(C.revert([], steps), null);
  assert.deepEqual(C.revert({ x: 'off', y: 'new' }, C.diff({ x: 'on', y: 'old' }, { x: 'off', y: 'old' })), { x: 'on', y: 'new' });
});
test('the words name the thing and never copy a request', () => {
  const labels = { rows: (c) => ({ sakhis: 'Sakhis' }[c] || c), setting: (k) => ({ feat_radio: 'Radio' }[k] || k), field: (c, k) => k };
  const say = (method, p, body, steps = []) => C.describe({ method, parts: ('api/admin/' + p).split('/'), body, steps, labels });
  const st = (doc, b, a) => [{ doc, steps: C.diff(b, a) }];
  assert.equal(say('PUT', 'config', {}, st('config', { feat_radio: 'on' }, { feat_radio: 'off' })), 'Settings: Radio: on → off');
  assert.equal(say('PUT', 'sakhis/a', {}, st('list:sakhis', [{ id: 'a', title: 'One', body: 'x' }], [{ id: 'a', title: 'One', body: 'y' }])), 'Sakhis: "One" changed (body)');
  assert.equal(say('POST', 'review-queue', {}, st('list:sakhis', [{ id: 'a', title: 'One', review: 'needs review' }], [{ id: 'a', title: 'One', review: 'checked' }])), 'Sakhis: "One" set to "checked"');
  assert.equal(say('POST', 'kirat/p1/approve'), 'Kirat p1: approved'); assert.match(say('DELETE', 'feedback/f1'), /^Feedback f1: deleted/);
  assert.equal(say('POST', 'points/hide', { id: 'x', hidden: true }), 'Seva points: a name hidden from the leaderboard');
  for (const s of [say('PUT', 'kirat/p1', { title: 'My shop', phone: '+91 98765 43210' }), say('PUT', 'feedback/f1', { note: 'private words' }), say('POST', 'helpers', { password: 'secret-secret' })]) assert.ok(!/98765|private|secret|My shop/.test(s), s);
});
test('names and passwords of helpers', () => {
  assert.equal(H.cleanName('  Bibi   Kaur '), 'Bibi Kaur'); assert.equal(H.cleanName('ਹਰਪ੍ਰੀਤ'), 'ਹਰਪ੍ਰੀਤ'); for (const n of ['', 'a', 'Owner', 'x'.repeat(41), '<b>x</b>', null]) assert.throws(() => H.cleanName(n));
});

async function server() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-helpers-')), port = pickPort(6570, 90), base = `http://localhost:${port}`, OWN = 'owner-test-password';
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: OWN }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const j = async (t, m, p, b) => { const r = await fetch(base + '/api/admin/' + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b === undefined ? undefined : JSON.stringify(b) }); return { s: r.status, h: r.headers, j: await r.json().catch(() => ({})) }; };
  const step = (n) => console.log('ok  : server:', n);
  try {
    for (const end = Date.now() + 60000; ; await new Promise((r) => setTimeout(r, 100))) { try { await fetch(base + '/api/version'); break; } catch (e) { if (Date.now() > end) throw e; } }
    let r = await j('', 'POST', 'login', { password: OWN }); const owner = r.j.token; assert.ok(owner); assert.equal(r.j.owner, true);
    const PW1 = 'chardi kala 42', PW2 = 'sarbat bhala 77';
    for (const [b, f] of [[{ name: 'Harpreet', password: 'short' }, 'password'], [{ name: 'Harpreet', password: 'harpreet12345' }, 'password'], [{ name: 'Harpreet', password: OWN }, 'password'], [{ name: 'x', password: PW1 }, 'name']]) { r = await j(owner, 'POST', 'helpers', b); assert.equal(r.s, 400); assert.equal(r.j.field, f); }
    r = await j(owner, 'POST', 'helpers', { name: 'Harpreet', password: PW1 }); assert.equal(r.s, 201); assert.deepEqual(Object.keys(r.j.helpers[0]).sort(), ['createdAt', 'id', 'lastSeen', 'name', 'on']); const hid = r.j.helpers[0].id;
    assert.equal((await j(owner, 'POST', 'helpers', { name: 'harpreet', password: PW2 })).s, 409); await j(owner, 'POST', 'helpers', { name: 'Simran', password: PW2 });
    assert.equal((await j('', 'POST', 'login', { name: 'Harpreet', password: 'wrong wrong' })).s, 401); assert.equal((await j('', 'POST', 'login', { name: 'Nobody', password: PW1 })).s, 401); assert.equal((await j('', 'POST', 'login', { password: PW1 })).s, 401, 'a helper needs the name too'); assert.equal((await j('', 'POST', 'login', { name: 'Harpreet', password: OWN })).s, 401);
    r = await j('', 'POST', 'login', { name: ' HARPREET ', password: PW1 }); assert.equal(r.s, 200); const helper = r.j.token; assert.equal(r.j.name, 'Harpreet'); const simran = (await j('', 'POST', 'login', { name: 'Simran', password: PW2 })).j.token;
    assert.deepEqual((await j(helper, 'GET', 'me')).j, { id: hid, name: 'Harpreet', owner: false }); assert.equal((await j(owner, 'GET', 'me')).j.owner, true);
    step('the owner makes helpers; each signs in with a name and a password of their own; the owner\'s password still works alone');

    for (const [m, p, b] of [['GET', 'helpers'], ['POST', 'helpers', { name: 'Friend', password: PW2 }], ['DELETE', 'helpers/' + hid], ['POST', 'import', {}], ['POST', 'logout-all', {}], ['GET', 'local-library']]) assert.equal((await j(helper, m, p, b)).s, 403, p);
    const [exp, , sig] = helper.split('.'); for (const t of [`${exp}.${sig}`, `${exp}.owner.${sig}`, `${Number(exp) + 1}.${hid}.${sig}`, helper.slice(0, -1) + (helper.endsWith('0') ? '1' : '0'), `${exp}.${hid}`]) assert.equal((await j(t, 'GET', 'me')).s, 401, 'a changed token');
    step('a helper cannot open Helpers, import, sign everybody out, open the private library, or turn a token into the owner\'s');

    r = await j(helper, 'POST', 'announcements', { title: 'Camp', message: 'Camp', body: 'Camp', active: 'yes' }); assert.equal(r.s, 201); assert.ok(r.h.get('x-change') && r.h.get('x-undo') === '1'); const row = r.j;
    r = await j(simran, 'GET', 'sakhis'); const sakhi = r.j[0]; r = await j(simran, 'PUT', 'sakhis/' + sakhi.id, { ...sakhi, summary: 'Changed by a test' }); assert.equal(r.s, 200); const edit = r.h.get('x-change');
    r = await j(owner, 'DELETE', 'sakhis/' + sakhi.id); const del = r.h.get('x-change');
    r = await j(helper, 'GET', 'changes'); assert.equal(r.s, 200); assert.deepEqual(r.j.items.slice(0, 3).map((x) => x.by), ['Owner', 'Simran', 'Harpreet']); assert.match(r.j.items[0].what, /^Deleted from Sakhis: "/); assert.match(r.j.items[1].what, /changed \(One-line summary\)/); assert.match(r.j.items[2].what, /^Added to/); assert.ok(!Number.isNaN(Date.parse(r.j.items[0].at)));
    assert.equal((await j(helper, 'GET', 'changes?q=simran')).j.total > 0, true);
    step('every change is written down with the name, the time and what changed');

    assert.equal((await j(helper, 'POST', 'changes/undo', { id: del })).s, 403); assert.equal((await j(simran, 'POST', 'changes/undo', { id: edit })).s, 409, 'the row is gone');
    r = await j(owner, 'POST', 'changes/undo', { id: del }); assert.equal(r.s, 200); let rows = (await j(owner, 'GET', 'sakhis')).j; assert.equal(rows[0].id, sakhi.id, 'back in its place'); assert.equal(rows[0].summary, 'Changed by a test');
    r = await j(simran, 'POST', 'changes/undo', { id: edit }); assert.equal(r.s, 200); rows = (await j(owner, 'GET', 'sakhis')).j; assert.deepEqual(rows[0], sakhi);
    assert.equal((await j(owner, 'POST', 'changes/undo', { id: edit })).s, 409, 'only once'); r = await j(owner, 'GET', 'changes'); assert.match(r.j.items[0].what, /^Undid: /); assert.ok(r.j.items.find((x) => x.id === edit).undone);
    assert.equal((await (await fetch(base + '/api/content')).json()).sakhis.find((x) => x.id === sakhi.id).summary, sakhi.summary, 'and the app sees it');
    r = await j(owner, 'POST', 'review-queue', { collection: 'sikh_terms', ids: 'all', action: 'approve' }); assert.ok(r.j.changed > 5); const many = r.h.get('x-change'); assert.equal((await j(owner, 'POST', 'changes/undo', { id: many })).s, 200); assert.ok((await j(owner, 'GET', 'sikh_terms')).j.every((x) => x.review === 'needs review'));
    step('Undo puts back one row, a deleted row in its place, and a whole Approve all; own changes only, the owner any');

    // A lesson is deleted, its code is used again, then Undo: two lessons with one code would open the wrong one.
    const lesson = (await j(owner, 'GET', 'harmonium_lessons')).j[0], { id: lessonId, ...words } = lesson;
    const gone = (await j(owner, 'DELETE', 'harmonium_lessons/' + lessonId)).h.get('x-change'); r = await j(helper, 'POST', 'harmonium_lessons', words); assert.equal(r.s, 201); const taken = r.j.id;
    r = await j(owner, 'POST', 'changes/undo', { id: gone }); assert.equal(r.s, 409); assert.match(r.j.error, /uses the same/); assert.equal((await j(owner, 'GET', 'harmonium_lessons')).j.filter((x) => x.code === lesson.code).length, 1);
    await j(owner, 'DELETE', 'harmonium_lessons/' + taken); assert.equal((await j(owner, 'POST', 'changes/undo', { id: gone })).s, 200); assert.deepEqual((await j(owner, 'GET', 'harmonium_lessons')).j[0], lesson);
    step('Undo never puts a second row beside one that uses the same code now');

    // H41: two pages open since morning.
    const cfg = (await j(owner, 'GET', 'config')).j;
    r = await j(helper, 'PUT', 'config', { changes: { tagline: 'Noon' }, was: { tagline: cfg.tagline } }); assert.equal(r.s, 200);
    r = await j(owner, 'PUT', 'config', { changes: { appName: 'Saathi' }, was: { appName: cfg.appName } }); assert.equal(r.s, 200); assert.equal(r.j.tagline, 'Noon', 'the other person\'s change stays');
    r = await j(owner, 'PUT', 'config', { changes: { tagline: 'Morning', maintenance: 'x' }, was: { tagline: cfg.tagline, maintenance: cfg.maintenance } }); assert.equal(r.s, 409); assert.deepEqual(r.j.conflicts.map((c) => [c.key, c.now, c.by]), [['tagline', 'Noon', 'Harpreet']]); assert.equal((await j(owner, 'GET', 'config')).j.maintenance, cfg.maintenance, 'nothing was saved');
    assert.equal((await j(owner, 'PUT', 'config', { changes: { tagline: 'Morning' }, was: { tagline: 'Noon' } })).s, 200); assert.equal((await j(owner, 'PUT', 'config', { changes: { tagline: 'x' } })).s, 400); assert.equal((await j(owner, 'PUT', 'config', { changes: { nonsense: 'x' }, was: { nonsense: '' } })).s, 400);
    r = await j(owner, 'PUT', 'config', { changes: { accent: 'red' }, was: { accent: cfg.accent } }); assert.equal(r.s, 400); assert.equal(r.j.field, 'accent');
    const old = await new Promise((done) => { const q = require('http').request(base + '/api/admin/config', { method: 'PUT', headers: { Authorization: 'Bearer ' + owner, 'Sec-Fetch-Site': 'same-origin' } }, (x) => { x.resume(); done(x.statusCode); }); q.end(JSON.stringify(cfg)); }); assert.equal(old, 409, 'a dashboard page from before this version cannot send the whole list');
    r = await j(owner, 'GET', 'changes'); assert.match(r.j.items[0].what, /^Settings: .*Noon → Morning/);
    step('settings: only what changed is saved, and a newer change by someone else is never written over');

    r = await j(owner, 'PUT', 'helpers/' + hid, { password: 'new words 9090' }); assert.equal(r.s, 200); assert.equal((await j(helper, 'GET', 'me')).s, 401, 'a new password ends the old sign-in'); assert.equal((await j('', 'POST', 'login', { name: 'Harpreet', password: PW1 })).s, 401);
    r = await j(owner, 'PUT', 'helpers/' + hid, { password: '' }); assert.equal(r.s, 400, 'an empty box is no new password: the dashboard said "New password set" and nothing was set'); assert.equal(r.j.field, 'password');
    const again = (await j('', 'POST', 'login', { name: 'Harpreet', password: 'new words 9090' })).j.token; assert.ok(again); await j(owner, 'PUT', 'helpers/' + hid, { on: false }); assert.equal((await j(again, 'GET', 'me')).s, 401); assert.equal((await j('', 'POST', 'login', { name: 'Harpreet', password: 'new words 9090' })).s, 401);
    assert.equal((await j(owner, 'DELETE', 'helpers/' + hid)).s, 200); assert.equal((await j(owner, 'DELETE', 'helpers/' + hid)).s, 404); assert.equal((await j(simran, 'GET', 'me')).s, 200, 'the others stay signed in');
    // A change whose body is still on its way when the helper is removed is not made.
    r = await j(owner, 'POST', 'helpers', { name: 'Slow', password: 'late words 4242' }); const slowId = r.j.helpers.find((h) => h.name === 'Slow').id, slow = (await j('', 'POST', 'login', { name: 'Slow', password: 'late words 4242' })).j.token;
    const late = new Promise((done, no) => { const q = require('http').request(base + '/api/admin/announcements', { method: 'POST', headers: { Authorization: 'Bearer ' + slow } }, (x) => { x.resume(); done(x.statusCode); }); q.on('error', no); q.write('{"title":"Too late",'); setTimeout(async () => { await j(owner, 'DELETE', 'helpers/' + slowId); q.end('"body":"x"}'); }, 200); });
    assert.equal(await late, 401); assert.ok(!(await j(owner, 'GET', 'announcements')).j.some((x) => x.title === 'Too late'));
    r = await j(owner, 'GET', 'changes?limit=5'); assert.equal(r.j.items[0].what, 'Helpers: "Slow" removed'); assert.ok(r.j.items.some((x) => x.what === 'Helpers: "Harpreet" removed')); assert.ok(r.j.items.some((x) => x.what === 'Helpers: "Harpreet" got a new password'));
    step('a new password, switching off or removing a helper ends their sign-in at once');

    const files = fs.readdirSync(dir).filter((f) => fs.statSync(path.join(dir, f)).isFile()).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n') + logs;
    for (const pw of [OWN, PW1, PW2, 'new words 9090', 'late words 4242', owner, simran, slow]) assert.ok(!files.includes(pw), 'no password or token in any file or in the log'); assert.match(JSON.parse(fs.readFileSync(path.join(dir, 'admin-helpers.json'), 'utf8')).helpers[0].pw, /^scrypt\$/);
    assert.ok(row.id); step('no password is kept, shown or logged');
  } finally { srv.kill(); await new Promise((r) => setTimeout(r, 200)); fs.rmSync(dir, { recursive: true, force: true }); }
}
(async () => { try { for (const [n, f] of tests) { await f(); console.log('ok  :', n); } await server(); console.log('\nhelpers: all tests passed'); process.exit(0); } catch (e) { console.error('FAIL:', e); process.exit(1); } })();
