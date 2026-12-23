// Tests for the Radio stations and Kirtan library lists: backend/listenseed.js, the starter files, the seed script
// (npm run seed:radio, seed:kirtan), the link check result, the server (fresh start, hidden rows, the dashboard list)
// and Play / Preview. Run: node listenseed.test.js (npm run test:listen-lists from the repo root).
const { pickPort } = require('./testport.js');
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn, spawnSync } = require('child_process');
const L = require('./listenseed');
const P = require('./adminplay');
const V = require('./adminpreview');

let n = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const radio = JSON.parse(read('src/data/seed/radio.json'));
const kirtan = JSON.parse(read('src/data/seed/kirtan.json'));
const all = [...radio, ...kirtan];

// ---------- the starter lists ----------
test('the starter lists have no problems (fields, kinds, no duplicates, https pages only, owner to ask)', () => {
  assert.deepEqual(L.problems(radio, 'radio'), []);
  assert.deepEqual(L.problems(kirtan, 'kirtan'), []);
});
test('every station the Radio screen already names has a starter row with its own SikhNet page', () => {
  const logic = read('src/radio/logic.ts');
  const list = (name) => [...logic.match(new RegExp(`export const ${name} = \\[([\\s\\S]*?)\\] as const`))[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const sikhnet = list('SIKHNET_CHANNELS'), gurdwara = list('GURDWARA_CHANNELS');
  assert.equal(sikhnet.length, 10); assert.equal(gurdwara.length, 31);
  const of = (kind) => radio.filter((r) => r.kind === kind);
  assert.deepEqual(of('SikhNet channel').map((r) => r.name), sikhnet);
  assert.deepEqual(of('Live Gurdwara channel').map((r) => r.name), gurdwara);
  for (const r of [...of('SikhNet channel'), ...of('Live Gurdwara channel')]) {
    assert.match(r.url, /^https:\/\/play\.sikhnet\.com\/radio\/[a-z0-9-]+$/, r.id);
    assert.match(r.credit, /SikhNet/, r.id);
  }
  // The same ids as the built-in rows (sikhnet-<slug>, gurdwara-<slug>), so the app can never show one twice.
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  assert.deepEqual(of('SikhNet channel').map((r) => r.id), sikhnet.map((x) => `sikhnet-${slug(x)}`));
  assert.deepEqual(of('Live Gurdwara channel').map((r) => r.id), gurdwara.map((x) => `gurdwara-${slug(x)}`));
});
test('the official SGPC and Amritvela sources are there, credited, on their own sites', () => {
  const sgpc = radio.filter((r) => r.kind === 'Official Gurbani radio');
  assert.equal(sgpc.length, 4);
  assert.ok(sgpc.slice(0, 3).every((r) => r.url.startsWith('https://sgpc.net/live-kirtan-sri-harmandir-sahib-') && /SGPC/.test(r.credit) && r.name_gurmukhi));
  assert.deepEqual(sgpc.map((r) => r.id).slice(3), ['sgpc-youtube-live'], 'SGPC live kirtan on YouTube is a Radio station now');
  const av = radio.filter((r) => r.kind === 'Amritvela');
  assert.equal(av.length, 1);
  assert.equal(av[0].url, 'https://www.youtube.com/@amritvelatrustlive');
  assert.ok(read('src/amritvela/logic.ts').includes("CHANNEL_HANDLE = 'amritvelatrustlive'"), 'the same channel as the Amritvela screen');
  assert.ok(kirtan.some((k) => k.url === 'https://kirtan.sgpc.net/') && kirtan.some((k) => k.url === 'https://kirtan.sgpc.net/cards.php'), 'the SGPC kirtan archive, by ragi too');
  assert.ok(kirtan.every((k) => /SGPC|SikhNet/.test(k.credit) && k.source && k.artist));
});
test('live feeds are only in Radio stations: none in the Kirtan library, each one once', () => {
  const K = require('./kirtanlibrary');
  assert.deepEqual(kirtan.filter(K.isLiveFeed), [], 'no live feed in the starter Kirtan library');
  assert.ok(!kirtan.some((k) => /youtube\.com\/c\/SGPCAmritsar-official/.test(k.url)), 'the SGPC live channel left the Kirtan library');
  const live = radio.filter((r) => /SGPCAmritsar-official|sgpc\.net\/live-kirtan/.test(r.url));
  assert.equal(live.length, 4, 'the SGPC live pages and channel are Radio stations');
  const keys = radio.map((r) => L.urlKey(r.url));
  assert.equal(new Set(keys).size, keys.length, 'no station twice');
  assert.ok(!kirtan.some((k) => keys.includes(L.urlKey(k.url))), 'no link is in both lists');
  assert.ok(!L.KIRTAN_KINDS.some((k) => /live/i.test(k)), 'the Kirtan library has no live kind');
  // A live row in the list is refused by the starter check and never handed to the app.
  const liveRow = { ...kirtan[0], id: 'x-live', title: 'Live kirtan from Sri Harmandir Sahib', url: 'https://www.youtube.com/c/SGPCAmritsar-official' };
  assert.ok(L.problems([liveRow], 'kirtan').some((p) => /belongs in Radio stations/.test(p)));
  assert.deepEqual(L.publicView([liveRow, kirtan[0]], 'kirtan').map((r) => r.id), [kirtan[0].id]);
  assert.equal(L.publicView([liveRow], 'radio').length, 1, 'Radio stations keep live feeds');
});
test('the seed takes the old live row out of the Kirtan library (it wrote it, nobody touched it), and keeps an edited one', () => {
  const old = { id: 'sgpc-youtube-live', title: 'Live kirtan from Sri Harmandir Sahib (SGPC on YouTube)', kind: 'Official live kirtan', url: 'https://www.youtube.com/c/SGPCAmritsar-official', opens: 'official page', status: 'shown', license: 'owner to ask', checked: 'HTTP 200', checkedOn: '2026-11-20' };
  const applied = { [old.id]: L.fingerprint(old) };
  const a = L.mergeSeed([old], kirtan, applied);
  assert.equal(a.removed, 1); assert.ok(!a.rows.some((r) => r.id === old.id)); assert.equal(a.added, kirtan.length);
  const b = L.mergeSeed(a.rows, kirtan, a.applied);
  assert.equal(b.added + b.updated + b.removed, 0, 'idempotent');
  const edited = { ...old, artist: 'SGPC (my note)' };
  const c = L.mergeSeed([edited], kirtan, applied);
  assert.equal(c.removed, 0); assert.ok(c.rows.some((r) => r.id === old.id), 'an edited row is never taken out');
  const mine = { id: 'mine', title: 'My row', url: 'https://example.org/mine' };
  assert.ok(L.mergeSeed([mine], kirtan, {}).rows.some((r) => r.id === 'mine'), 'a row the owner added is never taken out');
});
test('every link was checked, with its result and date; a dead link would be needs review, never left out of the file', () => {
  for (const r of all) {
    assert.match(r.checked, /^(HTTP \d{3}( \(dead\))?|no answer \(.+\))$/, r.id);
    assert.match(r.checkedOn, /^\d{4}-\d{2}-\d{2}$/, r.id);
    if (/dead|no answer/.test(r.checked)) assert.equal(r.status, 'needs review', r.id);
  }
});
test('no audio is downloaded, stored or proxied: starter rows open the official page, and our server never fetches them', () => {
  assert.ok(all.every((r) => r.opens === 'official page' && r.license === L.OWNER_TO_ASK));
  for (const f of ['backend/server.js', 'backend/listenseed.js', 'backend/kirtanlibrary.js', 'backend/scripts/seed-listen.js']) assert.doesNotMatch(read(f).replace(/^\s*\/\/.*$/gm, ''), /\bfetch\(|https?\.get\(|\.pipe\(res\)/, f);
});

// ---------- the public view and the link check ----------
test('the app gets every row except hidden and needs review ones (rows with no status are shown, as before)', () => {
  const rows = [{ id: 'a' }, { id: 'b', status: 'shown' }, { id: 'c', status: 'hidden' }, { id: 'd', status: 'needs review' }, null];
  assert.deepEqual(L.publicView(rows).map((r) => r.id), ['a', 'b']);
});
test('the link check records the result and date, and marks a dead link needs review without dropping it', () => {
  const row = { id: 'x', name: 'X', url: 'https://example.org/', status: 'hidden' };
  assert.deepEqual(L.applyCheck(row, { status: 200 }, '2026-11-20'), { ...row, checked: 'HTTP 200', checkedOn: '2026-11-20' });
  assert.deepEqual(L.applyCheck({ ...row, status: 'shown' }, { status: 404 }, '2026-11-20'), { ...row, status: 'needs review', checked: 'HTTP 404 (dead)', checkedOn: '2026-11-20' });
  assert.equal(L.applyCheck(row, { error: 'ENOTFOUND' }, '2026-11-20').checked, 'no answer (ENOTFOUND)');
  assert.equal(L.applyCheck(row, { error: 'ENOTFOUND' }, '2026-11-20').status, 'needs review');
  assert.equal(L.fingerprint({ a: 1, checked: 'HTTP 200' }), L.fingerprint({ a: 1, checked: 'HTTP 500', checkedOn: '2026-01-01' }), 're-checking is not an edit');
});

// ---------- the merge ----------
const seedRows = [
  { id: 's1', name: 'One', url: 'https://example.org/1', kind: 'Other', checked: 'HTTP 200', checkedOn: '2026-11-20' },
  { id: 's2', name: 'Two', url: 'https://example.org/2', kind: 'Other', checked: 'HTTP 200', checkedOn: '2026-11-20' },
];
test('first run adds every row; a second run adds nothing (idempotent)', () => {
  const a = L.mergeSeed([], seedRows, {});
  assert.equal(a.added, 2); assert.deepEqual(a.rows, seedRows);
  const b = L.mergeSeed(a.rows, seedRows, a.applied);
  assert.equal(b.added + b.updated, 0); assert.deepEqual(b.rows, a.rows);
});
test('rows the owner edited, hid or reordered are kept as they are; deleted ones do not come back', () => {
  const a = L.mergeSeed([], seedRows, {});
  const owner = [{ ...a.rows[1], status: 'hidden' }, { ...a.rows[0], name: 'One (edited)' }];
  const changed = seedRows.map((r) => ({ ...r, note: 'new note' }));
  const b = L.mergeSeed(owner, changed, a.applied);
  assert.deepEqual(b.rows, owner, 'nothing the owner touched is changed, and their order stays');
  assert.equal(b.kept, 2);
  const c = L.mergeSeed([a.rows[0]], seedRows, a.applied);
  assert.deepEqual(c.rows.map((r) => r.id), ['s1'], 'the deleted row stays deleted');
});
test('untouched rows are refreshed when the starter list changes, including a new link check', () => {
  const a = L.mergeSeed([], seedRows, {});
  const next = [{ ...seedRows[0], note: 'better words' }, { ...seedRows[1], checked: 'HTTP 404 (dead)', status: 'needs review' }];
  const b = L.mergeSeed(a.rows, next, a.applied);
  assert.equal(b.updated, 2); assert.deepEqual(b.rows, next);
});
test('a starter row whose link or name the owner already has is not added (no duplicates)', () => {
  const mine = [{ id: 'own1', name: 'my one', url: 'http://www.EXAMPLE.org/1/' }, { id: 'own2', name: 'TWO', url: 'https://other.example/' }];
  const r = L.mergeSeed(mine, seedRows, {});
  assert.equal(r.added, 0); assert.deepEqual(r.rows, mine);
});
test('rows the server copied on its first start count as the seed\'s own, so later runs can refresh them', () => {
  const r = L.mergeSeed(seedRows.map((x) => ({ ...x })), seedRows, {});
  assert.equal(r.added + r.updated + r.kept, 0);
  assert.deepEqual(Object.keys(r.applied), ['s1', 's2']);
});

// ---------- the seed script ----------
test('npm run seed:radio and seed:kirtan: idempotent, owner edits kept, --dry writes nothing', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-listen-seed-'));
  const run = (...args) => spawnSync(process.execPath, [path.join(__dirname, 'scripts', 'seed-listen.js'), ...args], { env: { ...process.env, DATA_DIR: dir }, encoding: 'utf8' });
  try {
    let r = run('radio', '--dry'); assert.equal(r.status, 0, r.stderr); assert.ok(!fs.existsSync(path.join(dir, 'radio.json')));
    // A live server whose radio.json is the old empty list.
    fs.writeFileSync(path.join(dir, 'radio.json'), '[]');
    r = run('radio'); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, new RegExp(`${radio.length} added`));
    r = run('kirtan'); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, new RegExp(`${kirtan.length} added`));
    // An owner-edited live row left in the Kirtan library: kept, with a warning that it belongs in Radio stations.
    const k = JSON.parse(fs.readFileSync(path.join(dir, 'kirtan.json'), 'utf8'));
    fs.writeFileSync(path.join(dir, 'kirtan.json'), JSON.stringify([...k, { id: 'own-live', title: 'Live kirtan from Sri Harmandir Sahib', url: 'https://www.youtube.com/c/SGPCAmritsar-official' }]));
    r = run('kirtan'); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /Warning: 1 live feed.*Radio stations/);
    assert.ok(JSON.parse(fs.readFileSync(path.join(dir, 'kirtan.json'), 'utf8')).some((x) => x.id === 'own-live'), 'the owner\'s row is not deleted by the seed');
    const stored = JSON.parse(fs.readFileSync(path.join(dir, 'radio.json'), 'utf8'));
    stored[0].status = 'hidden'; stored.splice(1, 1); stored.reverse();
    fs.writeFileSync(path.join(dir, 'radio.json'), JSON.stringify(stored));
    r = run('radio'); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /0 added, 0 refreshed/);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, 'radio.json'), 'utf8')), stored, 'hidden, deleted and reordered rows are left as the owner left them');
    assert.equal(run('nothing').status, 1, 'the list must be named');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

