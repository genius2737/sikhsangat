// Tests for Delete, Restore and Delete forever in the Kirtan library (backend/kirtanremoved.js and its routes), with a
// 3,216-track Library. Then the ragi names: Move to ragi, undo, merge and Check ragi names (backend/raginames.js), with
// 3,216 kirtan tracks in a Library of 4,063. Run: node kirtanremoved.test.js
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn } = require('child_process');
const { pickPort } = require('./testport.js');
const { cleanRows, makeLibrary } = require('./library.js');
const R = require('./kirtanremoved.js');
const N = require('./raginames.js');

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
      assert.deepEqual((await j('GET', '/api/kirtan-removed')).j.lists, ['portal1'], 'the Continue card learns the list row is gone');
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

const ONE = N.OWNER_CANONICAL;
const BAD = 'HUM CHAKAR GOBIND KE';
const PAGE = 'https://sikhlive.com/Kirtan/Bhai%20harjinder%20Singh%20Srinagar/HUM%20CHAKAR%20GOBIND%20KE/';
// The 4 tracks of the owner's screenshot, with their real links (so their real ids).
const FOUR = ['HUM CHAKAR GOBIND KE', 'HAUN AAYA DURON CHAL KE', 'MAIN BAHO BID SUNATE', 'OMKIYO HEEU MILAN PRABH TAAYI'];

async function ragiStoreTests() {
  await test('same person: every spelling shows the canonical name; another title or name does not', () => {
    const s = N.create(tmp(), { log: () => {} });
    for (const v of ['Harjinder Singh', 'Bhai Harjinder Singh Ji', 'Harjinder Singh (Srinagar Wale)', 'Harjinder Singh Sri Nagar Wale', 'BHAI HARJENDER SINGH SRINAGAR WALE', 'Harjinder Singh Shri Nagar Wale']) assert.equal(s.canon(v), ONE, v);
    for (const v of ['Giani Harjinder Singh', 'Harjinder Pal Singh', 'Maninder Singh (Sri Nagar Wale)', BAD, '']) assert.equal(s.canon(v), v, v);
  });
  await test('move, undo, restore one move, atomic file with a backup, a later edit of the name wins', () => {
    const dir = tmp(), file = path.join(dir, 'ragi-names.json'), s = N.create(dir, { log: () => {} });
    const bases = new Map([['library:a', 'Old A'], ['library:b', 'Old B']]);
    const first = s.move([{ ids: ['library:a', 'library:zz'], name: 'Bhai New Singh' }], bases);
    assert.equal(first.done, 1);
    s.move([{ ids: ['library:b'], name: 'Bhai Two Singh' }], bases);
    assert.ok(fs.existsSync(file + '.bak') && !fs.existsSync(file + '.tmp'));
    assert.equal(s.nameOf('library:a', 'Old A'), 'Bhai New Singh');
    assert.equal(s.nameOf('library:a', 'Edited since'), 'Edited since');
    assert.deepEqual(s.undo(), { done: 1, skipped: 0 });
    assert.equal(s.nameOf('library:b', 'Old B'), 'Old B');
    assert.deepEqual(s.undo(first.hid), { done: 1, skipped: 0 });
    assert.equal(s.nameOf('library:a', 'Old A'), 'Old A');
    assert.throws(() => s.undo(), /no move to undo/);
    assert.throws(() => s.move([{ ids: ['library:a'], name: ' ' }], bases), /Type the ragi/);
  });
  await test('merge and unmerge; a damaged file is never written over', () => {
    const dir = tmp(), file = path.join(dir, 'ragi-names.json'), s = N.create(dir, { log: () => {} });
    s.merge(['Joga Singh Jogi', 'Bhai Joga Singh Yogi'], 'Joga Singh Jogi');
    assert.equal(s.canon('Joga Singh Yogi'), 'Joga Singh Jogi');
    assert.equal(s.canon('Harjinder Singh'), ONE, 'the owner merge stays');
    s.unmerge('Joga Singh Jogi', 'Bhai Joga Singh Yogi');
    assert.equal(s.canon('Joga Singh Yogi'), 'Joga Singh Yogi');
    s.unmerge(ONE);
    assert.equal(s.canon('Harjinder Singh'), 'Harjinder Singh', 'removed merges stay removed');
    assert.throws(() => s.merge(['only'], 'only'), /Pick 2/);
    fs.writeFileSync(file, '{ broken');
    const again = N.create(dir, { log: () => {} });
    assert.throws(() => again.merge(['A Singh', 'B Singh'], 'A Singh'), /damaged/);
    assert.equal(fs.readFileSync(file, 'utf8'), '{ broken');
  });
  await test('shipped fixes: applied once, never over an owner move', () => {
    const s = N.create(tmp(), { log: () => {} });
    const bases = new Map([['library:a', BAD], ['library:b', BAD]]);
    s.move([{ ids: ['library:b'], name: 'Bhai Owner Singh' }], bases);
    const items = [{ id: 'library:a', base: BAD, name: ONE }, { id: 'library:b', base: BAD, name: ONE }, { id: 'library:c', base: BAD, name: ONE }];
    assert.equal(s.seed('x', items, bases), 1);
    s.undo();
    assert.equal(s.seed('x', items, bases), 0, 'an undone fix does not come back');
    assert.equal(s.nameOf('library:b', BAD), 'Bhai Owner Singh');
  });
  await test('the shipped page credits cover the 4 screenshot tracks', () => {
    const shipped = require('./ragi-page-credits.json');
    const four = shipped.items.filter((x) => x.base === BAD);
    assert.equal(four.length, 4);
    assert.ok(four.every((x) => x.name === ONE && x.why === 'source page credit'));
  });
  await test('Check ragi names: page credit is high, the rest of an album medium, nothing made up', () => {
    const e = (id, title, ragi, page) => ({ id, title, ragi, page });
    const entries = [e('1', 'Hum Chakar Gobind Ke', BAD, 'p1'), e('2', 'Gur Ka Darshan', 'Gur Ka Darshan', 'p2'), e('3', 'x', 'Bhai Ram Singh', 'p2'), e('4', 'y', 'Bhai Ram Singh', 'p2'),
      e('5', 'Kalyug', 'Kalyug', 'p3'), e('6', 'Kuldeep Manak song', 'Kuldeep Manak', 'https://sikhlive.com/Dharmik%20song/artist/k/kuldeep%20manak/A/A.htm')];
    const rows = N.scan(entries, { pageCredits: { p1: 'Harjinder Singh (Sri Nagar Wale)', p3: '-Sing Soorme(Dj, ' }, canon: N.create(tmp()).canon });
    assert.deepEqual(rows.map((r) => [r.value, r.suggested, r.confidence]), [[BAD, ONE, 'high'], ['Gur Ka Darshan', 'Bhai Ram Singh', 'medium'], ['Kalyug', '', '']]);
    assert.equal(N.scan(entries, { leave: ['Kalyug|p3'] }).some((r) => r.value === 'Kalyug'), false);
  });
}

