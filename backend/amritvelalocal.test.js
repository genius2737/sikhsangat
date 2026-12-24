// Amritvela local recordings (backend/amritvelalocal.js, feat_amritvela_local): a Not-approved row never plays or shows,
// approval is one file at a time with a typed note and proof, the switch is off by default. Temporary folders; the "audio" is text.
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const L = require('./amritvelalocal');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// L:/temp on the owner's PC (nothing on C:); the system temporary folder elsewhere, such as CI.
const tmpBase = fs.existsSync('L:/temp') ? 'L:/temp' : os.tmpdir();
const tmp = fs.mkdtempSync(path.join(tmpBase, 'avlocal-'));
const data = path.join(tmp, 'data'), dir = path.join(tmp, 'av'); fs.mkdirSync(data); fs.mkdirSync(dir);
const H = 'Title,Artist,RecordingDate,DurationSec,Bytes,SHA256,SourcePage,DownloadLink,File,Status,LicenceNote,ProofKept';
const row = (title, file, status, note, proof) => `"${title}, Ji",Bhai Gurpreet Singh,2026-01-01,120,16,,,,${file},${status},${note},${proof}`;
fs.writeFileSync(path.join(dir, 'amritvela-index.csv'), [H,
  row('Good', 'good.mp3', 'Approved', 'Trust email 2026-12', 'proofs/good.pdf'),
  row('No proof', 'noproof.mp3', 'Approved', 'Trust email', ''),
  row('No note', 'nonote.mp3', 'Approved', '', 'proofs/x.pdf'),
  row('Pending', 'pending.mp3', 'Not approved', 'note', 'proof'),
  row('Blank status', 'blank.mp3', '', 'note', 'proof'),
  row('Missing file', 'missing.mp3', 'Approved', 'note', 'proof'),
  row('Escape', '../secret.mp3', 'Approved', 'note', 'proof'),
  row('Wrong type', 'x.exe', 'Approved', 'note', 'proof'),
].join('\r\n') + '\r\n');
for (const f of ['good.mp3', 'noproof.mp3', 'nonote.mp3', 'pending.mp3', 'blank.mp3', 'x.exe']) fs.writeFileSync(path.join(dir, f), '0123456789abcdef');
fs.writeFileSync(path.join(tmp, 'secret.mp3'), 'secret');

const names = L.publicTracks(dir).map((t) => t.file);
ok(names.length === 1 && names[0] === 'good.mp3', 'only the fully approved row with a file on the server is listed');
ok(JSON.stringify(L.publicTracks(dir)).includes('Trust email') === false, 'the licence note and proof are never sent to the app');
ok([...L.allowedNames(dir)].sort().join() === 'good.mp3,missing.mp3', 'the audio route may serve approved rows only (before the file check)');
ok(L.adminRows(dir).find((r) => r.file === 'pending.mp3').status === 'Not approved' && L.adminRows(dir).find((r) => r.file === 'noproof.mp3').status === 'Not approved', 'Approved without note or proof counts as Not approved');
ok(L.parseCsv('a,"b, ""c""",d\r\n')[0].join('|') === 'a|b, "c"|d', 'CSV quotes are read');

// Approval: one file at a time, with note and proof typed.
ok(L.setApproval(dir, 'pending.mp3', 'approve', '', 'p').code === 400, 'approve without a licence note is refused');
ok(L.setApproval(dir, 'pending.mp3', 'approve', 'a note', '').code === 400, 'approve without proof is refused');
ok(L.setApproval(dir, 'pending.mp3', 'approve', 'a'.repeat(401), 'p').code === 400, 'a too long note is refused');
ok(L.setApproval(dir, '../secret.mp3', 'approve', 'a note', 'proof').code === 400, 'a file name with a folder is refused');
ok(L.setApproval(dir, ['pending.mp3', 'blank.mp3'], 'approve', 'a note', 'proof').code === 400, 'a list of files (bulk) is refused');
ok(L.setApproval(dir, 'nothere.mp3', 'approve', 'a note', 'proof').code === 404, 'a file not in the index: 404');
ok(L.publicTracks(dir).length === 1, 'refused approvals changed nothing');
const before = fs.readFileSync(path.join(dir, 'amritvela-index.csv'), 'utf8');
ok(L.setApproval(dir, 'pending.mp3', 'approve', 'Trust letter, 3 Dec', 'drive/proofs/p.pdf').ok, 'approve one file with note and proof');
ok(L.publicTracks(dir).map((t) => t.file).sort().join() === 'good.mp3,pending.mp3' && L.publicTracks(dir).find((t) => t.file === 'good.mp3').title === 'Good, Ji', 'only that file became playable; commas survive');
ok(fs.readFileSync(path.join(dir, 'amritvela-index.original.csv'), 'utf8') === before && fs.existsSync(path.join(dir, 'amritvela-approvals.log')), 'the original index is kept and the change is logged');
ok(L.setApproval(dir, 'pending.mp3', 'unapprove').ok && L.publicTracks(dir).length === 1, 'remove approval stops it at once');

