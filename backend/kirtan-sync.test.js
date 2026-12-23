// Kirtan line timings on the server: the file check, GET /api/library/track/:id/lines, the dashboard row, and that
// paath word timings and every other route are unchanged. Run: npm run test:kirtan-sync (also part of
// `npm test --prefix backend`). Starts the server on a temporary data folder; nothing touches backend/data/.
// Test lines are placeholder words, not Gurbani (scripts/kirtan-sync/sample/kirtan-file.json).
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const K = require('./kirtanlines');
const L = require('./library');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const throwsField = (fn, field) => { try { fn(); return false; } catch (e) { return e.field === field; } };
const sample = () => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'scripts', 'kirtan-sync', 'sample', 'kirtan-file.json'), 'utf8'));

// ---------- the check ----------
const ID = 'abcdef123456';
const good = K.checkKirtanLines(sample(), ID);
ok(good.kind === 'kirtan' && good.sequence.length === 4 && good.lines.length === 3 && good.grade === 'A' && good.deployable === 'yes', 'a good file passes');
ok(!('metrics' in good) && good.sequence[0].ang === 1 && good.sequence[0].line === 3, 'the checked file keeps only known fields; ang and line come from its line');
ok(K.servable(good) && !K.servable({ ...good, grade: 'C' }) && !K.servable({ ...good, deployable: 'no' }), 'only A or B and deployable yes are served');
const bad = (why, change, field) => { const f = sample(); change(f); ok(throwsField(() => K.checkKirtanLines(f, ID), field), `refused: ${why}`); };
bad('no kind', (f) => { delete f.kind; }, 'kind');
bad('another id', (f) => { f.id = 'ffffffffffff'; }, 'id');
bad('grade D', (f) => { f.grade = 'D'; }, 'grade');
bad('deployable true (must be yes or no)', (f) => { f.deployable = true; }, 'deployable');
bad('no lines', (f) => { f.lines = []; }, 'lines');
bad('a line without Gurmukhi', (f) => { f.lines[0].gur = ' '; }, 'lines');
bad('a line id twice', (f) => { f.lines[1].id = f.lines[0].id; }, 'lines');
bad('an occurrence of an unknown line', (f) => { f.sequence[0].line_id = 1; }, 'sequence');
bad('an occurrence that ends before it starts', (f) => { f.sequence[0].end = 9; }, 'sequence');
bad('occurrences out of time order', (f) => { f.sequence[2].start = 12; }, 'sequence');
bad('no occurrences', (f) => { f.sequence = []; }, 'sequence');
bad('avg_conf not a number', (f) => { f.avg_conf = '-0.4'; }, 'avg_conf');
ok(!K.isKirtanFile({ id: ID, sequence: [] }) && K.isKirtanFile(sample()), 'paath files have no kind and are not kirtan files');
ok(K.kirtanSummary(good).occurrences === 4 && K.kirtanSummary(good).served === true, 'dashboard summary');

// ---------- the server ----------
const enc = (s) => s.split('/').map(encodeURIComponent).join('/');
const url = (p) => `https://sikhlive.com/${enc(p)}`;
const track = (p, extra = {}) => L.cleanTrack({ id: L.trackId(url(p)), heading: 'Kirtan and Shabads', artist: 'Test Singh', album: 'A', title: 'T', url: url(p), page: '', credit: 'Source: SikhLive.com', license: 'Written permission (test)', approved: true, ...extra });
const TRACKS = [track('Kirtan/T/1.mp3'), track('Kirtan/T/2.mp3'), track('Kirtan/T/3.mp3'), track('Paath Sahib/P/4.mp3', { heading: 'Nitnem and Paths' })];
const [k1, k2, k3, p1] = TRACKS.map((t) => t.id);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-kirtan-'));
const wdir = path.join(dir, 'wordsync');
fs.mkdirSync(wdir);
fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify(L.makeLibrary(TRACKS)));
const kfile = (id, extra = {}) => fs.writeFileSync(path.join(wdir, id + '.json'), JSON.stringify({ ...sample(), id, ...extra }));
kfile(k1);
kfile(k2, { grade: 'C', deployable: 'no' });
const w = (x, start, end) => ({ w: x, start, end, conf: -0.4, sung: true });
const paath = { id: p1, bani_or_shabad: 'Test bani', method: 'paath', avg_conf: -0.5, sequence: [{ ang: 1, line: 1, words: [w('aa', 1, 2), w('bb', 2, 3)] }] };
fs.writeFileSync(path.join(wdir, p1 + '.json'), JSON.stringify(paath));

