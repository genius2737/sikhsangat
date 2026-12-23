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
  for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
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

  // An approved clip whose audio file is lost (an index restored without its files): no dead Hear button in the app.
  await j('PUT', '/api/admin/gurmukhi-sound/l05', upload, t);
  await j('POST', '/api/admin/gurmukhi-sound/l05/approve', { approved: true }, t);
  r = await j('GET', '/api/gurmukhi-sound'); ok(r.j.clips.l05, 'an approved clip with its file is listed');
  const l05 = JSON.parse(fs.readFileSync(path.join(dir, 'gurmukhi-sound', 'index.json'), 'utf8')).clips.l05.file;
  fs.renameSync(path.join(dir, 'gurmukhi-sound', l05), path.join(dir, 'gurmukhi-sound', l05 + '.lost'));
  r = await j('GET', '/api/gurmukhi-sound'); ok(r.s === 200 && !('l05' in r.j.clips), 'its file gone: the app is not told about it, so it shows no sound button for it');
  r = await j('GET', '/api/admin/gurmukhi-sound/missing.csv', null, t); ok(/\nl05,[^\n]*,file missing,/.test(r.buf.toString()), 'the missing list names it as file missing');
  fs.renameSync(path.join(dir, 'gurmukhi-sound', l05 + '.lost'), path.join(dir, 'gurmukhi-sound', l05));
  r = await j('GET', '/api/gurmukhi-sound'); ok(r.j.clips.l05, 'the file back: listed again');
  await j('DELETE', '/api/admin/gurmukhi-sound/l05', null, t);
  r = await j('GET', '/api/admin/gurmukhi-sound', null, t); ok(r.j.counts.none === r.j.counts.total, 'and taken out again');

  // ---------- Record the letters in the app (feat_gurmukhi_record): recorder codes ----------
  r = await j('GET', '/api/content');
  ok(r.j.config.feat_gurmukhi_record === 'on', 'feat_gurmukhi_record is on by default');
  ok(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/.test(G.newCode()) && G.newCode() !== G.newCode(), 'codes are 12 letters and digits that cannot be mistaken (no 0, O, 1 or I), never the same');
  ok(G.hashCode('abcd-efgh-jkmn') === G.hashCode('ABCD EFGH JKMN'), 'a code is the same however it is typed');
  r = await j('POST', '/api/admin/gurmukhi-sound/recorders', { name: 'Bibi Test' }); ok(r.s === 401, 'making a recorder code needs the sign-in');
  r = await j('POST', '/api/admin/gurmukhi-sound/recorders', { name: 'x' }, t); ok(r.s === 400 && r.j.field === 'name', 'a recorder needs a name');
  r = await j('POST', '/api/admin/gurmukhi-sound/recorders', { name: 'Bibi Test', canPublish: false }, t);
  const helper = r.j.code, helperId = r.j.recorder.id;
  ok(r.s === 200 && helper && !r.j.recorder.canPublish, 'a code is made for a helper whose recordings wait for Approve');
  r = await j('POST', '/api/admin/gurmukhi-sound/recorders', { name: 'Owner', canPublish: true }, t);
  const owner = r.j.code;
  r = await j('GET', '/api/admin/gurmukhi-sound/recorders', null, t);
  ok(r.j.recorders.length === 2 && !JSON.stringify(r.j).includes(helper) && !JSON.stringify(r.j).includes('hash'), 'the list never shows a code again, nor its hash');
  ok(!fs.readFileSync(path.join(dir, 'gurmukhi-sound', 'recorders.json'), 'utf8').includes(helper.replace(/-/g, '')), 'only a hash of the code is kept on the server');
  const as = (code) => ({ Authorization: 'Recorder ' + code });
  r = await j('GET', '/api/gurmukhi-sound/recorder'); ok(r.s === 401, 'the recorder list needs a code');
  r = await j('GET', '/api/gurmukhi-sound/recorder', null, null, as(helper.toLowerCase()));
  ok(r.s === 200 && r.j.name === 'Bibi Test' && r.j.canPublish === false && r.j.items.length === G.ITEMS.length && r.j.items[0].status === 'none', 'with a code: every item and its status (a code typed in small letters works too)');
  const take = { audio: mp3.toString('base64'), consent: true };
  r = await j('PUT', '/api/gurmukhi-sound/recorder/l03', { audio: take.audio }, null, as(helper)); ok(r.s === 400 && r.j.field === 'consent', 'the recorder agrees first that their voice is used');
  r = await j('PUT', '/api/gurmukhi-sound/recorder/l03', take, null, as(helper)); ok(r.s === 200 && r.j.status === 'pending', "a helper's recording waits for Approve");
  r = await j('GET', '/api/gurmukhi-sound'); ok(!('l03' in r.j.clips), 'and is not in the course yet');
  r = await j('GET', '/api/admin/gurmukhi-sound', null, t);
  const l03 = r.j.items.find((x) => x.key === 'l03');
  ok(l03.status === 'pending' && l03.speaker === 'Bibi Test' && l03.inApp && /Recorded in the app by Bibi Test, who agreed/.test(l03.licence), 'the dashboard shows who recorded it in the app, with the licence note written for them');
  r = await j('GET', '/api/gurmukhi-sound/recorder/file/l03', null, null, as(helper)); ok(r.s === 200 && r.buf.equals(mp3), 'the recorder can hear what was sent');
  r = await j('PUT', '/api/gurmukhi-sound/recorder/l04', take, null, as(owner)); ok(r.s === 200 && r.j.status === 'approved', "the owner's own code puts a recording straight into the course");
  r = await j('GET', '/api/gurmukhi-sound'); ok(r.j.clips.l04 && r.j.clips.l04.speaker === 'Owner', 'it plays in the course with the speaker named');
  r = await j('PUT', '/api/gurmukhi-sound/recorder/l04', take, null, as(helper)); ok(r.s === 400, "a helper cannot replace someone else's approved recording");
  r = await j('DELETE', '/api/gurmukhi-sound/recorder/l04', null, null, as(helper)); ok(r.s === 400, "nor take it out");
  r = await j('PUT', '/api/admin/gurmukhi-sound/l05', upload, t);
  r = await j('PUT', '/api/gurmukhi-sound/recorder/l05', take, null, as(helper)); ok(r.s === 400, "a helper cannot replace the owner's recording that waits for Approve either");
  r = await j('POST', '/api/admin/gurmukhi-sound/l03/approve', { approved: true }, t);
  r = await j('PUT', '/api/gurmukhi-sound/recorder/l03', take, null, as(helper)); ok(r.s === 400 && /send it back to pending/.test(r.j.error), "a helper's own approved recording stays in the course; re-recording it needs the owner");
  r = await j('DELETE', '/api/gurmukhi-sound/recorder/l03', null, null, as(helper)); ok(r.s === 400, 'nor can the helper take an approved recording out');
  r = await j('POST', '/api/admin/gurmukhi-sound/l03/approve', { approved: false }, t);
  r = await j('DELETE', '/api/gurmukhi-sound/recorder/l03', null, null, as(helper)); ok(r.s === 200, 'a recorder can take out their own recording that waits');
  r = await j('PUT', '/api/gurmukhi-sound/recorder/zz9', take, null, as(helper)); ok(r.s === 404, 'an unknown item is refused');
  r = await j('POST', `/api/admin/gurmukhi-sound/recorders/${helperId}`, { revoked: true }, t); ok(r.s === 200 && r.j.recorder.revoked, 'the owner can take a code back');
  r = await j('GET', '/api/gurmukhi-sound/recorder', null, null, as(helper)); ok(r.s === 401, 'a code taken back stops working');
  await j('PUT', '/api/admin/config', { feat_gurmukhi_sound: 'on', feat_gurmukhi_record: 'off' }, t);
  r = await j('GET', '/api/gurmukhi-sound/recorder', null, null, as(owner)); ok(r.s === 404, 'switched off: 404');
  await j('PUT', '/api/admin/config', { feat_gurmukhi_sound: 'on', feat_gurmukhi_record: 'on' }, t);
  for (let i = 0; i < 12; i++) r = await j('GET', '/api/gurmukhi-sound/recorder');
  r = await j('GET', '/api/gurmukhi-sound/recorder', null, null, as(owner)); ok(r.s === 200, 'asking with no code at all never locks anyone out');
  for (let i = 0; i < 10; i++) r = await j('GET', '/api/gurmukhi-sound/recorder', null, null, as('AAAA-BBBB-CCCC'));
  r = await j('GET', '/api/gurmukhi-sound/recorder', null, null, as(owner)); ok(r.s === 429, 'ten wrong codes lock the address out for a while, even for a right code');

  srv.kill();
  if (fail) { console.error(logs); process.exit(1); }
  console.log('gurmukhi sound: all checks passed');
})().catch((e) => { console.error(e, logs); srv.kill(); process.exit(1); });