// ---------- Play / Preview in the dashboard ----------
test('Play / Preview: official-page rows open the source with credit; the Amritvela row uses YouTube\'s embed; streams still play', () => {
  const s = radio.find((r) => r.id === 'gurdwara-sri-harimandir-sahib');
  // With the official stream its SikhNet page publishes: it plays in the bar, and Open source is that page.
  let i = P.playInfo('radio', s);
  assert.equal(i.mode, 'audio'); assert.equal(i.src, s.stream); assert.equal(i.open, s.url); assert.equal(i.credit, s.credit);
  // Without one: the official page, as the app opens it.
  i = P.playInfo('radio', { ...s, stream: '', streamFrom: '' });
  assert.equal(i.mode, 'link'); assert.equal(i.open, s.url); assert.equal(i.credit, s.credit); assert.equal(i.note, P.NOTE.official);
  i = P.playInfo('kirtan', kirtan[0]); assert.equal(i.mode, 'link'); assert.equal(i.open, kirtan[0].url);
  i = P.playInfo('radio', radio.find((r) => r.kind === 'Amritvela'));
  assert.equal(i.mode, 'embed'); assert.equal(i.kind, 'radio'); assert.equal(i.id, 'amritvela-live'); assert.match(i.embed, /youtube-nocookie\.com\/embed\/live_stream/);
  assert.equal(P.playInfo('radio', { id: 'r', name: 'R', url: 'https://example.org/live' }).mode, 'audio', 'a licensed stream (no opens) still plays');
  const html = V.previewHtml('radio', { ...s, status: 'needs review' });
  assert.ok(html.includes(s.name_gurmukhi) && html.includes('Credit: ') && html.includes('Link check: HTTP') && /Needs review/.test(html));
});