const port = pickPort(4900, 90);
const base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, body, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const wait = () => new Promise((r) => setTimeout(r, 30)); // file times must differ for the server to reload

(async () => {
  for (let i = 0; i < 400; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }
  let r = await j('POST', '/api/admin/login', { password: 'testpw' }); const t = r.j.token;
  // The Library is on by default since 20 Dec: these checks are about the Kirtan library alone, so it is switched off.
  r = await j('GET', '/api/admin/config', null, t); const cfg0 = { ...r.j, feat_library: 'off' };
  await j('PUT', '/api/admin/config', cfg0, t);
  r = await j('GET', `/api/library/track/${k1}/lines`);
  ok(r.s === 200, 'the Kirtan library is on by default: its karaoke lines are served while the Library is off');
  // Next Ragi with only the Kirtan library on: one kirtan track, the kirtan ragi list and a ragi's kirtan tracks.
  const H = encodeURIComponent('Kirtan and Shabads');
  r = await j('GET', `/api/library/track/${k1}`); ok(r.s === 200 && r.j.artistId && r.j.heading === 'Kirtan and Shabads', 'Kirtan library on: a kirtan track is served for Next Ragi');
  r = await j('GET', `/api/library/track/${p1}`); ok(r.s === 404, 'but not a track of another heading');
  r = await j('GET', `/api/library/artists?heading=${H}`); ok(r.s === 200 && r.j.artists.length === 1, 'the kirtan ragi list');
  r = await j('GET', `/api/library/tracks?heading=${H}&artist=${r.j.artists[0].id}`); ok(r.s === 200 && r.j.total === 3, "a ragi's kirtan tracks");
  r = await j('GET', '/api/library/artists?heading=Nitnem%20and%20Paths'); ok(r.s === 404, 'no other heading');
  r = await j('GET', '/api/library/tracks'); ok(r.s === 404, 'no whole-library list');
  r = await j('GET', `/api/library/tracks?heading=${H}&q=te`); ok(r.s === 404, 'no search');
  r = await j('GET', '/api/library/headings'); ok(r.s === 404, 'no headings');
  await j('PUT', '/api/admin/config', { ...cfg0, feat_kirtan_library: 'off' }, t);
  r = await j('GET', `/api/library/track/${k1}/lines`);
  ok(r.s === 404, 'the Library and the Kirtan library both off: no lines');
  r = await j('GET', `/api/library/track/${k1}`); ok(r.s === 404, 'both off: no track for Next Ragi either');
  await j('PUT', '/api/admin/config', { ...cfg0, feat_kirtan_library: 'off', feat_library: 'on' }, t);

  r = await j('GET', `/api/library/track/${k1}/lines`);
  ok(r.s === 200 && r.j.kind === 'kirtan' && r.j.sequence.length === 4 && r.j.lines[0].gur && !('metrics' in r.j), 'an A file is served on /lines');
  const lr = await fetch(`${base}/api/library/track/${k1}/lines`); ok(/max-age=60/.test(lr.headers.get('cache-control') || '') && lr.headers.get('etag'), 'lines are cacheable'); await lr.arrayBuffer();
  r = await j('GET', `/api/library/track/${k1}/words`); ok(r.s === 200 && r.j.none === true && !r.j.sequence, 'a kirtan line file is never served as word timings');
  r = await j('GET', `/api/library/track/${k2}/lines`); ok(r.s === 200 && r.j.none === true && !r.j.lines, 'a grade C file is not served');
  r = await j('GET', `/api/library/track/${k3}/lines`); ok(r.s === 200 && r.j.none === true, 'no file: 200 with none');
  r = await j('GET', `/api/library/track/${p1}/lines`); ok(r.s === 200 && r.j.none === true, 'a paath word file is not served as lines');
  r = await j('GET', `/api/library/track/${p1}/words`); ok(r.s === 200 && r.j.sequence[0].words.length === 2, 'paath word timings are served as before');
  // The Library's own lists say which tracks have karaoke, by the same rules as /lines and /words (Sing karaoke button).
  r = await j('GET', '/api/library/tracks');
  const kOf = (id) => (r.j.tracks.find((x) => x.id === id) || {}).karaoke;
  ok(kOf(k1) === 'lines' && kOf(k2) === undefined && kOf(k3) === undefined && kOf(p1) === 'words', 'track lists mark karaoke: A lines, words; not grade C, not none');
  r = await j('GET', `/api/library/track/${k1}`); ok(r.j.karaoke === 'lines', 'one track carries its karaoke kind too');
  r = await j('GET', `/api/library/track/${k3}`); ok(r.s === 200 && !('karaoke' in r.j), 'a track without timings has no karaoke field');
  r = await j('GET', '/api/library/track/nope/lines'); ok(r.s === 404, 'unknown track: 404');
  r = await j('GET', `/api/library/track/${k1}/lines/x`); ok(r.s === 404, 'longer paths are 404');

  await wait(); kfile(k1, { deployable: 'no' });
  // A known track whose lines are not served answers 200 { id, none: true } (server.js header), never the lines.
  const none = (x) => x.s === 200 && x.j && x.j.none === true && !('sequence' in x.j);
  r = await j('GET', `/api/library/track/${k1}/lines`); ok(none(r), 'deployable no is not served, even if the file is changed by hand');
  await wait(); kfile(k1, { sequence: [{ line_id: 5, start: 1, end: 2, conf: -1 }] });
  r = await j('GET', `/api/library/track/${k1}/lines`); ok(none(r) && /not loaded/.test(logs), 'a bad file is refused and logged, never served');
  await wait(); kfile(k1);
  r = await j('GET', `/api/library/track/${k1}/lines`); ok(r.s === 200, 'a fixed file is served again');

  r = await j('GET', '/api/admin/library', null, t);
  const row = (id) => r.j.words.find((x) => x.id === id);
  ok(row(k1).kind === 'kirtan' && row(k1).grade === 'A' && row(k1).served && row(k1).occurrences === 4, 'dashboard lists the kirtan file with its grade');
  ok(row(k2).kind === 'kirtan' && !row(k2).served, 'dashboard shows a C file as not shown in the app');
  ok(row(p1).words === 2 && !row(p1).kind, 'dashboard paath row unchanged');
  await j('PUT', '/api/admin/library', { kind: 'words', name: k1, value: false }, t);
  r = await j('GET', `/api/library/track/${k1}/lines`); ok(none(r), 'the dashboard switch hides the lines too');
  r = await j('GET', `/api/library/track/${k1}`); ok(!('karaoke' in r.j), 'hidden lines: no Sing karaoke either');
  await j('PUT', '/api/admin/library', { kind: 'words', name: k1, value: null }, t);
  r = await j('GET', `/api/library/track/${k1}/lines`); ok(r.s === 200, 'and shows them again');
  r = await j('GET', '/api/library/bani/2/tracks'); ok(r.s === 200 && Array.isArray(r.j) && r.j.length === 0, 'kirtan files never appear in the reader audio bar');

  srv.kill();
  fs.rmSync(dir, { recursive: true, force: true });
  if (fail) { console.error(logs); process.exit(1); }
  console.log('\nkirtan-sync backend tests passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
