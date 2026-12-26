// Paath audio (backend/paathaudio.js): the bani_audio list, its checks, what the app may see, and the dashboard's
// Play / Preview / Approve. Run: node paathaudio.test.js (from backend/). Part of npm run test:paath.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const P = require('./paathaudio');
const AP = require('./adminplay');
const AV = require('./adminpreview');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// ---------- helpers, no server ----------
ok(P.seconds('75') === 75 && P.seconds('1:15') === 75 && P.seconds('1:02:03.5') === 3723.5 && Number.isNaN(P.seconds('1m')), 'seconds: 75, 1:15 and 1:02:03.5 are read; other text is not');
ok(P.parseLineTimes('').times.length === 0 && P.parseLineTimes('0\n4.5\n0:09, 12').times.join() === '0,4.5,9,12', 'line times: one per line or comma separated, empty is none');
ok(/after/.test(P.parseLineTimes('0\n5\n5').error) && /look like/.test(P.parseLineTimes('0\nabc').error), 'line times must go up and must be times');
ok(!P.checkBaniId('2') && !P.checkBaniId('31') && P.checkBaniId('0') && P.checkBaniId('two') && P.checkBaniId('1000'), 'bani id: a BaniDB id from 1 to 999');
ok(!P.checkUrl('https://play.sikhnet.com/track/japji-sahib-0') && P.checkUrl('http://example.com') && P.checkUrl('not a link'), 'links must be https');
ok(P.FIELDS[0].key === 'title' && P.FIELDS.map((f) => f.key).join() === 'title,baniId,artist,language,url,credit,permission,permissionNote,stream,streamFrom,lineTimes', 'fields: title first (the dashboard names rows by it)');
const streamField = P.FIELDS.find((f) => f.key === 'stream');
ok(!streamField.check('') && !streamField.check('https://www.sikhnet.com/gurbani/audio/play/5404') && streamField.check('http://x.example/a.mp3'), 'stream (dashboard only): optional, https when set');
ok(P.publicView([{ id: 'a', baniId: '2', title: 'T', artist: 'A', language: 'pa', url: 'https://play.sikhnet.com/track/x', credit: 'C', permission: 'approved', stream: 'https://www.sikhnet.com/gurbani/audio/play/1', streamFrom: 'x' }])
  .every((r) => !('stream' in r) && !('streamFrom' in r)), 'the app never gets the stream address');
ok(P.FIELDS.find((f) => f.key === 'permission').default === 'pending' && P.PERMISSIONS.join() === 'pending,approved', 'permission is pending or approved, pending by default');
const rows = [
  { id: 'a', baniId: '2', title: 'Japji', artist: 'X', language: 'pa', url: 'https://example.org/a', credit: 'C', permission: 'approved', permissionNote: 'secret', lineTimes: '0\n5' },
  { id: 'b', baniId: '2', title: 'Japji 2', artist: 'Y', language: 'pa', url: 'https://example.org/b', credit: 'C', permission: 'pending', permissionNote: '', lineTimes: '' },
  { id: 'c', baniId: 'x', title: 'Bad', artist: 'Z', language: 'pa', url: 'https://example.org/c', credit: 'C', permission: 'approved', lineTimes: '' },
];
const pub = P.publicView(rows);
ok(pub.length === 1 && pub[0].id === 'a', 'publicView: approved and valid rows only');
ok(!('permissionNote' in pub[0]) && !('permission' in pub[0]) && pub[0].baniId === 2 && pub[0].lineTimes.join() === '0,5', 'publicView: no permission notes, bani id and line times as numbers');
ok(P.toggled(rows[0]).permission === 'pending' && P.toggled(rows[1]).permission === 'approved', 'the Approve toggle flips the permission');

