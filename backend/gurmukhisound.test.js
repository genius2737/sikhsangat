// Gurmukhi sound (backend/gurmukhisound.js): off by default, sign-in on the admin routes, upload checks, approve flow, CSV.
// Run: node gurmukhisound.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const G = require('./gurmukhisound');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

{
  ok(G.ITEMS.length > 500 && new Set(G.ITEMS.map((i) => i.key)).size === G.ITEMS.length, 'the item list has unique keys');
  ok(['letter', 'vowel', 'cell', 'word'].every((k) => G.ITEMS.some((i) => i.kind === k)), 'letters, signs, cells and words are all listed');
  ok(G.ITEMS.every((i) => /^[a-z0-9_-]+$/.test(i.key) && i.text && i.review === 'needs review'), 'keys are plain ascii; every item says it needs a native check');
  ok(G.sniff(Buffer.from('ID3\x03\x00\x00\x00\x00\x00\x00\x00\x00', 'latin1')).ext === 'mp3', 'sniff: mp3');
  ok(G.sniff(Buffer.from('RIFF\x00\x00\x00\x00WAVEfmt ', 'latin1')).ext === 'wav', 'sniff: wav');
  ok(G.sniff(Buffer.from('<html><body>hello world</body>')) === null && G.sniff(Buffer.from('GIF89a......')) === null, 'sniff: text and images are refused');
  const csv = G.missingCsv({ l01: { status: 'approved' }, l02: { status: 'pending' } });
  ok(!csv.includes('\nl01,') && csv.includes('\nl02,letter,') && csv.includes('pending') && csv.includes('no recording'), 'csv: approved items left out, pending ones marked');
  ok(csv.startsWith('﻿key,kind,gurmukhi'), 'csv: has a header (and a mark so spreadsheets read Gurmukhi)');
}

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-gsound-'));
const port = pickPort(6000, 90), base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-gsound' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t, raw) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}), ...(raw || {}) }, body: b ? JSON.stringify(b) : undefined });
  const buf = Buffer.from(await r.arrayBuffer()); let json = {}; try { json = JSON.parse(buf.toString()); } catch {}
  return { s: r.status, j: json, buf, h: r.headers };
};
const mp3 = Buffer.concat([Buffer.from('ID3\x03\x00\x00\x00\x00\x00\x00', 'latin1'), Buffer.alloc(2000, 7)]);
const upload = { audio: mp3.toString('base64'), speaker: 'owner', licence: 'recorded by me, my own voice' };