const PORT = 4900 + Math.floor(Math.random() * 100);
const base = `http://127.0.0.1:${PORT}`;
const server = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
  env: { ...process.env, PORT: String(PORT), DATA_DIR: data, AMRITVELA_LOCAL_DIR: dir, ADMIN_PASSWORD: 'test-password-1', HUKAMNAMA_SCHEDULER: 'off' }, stdio: 'ignore',
});
const audioUrl = (n) => `${base}/api/amritvela/audio/${encodeURIComponent(n)}`;
(async () => {
  for (let i = 0; i < 300; i++) { try { await fetch(`${base}/api/content`); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
  const login = await (await fetch(`${base}/api/admin/login`, { method: 'POST', body: JSON.stringify({ password: 'test-password-1' }) })).json();
  const auth = { Authorization: `Bearer ${login.token}` };
  const setConfig = (b) => fetch(`${base}/api/admin/config`, { method: 'PUT', headers: auth, body: JSON.stringify(b) });
  try {
    const content = await (await fetch(`${base}/api/content`)).json();
    ok(content.config.feat_amritvela_local === 'off', 'the switch is off by default');
    ok((await fetch(audioUrl('good.mp3'))).status === 404 && (await (await fetch(`${base}/api/amritvela/local`)).json()).tracks.length === 0, 'switch off: no list and no audio');
    ok((await fetch(`${base}/api/admin/amritvela-local`)).status === 401 && (await fetch(`${base}/api/admin/amritvela-local`, { method: 'POST', body: '{}' })).status === 401, 'the admin routes need sign-in');
    ok((await setConfig({ feat_amritvela_local: 'on' })).ok, 'switch on');
    const list = await (await fetch(`${base}/api/amritvela/local`)).json();
    ok(list.tracks.length === 1 && list.tracks[0].file === 'good.mp3' && /^Recording by Amritvela Trust\.$/.test(list.credit), 'switch on: only the approved row is listed, with the Trust credit line');
    let r = await fetch(audioUrl('good.mp3'), { headers: { Range: 'bytes=2-5' } });
    ok(r.status === 206 && (await r.text()) === '2345', 'an approved file plays, with seeking');
    for (const bad of ['pending.mp3', 'noproof.mp3', 'nonote.mp3', 'blank.mp3', 'missing.mp3', 'x.exe', '../secret.mp3', '..%2Fsecret.mp3']) {
      const s = (await fetch(`${base}/api/amritvela/audio/${bad.startsWith('..%') ? bad : encodeURIComponent(bad)}`)).status;
      ok(s === 404 || s === 400, `not served: ${bad}`);
    }
    r = await fetch(`${base}/api/admin/amritvela-local`, { method: 'POST', headers: auth, body: JSON.stringify({ file: 'pending.mp3', action: 'approve', licenceNote: 'x' }) });
    ok(r.status === 400, 'approve over HTTP without proof: 400');
    r = await fetch(`${base}/api/admin/amritvela-local`, { method: 'POST', headers: auth, body: JSON.stringify({ file: 'pending.mp3', action: 'approve', licenceNote: 'Trust letter', proof: 'drive/p.pdf' }) });
    ok(r.ok && (await r.json()).rows.find((x) => x.file === 'pending.mp3').status === 'Approved', 'owner approves one file over HTTP');
    ok((await fetch(audioUrl('pending.mp3'))).status === 200, 'it plays after approval');
    await fetch(`${base}/api/admin/amritvela-local`, { method: 'POST', headers: auth, body: JSON.stringify({ file: 'pending.mp3', action: 'unapprove' }) });
    ok((await fetch(audioUrl('pending.mp3'))).status === 404, 'and stops after approval is removed');
    ok((await setConfig({ feat_amritvela: 'off' })).ok && (await fetch(audioUrl('good.mp3'))).status === 404, 'needs Amritvela Trust on too');
  } finally { server.kill(); }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fail ? 'amritvelalocal tests FAILED' : 'amritvelalocal tests passed');
  process.exit(fail ? 1 : 0);
})();