// Seed: every row pending, every link an https page on an official host (no audio files, never a copy).
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'seed', 'bani_audio.json'), 'utf8'));
ok(seed.length > 0 && seed.every((r) => r.permission === 'pending'), 'seed: every row is pending (the owner gets the permissions)');
// The official hosts, each by the exact shape of its recording pages. The Damdami Taksaal's own site joined on 26 Dec 2026 (the
// Laavan by its reciter Bhai Jarnail Singh, docs/bani-audio-missing.md); its download address has a "?" and never passes.
const OFFICIAL = [/^https:\/\/play\.sikhnet\.com\/(track|playlist|album)\//, /^https:\/\/www\.damdamitaksal\.com\/audio\/listen(\/[\w-]+){4}$/];
ok(seed.every((r) => OFFICIAL.some((re) => re.test(r.url)) && !AP.isDirectAudio(r.url)), 'seed: only official pages (SikhNet Play, Damdami Taksaal), never an audio file');
ok(!OFFICIAL.some((re) => re.test('https://www.damdamitaksal.com/audio/listen?view=file&format=raw&id=18')), 'seed: a download address is not a page');
ok(seed.every((r) => P.FIELDS.every((f) => !f.required || r[f.key]) && !P.checkBaniId(r.baniId) && r.credit), 'seed: every required field is filled, with credit');
ok(new Set(seed.map((r) => r.id)).size === seed.length, 'seed: ids are unique');

// Dashboard Play / Preview.
const page = AP.playInfo('bani_audio', rows[0]);
ok(page.mode === 'link' && page.open === 'https://example.org/a' && page.credit === 'C', 'Play: an official page opens at the source, with credit');
const yt = AP.playInfo('bani_audio', { ...rows[0], url: 'https://www.youtube.com/watch?v=abcdefghijk' });
ok(yt.mode === 'embed' && yt.embed.startsWith('https://www.youtube-nocookie.com/embed/abcdefghijk?') && yt.embed.includes('autoplay=0'), "Play: a YouTube video shows in YouTube's own embed, nothing autoplays");
ok(AP.youtubeEmbed('https://youtu.be/abcdefghijk') && !AP.youtubeEmbed('https://www.youtube.com/@channel') && !AP.youtubeEmbed('https://evil.example/watch?v=abcdefghijk'), 'YouTube: video links only');
ok(AP.playInfo('bani_audio', { ...rows[0], url: 'https://example.org/a.mp3' }).mode === 'audio', 'Play: a direct audio link streams in the browser (nothing copied)');
const html = AV.previewHtml('bani_audio', { ...rows[1], title: '<b>x</b>' });
ok(html.includes('Pending') && !html.includes('<b>x</b>') && html.includes('&lt;b&gt;'), 'Preview: pending rows say so, and the text is escaped');
ok(AV.FEATURES.some((f) => f.flag === 'feat_paath_audio' && f.open === 'paath' && f.counts.includes('bani_audio')), 'Feature check: a row for feat_paath_audio');
const admin = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
// The lists with Play live in adminplay.js (LIST_KINDS); admin.html draws Play from it, beside Preview.
ok(require('./adminplay').LIST_KINDS.bani_audio === 'bani_audio' && /const PLAY_KINDS = AP\.LIST_KINDS;/.test(admin) && /data-approve/.test(admin) && /bani_audio: audioExtra\('bani_audio'\)/.test(admin), 'dashboard: Play, Preview and the Approve toggle on Paath audio rows');

// ---------- the endpoints ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-paath-'));
const port = pickPort(6100, 90), base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-paath' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json };
};

(async () => {
  for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  try {
    const t = (await j('POST', '/api/admin/login', { password: 'testpw-paath' })).j.token;
    let r = await j('GET', '/api/content');
    ok(r.j.config.feat_paath_audio === 'on', 'feat_paath_audio is on by default (owner, 21 Dec 2026)');
    ok(Array.isArray(r.j.bani_audio) && r.j.bani_audio.length === 0, '/api/content: no pending seed row reaches the app');
    r = await j('GET', '/api/admin/schema', null, t);
    ok(r.j.configFields.some((f) => f.key === 'feat_paath_audio' && f.options.join() === 'on,off') && r.j.mvpOn.includes('feat_paath_audio'), 'the switch is on/off for /admin and on by default');
    ok(r.j.collections.bani_audio && r.j.collections.bani_audio.private && r.j.orderable.includes('bani_audio') && r.j.collectionFeature.bani_audio === 'feat_paath_audio', 'schema: Paath audio is a private, orderable list behind its switch');
    r = await j('GET', '/api/admin/bani_audio', null, t);
    ok(r.s === 200 && r.j.length === seed.length && r.j.every((x) => 'permissionNote' in x), 'the dashboard lists every row, with permission notes');
    const first = r.j[0];
    r = await j('POST', '/api/admin/bani_audio', { title: 'T', baniId: '36', artist: 'A', url: 'http://x.org', credit: 'C' }, t);
    ok(r.s === 400 && r.j.field === 'url', 'add: a plain http link is refused at its field');
    r = await j('POST', '/api/admin/bani_audio', { title: 'T', baniId: '36', artist: 'A', url: 'https://x.org/t', credit: 'C', lineTimes: '0\n3\n2' }, t);
    ok(r.s === 400 && r.j.field === 'lineTimes', 'add: line times that go back are refused');
    r = await j('POST', '/api/admin/bani_audio', { title: 'Dukh Bhanjani', baniId: '36', artist: 'A', url: 'https://x.org/t', credit: 'C', lineTimes: '0\n3' }, t);
    ok(r.s === 201 && r.j.permission === 'pending' && r.j.language === 'pa', 'add: a new row starts pending, in Punjabi');
    const added = r.j;
    r = await j('PUT', `/api/admin/bani_audio/${added.id}`, P.toggled(added), t);
    ok(r.s === 200 && r.j.permission === 'approved', 'Approve: the toggle saves the row as approved');
    r = await j('GET', '/api/bani_audio');
    ok(r.j.length === 1 && r.j[0].id === added.id && r.j[0].lineTimes.join() === '0,3' && !('permissionNote' in r.j[0]), 'GET /api/bani_audio: the approved row only, without its permission note');
    ok((await j('GET', '/api/content')).j.bani_audio.length === 1, '/api/content carries the approved row');
    r = await j('PUT', `/api/admin/bani_audio/${first.id}`, { ...first, title: 'Edited' }, t);
    ok(r.s === 200 && r.j.title === 'Edited', 'edit: a row can be changed');
    r = await j('DELETE', `/api/admin/bani_audio/${added.id}`, null, t);
    ok(r.s === 200 && (await j('GET', '/api/bani_audio')).j.length === 0, 'delete: the row leaves the app');
    ok(!fs.readdirSync(dir).some((n) => /\.(mp3|m4a|aac|ogg|opus|wav)$/i.test(n)), 'nothing audio was written to the data folder');
  } catch (e) { ok(false, 'endpoint tests threw: ' + e.message); }
  srv.kill();
  if (fail) { console.error(logs); process.exit(1); }
  console.log('\npaath audio backend tests passed');
})();
