// Kirtan Pothi seed tests: the merge rules (backend/pothi.js mergeSeed, review, setLink), where proposals come from
// (backend/pothiseed.js) and the seed script on a temp DATA_DIR (npm run seed:pothi). Placeholder words, not Gurbani.
// Run: node pothiseed.test.js (from backend/). Part of npm test.
const { execFileSync } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const P = require('./pothi');
const S = require('./pothiseed');
const L = require('./library');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const tid = (n) => String(n).padStart(12, '0').replace(/[^0-9a-f]/g, 'a');
const [t1, t2, t3, t4] = [1, 2, 3, 4].map(tid);
const prop = (shabadId, trackId, confident, extra = {}) => ({ shabadId, trackId, confident, by: confident ? 'sync' : 'title', source: 'G', label: 'roman line', ...extra });

// ---------- merge rules ----------
let m = P.mergeSeed({}, [prop(10, t1, true, { grade: 'A', first: 'ਪਹਿਲੀ ਪੰਕਤੀ', ang: 5 }), prop(10, t2, false, { score: 0.8 }), prop(11, t3, false, { by: 'sync', grade: 'C' })]);
let e = m.links.shabads['10'];
ok(m.attached === 1 && m.suggested === 2 && e.tracks.join() === t1 && e.suggested[0].id === t2, 'confident proposals are attached, the rest wait for review');
ok(e.source === 'G' && e.label === 'roman line' && e.first === 'ਪਹਿਲੀ ਪੰਕਤੀ' && e.ang === 5 && e.owner === false, 'source, label, first line and Ang are filled from the proposal');
ok(m.links.shabads['11'].tracks.length === 0 && m.links.shabads['11'].suggested[0].grade === 'C', 'a grade C sync match waits for review');
const again = P.mergeSeed(m.links, [prop(10, t1, true), prop(10, t2, false), prop(11, t3, false)]);
ok(again.attached === 0 && again.suggested === 0 && again.skipped === 3 && JSON.stringify(again.links) === JSON.stringify(m.links), 'running the seed again changes nothing');

// review: accept and reject, one click each
let r = P.review(m.links, { shabadId: 10, trackId: t2, action: 'accept' });
ok(r.shabads['10'].tracks.join() === `${t1},${t2}` && !r.shabads['10'].suggested.length && r.shabads['10'].owner === true, 'accept attaches at the end and marks the Shabad as the owner\'s');
r = P.review(r, { shabadId: 11, trackId: t3, action: 'reject' });
ok(r.shabads['11'].rejected.join() === t3 && !r.shabads['11'].suggested.length && !r.shabads['11'].tracks.length, 'reject keeps the track out');
for (const [why, change, field] of [['an unknown suggestion', { shabadId: 10, trackId: t4, action: 'accept' }, 'trackId'], ['a bad action', { shabadId: 10, trackId: t2, action: 'maybe' }, 'action'],
  ['a bad shabad id', { shabadId: 'x', trackId: t2, action: 'accept' }, 'shabadId']]) {
  let err = null; try { P.review(m.links, change); } catch (x) { err = x; } ok(err && err.field === field, `review refuses ${why}`);
}
// owner edits are never overwritten
const afterReject = P.mergeSeed(r, [prop(11, t3, true), prop(11, t4, true), prop(10, t4, true)]);
ok(!afterReject.links.shabads['11'].tracks.includes(t3) && afterReject.links.shabads['11'].suggested.map((s) => s.id).join() === t4, 'a rejected track is not offered again; a new confident one only waits on the owner\'s Shabad');
ok(afterReject.links.shabads['10'].tracks.join() === `${t1},${t2}` && afterReject.links.shabads['10'].suggested[0].id === t4, 'on a Shabad the owner touched, the seed only suggests');
let own = P.setLink(m.links, { shabadId: 10, label: 'my label', source: 'A', tracks: [t2] });
ok(own.shabads['10'].tracks.join() === t2 && own.shabads['10'].label === 'my label' && own.shabads['10'].source === 'A' && own.shabads['10'].owner === true, 'the owner sets tracks, label and source');
ok(!own.shabads['10'].suggested.length, 'a suggestion the owner attached by hand is no longer waiting');
own = P.mergeSeed(own, [prop(10, t1, true, { label: 'seed label', source: 'G' })]).links;
ok(own.shabads['10'].tracks.join() === t2 && own.shabads['10'].label === 'my label' && own.shabads['10'].source === 'A', 'a track the owner removed is not brought back, label and source are kept');
own = P.setLink(own, { shabadId: 10, label: 'x', tracks: [] });
ok(own.shabads['10'] && !own.shabads['10'].tracks.length && P.mergeSeed(own, [prop(10, t2, true)]).attached === 0, 'emptying a seeded Shabad remembers what was offered');
let bad = null; try { P.setLink({}, { shabadId: 1, tracks: [], source: 'Z' }); } catch (x) { bad = x; } ok(bad && bad.field === 'source', 'an unknown source is refused');
ok(P.cleanLinks({ shabads: { 5: { tracks: [t1], label: 'old' } } }).shabads['5'].owner === true, 'rows from before the seed count as the owner\'s');
ok(P.cleanLinks({ shabads: { 5: { tracks: [t1], source: 'X' } } }).shabads['5'].source === '', 'an unknown source in the file is dropped, never guessed');
ok(P.SOURCES.D === 'Dasam Bani' && P.SOURCES.A === 'Amrit Keertan' && P.SOURCES.G !== P.SOURCES.D, 'Dasam Bani is its own source; A is Amrit Keertan');

