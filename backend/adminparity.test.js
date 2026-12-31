// Admin parity (feat_admin_parity): the dashboard's Kirtan library search (title, ragi, raga, Ang, source, album),
// grade filter and sort; Hide / Show for one Library track and for rows of lists that had no hide; and the switch.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const PW = require('crypto').randomUUID();
const K = require('./kirtanlibrary');
const L = require('./library');
const rowHide = require('./rowhide');
const { pickPort } = require('./testport');

const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok  :', name); };

const track = (n, over) => ({ id: `aaaaaaaaaaa${n}`, heading: 'Kirtan and Shabads', artist: 'Bhai Alpha', album: '', title: `Track ${n}`,
  url: `https://sikhlive.com/a/${n}.mp3`, page: '', credit: 'Source: SikhLive.com', license: 'Permission given to owner', approved: true, ...over });
const tracks = [
  track(1, { title: 'Charlie (Raag Asa)', artist: 'Bhai Zulu', album: 'Morning' }),
  track(2, { title: 'Alpha Ang 201', artist: 'Bhai Mike' }),
  track(3, { title: 'Bravo', artist: '', album: 'Evening Darbar' }),
];
const entries = () => K.markKaraoke(K.buildEntries({ tracks }), new Map([['aaaaaaaaaaa1', 'B'], ['aaaaaaaaaaa3', 'A']]));
const ids = (r) => r.items.map((e) => e.trackId.slice(-1)).join('');

test('search finds by title, ragi, raga, Ang, source and album', () => {
  const e = entries();
  assert.equal(ids(K.query(e, { q: 'charlie' })), '1');
  assert.equal(ids(K.query(e, { q: 'mike' })), '2');
  assert.equal(ids(K.query(e, { q: 'gauri' })), '2', 'the raga by name');
  assert.equal(K.query(K.buildEntries({ tracks, pothiLinks: { shabads: { 9: { source: 'G', ang: 360, tracks: ['aaaaaaaaaaa3'] } } } }), { q: 'ang 360' }).total, 1, '"Ang 360"');
  assert.equal(K.query(e, { q: 'sikhlive' }).total, 3);
  assert.equal(ids(K.query(e, { q: 'evening' })), '3');
  assert.equal(K.query(e, { q: 'nothing like this' }).total, 0);
});

test('the grade filter takes A or B', () => {
  assert.equal(ids(K.query(entries(), { grade: 'A' })), '3');
  assert.equal(ids(K.query(entries(), { grade: 'B' })), '1');
  assert.equal(K.parseQuery({ grade: 'C' }).field, 'grade');
  assert.equal(K.parseQuery({ grade: 'A' }).opts.grade, 'A');
});

test('sort by title, ragi, Ang or grade; blanks last; the default stays raga order', () => {
  const e = entries();
  assert.equal(ids(K.query(e, { sort: 'title' })), '231');
  assert.equal(ids(K.query(e, { sort: 'ragi' })), '213', 'no ragi goes last');
  assert.equal(ids(K.query(e, { sort: 'grade' })), '312', 'A, then B, then none');
  assert.equal(ids(K.query(e, {})), '213', 'Gauri (3), Asa (4), not known');
  assert.equal(K.parseQuery({ sort: 'size' }).field, 'sort');
});

test('one Library track can be hidden and shown again', () => {
  let s = L.applySetting(L.EMPTY_SETTINGS, { kind: 'track', name: 'aaaaaaaaaaa1', value: false });
  assert.deepEqual(s.tracks, { aaaaaaaaaaa1: false });
  const index = L.buildIndex({ tracks }, s);
  assert.equal(index.track('aaaaaaaaaaa1'), null, 'the app no longer gets it');
  assert.equal(index.count, 2);
  assert.deepEqual(index.hiddenByTrack().map((t) => t.id), ['aaaaaaaaaaa1'], 'the dashboard still lists it');
  s = L.applySetting(s, { kind: 'track', name: 'aaaaaaaaaaa1', value: null });
  assert.deepEqual(s.tracks, {});
  assert.throws(() => L.applySetting(s, { kind: 'track', name: 'not an id', value: false }), /track id/);
});

test('a hidden row is left out of the app; only the listed collections can be hidden', () => {
  const rows = [{ id: 'a' }, { id: 'b' }];
  assert.deepEqual(rowHide.visible({ gurus: ['a'] }, 'gurus', rows), [{ id: 'b' }]);
  assert.deepEqual(rowHide.visible({}, 'gurus', rows), rows);
  assert.deepEqual(rowHide.set({}, 'names', 'x', true), { names: ['x'] });
  assert.deepEqual(rowHide.set({ names: ['x'] }, 'names', 'x', false), {});
  assert.throws(() => rowHide.set({}, 'radio', 'x', true), /cannot be hidden/);
});

test('the switch is registered, off by default, and documented', () => {
  assert.match(read('src/content.tsx'), /feat_admin_parity: 'off'/);
  assert.match(read('docs/FEATURE-SWITCHES.md'), /`feat_admin_parity` \| off/);
  const admin = read('backend/admin.html');
  assert.ok(admin.includes("stats.config.feat_admin_parity === 'on'"));
  assert.match(admin, /const act = t\.hidden \? 'Show' : t\.shown && parityOn\(\) \? 'Hide' : ''/, 'the Library page: Hide or Show on each track');
});

