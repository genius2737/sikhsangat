// Even volume on the server and the PC scripts: the loudness file check, GET /api/loudness and /api/loudness/:id, the
// ffmpeg summary parser, the target rule and the report counts. Run: node backend/loudness.test.js (part of `npm test`).
// Starts the server on a temporary data folder; nothing touches backend/data/ or the live data folder.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const Ld = require('./loudness');
const M = require('../scripts/loudness/measure.cjs');
const C = require('../scripts/loudness/collect.cjs');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const throws = (fn) => { try { fn(); return false; } catch { return true; } };

// ---------- the file check ----------
const A = 'aaaaaaaaaaaa', B = 'bbbbbbbbbbbb';
const file = (extra = {}) => ({ format: 'sangat-saathi-loudness-1', collectedAt: 'x', target: -20, counts: { measured: 2 }, tracks: { [A]: { lufs: -12.3, peak: 1.2 }, [B]: { lufs: -24, peak: null } }, ...extra });
const c = Ld.check(file());
ok(c.target === -20 && c.tracks[A].lufs === -12.3 && c.tracks[B].peak === null && c.dropped === 0, 'a good file passes');
ok(throws(() => Ld.check({ ...file(), format: 'other' })), 'another format is refused');
ok(throws(() => Ld.check(file({ target: 3 }))) && throws(() => Ld.check(file({ target: 'x' }))) && throws(() => Ld.check(file({ target: -45 }))), 'a target outside -30 to -10 LUFS is refused');
const d = Ld.check(file({ tracks: { [A]: { lufs: -12 }, 'not-an-id': { lufs: -12 }, [B]: { lufs: 'loud' }, cccccccccccc: { lufs: -80 } } }));
ok(Object.keys(d.tracks).length === 1 && d.dropped === 3, 'bad rows are dropped, never served');

// ---------- the ffmpeg summary parser (the real format, ffmpeg 9) ----------
const sample = `size=N/A time=00:06:10.00 bitrate=N/A speed= 300x\n[Parsed_ebur128_0 @ 000001] Summary:\n\n  Integrated loudness:\n    I:         -10.0 LUFS\n    Threshold: -20.0 LUFS\n\n  Loudness range:\n    LRA:         2.8 LU\n    Threshold: -30.1 LUFS\n    LRA low:   -11.5 LUFS\n    LRA high:   -8.7 LUFS\n\n  True peak:\n    Peak:        2.6 dBFS\nsize=N/A time=00:12:33.02 bitrate=N/A speed= 325x elapsed=0:00:02.31\n`;
const p = M.parseSummary(sample);
ok(p.found && p.lufs === -10 && p.lra === 2.8 && p.peak === 2.6 && Math.abs(p.seconds - 753.02) < 0.01, 'reads loudness, range, true peak and length');
ok(M.classify(p) === 'measured', 'measured');
ok(M.classify(M.parseSummary(sample.replace('-10.0 LUFS', '-70.0 LUFS'))) === 'silent', 'digital silence (-70) is "silent"');
ok(M.classify(M.parseSummary('nothing here')) === 'no-loudness', 'no summary: no loudness');
ok(M.parseSummary(sample.replace('2.6 dBFS', '-inf dBFS')).peak === -Infinity, 'a -inf peak is read');

// ---------- the target rule and the report ----------
ok(C.chooseTarget([-10, -11, -12, -13, -14, -15, -16, -17, -18, -19, -20]) === -19, 'target: the 10th percentile, rounded down to 0.5 LU');
ok(C.chooseTarget([-30, -31, -32, -33]) === C.FLOOR, `target never below ${C.FLOOR} LUFS`);
ok(C.chooseTarget([]) === null, 'no numbers, no target');
const tracks = [
  { id: A, heading: 'Kirtan and Shabads', title: 'Loud', approved: true },
  { id: B, heading: 'Katha and Vichar', title: 'Quiet', approved: true },
  { id: 'cccccccccccc', heading: 'Kirtan and Shabads', title: 'Not yet', approved: true },
  { id: 'dddddddddddd', heading: 'Sikh Songs', title: 'Not approved', approved: false },
];
const results = [{ id: A, result: 'measured', lufs: -9, peak: 1 }, { id: B, result: 'measured', lufs: -26, peak: -3 }];
const s = C.summarise(tracks, results);
ok(s.measured.length === 2 && s.missing.length === 1 && s.notApproved === 1, 'counts: measured, not measured yet, not approved');
ok(s.target === C.FLOOR && s.tooQuiet.length === 1 && s.tooQuiet[0].t.id === B && s.turnedDown.length === 1, 'the quiet one is listed as too quiet to reach the target');
const out = C.fileFor(s);
ok(out.format === 'sangat-saathi-loudness-1' && Object.keys(out.tracks).length === 2 && !JSON.stringify(out).includes('http'), 'the file holds numbers only, no links');
ok(!throws(() => Ld.check(out)), 'and the server accepts it');
const rep = C.report(s, 'T');
ok(/Not measured yet\*\* \| \*\*1\*\*/.test(rep) && rep.includes(B), 'the report states what is not measured and lists the quiet track');
const s2 = C.summarise(tracks, results, new Set(['cccccccccccc']));
ok(s2.missing.length === 0 && s2.failed.length === 1 && /Failed \(the run gave up/.test(C.report(s2, 'T')), 'a recording the run gave up on is counted as failed, not as not measured yet');

// ---------- the server ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-loud-'));
fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify({ feat_library: 'on' }));
const port = pickPort(4900, 90);
const base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (x) => logs += x); srv.stderr.on('data', (x) => logs += x);
const get = async (u) => { const r = await fetch(base + u); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const wait = () => new Promise((r) => setTimeout(r, 40));

(async () => {
  for (let i = 0; i < 400; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }
  let r = await get('/api/loudness');
  ok(r.s === 404, 'no file yet: 404');
  fs.writeFileSync(path.join(dir, 'loudness.json'), JSON.stringify(file()));
  r = await get('/api/loudness');
  ok(r.s === 200 && r.j.target === -20 && r.j.served === 2, 'summary: target and how many are served');
  r = await get(`/api/loudness/${A}`);
  ok(r.s === 200 && r.j.lufs === -12.3 && r.j.target === -20 && r.j.id === A, 'one recording: its loudness and the target');
  r = await get('/api/loudness/cccccccccccc'); ok(r.s === 404, 'not measured: 404');
  r = await get('/api/loudness/..%2Fconfig'); ok(r.s === 404, 'a bad id: 404');
  await wait();
  fs.writeFileSync(path.join(dir, 'loudness.json'), JSON.stringify(file({ target: -18 })));
  r = await get(`/api/loudness/${A}`); ok(r.j.target === -18, 'a new file is picked up without a restart');
  await wait();
  fs.writeFileSync(path.join(dir, 'loudness.json'), '{broken');
  r = await get('/api/loudness'); ok(r.s === 404, 'a broken file serves nothing (logged), the server keeps running');
  await wait();
  fs.writeFileSync(path.join(dir, 'loudness.json'), JSON.stringify(file()));
  fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify({ feat_library: 'off', feat_kirtan_library: 'off' }));
  r = await get(`/api/loudness/${A}`); ok(r.s === 404, 'Library and Kirtan library both off: nothing served');
  fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify({ feat_library: 'off', feat_kirtan_library: 'on' }));
  r = await get(`/api/loudness/${A}`); ok(r.s === 200, 'Kirtan library on: served (its tracks are Library tracks)');

  srv.kill();
  fs.rmSync(dir, { recursive: true, force: true });
  if (fail) { console.error(logs); process.exit(1); }
  console.log('\nloudness tests passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