// ---------- where proposals come from ----------
const text = { roman: (g) => g.replace(/[^a-z ]/g, '').trim(), isHeading: (g) => g.startsWith('HEAD') };
const lines = [
  [1, 501, 7, 1, 'HEAD raag'], [2, 501, 7, 2, 'sabh ko mit ham apna kina ||1||'], [3, 501, 7, 3, 'har ka nam dhiai ॥੧॥ ਰਹਾਉ ॥'],
  [4, 502, 8, 1, 'jin ke rang lage sach ram'], [5, 503, 9, 1, 'jin ke rang lage sach ram'], [6, 503, 9, 2, 'other words here now'],
  [7, 504, 9, 3, 'jin ke rang lage sach ram'],
];
const idx = S.shabadIndex(lines, text);
ok(idx.get(501).first === 'sabh ko mit ham apna kina ||1||' && idx.get(501).ang === 7 && idx.get(501).keys.length === 2, 'index: first sung line (heading skipped), its Ang, first and Rahao keys');
ok(S.titleMatches('Sabh Ko Meet Hum Apna Keena', idx).map((h) => h.id).join() === '501', 'a title matching the first line');
ok(S.titleMatches('Har Ka Naam Dhiaai', idx).map((h) => h.id).join() === '501', 'a title matching the Rahao line');
ok(S.titleMatches('Jin Ke Rang Lage Sach Ram', idx).length === 0, 'three Shabads sharing the line: too ambiguous, nothing');
ok(S.titleMatches('Sabh Ko', idx).length === 0 && S.titleMatches('Bhai Harjinder Singh', idx).length === 0, 'a short or name-only title: nothing');
ok(S.parseBaniOrShabad('Shabad 9001, Ang 1: placeholder test shabad [BaniDB shabad 9001]').ang === 1, 'Ang and first line from a timings file');

