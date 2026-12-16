// Tests for Delete, Restore and Delete forever in the Kirtan library (backend/kirtanremoved.js and its routes), with a
// 3,216-track Library. Run: node kirtanremoved.test.js
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn } = require('child_process');
const { pickPort } = require('./testport.js');
const { cleanRows, makeLibrary } = require('./library.js');
const R = require('./kirtanremoved.js');

const TOTAL = 3216;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'kl-removed-'));
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };

async function storeTests() {
  await test('atomic write, a backup of the version before, safe to repeat', () => {
    const dir = tmp(), file = path.join(dir, 'kirtan-removed.json'), log = [];
    const s = R.create(dir, { log: (m) => log.push(m) });
    assert.equal(s.remove([{ id: 'library:a', title: 'A', ragi: 'R' }]), 1);
    assert.equal(s.remove([{ id: 'library:b', title: 'B' }]), 1);
    assert.equal(s.remove([{ id: 'library:b', title: 'B' }]), 0);
    assert.deepEqual(readJson(file + '.bak').removed.map((r) => r.id), ['library:a']);
    assert.deepEqual(readJson(file).removed.map((r) => r.id), ['library:b', 'library:a']);
    assert.ok(!fs.existsSync(file + '.tmp'));
    assert.match(log[0], /delete: 1 \[library:a\]/);
    assert.equal(s.restore(['library:a', 'library:zz']), 1);
    assert.equal(s.forever(['library:b'], () => {}), 1);
    assert.deepEqual([...s.blocked()], ['library:b']);
    assert.equal(s.restore(['library:b']), 0, 'deleted forever stays deleted');
  });
  await test('a damaged file keeps tracks deleted (backup) and is never written over', () => {
    const dir = tmp(), file = path.join(dir, 'kirtan-removed.json');
    const s = R.create(dir, { log: () => {} });
    s.remove([{ id: 'library:a' }]); s.remove([{ id: 'library:b' }]);
    fs.writeFileSync(file, '{ broken');
    const again = R.create(dir, { log: () => {} });
    assert.ok(again.blocked().has('library:a'));
    assert.throws(() => again.remove([{ id: 'library:c' }]), /damaged/);
    assert.equal(fs.readFileSync(file, 'utf8'), '{ broken');
  });
  await test('requests: ids checked, the typed number needed above 500', () => {
    const many = Array.from({ length: 501 }, (_, i) => `library:${i}`);
    assert.throws(() => R.requestIds({}), /ids must be/);
    assert.throws(() => R.requestIds({ ids: ['../x'] }), /ids must be/);
    assert.throws(() => R.requestIds({ ids: many }), /Type 501/);
    assert.throws(() => R.requestIds({ ids: many, confirm: true }), /Type 501/);
    assert.equal(R.requestIds({ ids: many, confirm: 501 }).length, 501);
    assert.equal(R.requestIds({ ids: ['list:x', 'list:x'] }).length, 1);
  });
}

