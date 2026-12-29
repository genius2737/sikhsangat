// Tests for the dashboard's page of the owner's own katha, paath and simran (ownnames.js). Names are made up. Run: node ownnames.test.js
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const KL = require('./kirtanlocal');
const ON = require('./ownnames');
const { pickPort } = require('./testport');
let n = 0;
const test = async (name, fn) => { try { await fn(); n++; console.log(`ok  : ${name}`); } catch (e) { console.error(`FAIL: ${name}\n${e.stack}`); process.exitCode = 1; } };
const id = (c) => c.repeat(16);
const more = [['a', 'katha', 'Giani One Singh', 'Talks', 'Part 1'], ['b', 'katha', 'Giani One Singh', 'Talks', 'Part 2'], ['c', 'katha', 'Giani Two Singh', 'Talks', 'Part 1'], ['d', 'simran', '', 'Naam Simran', 'Simran']]
  .map(([c, kind, by, series, title]) => ({ id: id(c), file: 'one.mp3', kind, by, series, title }));
const paath = [{ id: id('e'), file: 'one.mp3', baniId: 2, title: 'Japji Sahib', reciter: 'Bhai Test Singh' }];
const index = () => KL.cleanFile({ format: KL.FORMAT, root: os.tmpdir(), items: [], paath, more });