const u = (n) => `https://sikhlive.com/Kirtan/T/${n}.mp3`;
const mk = (n, title, heading = 'Kirtan and Shabads') => L.cleanTrack({ id: L.trackId(u(n)), heading, artist: 'Test Ragi', album: '', title, url: u(n), page: '', credit: 'Source: SikhLive.com', license: '', approved: true });
const TR = [mk('a', 'Track A'), mk('b', 'Track B'), mk('c', 'Sabh Ko Meet Hum Apna Keena'), mk('d', 'Har Ka Naam Dhiaai', 'Katha and Vichar'), mk('e', 'Track E'), mk('f', 'Sabh Ko Meet Hum Apna Keena (live)')];
const sample = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'scripts', 'kirtan-sync', 'sample', 'kirtan-file.json'), 'utf8'));
const files = [{ id: TR[0].id, raw: { ...sample, id: TR[0].id } }, { id: TR[1].id, raw: { ...sample, id: TR[1].id, grade: 'C', deployable: 'no' } }, { id: TR[4].id, raw: { kind: 'kirtan', id: TR[4].id } }];
const catalog = [
  { id: TR[0].id, status: 'done', grade: 'A', deployable: 'yes', shabad: '777', found_by: 'audio' }, // the deployed file wins
  { id: TR[4].id, status: 'done', grade: 'B', deployable: 'yes', shabad: '502', found_by: 'title+audio' },
  { id: TR[5].id, status: 'done', grade: 'C', deployable: 'no', shabad: '503', found_by: 'audio' },
  { id: 'ffffffffffff', status: 'done', grade: 'A', deployable: 'yes', shabad: '1' }, // not in the Library
  { id: TR[2].id, status: '', grade: '', deployable: '', shabad: '' },
];
const { proposals, counts } = S.buildProposals({ tracks: TR, kirtanFiles: files, catalog, lines, text });
const find = (track, sh) => proposals.find((p) => p.trackId === track.id && p.shabadId === sh);
ok(find(TR[0], 9001) && find(TR[0], 9001).confident === true && !find(TR[0], 777), 'a deployed grade A file is confident, and wins over the catalog');
ok(find(TR[1], 9001) && find(TR[1], 9001).confident === false && find(TR[1], 9001).grade === 'C', 'a grade C file only suggests');
ok(counts.badFiles === 1 && find(TR[4], 502).confident === true && find(TR[4], 502).first === 'jin ke rang lage sach ram', 'a broken file is left out; the catalog\'s grade B is confident, with the index\'s first line');
ok(find(TR[5], 503).confident === false && find(TR[5], 501) && find(TR[5], 501).by === 'title', 'a catalog grade C and a title match both wait for review');
ok(find(TR[2], 501) && find(TR[2], 501).confident === false && find(TR[2], 501).score >= S.TITLE_MIN,'a title-only match is never confident');
ok(!proposals.some((p) => p.trackId === TR[3].id), 'only Kirtan and Shabads tracks are matched by title');
ok(!proposals.some((p) => p.trackId === 'ffffffffffff') && proposals.every((p) => p.source === 'G'), 'tracks not in the Library are skipped; every Shabad here is Guru Granth Sahib (G)');
ok(proposals.every((p) => !/https?:|\.mp3/.test(JSON.stringify(p))), 'proposals hold ids and text only, no links');

// ---------- the script, on a temp DATA_DIR ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-pothiseed-'));
const kdir = path.join(dir, 'kirtan');
fs.mkdirSync(path.join(dir, 'wordsync'), { recursive: true }); fs.mkdirSync(kdir);
fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify(L.makeLibrary(TR)));
fs.writeFileSync(path.join(dir, 'wordsync', TR[0].id + '.json'), JSON.stringify({ ...sample, id: TR[0].id }));
fs.writeFileSync(path.join(kdir, 'catalog.csv'), 'id,status,grade,deployable,shabad,found_by\n' + catalog.map((c) => [c.id, c.status, c.grade, c.deployable, c.shabad, c.found_by || ''].join(',')).join('\n'));
const script = path.join(__dirname, 'scripts', 'seed-pothi.js');
const run = (...extra) => execFileSync(process.execPath, [script, '--kirtan', kdir, ...extra], { env: { ...process.env, DATA_DIR: dir }, encoding: 'utf8' });
let out = run('--dry');
ok(/Dry run/.test(out) && !fs.existsSync(path.join(dir, 'pothi.json')), 'dry run writes nothing');
out = run();
let file = JSON.parse(fs.readFileSync(path.join(dir, 'pothi.json'), 'utf8'));
ok(file.shabads['9001'].tracks.join() === TR[0].id && file.shabads['502'].tracks.join() === TR[4].id && file.shabads['503'].suggested[0].id === TR[5].id, 'the script attaches A and B, queues C');
ok(!fs.readFileSync(path.join(dir, 'pothi.json'), 'utf8').includes('.mp3'), 'pothi.json holds no audio links');
const owned = P.review(P.cleanLinks(file), { shabadId: 503, trackId: TR[5].id, action: 'reject' });
fs.writeFileSync(path.join(dir, 'pothi.json'), JSON.stringify(P.setLink(owned, { shabadId: 9001, label: 'owner', tracks: [] })));
const before = fs.readFileSync(path.join(dir, 'pothi.json'), 'utf8');
out = run();
ok(/Nothing new/.test(out) && fs.readFileSync(path.join(dir, 'pothi.json'), 'utf8') === before, 'running it again keeps every owner edit and changes nothing');
fs.rmSync(dir, { recursive: true, force: true });

process.exit(fail ? 1 : 0);
