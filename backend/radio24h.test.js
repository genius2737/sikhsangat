// Tests for Radio 24/7 only: the starter list keeps only stations that broadcast 24 hours a day, 7 days a week shown;
// the others are hidden (never deleted) with twentyFourSeven false and a note; a reseed never shows a hidden station
// again; the dashboard's filter Hidden (not 24h), its counter and its one-click Show; the app gets shown rows only.
// Run: node backend/radio24h.test.js (npm run test:radio-24h from the repo root; also part of npm test --prefix backend).
const { pickPort } = require('./testport.js');
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn, spawnSync } = require('child_process');
const L = require('./listenseed');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const radio = JSON.parse(read('src/data/seed/radio.json'));
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

// ---------- the starter list ----------
test('every starter station says whether it is 24/7 (true or false) with the reason and source', () => {
  for (const r of radio) {
    assert.equal(typeof r.twentyFourSeven, 'boolean', r.id);
    assert.ok(String(r.twentyFourSevenNote || '').trim().length > 10, r.id);
    assert.match(r.twentyFourSevenNote, /\d{4}-\d{2}-\d{2}/, `${r.id}: the note gives the date it was checked`);
  }
  assert.deepEqual(L.problems(radio, 'radio'), []);
});
test('no station was deleted: the list still has all 62', () => {
  assert.equal(radio.length, 62);
});
test('stations that are not 24/7 are hidden; shown ones are 24/7, except the SGPC live kirtan rows (owner decision)', () => {
  for (const r of radio) {
    if (r.twentyFourSeven === false && !L.ALWAYS_KEPT(r)) assert.equal(r.status, 'hidden', r.id);
    if (r.status === 'shown' && !L.ALWAYS_KEPT(r)) assert.equal(r.twentyFourSeven, true, r.id);
    if (r.status === 'hidden') assert.equal(r.twentyFourSeven, false, `${r.id}: hidden only because it is not 24/7`);
  }
  const sgpc = radio.filter((r) => /^sgpc-live-kirtan|^sgpc-youtube/.test(r.id));
  assert.equal(sgpc.length, 4);
  assert.ok(sgpc.every((r) => r.status === 'shown' && L.ALWAYS_KEPT(r)), 'SGPC Sri Harmandir Sahib live kirtan is always kept');
  assert.ok(sgpc.every((r) => /owner decision/i.test(r.twentyFourSevenNote)));
});
test('the counts: 18 shown, 42 hidden, 2 needs review (24/7 but their link check failed)', () => {
  assert.deepEqual(L.statusCounts(radio), { shown: 18, hidden: 42, review: 2 });
  assert.equal(L.publicView(radio, 'radio').length, 18);
});
test('the seed check refuses a station that is not 24/7 but shown, and one without the 24/7 fields', () => {
  const base = radio.find((r) => r.status === 'hidden');
  assert.match(L.problems([{ ...base, status: 'shown' }], 'radio').join('\n'), /24\/7 stations only/);
  const { twentyFourSeven, ...noFlag } = base;
  assert.match(L.problems([noFlag], 'radio').join('\n'), /twentyFourSeven must be true or false/);
  assert.match(L.problems([{ ...base, twentyFourSeven: 'false' }], 'radio').join('\n'), /twentyFourSeven must be true or false/);
  assert.match(L.problems([{ ...base, twentyFourSevenNote: '' }], 'radio').join('\n'), /no twentyFourSevenNote/);
  const sg = radio.find((r) => r.id === 'sgpc-live-kirtan-24-kbps');
  assert.deepEqual(L.problems([sg], 'radio'), [], 'SGPC rows may be shown without a 24-hour statement');
});