async function serverTests() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-parity-'));
  fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify({ format: 'sangat-saathi-library', importedAt: '2026-12-08T00:00:00Z', source: 'test', count: 3, tracks: tracks.map((x) => ({ ...x, artist: x.artist || 'Bhai Delta' })) }));
  const port = pickPort(6100, 90), base = `http://localhost:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: PW }, stdio: 'ignore' });
  const j = async (m, p, b, t) => {
    const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
    return { s: r.status, j: await r.json().catch(() => ({})) };
  };
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const t = (await j('POST', '/api/admin/login', { password: PW })).j.token;
    assert.ok(t, 'sign-in is unchanged');
    let r = await j('GET', '/api/admin/schema', null, t);
    assert.ok(r.j.configFields.some((f) => f.key === 'feat_admin_parity' && f.options.join() === 'on,off') && !r.j.mvpOn.includes('feat_admin_parity'));
    const cfg = (await j('GET', '/api/admin/config', null, t)).j;
    assert.equal(cfg.feat_admin_parity, 'off');

    const gurus = (await j('GET', '/api/admin/gurus', null, t)).j;
    const guru = gurus[0].id;
    assert.equal((await j('PUT', '/api/admin/hidden', { collection: 'gurus', id: guru, hidden: true })).s, 401, 'needs the sign-in');
    assert.equal((await j('PUT', '/api/admin/hidden', { collection: 'gurus', id: guru, hidden: true }, t)).s, 404, 'switched off: no hiding');
    assert.equal((await j('PUT', '/api/admin/library', { kind: 'track', name: 'aaaaaaaaaaa1', value: false }, t)).s, 404, 'switched off: no hiding');
    assert.equal((await j('PUT', '/api/admin/config', { ...cfg, feat_admin_parity: 'on' }, t)).s, 200);

    const v0 = (await j('GET', '/api/version')).j.version;
    r = await j('PUT', '/api/admin/hidden', { collection: 'gurus', id: guru, hidden: true }, t);
    assert.equal(r.s, 200, JSON.stringify(r.j)); assert.deepEqual(r.j.gurus, [guru]);
    assert.notEqual((await j('GET', '/api/version')).j.version, v0, 'phones are told to refresh');
    assert.ok(!(await j('GET', '/api/content')).j.gurus.some((g) => g.id === guru), 'the app does not get it');
    assert.ok(!(await j('GET', '/api/gurus')).j.some((g) => g.id === guru));
    assert.equal((await j('GET', '/api/admin/gurus', null, t)).j.length, gurus.length, 'the dashboard keeps every row');

    const name = (await j('GET', '/api/admin/names', null, t)).j[0];
    await j('PUT', '/api/admin/hidden', { collection: 'names', id: name.id, hidden: true }, t);
    assert.equal((await j('GET', `/api/names?ids=${name.id}`)).j.total, 0);
    const event = (await j('GET', '/api/admin/events', null, t)).j[0];
    await j('PUT', '/api/admin/hidden', { collection: 'events', id: event.id, hidden: true }, t);
    assert.ok(!(await j('GET', '/api/events')).j.some((e) => e.id === event.id));
    assert.equal((await j('PUT', '/api/admin/hidden', { collection: 'radio', id: 'x', hidden: true }, t)).s, 400);

    r = await j('PUT', '/api/admin/library', { kind: 'track', name: 'aaaaaaaaaaa1', value: false }, t);
    assert.equal(r.s, 200, JSON.stringify(r.j));
    r = await j('GET', '/api/admin/kirtan-library?from=library&limit=100', null, t);
    assert.equal(r.j.total, 2); assert.equal(r.j.hiddenTracks, 1);
    r = await j('GET', '/api/admin/kirtan-library?hidden=1&q=charlie', null, t);
    assert.deepEqual(r.j.items.map((x) => x.trackId), ['aaaaaaaaaaa1'], 'the Hidden tracks view');
    assert.equal((await j('GET', '/api/kirtan-library?q=charlie')).j.total, 0, 'not in the app');

    // The Library page: the row says it is hidden one by one, "Hidden one by one" finds it, the public Library does not list it.
    r = await j('GET', '/api/admin/library/tracks?shown=hidden', null, t);
    assert.deepEqual(r.j.tracks.map((x) => [x.id, x.shown, x.hidden, x.badLink]), [['aaaaaaaaaaa1', false, true, false]]); assert.equal(r.j.hiddenOne, 1);
    r = await j('GET', '/api/library/tracks?q=charlie'); assert.equal(r.j.total, 0);

    // Showing a row again works even after the switch is off.
    await j('PUT', '/api/admin/config', { ...cfg, feat_admin_parity: 'off' }, t);
    assert.equal((await j('PUT', '/api/admin/hidden', { collection: 'gurus', id: guru, hidden: false }, t)).s, 200);
    assert.equal((await j('PUT', '/api/admin/library', { kind: 'track', name: 'aaaaaaaaaaa1', value: null }, t)).s, 200);
    assert.equal((await j('GET', '/api/kirtan-library?q=charlie')).j.total, 1);
    passed++; console.log('ok  : the server: switch, hide and show, and the Hidden tracks view');
  } finally {
    srv.kill();
    await new Promise((res) => setTimeout(res, 200));
    try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); } catch {}
  }
}

serverTests().then(() => console.log(`admin parity: ${passed} checks passed`)).catch((e) => { console.error('FAIL:', e); process.exit(1); });
