// Vaaran and Granth audio (backend/granthaudio.js): what a place may say, what the app may see, approving many rows at once,
// the starter rows, the dashboard's Play and Preview, and the endpoints on a real server with a folder of its own.
// Run: node granthaudio.test.js (from backend/). Part of npm run test:paath and of npm test.
const assert = require('assert/strict');
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const G = require('./granthaudio');
const AP = require('./adminplay');
const AV = require('./adminpreview');

const seedFile = path.join(__dirname, '..', 'src', 'data', 'seed', 'granth_audio.json');
const seed = JSON.parse(fs.readFileSync(seedFile, 'utf8'));
const field = (k) => G.FIELDS.find((f) => f.key === k);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const row = (id, more) => ({ id, title: `T ${id}`, place: 'B:5', artist: 'A', language: 'pa', kind: 'paath', covers: 'whole', length: '7:35', url: `https://example.org/${id}`, credit: 'C', set: 'One voice', matchNote: 'why', permission: 'pending', permissionNote: 'secret', ...more });

test('a place: the words that are taken, and a plain reason for the others', () => {
  assert.deepEqual(G.parsePlace(' B:2-3 , bani:13 '), { places: [{ src: 'B', from: 2, to: 3 }, { src: 'bani', from: 13, to: 13 }] });
  for (const ok of ['B:1', 'B:40', 'S:1-28', 'D:1-1428', 'N:30000', 'R:31080-31090', 'bani:13']) assert.ok(!G.parsePlace(ok).error, ok);
  for (const bad of ['', null, undefined, ' , ', 'Vaar 5', 'B 5', 'B:5-', 'B:x', 'b:5', 'constructor:1', '__proto__:1']) assert.ok(G.parsePlace(bad).error, String(bad));
  for (const out of ['B:0', 'B:41', 'B:3-2', 'S:0', 'S:29', 'D:0', 'D:1429', 'N:29999', 'R:1', 'bani:0']) assert.match(G.parsePlace(out).error, /goes from/, out);
  assert.ok(G.parsePlace('B:5, D:9999').error, 'one bad place spoils the row');
  assert.ok(G.parsePlace('G:5').error, 'an Ang of Sri Guru Granth Sahib never asks this list, so no row can be filed there');
  assert.ok(field('place').check('Vaar 5') && !field('place').check('B:5'), 'the form checks it');
});

test('fields: title first (the dashboard names rows by it), pending and "not checked" unless the owner says more', () => {
  assert.equal(G.FIELDS[0].key, 'title');
  assert.equal(field('permission').default, 'pending'); assert.deepEqual(field('permission').options, ['pending', 'approved']);
  assert.equal(field('covers').default, 'not checked');
  assert.ok(!field('length').check('') && !field('length').check('7:35') && !field('length').check('1:02:03') && field('length').check('7 min'));
  const url = field('url').check;
  assert.ok(!url('https://example.org/a%20b.mp3') && url('http://example.org/a.mp3') && url('x') && /space/.test(url('https://example.org/a b.mp3')), 'https only, as the app can open it');
});

test('what the app may see: approved rows it can use, without the owner\'s notes and the set', () => {
  const rows = [row('a', { permission: 'approved' }), row('b'), row('c', { permission: 'approved', place: 'Vaar 5' }), row('d', { permission: 'approved', url: 'http://example.org/d' }), row('e', { permission: 'approved', url: 'https://example.org/a b' }),
    row('f', { permission: 'Approved' }), row('g', { permission: true }), row('h', { permission: undefined }), null];
  const pub = G.publicView(rows);
  assert.deepEqual(pub.map((r) => r.id), ['a']);
  assert.deepEqual(Object.keys(pub[0]), ['id', 'title', 'place', 'artist', 'language', 'kind', 'covers', 'length', 'url', 'credit']);
  assert.deepEqual(G.publicView(null), []); assert.deepEqual(G.publicView({}), []);
  assert.equal(G.publicView([row('a', { permission: 'approved', length: undefined })])[0].length, '');
});

test('approving many rows: all or none, one that cannot be shown is named, and going back to pending always works', () => {
  const rows = [row('a'), row('b', { permission: 'approved' }), row('c'), row('bad', { place: 'x' })], before = JSON.stringify(rows);
  const r = G.setPermission(rows, ['a', 'b'], 'approved');
  assert.equal(r.changed, 1); assert.deepEqual(r.rows.map((x) => x.permission), ['approved', 'approved', 'pending', 'pending']);
  assert.deepEqual(r.rows[0], { ...rows[0], permission: 'approved' }, 'nothing else of the row changes');
  assert.equal(JSON.stringify(rows), before, 'the list it was given is not touched');
  assert.match(G.setPermission(rows, ['a', 'bad'], 'approved').error, /T bad/);
  assert.equal(G.setPermission(rows, ['b', 'bad'], 'pending').changed, 1);
  for (const [ids, p] of [[[], 'approved'], [null, 'approved'], ['a', 'approved'], [['a', 'a'], 'approved'], [['a'], 'yes'], [['a'], undefined]]) assert.ok(G.setPermission(rows, ids, p).error, JSON.stringify([ids, p]));
  assert.match(G.setPermission(rows, ['a', 'gone'], 'approved').error, /changed since/);
});