(async () => {
  for (let i = 0; i < 50; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const t = (await j('POST', '/api/admin/login', { password: 'testpw-gsound' })).j.token;
  let r = await j('GET', '/api/content');
  ok(r.j.config.feat_gurmukhi_sound === 'on', 'feat_gurmukhi_sound is on by default (owner request, 19 Dec 2026)');
  r = await j('GET', '/api/admin/schema', null, t);
  ok(r.j.configFields.some((f) => f.key === 'feat_gurmukhi_sound' && f.options.join() === 'on,off') && r.j.mvpOn.includes('feat_gurmukhi_sound'), 'the switch is listed for /admin and is on by default');
  await j('PUT', '/api/admin/config', { feat_gurmukhi_sound: 'off' }, t);
  r = await j('GET', '/api/gurmukhi-sound'); ok(r.s === 404, 'while off, the public list answers 404');
  r = await j('GET', '/api/admin/gurmukhi-sound'); ok(r.s === 401, 'the admin list needs sign-in');
  r = await j('PUT', '/api/admin/gurmukhi-sound/l01', upload); ok(r.s === 401, 'uploading needs sign-in');
  r = await j('GET', '/api/admin/gurmukhi-sound/missing.csv'); ok(r.s === 401, 'the CSV needs sign-in');

  r = await j('GET', '/api/admin/gurmukhi-sound', null, t);
  ok(r.s === 200 && r.j.on === false && r.j.counts.none === r.j.counts.total && r.j.counts.total === G.ITEMS.length, 'admin list: every item has no recording yet');
  r = await j('PUT', '/api/admin/gurmukhi-sound/nope', upload, t); ok(r.s === 404, 'an unknown item is refused');
  r = await j('PUT', '/api/admin/gurmukhi-sound/l01', { ...upload, licence: '' }, t); ok(r.s === 400 && r.j.field === 'licence', 'a licence note is required');
  r = await j('PUT', '/api/admin/gurmukhi-sound/l01', { ...upload, speaker: '' }, t); ok(r.s === 400 && r.j.field === 'speaker', 'a speaker is required');
  r = await j('PUT', '/api/admin/gurmukhi-sound/l01', { ...upload, audio: Buffer.from('<html>not audio at all</html>').toString('base64') }, t);
  ok(r.s === 400 && r.j.field === 'audio', 'a file that is not audio is refused');
  r = await j('PUT', '/api/admin/gurmukhi-sound/l01', { ...upload, audio: 'not base64!!' }, t); ok(r.s === 400 && r.j.field === 'audio', 'bad base64 is refused');
  r = await j('PUT', '/api/admin/gurmukhi-sound/l01', { ...upload, audio: Buffer.concat([mp3, Buffer.alloc(G.MAX_AUDIO)]).toString('base64') }, t);
  ok(r.s === 400 || r.s === 413, 'a clip over the size limit is refused');

  r = await j('PUT', '/api/admin/gurmukhi-sound/l01', upload, t); ok(r.s === 200 && r.j.status === 'pending', 'an upload is saved as pending');
  await j('PUT', '/api/admin/config', { feat_gurmukhi_sound: 'on' }, t);
  r = await j('GET', '/api/gurmukhi-sound');
  ok(r.s === 200 && r.j.on === true && !('l01' in r.j.clips), 'switch on: a pending clip is not sent to the app');
  r = await j('GET', '/api/gurmukhi-sound/file/l01'); ok(r.s === 404, 'a pending clip file is not served publicly');
  r = await j('GET', '/api/admin/gurmukhi-sound/file/l01', null, t); ok(r.s === 200 && r.buf.equals(mp3) && r.h.get('content-type') === 'audio/mpeg', 'the dashboard can play a pending clip');
  r = await j('POST', '/api/admin/gurmukhi-sound/l01/approve', { approved: true }, t); ok(r.s === 200 && r.j.status === 'approved', 'approve works');
  r = await j('POST', '/api/admin/gurmukhi-sound/l02/approve', { approved: true }, t); ok(r.s === 400, 'approving an item with no recording is refused');
  r = await j('GET', '/api/gurmukhi-sound');
  ok(r.j.clips.l01 && /^\/api\/gurmukhi-sound\/file\/l01\?v=/.test(r.j.clips.l01.url) && !JSON.stringify(r.j).includes('licence') && !JSON.stringify(r.j).includes('my own voice'), 'the app gets the address and speaker only, never the licence note');
  r = await j('GET', '/api/gurmukhi-sound/file/l01');
  ok(r.s === 200 && r.buf.equals(mp3) && r.h.get('cache-control').includes('max-age'), 'an approved clip is served');
  r = await j('GET', '/api/gurmukhi-sound/file/l01', null, null, { Range: 'bytes=0-9' });
  ok(r.s === 206 && r.buf.length === 10, 'a Range request is answered');
  r = await j('GET', '/api/gurmukhi-sound/file/..%2Findex', null); ok(r.s === 404, 'a path trick finds nothing');
  r = await j('GET', '/api/admin/gurmukhi-sound/missing.csv', null, t);
  ok(r.s === 200 && !r.buf.toString().includes('\nl01,') && r.buf.toString().includes('\nl02,'), 'the CSV lists items without an approved recording');
  r = await j('GET', '/api/admin/gurmukhi-sound', null, t); ok(r.j.counts.approved === 1 && r.j.on === true, 'counts follow');
  r = await j('POST', '/api/admin/gurmukhi-sound/l01/approve', { approved: false }, t);
  r = await j('GET', '/api/gurmukhi-sound'); ok(!('l01' in r.j.clips), 'un-approving hides it from the app again');
  r = await j('DELETE', '/api/admin/gurmukhi-sound/l01', null, t); ok(r.s === 200, 'a clip can be taken out');
  ok(fs.readdirSync(path.join(dir, 'gurmukhi-sound')).some((f) => f.startsWith('l01-')), 'the audio file is kept in the folder');
  r = await j('GET', '/api/admin/gurmukhi-sound', null, t); ok(r.j.counts.none === r.j.counts.total, 'back to no recordings');

  srv.kill();
  if (fail) { console.error(logs); process.exit(1); }
  console.log('gurmukhi sound: all checks passed');
})().catch((e) => { console.error(e, logs); srv.kill(); process.exit(1); });
