// Tests for the official links (backend/officiallinks.js): the five starter lists from SikhNet Play and SikhLive.com,
// their rules (links only, credit, owner to ask, no media files), the counts, the switches, the dashboard lists with
// Play and Check link, /api/links/:list and the seed. Run: node officiallinks.test.js (npm run test:official-links).
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn, execFileSync } = require('child_process');
const L = require('./officiallinks');
const AP = require('./adminplay');

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const seed = (n) => JSON.parse(read(`src/data/seed/${n}.json`));

test('the five lists: placement, switches and sections', () => {
  assert.deepEqual(L.NAMES, ['kirtan_links', 'katha_links', 'media_links', 'paath_links', 'history_links']);
  assert.equal(L.LISTS.kirtan_links.flag, 'feat_sources');
  assert.equal(L.LISTS.katha_links.flag, 'feat_katha');
  assert.equal(L.LISTS.media_links.flag, 'feat_videos');
  assert.equal(L.LISTS.paath_links.flag, 'feat_sources');
  assert.equal(L.LISTS.history_links.flag, 'feat_sources');
  assert.deepEqual(L.LISTS.media_links.sections, ['Videos', 'Speeches', 'Dhadi Vaar', 'SikhSong']);
  assert.deepEqual(L.LISTS.katha_links.sections, ['Katha', 'Kirtan with katha']);
});

test('the starter lists have no problems (links only, credit, owner to ask, checked)', () => {
  for (const n of L.NAMES) assert.deepEqual(L.problems(seed(n), n), [], n);
});