// ---------- the server ----------
async function serverTests() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-listen-srv-'));
  const port = pickPort(5800, 90), base = `http://localhost:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-listen' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const j = async (m, p, b, t) => {
    const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
    const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
    return { s: r.status, j: json };
  };
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const t = (await j('POST', '/api/admin/login', { password: 'testpw-listen' })).j.token;
    let r = await j('GET', '/api/content');
    assert.ok(!('radio' in r.j), 'Radio stations are not in /api/content');
    assert.equal((await j('GET', '/api/radio')).j.length, radio.filter(L.isShown).length, 'a fresh server starts with the shown starter Radio stations, from /api/radio');
    assert.ok(!('kirtan' in r.j), 'the Kirtan library is not in /api/content');
    assert.equal((await j('GET', '/api/kirtan')).j.length, kirtan.length, 'and the starter Kirtan library, from /api/kirtan');
    r = await j('GET', '/api/admin/schema', null, t);
    const def = r.j.collections.radio;
    assert.ok(def.adminList && def.columns.includes('status') && def.filters.some((f) => f.key === 'kind'));
    for (const k of ['name', 'name_gurmukhi', 'url', 'credit', 'kind', 'status', 'license', 'checked', 'checkedOn']) assert.ok(def.fields.some((f) => f.key === k), k);
    // Hide one in the dashboard: the app leaves it out, the dashboard still lists it.
    const row = radio[2];
    r = await j('PUT', `/api/admin/radio/${row.id}`, { ...row, status: 'hidden' }, t);
    assert.equal(r.s, 200, JSON.stringify(r.j)); assert.equal(r.j.status, 'hidden'); assert.equal(r.j.checked, row.checked, 'the link check fields are kept on edit');
    assert.ok(!(await j('GET', '/api/radio')).j.some((x) => x.id === row.id), 'hidden rows are not sent to the app');
    assert.ok((await j('GET', '/api/admin/radio', null, t)).j.some((x) => x.id === row.id && x.status === 'hidden'), 'the dashboard still lists it');
    // Reorder works on the full list.
    const ids = (await j('GET', '/api/admin/radio', null, t)).j.map((x) => x.id).reverse();
    r = await j('PUT', '/api/admin/radio/order', ids, t); assert.equal(r.s, 200, JSON.stringify(r.j));
    assert.equal((await j('GET', '/api/admin/radio', null, t)).j[0].id, ids[0]);
    r = await j('PUT', `/api/admin/radio/${row.id}`, { ...row, name_gurmukhi: 'Not Gurmukhi' }, t); assert.equal(r.s, 400); assert.equal(r.j.field, 'name_gurmukhi');
    // The Kirtan library refuses a live feed (it belongs in Radio stations) and checks the raga and Ang.
    r = await j('POST', '/api/admin/kirtan', { title: 'SGPC live kirtan', url: 'https://sgpc.net/live-kirtan-sri-harmandir-sahib-24-kbps/' }, t);
    assert.equal(r.s, 400); assert.match(r.j.error, /Radio stations/);
    r = await j('POST', '/api/admin/kirtan', { title: 'A Shabad', url: 'https://example.org/k', raga: 'Not a raga' }, t); assert.equal(r.s, 400); assert.equal(r.j.field, 'raga');
    r = await j('POST', '/api/admin/kirtan', { title: 'A Shabad', url: 'https://example.org/k', ang: '2000' }, t); assert.equal(r.s, 400); assert.equal(r.j.field, 'ang');
    r = await j('POST', '/api/admin/kirtan', { title: 'A Shabad', url: 'https://example.org/k', raga: 'Asa', ang: '347-348', artist: 'A jatha' }, t); assert.equal(r.s, 201, JSON.stringify(r.j));
  } finally { srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
}

(async () => {
  for (const [name, fn] of tests) { fn(); n++; console.log('ok  :', name); }
  await serverTests(); n++; console.log('ok  : the server starts with the lists, hides hidden rows from the app and keeps them in the dashboard');
  console.log(`\n${n} listen list tests passed`);
})().catch((e) => { console.error(e); process.exit(1); });
