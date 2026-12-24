// Kirtan Pothi backend tests: title matching (backend/pothi.js) and the endpoints on a real server in a temp dir.
// Run: node pothi.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const P = require('./pothi');
const L = require('./library');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// ---------- matching, no server ----------
ok(P.soundKey('mere') === P.soundKey('mayray') && P.soundKey('meraa') === P.soundKey('mera'), 'sound keys: mere / mayray, meraa / mera');
ok(P.soundKey('darshan') === P.soundKey('dharasan') && P.soundKey('naam') === P.soundKey('nam') && P.soundKey('simran') === P.soundKey('simaran'), 'sound keys: darshan / dharasan, naam / nam, simran / simaran');
ok(P.soundKey('santokh') === P.soundKey('sa(n)tokh'.replace(/[()]/g, '')) && P.soundKey('sanjam') === P.soundKey('sajam'), 'sound keys: a nasal n before a consonant is ignored');
ok(P.soundKey('waheguru') === P.soundKey('vahiguru'), 'sound keys: w and v, e and i');
ok(P.romanWords('a(n)mirat naam ||1|| rahaau ||').join(' ') === P.romanWords('amirat nam').join(' '), 'BaniDB marks (n), ||1|| and rahaau are dropped');
ok(P.romanWords('Mere Man - Bhai Harjinder Singh Ji').length === 3, 'artist words like Bhai, Singh and Ji are not counted');
const line = P.romanWords('meraa man lochai gur dharasan taiee');
ok(P.titleScore(line, P.romanWords('Mera Man Lochai Gur Darshan Tayi')) === 1, 'a title with the whole line scores 1');
ok(P.titleScore(line, P.romanWords('Mera Man Lochai')) === 0.5, 'three of six words in order score 0.5');
ok(P.titleScore(line, P.romanWords('Lochai Man Mera')) < 0.5, 'words out of order score less');
ok(P.titleScore(line, P.romanWords('Asa Di Vaar')) === 0, 'an unrelated title scores 0');
ok(P.titleScore(P.romanWords('vaahiguroo'), P.romanWords('Waheguru Simran')) === 0, 'a one-word line is too short to tell');
const tr = (id, title) => ({ id: id.padEnd(12, '0'), title });
const sug = P.suggest([tr('a1', 'Asa Di Vaar'), tr('a2', 'Mera Man Lochai'), tr('a3', 'Mera Man Lochai Gur Darshan Taee'), tr('a4', 'Mere Man Lochai Gur Darshan')],
  ['meraa man lochai gur dharasan taiee', 'kuchh other line here now'], { exclude: ['a4'.padEnd(12, '0')] });
ok(sug.map((t) => t.id.slice(0, 2)).join() === 'a3,a2' && sug[0].score === 1, 'suggestions: best first, excluded and unrelated tracks left out');
ok(P.suggest([tr('a1', 'Anything')], []).length === 0 && P.suggest([tr('a1', 'Anything')], ['x']).length === 0, 'no usable lines, no suggestions');

const a = P.setLink({}, { shabadId: 1233, label: ' Sach naam ', tracks: ['aaaaaaaaaaaa', 'bbbbbbbbbbbb', 'aaaaaaaaaaaa'] });
ok(a.shabads['1233'].label === 'Sach naam' && a.shabads['1233'].tracks.join() === 'aaaaaaaaaaaa,bbbbbbbbbbbb', 'setLink keeps order, trims and removes repeats');
ok(!('1233' in P.setLink(a, { shabadId: '1233', tracks: [] }).shabads), 'an empty list removes the Shabad');
for (const [why, change, field] of [['bad shabad id', { shabadId: '0', tracks: [] }, 'shabadId'], ['letters in id', { shabadId: '12a', tracks: [] }, 'shabadId'],
  ['tracks not a list', { shabadId: 1, tracks: 'x' }, 'tracks'], ['bad track id', { shabadId: 1, tracks: ['nope'] }, 'tracks'],
  ['too many tracks', { shabadId: 1, tracks: Array.from({ length: P.MAX_TRACKS + 1 }, (_, i) => i.toString(16).padStart(12, '0')) }, 'tracks']]) {
  let e = null; try { P.setLink({}, change); } catch (x) { e = x; }
  ok(e && e.field === field, `setLink refuses ${why}`);
}
ok(Object.keys(P.cleanLinks({ shabads: { 5: { tracks: ['zz'] }, x: { tracks: ['aaaaaaaaaaaa'] }, 7: { tracks: ['aaaaaaaaaaaa'], label: 3 } } }).shabads).join() === '7', 'cleanLinks drops bad rows from a hand-edited file');