test('every row opens an official page of SikhNet Play, SikhLive.com or the History menu topics, never a media file', () => {
  for (const n of L.NAMES) {
    for (const r of seed(n)) {
      assert.match(r.url, /^https:\/\/(play\.sikhnet\.com|sikhlive\.com|www\.sikh-history\.com)\//, `${n} ${r.id}`);
      assert.doesNotMatch(r.url, /\.(mp3|m4a|wav|mp4|flv|wmv|m3u8?)(\?|$)/i);
      assert.equal(r.opens, 'official page'); assert.equal(r.license, 'owner to ask');
      assert.ok(r.credit && r.site, `${r.id} credit and site`);
      assert.ok(!r.stream, 'no starter row has a stream address: none of these pages publishes one');
    }
  }
});

test('SikhNet Play: every Browse collection and the Artists Directory, grouped Listen, Simran, Katha, Paath', () => {
  const all = L.NAMES.flatMap((n) => seed(n).map((r) => ({ ...r, list: n }))).filter((r) => r.site === 'SikhNet');
  const coll = all.filter((r) => /\/collection\//.test(r.url));
  assert.equal(coll.length, 31, 'the 31 collections on play.sikhnet.com/browse');
  for (const name of ['Harmandir Sahib', 'Live Recordings', 'Simran', 'Sadhana Chants', 'Morning / Wakeup', 'Sleep', 'Gurbani Paath', 'Katha', 'English Katha', 'Classical / Raag', 'Yesteryear Classics', 'Top Gurbani Charts', 'Banis', 'Artist Nitnem', 'Shabad Gurbani Keertan Studio Recordings']) {
    assert.ok(coll.some((r) => r.title === name), name);
  }
  const where = (t) => all.find((r) => r.title === t);
  assert.equal(where('Simran').section, 'Simran'); assert.equal(where('Simran').list, 'kirtan_links');
  assert.equal(where('Katha').list, 'katha_links'); assert.equal(where('English Katha').list, 'katha_links');
  assert.equal(where('Gurbani Paath').list, 'paath_links'); assert.equal(where('Banis').list, 'paath_links');
  assert.equal(where('Harmandir Sahib').section, 'Listen');
  assert.ok(all.some((r) => r.url === 'https://play.sikhnet.com/browse/artist-directory' && r.list === 'kirtan_links'));
});

test('SikhLive.com: every main menu section is covered, each in its own place', () => {
  const urls = (n) => seed(n).map((r) => r.url);
  assert.ok(urls('kirtan_links').includes('https://sikhlive.com/Kirtan1.html'));
  assert.equal(seed('kirtan_links').filter((r) => /A%20TO%20Z%20Kirtan%20PAGES/.test(r.url)).length, 16, 'the kirtan artist index: 16 letters with a page');
  assert.ok(urls('katha_links').includes('https://sikhlive.com/katha1.html'));
  assert.equal(seed('katha_links').filter((r) => r.section === 'Kirtan with katha').length, 8);
  const media = seed('media_links');
  for (const [sec, page] of [['Videos', 'Videos.html'], ['Speeches', 'Speaches.html'], ['Dhadi Vaar', 'Dhadi%20Wara.html'], ['SikhSong', 'Sikh%20Song.html']]) {
    assert.ok(media.some((r) => r.section === sec && r.url === `https://sikhlive.com/${page}`), sec);
  }
  assert.ok(media.filter((r) => r.section === 'Dhadi Vaar').length > 300, 'every dhadi vaar page');
  assert.ok(urls('paath_links').includes('https://sikhlive.com/Path.html'));
  assert.ok(urls('history_links').includes('https://sikhlive.com/History%20Menu.html'));
  // History: early Gursikhs, chronology, the Bhakti movement and Bhagat Jaidev and the other Bhagats.
  const h = seed('history_links');
  for (const g of ['Early Gursikhs', 'Chronology of events, part 1', 'The Bhakti movement and the Bhagats', 'Sikh Gurus History', 'Great Sikh Warriors', 'Martyrs']) assert.ok(h.some((r) => r.group === g), g);
  assert.ok(h.some((r) => r.title === 'Saint Jaidev' && r.group === 'The Bhakti movement and the Bhagats'));
  // The Kirtan library list holds kirtan only.
  assert.ok(seed('kirtan_links').every((r) => !/katha|paath|path\.html|dhadi|history/i.test(`${r.title} ${r.url}`)), 'nothing but kirtan in the Kirtan library');
});

test('Sikh-History.com refuses automated checks: those rows wait in needs review, never shown unchecked', () => {
  const h = seed('history_links').filter((r) => r.site === 'Sikh-History.com');
  assert.ok(h.length > 100);
  assert.ok(h.every((r) => r.status === 'needs review' && /403/.test(r.checked)));
  assert.equal(L.publicView(seed('history_links')).length, 1, 'only the SikhLive.com History menu page is shown until the owner confirms');
});

test('publicView: shown rows only, the owner notes stay in the dashboard, an http stream is dropped', () => {
  const rows = [
    { id: 'a', title: 'A', section: 'Katha', url: 'https://x.org/a', credit: 'X', status: 'shown', license: 'owner to ask', checked: 'HTTP 200', checkedOn: '2026-11-26', stream: 'http://x.org/s', streamFrom: 'x' },
    { id: 'b', title: 'B', section: 'Katha', url: 'https://x.org/b', credit: 'X', status: 'hidden' },
    { id: 'c', title: 'C', section: 'Katha', url: 'https://x.org/c', credit: 'X', status: 'needs review' },
    { id: 'd', title: 'D', section: 'Katha', url: 'https://x.org/d', credit: 'X', stream: 'https://x.org/live' },
  ];
  assert.deepEqual(L.publicView(rows), [
    { id: 'a', title: 'A', section: 'Katha', url: 'https://x.org/a', credit: 'X' },
    { id: 'd', title: 'D', section: 'Katha', url: 'https://x.org/d', credit: 'X', stream: 'https://x.org/live' },
  ]);
  assert.equal(L.appView('katha_links', rows, { feat_katha: 'off' }), null, 'off: nothing');
  assert.equal(L.appView('katha_links', rows, { feat_katha: 'on' }).items.length, 2);
});

test('problems: refuses media files, a missing credit, a licence other than owner to ask, a shown dead link, duplicates', () => {
  const ok = { id: 'k-1', title: 'One', section: 'Katha', site: 'SikhLive.com', url: 'https://sikhlive.com/a.htm', credit: 'SikhLive.com', opens: 'official page', status: 'shown', license: 'owner to ask', checked: 'HTTP 200', checkedOn: '2026-11-26' };
  assert.deepEqual(L.problems([ok], 'katha_links'), []);
  const bad = (r, re) => assert.ok(L.problems([{ ...ok, ...r }], 'katha_links').some((p) => re.test(p)), String(re));
  bad({ url: 'https://sikhlive.com/a.mp3' }, /never an audio or video file/);
  bad({ credit: '' }, /no credit/);
  bad({ license: 'yes' }, /owner to ask/);
  bad({ checked: 'HTTP 404 (dead)' }, /needs review/);
  bad({ section: 'Videos' }, /not one of/);
  bad({ stream: 'https://x.org/s' }, /streamFrom/);
  assert.ok(L.problems([ok, { ...ok, id: 'k-2' }], 'katha_links').some((p) => /same link/.test(p)));
});

test('the dashboard: Play opens the official page in a new tab, an official stream plays in the bar', () => {
  for (const n of L.NAMES) assert.equal(AP.LIST_KINDS[n], 'links', n);
  const r = seed('katha_links')[0];
  const info = AP.playInfo('links', r);
  assert.equal(info.mode, 'link'); assert.equal(info.open, r.url);
  assert.equal(AP.playButton(info).label, 'Play (official player, new tab)');
  const st = AP.playInfo('links', { ...r, stream: 'https://example.org/live', streamFrom: 'x' });
  assert.equal(st.mode, 'audio'); assert.equal(st.open, r.url);
  const admin = read('backend/admin.html');
  assert.match(admin, /const CHECKABLE = new Set\([^)]*'links'/, 'Check link on every row');
  assert.match(admin, /#tbl th\.act, #tbl td\.act \{ position:sticky; right:0/, 'the Play / Check link cell stays on screen');
  for (const f of ['feat_katha', 'feat_videos']) assert.match(admin, new RegExp(`  ${f}: '`), `${f} is described on the Feature check page`);
});

test('nothing is downloaded, stored, copied or proxied', () => {
  const code = (read('backend/officiallinks.js') + read('src/officiallinks/logic.ts') + read('src/officiallinks/OfficialLinks.tsx')).replace(/^\s*\/\/.*$/gm, '');
  assert.doesNotMatch(code, /https?\.get\(|\.pipe\(|writeFile|createWriteStream|downloadAsync|expo-file-system/);
  assert.doesNotMatch(code, /isLooping|setInterval/);
});

// ---------- the server ----------
async function serverTests() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-links-'));
  const port = 6100 + Math.floor(Math.random() * 90), base = `http://localhost:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-ol' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const j = async (m, p, b, t) => {
    const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
    const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
    return { s: r.status, j: json };
  };
  try {
    for (let i = 0; i < 50; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const t = (await j('POST', '/api/admin/login', { password: 'testpw-ol' })).j.token;
    let r = await j('GET', '/api/admin/schema', null, t);
    for (const f of ['feat_katha', 'feat_videos']) {
      assert.deepEqual(r.j.configFields.find((x) => x.key === f).options, ['on', 'off']);
      assert.ok(!r.j.mvpOn.includes(f), `${f} is off by default`);
    }
    for (const n of L.NAMES) {
      const c = r.j.collections[n];
      assert.ok(c && c.adminList, `${n} is a dashboard list`);
      assert.deepEqual(c.columns, ['title', 'section', 'group', 'status', 'checked']);
      assert.equal(r.j.collectionFeature[n], L.LISTS[n].flag);
    }
    // Every switch off: the app gets nothing, at either address. The dashboard sees every row.
    for (const n of L.NAMES) {
      assert.equal((await j('GET', `/api/links/${n}`)).s, 404, `${n} off`);
      assert.equal((await j('GET', `/api/${n}`)).s, 404, `${n} off at /api/${n}`);
      r = await j('GET', `/api/admin/${n}`, null, t);
      assert.equal(r.s, 200); assert.equal(r.j.length, seed(n).length, `${n}: the starter list is copied on first start`);
    }
    r = await j('GET', '/api/content'); for (const n of L.NAMES) assert.ok(!(n in r.j), `${n} is not in /api/content`);
    const cfg = (await j('GET', '/api/admin/config', null, t)).j;
    r = await j('PUT', '/api/admin/config', { ...cfg, feat_katha: 'on', feat_videos: 'on', feat_sources: 'on' }, t); assert.equal(r.s, 200, JSON.stringify(r.j));
    r = await j('GET', '/api/links/katha_links');
    assert.equal(r.s, 200); assert.deepEqual(r.j.sections, ['Katha', 'Kirtan with katha']);
    assert.equal(r.j.items.length, seed('katha_links').length);
    assert.ok(r.j.items.every((x) => !('license' in x) && !('status' in x) && !('checked' in x)), 'owner notes stay in the dashboard');
    r = await j('GET', '/api/links/history_links'); assert.equal(r.j.items.length, 1, 'needs review rows are left out');
    r = await j('GET', '/api/links/media_links'); assert.equal(r.j.items.length, seed('media_links').length);
    assert.equal((await j('GET', '/api/links/nope')).s, 404);
    // The owner adds a row with an official stream: the app gets it.
    r = await j('POST', '/api/admin/katha_links', { title: 'Owner row', section: 'Katha', url: 'https://example.org/k', credit: 'Example', opens: 'official page', status: 'shown', stream: 'https://example.org/live', streamFrom: 'example.org, 2026-11-26' }, t);
    assert.equal(r.s, 201, JSON.stringify(r.j));
    r = await j('GET', '/api/links/katha_links'); assert.ok(r.j.items.some((x) => x.title === 'Owner row' && x.stream === 'https://example.org/live' && !('streamFrom' in x)));
    r = await j('POST', '/api/admin/katha_links', { title: 'No section', url: 'https://example.org/n', credit: 'X' }, t); assert.equal(r.s, 400, 'a section is required');
  } catch (e) { console.error(logs); throw e; } finally { srv.kill(); }
  // The seed script, on a server that already ran: adds nothing twice, never brings back a row the owner deleted.
  try {
    const run = () => execFileSync(process.execPath, [path.join(__dirname, 'scripts', 'seed-links.js')], { env: { ...process.env, DATA_DIR: dir } }).toString();
    let out = run();
    assert.match(out, /katha_links: 0 added/, out);
    const f = path.join(dir, 'katha_links.json');
    const rows = JSON.parse(fs.readFileSync(f, 'utf8'));
    fs.writeFileSync(f, JSON.stringify(rows.slice(1)));
    out = run(); assert.match(out, /katha_links: 0 added/, 'a deleted row is not added back');
    assert.equal(JSON.parse(fs.readFileSync(f, 'utf8')).length, rows.length - 1);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

(async () => {
  let n = 0;
  for (const [name, fn] of tests) { fn(); n++; console.log('ok  :', name); }
  await serverTests(); n++; console.log('ok  : the server: off by default, the dashboard lists, /api/links/:list, the owner\'s rows, the seed');
  console.log(`\n${n} official links tests passed`);
})().catch((e) => { console.error(e); process.exit(1); });
