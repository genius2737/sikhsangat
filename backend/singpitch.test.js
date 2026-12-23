// Tune guide on the server (feat_sing_guide): the file check and GET /api/library/track/:id/pitch. Run:
// npm run test:sing-guide (also part of `npm test --prefix backend`). Starts the server on a temporary data folder;
// nothing touches backend/data/. The notes below are made-up numbers, not a measured recording.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const P = require('./singpitch');
const L = require('./library');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const throwsField = (fn, field) => { try { fn(); return false; } catch (e) { return e.field === field; } };
const sampleLines = () => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'scripts', 'kirtan-sync', 'sample', 'kirtan-file.json'), 'utf8'));
const seg = (line_id, start, end, note = 600) => ({ line_id, start, end, p: Array.from({ length: Math.ceil((end - start) * 10) }, (_, i) => (i % 7 === 6 ? 0 : note)) });
const tune = (id, extra = {}) => ({
  id, kind: 'sing-pitch', version: 1, method: 'test', step: 0.1, duration: 60, voiced_in_lines: 0.86, deployable: 'yes',
  sa_guess: { pc: 0, name: 'C', share: 0.4, note: 'guess: set Sa by ear' },
  segments: [seg(900104, 10, 14), seg(900104, 15, 19), seg(900105, 19.5, 24, 620), seg(900102, 40, 45, 590)], ...extra,
});

// ---------- the check ----------
const ID = 'abcdef123456';
const good = P.checkPitch(tune(ID), ID);
ok(good.kind === 'sing-pitch' && good.segments.length === 4 && good.segments[0].p.length === 40 && P.servablePitch(good), 'a good file passes');
ok(!('method' in good) && good.sa_guess.name === 'C', 'only known fields are kept');
ok(!P.servablePitch({ ...good, deployable: 'no' }), 'a file marked not usable is not served');
const bad = (why, change, field) => { const f = tune(ID); change(f); ok(throwsField(() => P.checkPitch(f, ID), field), `refused: ${why}`); };
bad('another kind', (f) => { f.kind = 'kirtan'; }, 'kind');
bad('another id', (f) => { f.id = 'ffffffffffff'; }, 'id');
bad('version 2', (f) => { f.version = 2; }, 'version');
bad('another step', (f) => { f.step = 0.05; }, 'step');
bad('no segments', (f) => { f.segments = []; }, 'segments');
bad('a note out of range', (f) => { f.segments[0].p[3] = 1300; }, 'segments');
bad('a note that is not a whole number', (f) => { f.segments[0].p[3] = 600.5; }, 'segments');
bad('segments out of time order', (f) => { f.segments[2].start = 11; }, 'segments');
bad('a segment that ends before it starts', (f) => { f.segments[0].end = 9; }, 'segments');
bad('too many points in one segment', (f) => { f.segments[0].p = Array(P.LIMITS.points + 1).fill(600); }, 'segments');
{
  const long = tune(ID); // a long alaap line, 65 s, is still a good file
  long.segments[0].p = Array(650).fill(600);
  let passed = true; try { P.checkPitch(long, ID); } catch { passed = false; }
  ok(passed, 'a line over a minute long passes');
}
const odd = P.checkPitch(tune(ID, { sa_guess: { pc: 14, name: 'X' } }), ID);
ok(!('sa_guess' in odd), 'a broken Sa guess is dropped, not served');

// ---------- the server ----------
const enc = (s) => s.split('/').map(encodeURIComponent).join('/');
const url = (p) => `https://sikhlive.com/${enc(p)}`;
const track = (p) => L.cleanTrack({ id: L.trackId(url(p)), heading: 'Kirtan and Shabads', artist: 'Test Singh', album: 'A', title: 'T', url: url(p), page: '', credit: 'Source: SikhLive.com', license: 'Written permission (test)', approved: true });
const TRACKS = [track('Kirtan/T/1.mp3'), track('Kirtan/T/2.mp3'), track('Kirtan/T/3.mp3')];
const [k1, k2, k3] = TRACKS.map((t) => t.id);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-singpitch-'));
fs.mkdirSync(path.join(dir, 'wordsync'));
fs.mkdirSync(path.join(dir, 'singpitch'));
fs.mkdirSync(path.join(dir, 'singbacking'));
fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify(L.makeLibrary(TRACKS)));
const lines = (id, extra = {}) => fs.writeFileSync(path.join(dir, 'wordsync', id + '.json'), JSON.stringify({ ...sampleLines(), id, ...extra }));
const pitch = (id, extra = {}) => fs.writeFileSync(path.join(dir, 'singpitch', id + '.json'), JSON.stringify(tune(id, extra)));
lines(k1); pitch(k1);
lines(k2, { grade: 'C', deployable: 'no' }); pitch(k2); // lines not served: no tune either
pitch(k3); // a tune file without any lines