async function serverTests() {
  const dir = tmp();
  const { tracks } = cleanRows(Array.from({ length: TOTAL - 1 }, (_, i) => ({
    AudioUrl: `https://sikhlive.com/Kirtan/test/track-${i}.mp3`, Title: `Shabad number ${i}`, Artist: i < 600 ? 'Bhai Alpha' : 'Bhai Beta', Album: 'Album', Heading: 'Kirtan and Shabads', LicenceNote: 'test',
  })));
  assert.ok(tracks.length === TOTAL - 1 && tracks[0].heading === 'Kirtan and Shabads', `fixture: ${tracks.length} ${tracks[0] && tracks[0].heading}`);
  fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify(makeLibrary(tracks)));
  fs.writeFileSync(path.join(dir, 'kirtan.json'), JSON.stringify([{ id: 'portal1', title: 'A portal', url: 'https://example.org/kirtan', artist: 'Many' }]));
  fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify({ feat_kirtan_library: 'on', feat_library: 'on', feat_listen: 'on', feat_admin_parity: 'on' }));
  const port = pickPort(6100, 90);
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-rm', HUKAMNAMA_SCHEDULER: 'off' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let err = ''; srv.stderr.on('data', (d) => { err += d; });
  let token = '';
  const j = async (method, url, body, auth = true) => {
    const r = await fetch(`http://127.0.0.1:${port}${url}`, { method, headers: { 'Content-Type': 'application/json', ...(auth && token ? { Authorization: `Bearer ${token}` } : {}) }, body: body && JSON.stringify(body) });
    return { status: r.status, j: await r.json() };
  };
  const post = (action, body) => j('POST', `/api/admin/kirtan-removed/${action}`, body);
  const admin = async (q = '') => (await j('GET', `/api/admin/kirtan-library?limit=50${q}`)).j;
  try {
    for (let i = 0; i < 100; i++) { try { await j('GET', '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    token = (await j('POST', '/api/admin/login', { password: 'testpw-rm' })).j.token;
    const t0 = tracks[0], t1 = tracks[1];

    await test('every Delete route needs the admin sign-in', async () => {
      for (const action of ['delete', 'hide', 'restore', 'forever']) assert.equal((await j('POST', `/api/admin/kirtan-removed/${action}`, { ids: ['list:portal1'] }, false)).status, 401);
      assert.equal((await j('GET', '/api/admin/kirtan-removed', null, false)).status, 401);
      assert.equal((await j('GET', '/api/admin/kirtan-library/ids', null, false)).status, 401);
    });
    await test('Delete one track: gone from the list, counts, app, search and track address', async () => {
      assert.equal((await admin()).from.library + (await admin()).from.list, TOTAL);
      assert.deepEqual((await post('delete', { ids: [`library:${t0.id}`] })).j, { done: 1 });
      assert.equal((await admin()).from.library, TOTAL - 2);
      assert.equal((await j('GET', '/api/admin/stats')).j.kirtanLibrary, TOTAL - 1);
      assert.equal((await j('GET', '/api/kirtan-library?q=Shabad+number+0&limit=100')).j.items.some((e) => e.trackId === t0.id), false);
      const one = await j('GET', `/api/library/track/${t0.id}`);
      assert.equal(one.status, 404); assert.equal(one.j.error, 'This recording was removed');
      assert.equal((await j('GET', '/api/library/tracks?q=Shabad+number+0')).j.tracks.some((x) => x.id === t0.id), false);
      assert.deepEqual((await j('GET', '/api/kirtan-removed')).j.ids, [t0.id]);
    });
    await test('Delete a Portal: out of /api/kirtan; Restore brings it back', async () => {
      await post('delete', { ids: ['list:portal1'] });
      assert.deepEqual((await j('GET', '/api/kirtan')).j, []);
      assert.equal((await admin()).portals.length, 0);
      assert.deepEqual((await post('restore', { ids: ['list:portal1'] })).j, { done: 1 });
      assert.equal((await j('GET', '/api/kirtan')).j.length, 1);
    });
    await test('Select all N results, typed number above 500, bulk Delete of 3,216 rows is quick', async () => {
      let t = Date.now();
      const found = (await j('GET', '/api/admin/kirtan-library/ids?q=Bhai+Alpha')).j.items;
      assert.equal(found.length, 599);
      const ids = found.map((x) => x.id);
      assert.equal((await post('delete', { ids })).status, 400);
      assert.deepEqual((await post('delete', { ids, confirm: 599 })).j, { done: 599 });
      assert.equal((await admin('&q=Bhai+Alpha')).total, 0);
      const rest = (await j('GET', '/api/admin/kirtan-library/ids')).j.items.map((x) => x.id);
      assert.equal(rest.length, TOTAL - 600);
      assert.deepEqual((await post('delete', { ids: rest, confirm: rest.length })).j, { done: rest.length });
      assert.equal((await admin()).total, 0);
      assert.ok(Date.now() - t < 15000, `took ${Date.now() - t} ms`);
      t = Date.now();
      assert.deepEqual((await post('restore', { all: true })).j, { done: TOTAL });
      assert.equal((await admin()).from.library, TOTAL - 1);
      assert.ok(Date.now() - t < 8000, `restore and list took ${Date.now() - t} ms`);
    });
    await test('the Removed list: search and pages', async () => {
      await post('delete', { ids: [`library:${t0.id}`, `library:${t1.id}`] });
      const all = (await j('GET', '/api/admin/kirtan-removed?limit=1')).j;
      assert.equal(all.count, 2); assert.equal(all.items.length, 1);
      assert.equal((await j('GET', `/api/admin/kirtan-removed?q=${encodeURIComponent(t1.title)}`)).j.total, 1);
    });
    await test('Delete forever: not restorable, stays out after a new import; a Portal leaves kirtan.json (with a copy)', async () => {
      await post('delete', { ids: ['list:portal1'] });
      assert.deepEqual((await post('forever', { ids: [`library:${t0.id}`, 'list:portal1'] })).j, { done: 2 });
      assert.deepEqual(readJson(path.join(dir, 'kirtan.json')), []);
      assert.equal(readJson(path.join(dir, 'kirtan.json.bak')).length, 1);
      fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify(makeLibrary(tracks)));
      assert.equal((await j('GET', `/api/library/track/${t0.id}`)).status, 404);
      assert.equal((await post('restore', { all: true })).j.done, 1);
      assert.equal((await j('GET', `/api/library/track/${t0.id}`)).status, 404);
      assert.equal(readJson(path.join(dir, 'library.json')).tracks.length, TOTAL - 1, 'library.json itself is not rewritten');
    });
    await test('bulk Hide hides recorded tracks', async () => {
      assert.deepEqual((await post('hide', { ids: [`library:${t1.id}`, `library:${tracks[2].id}`] })).j, { done: 2 });
      assert.equal((await admin()).hiddenTracks, 2);
    });
  } catch (e) { console.error(err.slice(-2000)); throw e; } finally { srv.kill(); }
}

(async () => { await storeTests(); await serverTests(); console.log(`${n} tests passed`); })().catch((e) => { console.error(e); process.exit(1); });