// ---------- the starter rows ----------
test('starter rows: 223, every one pending, nothing for the app until the owner approves', () => {
  assert.equal(seed.length, 223);
  assert.ok(seed.every((r) => r.permission === 'pending'));
  assert.deepEqual(G.publicView(seed), []);
  assert.equal(new Set(seed.map((r) => r.id)).size, seed.length, 'ids are unique');
  const same = new Map();
  for (const r of seed) { const k = `${r.url} ${r.place}`; assert.ok(!same.has(k), `${r.id} is ${same.get(k)} again`); same.set(k, r.id); }
});
test('starter rows: every field passes the form, only links on the three official kinds of address, with credit', () => {
  const OFFICIAL = [/^https:\/\/gurmatveechar\.com\/audios\/[^\s?#]+\.mp3$/, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/, /^https:\/\/play\.sikhnet\.com\/track\/[\w-]+$/];
  const keys = new Set(['id', ...G.FIELDS.map((f) => f.key)]);
  for (const r of seed) {
    for (const f of G.FIELDS) {
      const v = r[f.key];
      if (f.required) assert.ok(v, `${r.id}: ${f.key}`);
      if (f.options) assert.ok(f.options.includes(v), `${r.id}: ${f.key} ${v}`);
      if (f.check && v) assert.equal(f.check(v), '', `${r.id}: ${f.key}`);
    }
    assert.deepEqual(Object.keys(r).filter((k) => !keys.has(k)), [], `${r.id}: a field the dashboard does not have`);
    assert.ok(OFFICIAL.some((re) => re.test(r.url)), `${r.id}: ${r.url}`);
    assert.ok(r.set && r.permissionNote, `${r.id}: its set and what is known of the permission`);
    assert.match(r.matchNote, /Nobody has listened yet\.$/, r.id);
  }
});
test('starter rows: one that is not checked, or only a part, says what to listen for', () => {
  const open = seed.filter((r) => r.covers !== 'whole');
  assert.ok(open.length >= 19);
  for (const r of open) assert.match(r.matchNote.replace(/Nobody has listened yet\.$/, ''), /\b(listen|check that|check the|compare the)\b/i, r.id);
});

// ---------- the dashboard ----------
test('Play: a direct address streams, a YouTube video plays in its own player, a page opens at the source', () => {
  assert.equal(AP.LIST_KINDS.granth_audio, 'granth_audio');
  assert.equal(AP.playInfo('granth_audio', row('a', { url: 'https://example.org/a.mp3' })).mode, 'audio');
  const yt = AP.playInfo('granth_audio', row('a', { url: 'https://www.youtube.com/watch?v=abcdefghijk' }));
  assert.ok(yt.mode === 'embed' && yt.embed.startsWith('https://www.youtube-nocookie.com/embed/abcdefghijk?') && yt.embed.includes('autoplay=0'));
  assert.equal(AP.playInfo('granth_audio', row('a')).mode, 'link');
  for (const r of seed) assert.notEqual(AP.playInfo('granth_audio', r).mode, 'none', `${r.id} has a Play button that does something`);
});
test('Preview: says what the row is, that a pending one is not shown, and escapes the text', () => {
  const html = AV.previewHtml('granth_audio', row('a', { title: '<b>x</b>', kind: 'sung', covers: 'part' }));
  assert.ok(html.includes('Pending') && html.includes('B:5') && html.includes('Sung, not read') && html.includes('Only a part') && html.includes('&lt;b&gt;') && !html.includes('<b>x</b>') && !html.includes('secret'));
  assert.ok(!AV.previewHtml('granth_audio', row('a', { permission: 'approved' })).includes('Pending'));
  assert.ok(AV.FEATURES.find((f) => f.flag === 'feat_paath_audio').counts.includes('granth_audio'), 'the Feature check counts the list');
});
test('dashboard page: the list is in the menu, and "Approve these" stands only over filtered rows', () => {
  const admin = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
  assert.match(admin, /'bani_audio', 'granth_audio', 'navBaniGaps'/);
  assert.match(admin, /\(k === 'granth_audio' \|\| k === 'bani_audio'\) && filtering \? approveShownBtns\(all\) : ''/);
  const bani = require('../src/data/seed/bani_audio.json'), P = require('./paathaudio');
  const done = G.setPermission(bani, bani.map((r) => r.id), 'approved', P.publicView);
  assert.equal(done.changed, bani.length, 'every Paath audio row can be approved the same way');
  assert.match(admin, /granth_audio: audioExtra\('granth_audio'\)/);
});

// ---------- the endpoints ----------
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-granth-'));
  const port = pickPort(6200, 90), base = `http://localhost:${port}`;
  const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-granth' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const j = async (m, p, b, t) => {
    const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
    const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
    return { s: r.status, j: json, change: r.headers.get('x-change'), undo: r.headers.get('x-undo') };
  };
  const step = (c, msg) => { assert.ok(c, msg); n++; console.log('ok  :', msg); };
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const t = (await j('POST', '/api/admin/login', { password: 'testpw-granth' })).j.token, A = '/api/admin/granth_audio';
    let r = await j('GET', '/api/granth_audio');
    step(r.s === 200 && Array.isArray(r.j) && r.j.length === 0, 'GET /api/granth_audio: no pending starter row reaches the app');
    step(!('granth_audio' in (await j('GET', '/api/content')).j), '/api/content does not carry the list');
    r = await j('GET', '/api/admin/schema', null, t);
    const s = r.j.collections.granth_audio;
    step(s && s.private && s.filters.some((f) => f.key === 'set' && f.fromRows) && r.j.orderable.includes('granth_audio') && r.j.collectionFeature.granth_audio === 'feat_paath_audio', 'schema: a private, orderable list behind the Paath audio switch, with the Set filter');
    step((await j('GET', A)).s === 401 && (await j('PUT', `${A}/permission`, { ids: [seed[0].id], permission: 'approved' })).s === 401, 'nobody reads or approves without signing in');
    r = await j('GET', A, null, t);
    step(r.j.length === seed.length && r.j.every((x) => x.permission === 'pending' && 'permissionNote' in x), 'the dashboard lists every row, with its notes');
    r = await j('POST', A, { ...row('x', { place: 'Vaar 5' }), id: undefined }, t);
    step(r.s === 400 && r.j.field === 'place', 'add: a place it cannot read is refused at its field');
    r = await j('POST', A, { title: 'T', place: 'B:5', artist: 'A', url: 'https://example.org/t', credit: 'C' }, t);
    step(r.s === 201 && r.j.permission === 'pending' && r.j.covers === 'not checked' && r.j.kind === 'paath' && r.j.language === 'pa', 'add: a new row starts pending and not checked');
    const mine = r.j, v0 = (await j('GET', '/api/version')).j.version;
    r = await j('PUT', `${A}/${mine.id}`, { ...mine, permission: 'approved' }, t);
    step(r.s === 200 && r.j.permission === 'approved', 'Approve: one row');
    r = await j('GET', '/api/granth_audio');
    step(r.j.length === 1 && r.j[0].id === mine.id && !('permissionNote' in r.j[0]) && !('matchNote' in r.j[0]) && !('permission' in r.j[0]), 'the app gets that row alone, without the notes');
    step((await j('GET', '/api/version')).j.version !== v0, 'the app is told to ask again');
    const ids = seed.filter((x) => /Manjit/.test(x.set)).map((x) => x.id);
    r = await j('PUT', `${A}/permission`, { ids, permission: 'approved' }, t);
    step(r.s === 200 && r.j.length === seed.length + 1 && r.j.filter((x) => x.permission === 'approved').length === ids.length + 1 && r.undo === '1', 'Approve these: a whole set in one save, with Undo');
    step((await j('GET', '/api/granth_audio')).j.length === ids.length + 1, 'and the app has them');
    r = await j('POST', '/api/admin/changes/undo', { id: r.change }, t);
    step(r.s === 200 && (await j('GET', '/api/granth_audio')).j.length === 1, 'one Undo takes them all back');
    r = await j('PUT', `${A}/permission`, { ids: [...ids, 'gone'], permission: 'approved' }, t);
    step(r.s === 400 && (await j('GET', '/api/granth_audio')).j.length === 1, 'an id that is gone: nothing is approved');
    r = await j('PUT', `${A}/permission`, { ids: [mine.id], permission: 'pending' }, t);
    step(r.s === 200 && (await j('GET', '/api/granth_audio')).j.length === 0, 'back to pending: it leaves the app');
    step((await j('PUT', '/api/admin/bani_audio/permission', { ids: ['x'], permission: 'approved' }, t)).s >= 400, 'only this list has it');
    step(!fs.readdirSync(dir).some((f) => /\.(mp3|m4a|aac|ogg|opus|wav)$/i.test(f)) && JSON.parse(fs.readFileSync(seedFile, 'utf8')).every((x) => x.permission === 'pending'), 'no audio was stored, and the starter file is as it was');
  } catch (e) { console.error('FAIL:', e.message, '\n', logs); process.exitCode = 1; }
  srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  if (!process.exitCode) console.log(`\n${n} Vaaran and Granth audio tests passed`);
})();
