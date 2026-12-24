// Tests for the owner's private local library (backend/locallibrary.js, feat_local_library): the index file and the paths it
// may name, the list the owner is sent (no disk paths), and the server: nothing is answered without the owner's token, never
// publicly, the audio has byte ranges and stays inside its folder. Names and titles are made up.
// Run: node locallibrary.test.js
const { pickPort } = require('./testport.js');
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn, spawnSync } = require('child_process');
const LL = require('./locallibrary');

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const id = (n) => LL.itemId('file-' + n);

test('the index: only well-formed rows with safe paths', () => {
  const root = path.resolve(os.tmpdir(), 'private');
  const ok = { id: id(1), file: 'Bhai Test Singh/one.mp3', ragi: 'Bhai Test Singh', title: 'One', bytes: 1234 };
  const idx = LL.cleanFile({ format: LL.FORMAT, root, items: [
    ok, { ...ok }, // the same id twice
    { ...ok, id: id(2), file: '../outside.mp3' }, { ...ok, id: id(3), file: 'a/../../x.mp3' }, { ...ok, id: id(4), file: '/etc/x.mp3' }, { ...ok, id: id(5), file: 'C:/x.mp3' },
    { ...ok, id: id(6), file: 'a/x.exe' }, { ...ok, id: 'nothex', file: 'a.mp3' }, { ...ok, id: id(7), ragi: '' }, { ...ok, id: id(8), title: ' ' }, null, 'x',
  ] });
  assert.equal(idx.items.length, 1); assert.equal(idx.items[0].id, id(1)); assert.equal(idx.root, root);
  for (const bad of [null, {}, { format: 'x', root, items: [ok] }, { format: LL.FORMAT, root: 'relative/folder', items: [ok] }, { format: LL.FORMAT, root, items: 'no' }]) assert.equal(LL.cleanFile(bad).items.length, 0);
});
test('the list: by ragi, the unsure ones last, and no folder or file path in it', () => {
  const root = path.resolve(os.tmpdir(), 'secret-folder-name');
  const row = (n, ragi, title) => ({ id: id(n), file: `Deep/Folder/${n}.mp3`, ragi, title, bytes: 10 });
  const idx = LL.cleanFile({ format: LL.FORMAT, root, items: [row(1, LL.UNKNOWN, 'Z'), row(2, 'Bhai B Singh', 'Two'), row(3, 'Bhai A Singh', 'Beta'), row(4, 'Bhai A Singh', 'Alpha')] });
  const v = LL.view(idx);
  assert.deepEqual(v.ragis.map((g) => [g.name, g.count]), [['Bhai A Singh', 2], ['Bhai B Singh', 1], [LL.UNKNOWN, 1]]);
  assert.deepEqual(v.ragis[0].items.map((x) => x.title), ['Alpha', 'Beta']);
  assert.equal(v.total, 4);
  assert.equal(v.ragis[0].items[0].audio, `/api/admin/local-library/audio/${id(4)}`);
  const text = JSON.stringify(v);
  assert.ok(!text.includes('secret-folder-name') && !text.includes('Deep') && !text.includes('.mp3'), 'no disk path is sent');
  assert.deepEqual(LL.view(LL.cleanFile(null)), { total: 0, unknown: LL.UNKNOWN, ragis: [] });
});
test('Nitnem and paath: by bani in the daily order, then reciter, the unsure ones last, no disk path, bad rows dropped', () => {
  const root = path.resolve(os.tmpdir(), 'secret-paath-folder');
  const row = (n, baniId, reciter, title) => ({ id: id(n), file: `Deep/Path/${n}.mp3`, baniId, reciter, title, bytes: 10 });
  const idx = LL.cleanFile({ format: LL.FORMAT, root, items: [{ id: id(50), file: 'k/one.mp3', ragi: 'Bhai K Singh', title: 'Kirtan' }], paath: [
    row(1, 31, 'Bhai Z Singh', 'Sukhmani'), row(2, 21, LL.UNKNOWN_RECITER, 'Rehras b'), row(3, 21, 'Bhai B Singh', 'Rehras a'), row(4, 2, 'Bhai B Singh', 'Japji b'), row(5, 2, 'Bhai B Singh', 'Japji a'),
    row(6, 2, 'Bhai A Singh', 'Japji c'), row(7, 24, 'Bhai A Singh', 'Ardas'),
    row(8, 5000, 'Bhai A Singh', 'a bani that does not exist'), row(9, 2, 'Bhai A Singh', ' '), { ...row(10, 2, 'Bhai A Singh', 'x'), file: '../out.mp3' }, { ...row(11, 2, 'Bhai A Singh', 'x'), id: id(50) },
    { ...row(12, 2, 'Bhai A Singh', 'x'), file: 'a/x.exe' }, null, 'x', { ...row(13, 2, '', 'No name given') },
  ] });
  assert.equal(idx.paath.length, 8, 'only well-formed rows with a known bani');
  assert.equal(idx.items.length, 1, 'the kirtan list is not touched');
  const v = LL.paathView(idx);
  assert.deepEqual(v.banis.map((b) => [b.baniId, b.name, b.count]), [[2, 'Japji Sahib', 4], [21, 'Rehras Sahib', 2], [24, 'Ardas', 1], [31, 'Sukhmani Sahib', 1]]);
  assert.deepEqual(v.banis[0].reciters.map((g) => [g.name, g.count]), [['Bhai A Singh', 1], ['Bhai B Singh', 2], [LL.UNKNOWN_RECITER, 1]]);
  assert.deepEqual(v.banis[0].reciters[1].items.map((x) => x.title), ['Japji a', 'Japji b']);
  assert.deepEqual(v.banis[1].reciters.map((g) => g.name), ['Bhai B Singh', LL.UNKNOWN_RECITER]);
  assert.equal(v.total, 8); assert.equal(v.unknown, LL.UNKNOWN_RECITER);
  assert.equal(v.banis[0].reciters[0].items[0].audio, `/api/admin/local-library/audio/${id(6)}`);
  const text = JSON.stringify(v);
  assert.ok(!text.includes('secret-paath-folder') && !text.includes('Deep') && !text.includes('.mp3'), 'no disk path is sent');
  assert.deepEqual(LL.paathView(LL.cleanFile(null)), { total: 0, unknown: LL.UNKNOWN_RECITER, banis: [] });
  assert.deepEqual(LL.paathView(LL.cleanFile({ format: LL.FORMAT, root, items: [] })), { total: 0, unknown: LL.UNKNOWN_RECITER, banis: [] }, 'an older list with no Nitnem part');
  assert.equal(LL.resolve(idx, id(50)), '', 'a kirtan id is not also a paath row');
  for (const b of [2, 4, 6, 9, 10, 21, 23, 24]) assert.ok(LL.BANI_NAMES[b], 'every Nitnem bani has its name: ' + b);
});
test('the file: only inside the folder, even through a link out of it', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-ll-'));
  try {
    const root = path.join(dir, 'music'), outside = path.join(dir, 'outside');
    fs.mkdirSync(path.join(root, 'In'), { recursive: true }); fs.mkdirSync(outside);
    fs.writeFileSync(path.join(root, 'In', 'a.mp3'), 'x'); fs.writeFileSync(path.join(outside, 'secret.mp3'), 'x');
    fs.symlinkSync(outside, path.join(root, 'link'), 'junction');
    const row = (n, file) => ({ id: id(n), file, ragi: 'Bhai A Singh', title: 'T' + n });
    const idx = LL.cleanFile({ format: LL.FORMAT, root, items: [row(1, 'In/a.mp3'), row(2, 'link/secret.mp3'), row(3, 'In/gone.mp3')] });
    assert.equal(LL.resolve(idx, id(1)), fs.realpathSync(path.join(root, 'In', 'a.mp3')));
    assert.equal(LL.resolve(idx, id(2)), '', 'a link out of the folder is not followed');
    assert.equal(LL.resolve(idx, id(3)), '', 'a listed file that is gone');
    assert.equal(LL.resolve(idx, id(9)), '', 'an id that is not listed');
    for (const bad of ['../outside/secret.mp3', '..%2Foutside%2Fsecret.mp3', 'link', '', null, undefined, 'a'.repeat(16)]) assert.equal(LL.resolve(idx, bad), '', String(bad));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

// ---------- the server ----------
async function serverTests() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-llsrv-'));
  const music = path.join(dir, 'music-private-root');
  fs.mkdirSync(path.join(music, 'Bhai Qzx Private Singh'), { recursive: true });
  const audio = Buffer.from(Array.from({ length: 3000 }, (_, i) => i % 251));
  fs.writeFileSync(path.join(music, 'Bhai Qzx Private Singh', 'one.mp3'), audio);
  fs.writeFileSync(path.join(dir, 'secret.mp3'), audio);
  fs.writeFileSync(path.join(dir, LL.FILE), JSON.stringify({ format: LL.FORMAT, root: music, items: [
    { id: id(1), file: 'Bhai Qzx Private Singh/one.mp3', ragi: 'Bhai Qzx Private Singh', title: 'Qzx Private One', bytes: audio.length },
    { id: id(2), file: 'Bhai Qzx Private Singh/missing.mp3', ragi: 'Bhai Qzx Private Singh', title: 'Missing', bytes: 5 },
    { id: id(3), file: '../secret.mp3', ragi: 'Bhai Qzx Private Singh', title: 'Outside', bytes: 5 },
    { id: id(4), file: 'Bhai Qzx Private Singh/one.mp3', ragi: LL.UNKNOWN, title: 'Unsure', bytes: 5 },
  ], paath: [
    { id: id(20), file: 'Bhai Qzx Private Singh/one.mp3', baniId: 2, reciter: 'Bhai Qzx Private Singh', title: 'Qzx Japji', bytes: audio.length },
    { id: id(21), file: '../secret.mp3', baniId: 2, reciter: 'Bhai Qzx Private Singh', title: 'Qzx Outside', bytes: 5 },
  ] }));
  const port = pickPort(6600, 90), base = `http://localhost:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-ll' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const get = (p, { token, method = 'GET', headers = {} } = {}) => fetch(base + p, { method, headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...headers } });
  const json = async (m, p, b, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); const txt = await r.text(); let j = {}; try { j = JSON.parse(txt); } catch {} return { s: r.status, j }; };
  const A = (n) => `/api/admin/local-library/audio/${id(n)}`;
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    // 1. Nobody without the owner's token.
    assert.equal((await get('/api/admin/local-library')).status, 401, 'the list needs the owner');
    assert.equal((await get(A(1))).status, 401, 'the audio needs the owner');
    assert.equal((await get(A(1) + '?t=not.valid')).status, 401, 'a wrong token');
    assert.equal((await get(A(1) + `?t=${Date.now() + 1e7}.${'0'.repeat(64)}`)).status, 401, 'a made-up token');
    assert.equal((await get('/api/admin/local-library', { token: 'x.y' })).status, 401);
    // 2. Never public: no public address, and nothing of it in the public lists.
    for (const p of ['/api/local-library', '/api/local-library/' + id(1), '/api/kirtan-local/' + id(1), '/api/library-private', '/api/admin/local-library-public']) assert.ok([401, 404].includes((await get(p)).status), p);
    const pub = JSON.stringify([(await json('GET', '/api/content')).j, (await json('GET', '/api/kirtan-library?limit=100')).j]);
    const leak = /Qzx Private|local-library|music-private-root/.exec(pub);
    assert.ok(!leak, `nothing of the private library is in a public answer: ${leak && pub.slice(Math.max(0, leak.index - 60), leak.index + 60)}`);
    // 3. The owner.
    const t = (await json('POST', '/api/admin/login', { password: 'testpw-ll' })).j.token;
    assert.ok(t);
    const schema = (await json('GET', '/api/admin/schema', null, t)).j;
    assert.ok(schema.configFields.some((f) => f.key === 'feat_local_library'), 'the switch is in App settings');
    assert.ok(schema.mvpOn.includes('feat_local_library'), 'on by default');
    let r = await get('/api/admin/local-library', { token: t });
    assert.equal(r.status, 200); assert.equal(r.headers.get('cache-control'), 'no-store');
    const list = await r.json();
    assert.deepEqual(list.ragis.map((g) => [g.name, g.count]), [['Bhai Qzx Private Singh', 2], [LL.UNKNOWN, 1]], 'the file outside the folder is not listed');
    assert.ok(!JSON.stringify(list).includes('music-private-root') && !JSON.stringify(list).includes('one.mp3'), 'no disk path');
    assert.equal((await get('/api/admin/local-library?t=' + t)).status, 401, 'the list does not take the token in the address');
    // 4. The audio: with the header, or with ?t= (a player cannot send headers).
    r = await get(A(1), { token: t });
    assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'audio/mpeg'); assert.deepEqual(Buffer.from(await r.arrayBuffer()), audio);
    assert.equal(r.headers.get('cache-control'), 'private, no-store'); assert.equal(r.headers.get('access-control-allow-origin'), null, 'no CORS header on private audio');
    r = await get(A(1) + '?t=' + encodeURIComponent(t), { headers: { Range: 'bytes=10-19' } });
    assert.equal(r.status, 206); assert.equal(r.headers.get('content-range'), 'bytes 10-19/3000'); assert.deepEqual(Buffer.from(await r.arrayBuffer()), audio.subarray(10, 20));
    r = await get(A(1) + '?t=' + encodeURIComponent(t), { method: 'HEAD' });
    assert.equal(r.status, 200); assert.equal(r.headers.get('content-length'), '3000');
    r = await get(A(1) + '?t=' + encodeURIComponent(t), { headers: { Range: 'bytes=9999-' } });
    assert.equal(r.status, 416);
    assert.equal((await get(A(2), { token: t })).status, 404, 'listed, but the file is gone');
    assert.equal((await get(A(3), { token: t })).status, 404, 'a path out of the folder was never listed');
    assert.equal((await get(A(9), { token: t })).status, 404, 'an id that is not listed');
    for (const bad of ['..%2F..%2Fsecret.mp3', '%2e%2e%2fsecret.mp3', '....', 'zzzzzzzzzzzzzzzz']) assert.ok([400, 404].includes((await get('/api/admin/local-library/audio/' + bad, { token: t })).status), bad);
    // 4b. His Nitnem and paath: the owner only, by bani and reciter, no path, and the audio only for what is listed inside the folder.
    assert.equal((await get('/api/admin/local-library/paath')).status, 401, 'the Nitnem list needs the owner');
    r = await get('/api/admin/local-library/paath', { token: t });
    assert.equal(r.status, 200); assert.equal(r.headers.get('cache-control'), 'no-store');
    const pl = await r.json();
    assert.deepEqual(pl.banis.map((b) => [b.baniId, b.name, b.count]), [[2, 'Japji Sahib', 1]], 'the row that points out of the folder is not listed: ' + JSON.stringify(pl));
    assert.ok(!JSON.stringify(pl).includes('music-private-root') && !JSON.stringify(pl).includes('one.mp3'), 'no disk path in the Nitnem list');
    assert.equal((await get('/api/admin/local-library/paath?t=' + t)).status, 401, 'the Nitnem list does not take the token in the address');
    assert.equal((await get('/api/admin/local-library/paath/extra', { token: t })).status, 404);
    r = await get(`/api/admin/local-library/audio/${id(20)}?t=${encodeURIComponent(t)}`);
    assert.equal(r.status, 200); assert.deepEqual(Buffer.from(await r.arrayBuffer()), audio);
    assert.equal((await get(`/api/admin/local-library/audio/${id(21)}`, { token: t })).status, 404, 'a Nitnem row that points out of the folder');
    const pub2 = JSON.stringify([(await json('GET', '/api/content')).j, (await json('GET', '/api/bani_audio')).j]);
    assert.ok(!/Qzx|local-library|music-private-root/.test(pub2), 'nothing of the Nitnem list is in a public answer');
    // 5. A token for another purpose does not matter: signing out everywhere ends it.
    assert.equal((await json('POST', '/api/admin/logout-all', {}, t)).s, 200);
    assert.equal((await get(A(1) + '?t=' + encodeURIComponent(t))).status, 401, 'after sign out everywhere');
    // 6. The switch.
    const t2 = (await json('POST', '/api/admin/login', { password: 'testpw-ll' })).j.token;
    const cfg = (await json('GET', '/api/admin/config', null, t2)).j;
    assert.equal(cfg.feat_local_library, 'on');
    r = await json('PUT', '/api/admin/config', { ...cfg, feat_local_library: 'off' }, t2); assert.equal(r.s, 200, JSON.stringify(r.j));
    assert.equal((await get('/api/admin/local-library', { token: t2 })).status, 404, 'off: nothing is listed');
    assert.equal((await get('/api/admin/local-library/paath', { token: t2 })).status, 404, 'off: no Nitnem list either');
    assert.equal((await get(A(1), { token: t2 })).status, 404, 'off: nothing is served');
  } catch (e) { console.error(logs.slice(-2000)); throw e; } finally { srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
}

// The scanner's and the app's tests run from here too: the npm test line is already close to the Windows command length limit
// (8191 characters), so one entry runs all three files. A failure in either fails this run.
function runOther(label, file) {
  const r = spawnSync(process.execPath, ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', file], { encoding: 'utf8', cwd: __dirname });
  process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
  assert.equal(r.status, 0, `${label} failed`);
  assert.ok(!/^FAIL/m.test(r.stderr || ''), `${label} reported a failure`);
}
test('the scanner (scripts/scan-gurmat.test.mjs) passes', () => runOther('the scanner tests', path.join(__dirname, '..', 'scripts', 'scan-gurmat.test.mjs')));
test('the app\'s private library words and addresses (src/locallibrary/logic.test.mjs) pass', () => runOther('the app tests', path.join(__dirname, '..', 'src', 'locallibrary', 'logic.test.mjs')));

(async () => {
  let n = 0;
  for (const [name, fn] of tests) { try { fn(); n++; console.log(`ok  : ${name}`); } catch (e) { console.error(`FAIL: ${name}\n${e.stack}`); process.exitCode = 1; } }
  try { await serverTests(); n++; console.log('ok  : the server: only the signed-in owner, never public, ranges, inside the folder, the switch'); } catch (e) { console.error(`FAIL: server\n${e.stack}`); process.exitCode = 1; }
  console.log(`${n} of ${tests.length + 1} passed`);
})();