// ---------- the reseed ----------
const row = (id, extra) => ({ id, name: id, url: `https://example.org/${id}`, kind: 'Other', status: 'shown', twentyFourSeven: true, twentyFourSevenNote: 'n', checked: 'HTTP 200', checkedOn: '2026-11-20', ...extra });
test('a reseed never switches a hidden station back to shown', () => {
  const v1 = [row('a', { status: 'hidden', twentyFourSeven: false })];
  const a = L.mergeSeed([], v1, {});
  const v2 = [row('a', { status: 'shown', twentyFourSeven: true, note: 'now 24/7' })];
  const b = L.mergeSeed(a.rows, v2, a.applied);
  assert.equal(b.rows[0].status, 'hidden', 'still hidden');
  assert.equal(b.rows[0].note, 'now 24/7', 'the rest of the starter row is refreshed');
  assert.equal(b.rows[0].twentyFourSeven, true);
  const c = L.mergeSeed(b.rows, v2, b.applied);
  assert.equal(c.updated + c.added + c.removed, 0, 'and the next run changes nothing (idempotent)');
  assert.equal(c.rows[0].status, 'hidden');
  // The owner hid it in the dashboard: an edit, kept as it is.
  const d = L.mergeSeed([{ ...a.rows[0], status: 'hidden', name: 'mine' }], v2, a.applied);
  assert.equal(d.rows[0].status, 'hidden');
});
test('a station that is no longer 24/7 in the starter list is hidden on reseed, unless the owner edited it', () => {
  const a = L.mergeSeed([], [row('b')], {});
  const v2 = [row('b', { status: 'hidden', twentyFourSeven: false })];
  assert.equal(L.mergeSeed(a.rows, v2, a.applied).rows[0].status, 'hidden');
  const owner = [{ ...a.rows[0], note: 'my words' }];
  assert.equal(L.mergeSeed(owner, v2, a.applied).rows[0].status, 'shown', 'the owner\'s edit is never changed');
});
test('the owner re-shows a station: a reseed leaves it shown', () => {
  const a = L.mergeSeed([], [row('c', { status: 'hidden', twentyFourSeven: false })], {});
  const shown = [{ ...a.rows[0], status: 'shown' }];
  assert.equal(L.mergeSeed(shown, [row('c', { status: 'hidden', twentyFourSeven: false })], a.applied).rows[0].status, 'shown');
});
test('new stations get twentyFourSeven stored', () => {
  const a = L.mergeSeed([], [row('d', { twentyFourSeven: false, status: 'hidden' })], {});
  assert.equal(a.rows[0].twentyFourSeven, false);
  assert.equal(a.rows[0].twentyFourSevenNote, 'n');
});
test('npm run seed:radio: every station is stored with twentyFourSeven, and a second run never re-shows a hidden one', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-radio24-'));
  const run = () => spawnSync(process.execPath, [path.join(__dirname, 'scripts', 'seed-listen.js'), 'radio'], { env: { ...process.env, DATA_DIR: dir }, encoding: 'utf8' });
  try {
    let r = run(); assert.equal(r.status, 0, r.stderr);
    const stored = JSON.parse(fs.readFileSync(path.join(dir, 'radio.json'), 'utf8'));
    assert.equal(stored.length, 62);
    assert.ok(stored.every((x) => typeof x.twentyFourSeven === 'boolean'));
    assert.deepEqual(L.statusCounts(stored), { shown: 18, hidden: 42, review: 2 });
    r = run(); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /0 added, 0 refreshed/);
    assert.deepEqual(L.statusCounts(JSON.parse(fs.readFileSync(path.join(dir, 'radio.json'), 'utf8'))), { shown: 18, hidden: 42, review: 2 });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

// ---------- the dashboard page ----------
test('admin.html: the Radio counter ("18 shown, 42 hidden"), Show on hidden rows, and the true / false select', () => {
  const html = read('backend/admin.html');
  const src = html.match(/function radioCounter\(rows\) \{[\s\S]*?\n\}/)[0];
  const radioCounter = new Function(`${src}; return radioCounter;`)();
  assert.equal(radioCounter(radio), '18 shown, 42 hidden, 2 needs review');
  assert.equal(radioCounter([{ status: 'shown' }, {}, { status: 'hidden' }]), '2 shown, 1 hidden');
  assert.match(html, /k === 'radio' && r\.status === 'hidden' \? reshowBtn\(r\)/);
  assert.match(html, /data-reshow/);
  assert.match(html, /typeof val === 'boolean' \? String\(val\)/);
});

// ---------- the server ----------
async function serverTests() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-radio24-srv-'));
  const port = pickPort(5900, 90), base = `http://localhost:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-radio24' }, stdio: ['ignore', 'pipe', 'pipe'] });
  const j = async (m, p, b, t) => {
    const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
    const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
    return { s: r.status, j: json };
  };
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const t = (await j('POST', '/api/admin/login', { password: 'testpw-radio24' })).j.token;
    const pub = (await j('GET', '/api/radio')).j;
    assert.equal(pub.length, 18, 'the app gets the 18 shown stations only');
    assert.ok(pub.every((x) => !('twentyFourSeven' in x) && !('status' in x)), 'the 24/7 check stays in the dashboard');
    const admin = (await j('GET', '/api/admin/radio', null, t)).j;
    assert.equal(admin.length, 62, 'the dashboard lists all 62');
    const def = (await j('GET', '/api/admin/schema', null, t)).j.collections.radio;
    const f = def.filters.find((x) => x.key === 'status');
    assert.equal(f.names.hidden, 'Hidden (not 24h)', 'the filter Hidden (not 24h)');
    assert.ok(def.fields.some((x) => x.key === 'twentyFourSeven' && x.bool) && def.fields.some((x) => x.key === 'twentyFourSevenNote'));
    // One click Show: the same row with status shown.
    const hid = admin.find((x) => x.status === 'hidden');
    let r = await j('PUT', `/api/admin/radio/${hid.id}`, { ...hid, status: 'shown' }, t);
    assert.equal(r.s, 200, JSON.stringify(r.j)); assert.equal(r.j.status, 'shown');
    assert.equal(r.j.twentyFourSeven, false, 'twentyFourSeven stays a JSON boolean after a dashboard edit');
    assert.ok((await j('GET', '/api/radio')).j.some((x) => x.id === hid.id), 'and the app lists it again');
    r = await j('PUT', `/api/admin/radio/${hid.id}`, { ...hid, twentyFourSeven: 'true' }, t);
    assert.equal(r.j.twentyFourSeven, true);
    r = await j('PUT', `/api/admin/radio/${hid.id}`, { ...hid, twentyFourSeven: 'maybe' }, t);
    assert.equal(r.s, 400); assert.equal(r.j.field, 'twentyFourSeven');
    r = await j('POST', '/api/admin/radio', { name: 'New station', url: 'https://example.org/new' }, t);
    assert.equal(r.s, 201, JSON.stringify(r.j)); assert.equal(r.j.twentyFourSeven, '', 'a station added by hand is not checked yet');
  } finally { srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
}

(async () => {
  let n = 0;
  for (const [name, fn] of tests) { fn(); n++; console.log('ok  :', name); }
  await serverTests(); n++; console.log('ok  : the server sends only shown stations, keeps the 24/7 check a boolean, and Show re-shows a station');
  console.log(`\n${n} radio 24/7 tests passed`);
})().catch((e) => { console.error(e); process.exit(1); });