const port = pickPort(4900, 90);
const base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, body, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const wait = () => new Promise((r) => setTimeout(r, 30)); // file times must differ for the server to reload

(async () => {
  for (let i = 0; i < 400; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }
  let r = await j('POST', '/api/admin/login', { password: 'testpw' }); const t = r.j.token;
  r = await j('GET', '/api/admin/config', null, t);
  ok(r.j.feat_sing_guide === 'on' && r.j.feat_sing_turns === 'on', 'both switches start on (owner request, 19 Dec 2026)');
  const cfg0 = { ...r.j, feat_sing_guide: 'off', feat_sing_turns: 'off', feat_library: 'off' }; // the Library is on by default since 20 Dec; these checks are about the Kirtan library alone
  await j('PUT', '/api/admin/config', cfg0, t);
  r = await j('GET', `/api/library/track/${k1}/pitch`);
  ok(r.s === 200 && r.j.none === true && !r.j.segments, 'switch off: no tune, even with a good file');
  await j('PUT', '/api/admin/config', { ...cfg0, feat_sing_guide: 'on' }, t);
  r = await j('GET', `/api/library/track/${k1}/pitch`);
  ok(r.s === 200 && r.j.kind === 'sing-pitch' && r.j.segments.length === 4 && r.j.segments[2].p[0] === 620, 'switch on: the tune is served with the Kirtan library alone');
  const pr = await fetch(`${base}/api/library/track/${k1}/pitch`); ok(/max-age=60/.test(pr.headers.get('cache-control') || '') && pr.headers.get('etag'), 'the tune is cacheable like the lines'); await pr.arrayBuffer();
  r = await j('GET', `/api/library/track/${k2}/pitch`); ok(r.s === 200 && r.j.none === true, 'lines graded C: no tune');
  r = await j('GET', `/api/library/track/${k3}/pitch`); ok(r.s === 200 && r.j.none === true, 'no lines at all: no tune');
  r = await j('GET', '/api/library/track/nope/pitch'); ok(r.s === 404, 'unknown track: 404');
  r = await j('GET', `/api/library/track/${k1}/pitch/x`); ok(r.s === 404, 'longer paths are 404');

  await wait(); pitch(k1, { deployable: 'no' });
  r = await j('GET', `/api/library/track/${k1}/pitch`); ok(r.s === 200 && r.j.none === true, 'a file marked not usable is not served');
  await wait(); pitch(k1, { segments: [{ line_id: 900104, start: 1, end: 2, p: [5000] }] });
  r = await j('GET', `/api/library/track/${k1}/pitch`); ok(r.s === 200 && r.j.none === true && /singpitch.*not loaded/.test(logs), 'a bad file is refused and logged');
  await wait(); pitch(k1);
  r = await j('GET', `/api/library/track/${k1}/pitch`); ok(r.j.kind === 'sing-pitch', 'a fixed file is served again');

  await j('PUT', '/api/admin/library', { kind: 'words', name: k1, value: false }, t);
  r = await j('GET', `/api/library/track/${k1}/pitch`); ok(r.j.none === true, 'lines hidden in the dashboard: the tune is hidden too');
  await j('PUT', '/api/admin/library', { kind: 'words', name: k1, value: null }, t);
  r = await j('POST', '/api/admin/kirtan-removed/delete', { ids: [`library:${k1}`] }, t);
  r = await j('GET', `/api/library/track/${k1}/pitch`); ok(r.s === 404, 'a track deleted in the dashboard gets no tune');
  await j('POST', '/api/admin/kirtan-removed/restore', { ids: [`library:${k1}`] }, t);
  r = await j('GET', `/api/library/track/${k1}/pitch`); ok(r.j.kind === 'sing-pitch', 'restored: the tune comes back');

  // Music only (feat_sing_backing): the backing track is served with byte ranges, for the same tracks as the lines.
  fs.writeFileSync(path.join(dir, 'singbacking', k1 + '.m4a'), Buffer.alloc(1000, 7));
  fs.writeFileSync(path.join(dir, 'singbacking', k2 + '.m4a'), Buffer.alloc(10, 7));
  let br = await fetch(`${base}/api/library/track/${k1}/backing`);
  ok(br.status === 200 && br.headers.get('content-type') === 'audio/mp4' && (await br.arrayBuffer()).byteLength === 1000, 'the music-only track is served');
  br = await fetch(`${base}/api/library/track/${k1}/backing`, { headers: { Range: 'bytes=10-19' } });
  ok(br.status === 206 && (await br.arrayBuffer()).byteLength === 10, 'with byte ranges, so the player can seek');
  br = await fetch(`${base}/api/library/track/${k1}/backing`, { method: 'HEAD' });
  ok(br.status === 200, 'HEAD answers too (the app asks with HEAD whether there is one)'); await br.arrayBuffer().catch(() => {});
  br = await fetch(`${base}/api/library/track/${k2}/backing`); ok(br.status === 404, 'lines not served: no music-only track'); await br.arrayBuffer();
  br = await fetch(`${base}/api/library/track/${k3}/backing`); ok(br.status === 404, 'no file: 404'); await br.arrayBuffer();
  await j('PUT', '/api/admin/config', { ...cfg0, feat_sing_guide: 'on', feat_sing_backing: 'off' }, t);
  br = await fetch(`${base}/api/library/track/${k1}/backing`); ok(br.status === 404, 'switch off: no music-only track'); await br.arrayBuffer();
  await j('PUT', '/api/admin/config', { ...cfg0, feat_sing_guide: 'on', feat_sing_backing: 'on' }, t);

  // Sing Kirtan: the Kirtan library list marks the karaoke recordings whose tune guide the app can load.
  r = await j('GET', '/api/kirtan-library?karaoke=1&limit=50');
  const e1 = (r.j.items || []).find((e) => e.trackId === k1);
  ok(r.s === 200 && e1 && e1.tune === true && r.j.tune === 1, 'the list marks the recording with a tune guide, and counts it');
  ok(e1 && e1.backing === true && r.j.backing === 1, 'and its music-only track, so Music only is promised only when one exists');
  ok(!(r.j.items || []).some((e) => e.trackId !== k1 && e.tune), 'no mark without servable lines and a usable tune file');
  r = await j('GET', '/api/kirtan-library?karaoke=1&tune=1&limit=50');
  ok(r.s === 200 && r.j.total === 1 && r.j.items[0].trackId === k1, 'With tune guide lists only that recording');
  r = await j('GET', '/api/kirtan-library?tune=2'); ok(r.s === 400 && r.j.field === 'tune', 'a bad tune value is refused');
  await j('PUT', '/api/admin/config', { ...cfg0, feat_sing_guide: 'off' }, t);
  r = await j('GET', '/api/kirtan-library?karaoke=1&limit=50');
  ok(r.j.tune === 0 && !(r.j.items || []).some((e) => e.tune), 'tune guide switched off: no marks');
  await j('PUT', '/api/admin/config', { ...cfg0, feat_sing_guide: 'on' }, t);
  await j('PUT', '/api/admin/config', { ...cfg0, feat_sing_guide: 'on', feat_kirtan_library: 'off' }, t);
  r = await j('GET', `/api/library/track/${k1}/pitch`); ok(r.s === 404, 'the Library and the Kirtan library both off: no tune');

  srv.kill();
  fs.rmSync(dir, { recursive: true, force: true });
  if (fail) { console.error(logs); process.exit(1); }
  console.log('\nsing-guide backend tests passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