async function ragiServerTests() {
  const dir = tmp();
  const row = (i, artist, heading) => ({ AudioUrl: `https://sikhlive.com/Kirtan/test/ragi-${i}.mp3`, Title: `Shabad number ${i}`, Artist: artist, Album: 'Album', Heading: heading, LicenceNote: 'test' });
  const { tracks } = cleanRows([
    ...FOUR.map((t, i) => ({ AudioUrl: `${PAGE}${i + 1}.%20${encodeURIComponent(t)}(SIKHLIVE.COM).mp3`, Title: t, Artist: 'x', Album: '', Heading: 'Kirtan and Shabads', LicenceNote: 'test' })),
    ...Array.from({ length: 3212 }, (_, i) => row(i, i < 400 ? 'Harjinder Singh' : i < 700 ? 'Bhai Alpha Singh' : 'Bhai Beta Singh', 'Kirtan and Shabads')),
    ...Array.from({ length: 847 }, (_, i) => row(5000 + i, i < 100 ? 'Harjinder Singh' : 'Bhai Gamma Singh', 'Sikh Songs')),
  ]);
  for (const t of tracks) if (FOUR.includes(t.title.toUpperCase())) Object.assign(t, { artist: BAD, page: `${PAGE}HUM%20CHAKAR%20GOBIND%20KE.htm` });
  const lib = makeLibrary(tracks.map((t) => ({ ...t, approved: true })));
  assert.equal(lib.tracks.length, 4063);
  fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify(lib));
  fs.writeFileSync(path.join(dir, 'kirtan.json'), JSON.stringify([{ id: 'portal1', title: 'A portal', url: 'https://example.org/kirtan', artist: 'Harjinder Singh' }]));
  fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify({ feat_kirtan_library: 'on', feat_library: 'on', feat_listen: 'on' }));
  const stored = () => ['library.json', 'kirtan.json'].map((f) => fs.readFileSync(path.join(dir, f), 'utf8'));
  const before = stored();
  const four = lib.tracks.filter((t) => t.artist === BAD).map((t) => t.id);
  const port = pickPort(6200, 90);
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-rg', HUKAMNAMA_SCHEDULER: 'off' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let err = ''; srv.stderr.on('data', (d) => { err += d; });
  let token = '';
  const j = async (method, url, body, auth = true) => {
    const r = await fetch(`http://127.0.0.1:${port}${url}`, { method, headers: { 'Content-Type': 'application/json', ...(auth && token ? { Authorization: `Bearer ${token}` } : {}) }, body: body && JSON.stringify(body) });
    return { status: r.status, j: await r.json() };
  };
  const post = (action, body) => j('POST', `/api/admin/kirtan-ragis/${action}`, body);
  const track = async (id) => (await j('GET', `/api/library/track/${id}`)).j;
  const names = async () => new Map((await j('GET', '/api/admin/kirtan-ragis')).j.names.map((n) => [n.name, n.count]));
  try {
    for (let i = 0; i < 100; i++) { try { await j('GET', '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    token = (await j('POST', '/api/admin/login', { password: 'testpw-rg' })).j.token;

    await test('every ragi route needs the admin sign-in', async () => {
      for (const url of ['', '/check']) assert.equal((await j('GET', `/api/admin/kirtan-ragis${url}`, null, false)).status, 401);
      for (const action of ['move', 'undo', 'merge', 'unmerge', 'leave']) assert.equal((await j('POST', `/api/admin/kirtan-ragis/${action}`, {}, false)).status, 401);
    });
    await test('the 4 screenshot tracks and every Harjinder Singh show the canonical name everywhere', async () => {
      for (const id of four) assert.equal((await track(id)).artist, ONE);
      assert.equal((await names()).get(ONE), 4 + 400 + 100 + 1);
      assert.equal((await names()).has('Harjinder Singh'), false);
      assert.equal((await j('GET', '/api/library/artists')).j.artists.find((a) => a.name === ONE).count, 504);
      assert.equal((await j('GET', '/api/library/tracks?artist=Harjinder+Singh&limit=1')).j.total, 504, 'the old name still opens the person');
      assert.equal((await j('GET', '/api/kirtan-library?q=Sri+Nagar&limit=1')).j.total, 405);
      assert.equal((await j('GET', '/api/kirtan')).j[0].artist, ONE);
      assert.equal((await j('GET', '/api/kirtan-removed')).j.names[four[0]], ONE, 'saved favourites are renamed by track id');
      assert.deepEqual(stored(), before, 'library.json and kirtan.json are not written');
    });
    await test('the shipped fix is in the history and can be restored', async () => {
      const h = (await j('GET', '/api/admin/kirtan-ragis')).j.history;
      assert.equal(h.length, 1); assert.equal(h[0].kind, 'source'); assert.equal(h[0].count, 4);
      assert.equal((await post('undo', { hid: h[0].hid })).j.done, 4);
      assert.equal((await track(four[0])).artist, BAD);
      const rows = (await j('GET', '/api/admin/kirtan-ragis/check')).j.rows;
      assert.deepEqual(rows.map((r) => [r.value, r.count, r.confidence]), [[BAD, 4, 'high']]);
      assert.equal((await post('move', { items: [{ ids: rows[0].ids, name: rows[0].suggested }] })).j.done, 4);
    });
    await test('Move to ragi: one, bulk of thousands, Undo last move; quick on 3,216 + 4,063 rows', async () => {
      assert.equal((await post('move', { ids: [`library:${four[0]}`], name: 'Bhai Delta Singh' })).j.done, 1);
      assert.equal((await track(four[0])).artist, 'Bhai Delta Singh');
      assert.equal((await post('move', { ids: ['library:nope'], name: 'Bhai Delta Singh' })).j.done, 0);
      assert.equal((await post('move', { ids: [`library:${four[0]}`], name: '<b>' })).status, 400);
      let t = Date.now();
      const ids = (await j('GET', '/api/admin/kirtan-library/ids?ragi=Bhai+Beta+Singh')).j.items.map((x) => x.id);
      assert.equal((await post('move', { ids, name: 'Bhai Epsilon Singh' })).j.done, ids.length);
      assert.equal((await names()).get('Bhai Epsilon Singh'), ids.length);
      assert.equal((await post('undo', {})).j.done, ids.length);
      assert.equal((await names()).get('Bhai Beta Singh'), ids.length);
      await j('GET', '/api/admin/kirtan-ragis/check');
      assert.ok(ids.length > 2000 && Date.now() - t < 15000, `took ${Date.now() - t} ms`);
    });
    await test('Merge ragi names, then remove a name from the merge', async () => {
      assert.equal((await post('merge', { names: ['Bhai Alpha Singh', 'Bhai Beta Singh'], canonical: 'Bhai Alpha Singh' })).status, 200);
      assert.equal((await names()).has('Bhai Beta Singh'), false);
      await post('unmerge', { canonical: 'Bhai Alpha Singh', alias: 'Bhai Beta Singh' });
      assert.equal((await names()).has('Bhai Beta Singh'), true);
    });
  } catch (e) { console.error(err.slice(-2000)); throw e; } finally { srv.kill(); }
}

(async () => { await storeTests(); await serverTests(); await ragiStoreTests(); await ragiServerTests(); console.log(`${n} tests passed`); })().catch((e) => { console.error(e); process.exit(1); });