// ---------- the endpoints ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-pothi-'));
const port = pickPort(4950, 40);
const base = `http://localhost:${port}`;
const u = (n) => `https://sikhlive.com/audio/${n}.mp3`;
const rows = [
  { title: 'Mera Man Lochai Gur Darshan Taee', url: u('m1'), heading: 'Kirtan and Shabads', approved: true },
  { title: 'Mera Man Lochai', url: u('m2'), heading: 'Kirtan and Shabads', approved: true },
  { title: 'Asa Di Vaar', url: u('a1'), heading: 'Kirtan and Shabads', approved: true },
  { title: 'Mera Man Lochai (pop)', url: u('s1'), heading: 'Sikh Songs', approved: false },
].map((r) => L.cleanTrack({ id: L.trackId(r.url), artist: 'Test Ragi', album: '', page: '', credit: 'Source: SikhLive.com', license: 'Permission', ...r }));
const [m1, m2, a1, s1] = rows.map((r) => r.id);
fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify(L.makeLibrary(rows)));
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const lines = encodeURIComponent('meraa man lochai gur dharasan taiee|kuchh hor');

(async () => {
  // Waits until the server answers, however slow the PC is (up to 60 seconds), not a fixed time.
  for (const end = Date.now() + 60000; ; await new Promise((r) => setTimeout(r, 100))) {
    try { await fetch(base + '/api/version'); break; } catch (e) { if (Date.now() > end) throw e; }
  }
  let r = await j('GET', '/api/content'); ok(r.s === 200 && r.j.config.feat_pothi === 'off', 'feat_pothi is off by default');
  r = await j('GET', '/api/pothi/shabad/1/tracks'); ok(r.s === 404, 'pothi endpoint is off while feat_pothi is off');
  const t = (await j('POST', '/api/admin/login', { password: 'testpw' })).j.token;
  r = await j('GET', '/api/admin/schema', null, t); ok(r.j.configFields.some((f) => f.key === 'feat_pothi') && !r.j.mvpOn.includes('feat_pothi'), 'feat_pothi is a dashboard switch, not on by default');
  r = await j('GET', '/api/admin/pothi'); ok(r.s === 401, 'pothi admin needs auth');
  r = await j('PUT', '/api/admin/pothi', { shabadId: 1, tracks: [m1] }); ok(r.s === 401, 'pothi admin writes need auth');
  const cfg = (await j('GET', '/api/admin/config', null, t)).j;
  await j('PUT', '/api/admin/config', { ...cfg, feat_pothi: 'on', feat_library: 'off' }, t); // the Library is on by default since 20 Dec
  r = await j('GET', `/api/pothi/shabad/1/tracks?lines=${lines}`); ok(r.s === 200 && r.j.attached.length === 0 && r.j.suggested.length === 0, 'with the Library off there are no tracks');
  await j('PUT', '/api/admin/config', { ...cfg, feat_pothi: 'on', feat_library: 'on' }, t);
  r = await j('GET', `/api/pothi/shabad/1/tracks?lines=${lines}`);
  ok(r.s === 200 && r.j.attached.length === 0 && r.j.suggested.map((x) => x.id).join() === `${m1},${m2}`, 'suggestions from track titles, best first, switched-off tracks left out');
  ok(r.j.suggested[0].audioUrl === u('m1') && r.j.suggested[0].credit === 'Source: SikhLive.com' && r.j.suggested[0].words === false && r.j.suggested[0].score === 1, 'a suggested track has its link, credit, score and no timings');
  r = await j('GET', '/api/pothi/shabad/abc/tracks'); ok(r.s === 400 && r.j.field === 'shabadId', 'shabad id must be a number');
  r = await j('GET', '/api/pothi/shabad/1'); ok(r.s === 404, 'unknown pothi paths are 404');

  r = await j('PUT', '/api/admin/pothi', { shabadId: 1, label: 'meraa man lochai', tracks: [a1, s1, m2] }, t);
  ok(r.s === 200 && r.j.shabads.length === 1 && r.j.shabads[0].tracks.map((x) => x.id).join() === `${a1},${s1},${m2}` && r.j.shabads[0].tracks[1].shown === false, 'attach tracks; the dashboard sees a switched-off one as not shown');
  ok(fs.existsSync(path.join(dir, 'pothi.json')) && !fs.readFileSync(path.join(dir, 'pothi.json'), 'utf8').includes('.mp3'), 'pothi.json keeps ids only, no audio and no links');
  r = await j('GET', `/api/pothi/shabad/1/tracks?lines=${lines}`);
  ok(r.j.attached.map((x) => x.id).join() === `${a1},${m2}`, 'attached tracks in the dashboard order, switched-off ones left out');
  ok(r.j.suggested.map((x) => x.id).join() === m1, 'attached tracks are not suggested again');
  r = await j('PUT', '/api/admin/pothi', { shabadId: 1, tracks: ['nope'] }, t); ok(r.s === 400 && r.j.field === 'tracks', 'a bad track id is refused');
  r = await j('GET', `/api/admin/pothi/suggest?lines=${lines}&q=asa`, null, t);
  ok(r.s === 200 && r.j.suggested[0].id === m1 && r.j.found.length === 1 && r.j.found[0].id === a1, 'dashboard: suggestions for lines and a title search');
  ok(r.j.found[0].url === u('a1') && r.j.found[0].credit && 'lines' in r.j.found[0] && 'page' in r.j.found[0], 'dashboard: each track carries its own link and credit for Play (links only)');
  r = await j('GET', '/api/admin/pothi', null, t);
  ok(r.j.shabads[0].tracks.every((x) => x.missing || (x.url && 'lines' in x)), 'dashboard: attached tracks carry their link for Play');
  // a timings file for an attached track is reported to the phone
  fs.mkdirSync(path.join(dir, 'wordsync'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'wordsync', m2 + '.json'), JSON.stringify({ id: m2, bani_or_shabad: 'Test [BaniDB shabad 1]', method: 'test', avg_conf: -0.5,
    sequence: [{ ang: 1, line: 1, words: [{ w: 'ਮੇਰਾ', start: 1, end: 2, conf: -0.2, sung: true }] }] }));
  r = await j('GET', '/api/pothi/shabad/1/tracks'); ok(r.j.attached.find((x) => x.id === m2).words === true && r.j.attached.find((x) => x.id === a1).words === false, 'tracks with word timings say so');
  await j('PUT', '/api/admin/library', { kind: 'words', name: m2, value: false }, t);
  r = await j('GET', '/api/pothi/shabad/1/tracks'); ok(r.j.attached.find((x) => x.id === m2).words === false, 'hidden timings are not offered');
  r = await j('PUT', '/api/admin/pothi', { shabadId: 1, tracks: [] }, t); ok(r.s === 200 && r.j.shabads.length === 0, 'an empty list removes the Shabad');

  // seeded links: attached ones reach the app, waiting ones never do until the owner accepts them
  r = await j('GET', '/api/pothi/shabads'); ok(r.s === 200 && r.j.shabads.length === 0 && r.j.sources.length === 0, 'no Shabads with kirtan yet');
  const seeded = P.mergeSeed({}, [
    { shabadId: 1, trackId: m1, confident: false, by: 'sync', grade: 'C', source: 'G', label: 'meraa man lochai', first: 'ਮੇਰਾ ਮਨੁ', ang: 96 },
    { shabadId: 2, trackId: a1, confident: true, by: 'sync', grade: 'A', source: 'G', label: 'asa', first: 'ਆਸਾ', ang: 462 },
  ]).links;
  seeded.shabads['3'] = { label: 'dasam', source: 'D', first: 'ਦਸਮ', ang: null, tracks: [m2], owner: true };
  fs.writeFileSync(path.join(dir, 'pothi.json'), JSON.stringify(seeded));
  await new Promise((res) => setTimeout(res, 30));
  r = await j('GET', `/api/pothi/shabad/1/tracks?lines=${lines}`);
  ok(r.j.attached.length === 0 && r.j.suggested.some((x) => x.id === m1), 'a waiting suggestion is not attached in the app (only the usual title match)');
  r = await j('GET', '/api/admin/pothi', null, t);
  ok(r.j.linked === 2 && r.j.waiting === 1 && r.j.shabads.find((s) => s.shabadId === 1).suggested[0].grade === 'C', 'dashboard: counts and the waiting suggestion with its reason');
  r = await j('GET', '/api/pothi/shabads');
  ok(r.j.shabads.map((s) => s.id).join() === '2,3' && r.j.shabads[0].first === 'ਆਸਾ' && r.j.shabads[0].tracks === 1, 'app list: only Shabads with attached tracks, Ang order');
  ok(r.j.sources.map((x) => `${x.code}:${x.count}`).join() === 'G:1,D:1' && r.j.shabads[1].sourceLabel === 'Dasam Bani', 'app list: sources with counts, Dasam Bani on its own');
  r = await j('GET', '/api/pothi/shabads?source=D'); ok(r.j.shabads.map((s) => s.id).join() === '3' && r.j.sources.length === 2, 'app list filtered by source');
  r = await j('POST', '/api/admin/pothi/review', { shabadId: 1, trackId: m1, action: 'accept' }); ok(r.s === 401, 'review needs auth');
  r = await j('POST', '/api/admin/pothi/review', { shabadId: 1, trackId: a1, action: 'accept' }, t); ok(r.s === 400 && r.j.field === 'trackId', 'only a waiting suggestion can be reviewed');
  r = await j('POST', '/api/admin/pothi/review', { shabadId: 1, trackId: m1, action: 'reject' }, t);
  ok(r.s === 200 && r.j.waiting === 0 && r.j.shabads.every((s) => s.shabadId !== 1), 'reject in one click');
  r = await j('GET', `/api/pothi/shabad/1/tracks?lines=${lines}`);
  ok(!r.j.suggested.some((x) => x.id === m1) && r.j.suggested.some((x) => x.id === m2), 'a rejected track is not suggested by title for that Shabad either');
  fs.writeFileSync(path.join(dir, 'pothi.json'), JSON.stringify(seeded));
  // The server reloads the file when its modified time changes; a rewrite within the same clock tick as its own
  // last save would be missed, so give the file a time of its own.
  const later = new Date(Date.now() + 5000); fs.utimesSync(path.join(dir, 'pothi.json'), later, later);
  await new Promise((res) => setTimeout(res, 30));
  r = await j('POST', '/api/admin/pothi/review', { shabadId: 1, trackId: m1, action: 'accept' }, t);
  ok(r.s === 200 && r.j.shabads.find((s) => s.shabadId === 1).tracks[0].id === m1, 'accept in one click');
  r = await j('GET', '/api/pothi/shabad/1/tracks'); ok(r.j.attached.map((x) => x.id).join() === m1, 'an accepted track reaches the app');
  r = await j('PUT', '/api/admin/pothi', { shabadId: 2, label: 'asa', source: 'A', tracks: [a1] }, t);
  ok(r.s === 200 && r.j.shabads.find((s) => s.shabadId === 2).source === 'A', 'the owner sets the source (Amrit Keertan)');
  r = await j('PUT', '/api/admin/pothi', { shabadId: 2, tracks: [a1], source: 'Q' }, t); ok(r.s === 400 && r.j.field === 'source', 'an unknown source is refused');
  fs.writeFileSync(path.join(dir, 'pothi.json'), '{oops');
  r = await j('GET', '/api/pothi/shabad/1/tracks'); ok(r.s === 200 && r.j.attached.length === 0, 'a broken pothi.json is treated as empty');
  ok(!logs.includes('testpw'), 'password never logged');

  srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