(async () => {
  await test('the list by kind, by person and by words; the ones with no name last', () => {
    const rows = ON.rowsOf(index(), () => 'Japji');
    const p = ON.page(rows, {});
    assert.deepEqual([p.count, p.total, p.kinds.map((k) => k.count)], [5, 5, [3, 0, 1, 0, 1]]);
    assert.equal(p.people.at(-1).name, '');
    assert.deepEqual(ON.page(rows, { kind: 'katha', by: 'Giani Two Singh' }).items.map((x) => x.id), [id('c')]);
    assert.deepEqual(ON.page(rows, { by: '-' }).items.map((x) => x.id), [id('d')]);
    assert.deepEqual(ON.page(rows, { q: 'one part 2' }).items.map((x) => x.id), [id('b')]);
    assert.equal(ON.page(rows, { offset: 4, limit: 2 }).items.length, 1);
  });
  await test('the dashboard plays them from this server, and no other path of it', () => {
    const { playInfo } = require('./adminplay'), at = (url) => playInfo('kirtan', { id: 'x', title: 'T', artist: 'A', url, stream: url, opens: 'in-app player' }, { secure: true });
    const own = at(`/api/kirtan-local/${id('a')}`); assert.deepEqual([own.mode, own.src, own.open], ['audio', `/api/kirtan-local/${id('a')}`, '']);
    for (const bad of ['/api/admin/config', `/api/kirtan-local/${id('a')}/x`, '//elsewhere.test/a.mp3']) assert.equal(at(bad).mode, 'none', bad);
  });
  await test('a title is one recording\'s own; the person and the series change on the whole series; wrong names are refused', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ownnames-'));
    try {
      const st = ON.create(dir), rows = () => ON.rowsOf(ON.apply(index(), st.names()));
      assert.equal(st.rename(rows(), { id: id('a'), title: ' The  First ', by: 'Giani One Singh', series: 'Talks' }), 1);
      assert.equal(st.rename(rows(), { id: id('a'), by: 'Giani New Singh', series: 'New Talks' }), 2);
      assert.deepEqual(rows().filter((r) => r.kind === 'katha').map((r) => [r.by, r.series, r.title]), [['Giani New Singh', 'New Talks', 'The First'], ['Giani New Singh', 'New Talks', 'Part 2'], ['Giani Two Singh', 'Talks', 'Part 1']]);
      assert.equal(st.rename(rows(), { id: id('e'), title: 'Japji Sahib, slow', by: '', series: 'x' }), 1);
      assert.deepEqual(rows().at(-1), { id: id('e'), kind: 'bani', by: '', series: '', title: 'Japji Sahib, slow', bytes: 0 });
      assert.equal(st.rename(rows(), { id: id('b') }), 0);
      assert.throws(() => st.rename(rows(), { id: id('b'), title: ' ' }), /1 to 200/);
      assert.throws(() => st.rename(rows(), { id: id('b'), series: 'x'.repeat(161) }), /1 to 160/);
      assert.throws(() => st.rename(rows(), { id: id('f'), title: 'x' }), (e) => e.status === 404);
      assert.equal(ON.create(dir).names().size, 3, 'kept on disk'); assert.ok(fs.existsSync(path.join(dir, `${ON.FILE}.bak`)));
      fs.writeFileSync(path.join(dir, ON.FILE), '{broken'); const bad = ON.create(dir);
      assert.throws(() => bad.rename(ON.rowsOf(index()), { id: id('a'), title: 'y' }), (e) => e.status === 500);
      assert.equal(fs.readFileSync(path.join(dir, ON.FILE), 'utf8'), '{broken', 'a damaged file is not written over');
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });
  await test('the server: signed in only; a new name shows in the app; Delete, Restore', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ownnames-')), port = pickPort(6800, 90), base = `http://localhost:${port}`;
    fs.writeFileSync(path.join(dir, 'one.mp3'), Buffer.alloc(3000, 7));
    fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify({ format: 'sangat-saathi-library', importedAt: '2026-01-01T00:00:00Z', source: 'SikhLive.com', count: 0, tracks: [] }));
    fs.writeFileSync(path.join(dir, KL.FILE), JSON.stringify({ format: KL.FORMAT, root: dir, items: [], paath, more }));
    const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-own' }, stdio: 'ignore' });
    let tok = '';
    const call = async (m, p, b) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Forwarded-Proto': 'https', ...(tok ? { Authorization: `Bearer ${tok}` } : {}) }, body: b && JSON.stringify(b) }); return { s: r.status, j: await r.json() }; };
    try {
      for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
      assert.equal((await call('GET', '/api/admin/own-recordings')).s, 401); assert.equal((await call('POST', '/api/admin/own-recordings/name', { id: id('a'), title: 'x' })).s, 401);
      tok = (await call('POST', '/api/admin/login', { password: 'testpw-own' })).j.token;
      const { j } = await call('GET', '/api/admin/own-recordings?kind=katha');
      assert.deepEqual([j.count, j.total, j.items[0].audio], [5, 3, `/api/kirtan-local/${id('a')}`]);
      assert.equal((await call('GET', '/api/admin/kirtan-library?limit=1')).j.ownOthers, 5);
      assert.equal((await call('POST', '/api/admin/own-recordings/name', { id: id('c'), title: 'New Part', by: 'Giani Three Singh' })).j.done, 1);
      const app = async () => (await call('GET', '/api/own-recordings/katha')).j.people;
      assert.ok((await app()).some((p) => p.name === 'Giani Three Singh' && p.series[0].items[0].title === 'New Part'));
      assert.equal((await call('POST', '/api/admin/own-recordings/name', { id: id('e'), title: 'Japji Sahib, slow' })).j.done, 1);
      assert.ok((await call('GET', '/api/library/bani/2/tracks')).j.some((t) => t.title === 'Japji Sahib, slow'), 'the page of the bani shows it');
      assert.equal((await call('POST', '/api/admin/kirtan-removed/delete', { ids: [`local:${id('c')}`, `local:${id('e')}`] })).j.done, 2);
      assert.ok(!(await app()).some((p) => p.name === 'Giani Three Singh')); assert.equal((await fetch(`${base}/api/kirtan-local/${id('c')}`)).status, 404);
      assert.equal((await call('GET', '/api/admin/own-recordings')).j.count, 3);
      const gone = (await call('GET', '/api/admin/kirtan-removed')).j.items; assert.ok(gone.some((r) => r.title === 'Talks: New Part' && r.ragi === 'Giani Three Singh'));
      assert.equal((await call('POST', '/api/admin/kirtan-removed/restore', { ids: [`local:${id('c')}`] })).j.done, 1);
      assert.ok((await app()).some((p) => p.name === 'Giani Three Singh'), 'back with its new name');
    } finally { srv.kill(); await new Promise((r) => setTimeout(r, 200)); fs.rmSync(dir, { recursive: true, force: true }); }
  });
  console.log(`${n} of 4 passed`);
})();
