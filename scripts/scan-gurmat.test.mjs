// Tests for scripts/scan-gurmat.mjs: which files are kirtan, the ragi of each (a ragi of the library is matched exactly, two
// different names are never joined, unsure ones go under "Ragi not identified"), duplicates, the file it writes, and that the
// audio is only read. Folders, names and tags here are made up; the audio is a few hundred KB of zeros.
// Run: node scripts/scan-gurmat.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { judge, looksLikeName, cleanName, ragiOfFile, libraryNames, classify, scan, UNKNOWN, renderDoc, countByRagi, baniOfFile, countByBani, UNKNOWN_RECITER } from './scan-gurmat.mjs';

const require = createRequire(import.meta.url);
const LL = require('../backend/locallibrary.js');
const RN = require('../backend/raginames.js');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(HERE, 'scan-gurmat.mjs');

const NAMES = [
  'Bhai Harjinder Singh (Sri Nagar Wale)', 'Surinder Singh JodhPuri', 'Prof. Darshan Singh', 'Prof. Darshan Singh Jee',
  'Ravinder Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)', 'Gurpreet Singh (Shimla Wale)', 'Hazoori Ragis', 'Ghar Sukh Vaseya Bahar Sukh Paaya',
];
// The owner's own merge (backend/raginames.js): all of these are one person.
const ALIASES = new Set(['Harjinder Singh', 'Bhai Harjinder Singh', 'Harjinder Singh Sri Nagar Wale'].map(RN.nameKey));
const canon = (n) => (ALIASES.has(RN.nameKey(n)) ? 'Bhai Harjinder Singh (Sri Nagar Wale)' : n);
const lib = libraryNames(NAMES, canon);
const file = (rel, tags = {}, extra = {}) => { const parts = rel.split('/'); return { rel, path: '/x/' + rel, name: parts.pop(), folders: parts.reverse(), bytes: 500000, sha1: '', tags: { title: '', artist: '', albumArtist: '', album: '', ...tags }, ...extra }; };
const ragiOf = (rel, tags) => ragiOfFile(file(rel, tags), lib);

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('kirtan or not: katha, simran, paath, ringtones and courses are left out', () => {
  const left = (rel, tags) => { const f = file(rel, tags); return !judge({ folders: f.folders, name: f.name, tags: f.tags, knownRagi: false }).keep; };
  for (const rel of ['Maskin ji Katha/Bhai Re Ram.mp3', 'Simrans/Naam/one.mp3', 'Paths/Bhai A Singh/Anand Sahib.mp3', 'Gurbani Download/Ringtones/Kirtan one.mp3',
    'Learn Gurmukhi in 5 Days Video Course/Shabad lesson.mp3', 'Shabads/Chandi Di Vaar Katha Part 1.mp3', 'Shabads/AVSEQ02_converted.mp3', 'Shabads/BEST SIMRAN.mp3',
    'Shabads/04-Waheguru.mp3', 'Shabads/Gurbani Kirtain Te Viyakhia.mp3', 'Vichar/Kirtan talk.mp3']) assert.ok(left(rel), `left out: ${rel}`);
  assert.ok(!left('Shabads/Bin Simran Jo Jivan Balna.mp3'), 'a shabad that has Simran in its title stays');
  assert.ok(!left('Amrit Vela/New Shabads/one.mp3'));
});
test('kirtan: needs something that says so, or a ragi of the library', () => {
  const f = file('Misc/Mera Man Lochai.mp3');
  assert.equal(judge({ folders: f.folders, name: f.name, tags: f.tags, knownRagi: false }).keep, false);
  assert.equal(judge({ folders: f.folders, name: f.name, tags: f.tags, knownRagi: true }).keep, true);
  const g = file('Kirtan/Mera Man Lochai.mp3');
  assert.equal(judge({ folders: g.folders, name: g.name, tags: g.tags }).keep, true);
});
test('names: what looks like a ragi and what is a title', () => {
  for (const n of ['Bhai Test Singh Ji', 'Sant Niranjan Singh', 'Prof Darshan Singh  Khalsa', 'Bhai Mohinderjeet Singh (Delhi Wale)', 'Gurcharan Singh Delhi Wale', 'Bhai Gurpreet Singh Mumbai Wale', 'Bibi Test Kaur', 'Bhai Joginder Singh Riar']) assert.ok(looksLikeName(n), n);
  for (const n of ['Waho Waho Gobind Singh Ji', 'Mera Man Lochai', 'Guru Nanak Dev Singh', 'Unknown Singh', 'Bhai Gurpreet Singh Ji Tusi Mehar Karo', 'Track 01', 'Har Agaadh Naa Jana Re', '']) assert.ok(!looksLikeName(n), n);
  assert.equal(cleanName('01 - Bhai Test Singh Ji [PBReligous][June 06]'), 'Bhai Test Singh Ji');
  assert.equal(cleanName('Ravinder Grewal (DjPunjab.CoM)'), 'Ravinder Grewal');
});
test('ragi of the library: exact, through the owner\'s merges, in the library\'s own spelling', () => {
  assert.equal(ragiOf('Shabads/x.mp3', { artist: 'Surinder Singh Jodhpuri' }).ragi, 'Surinder Singh JodhPuri');
  assert.equal(ragiOf('Shabads/Bhai Surinder Singh Jodhpuri/one.mp3').ragi, 'Surinder Singh JodhPuri', 'from the folder');
  assert.equal(ragiOf('Shabads/Bhai Harjinder Singh Ji - Bhai Re Raam Kaho.mp3').ragi, 'Bhai Harjinder Singh (Sri Nagar Wale)', 'from the file name, by the owner\'s merge');
  assert.equal(ragiOf('Gurbani Download/Salok Mahalla 9 Bhai Harjinder Singh ji.mp3').ragi, '', 'a name in the middle of a title is not taken');
  const r = ragiOf('Shabads/x.mp3', { artist: 'Bhai Harjinder Singh Ji' });
  assert.equal(r.ragi, 'Bhai Harjinder Singh (Sri Nagar Wale)'); assert.equal(r.from, 'library');
});
test('never merge two different ragis', () => {
  // The tag says the library's Harjinder Singh, the folder says another place: it is not the Sri Nagar ragi.
  const a = ragiOf('Shabads/Harjinder Singh Delhi Wale/one.mp3', { artist: 'Bhai Harjinder Singh' });
  assert.equal(a.ragi, 'Harjinder Singh Delhi Wale'); assert.equal(a.from, 'name');
  // A bare name is not joined to a library name that has a bracket: it keeps its own exact name.
  const b = ragiOf('Shabads/x.mp3', { artist: 'Bhai Gurpreet Singh Ji' });
  assert.equal(b.ragi, 'Bhai Gurpreet Singh Ji'); assert.equal(b.from, 'name');
  const c = ragiOf('Amrit Vela/Bhai Gurpreet Singh Mumbai Wale/one.mp3', { artist: 'Bhai Gurpreet Singh Ji' });
  assert.equal(c.ragi, 'Bhai Gurpreet Singh Mumbai Wale', 'the longer spelling of the same person');
  // Prof Darshan Singh Khalsa is not silently the library's Prof. Darshan Singh.
  assert.equal(ragiOf('Shabads/x.mp3', { artist: 'Prof Darshan Singh Khalsa' }).from, 'name');
  // Two names on one file: unsure.
  const d = ragiOf('Shabads/Bhai Surinder Singh Jodhpuri/one.mp3', { artist: 'Sant Niranjan Singh' });
  assert.equal(d.ragi, ''); assert.match(d.note, /Two different names/);
  // A title the library holds as a ragi is not a ragi.
  assert.equal(ragiOf('Shabads/Ghar Sukh Vaseya Bahar Sukh Paaya.mp3', { artist: 'Ghar Sukh Vaseya Bahar Sukh Paaya' }).ragi, '');
  assert.equal(ragiOf('Shabads/Hazoori Ragis/one.mp3').ragi, 'Hazoori Ragis', 'a jatha name of the library is');
});
test('classify: groups by exact name, one spelling, not identified last, duplicates once', () => {
  const files = [
    file('Shabads/Darshan Singh Khalsa/a.mp3', { artist: 'Prof Darshan Singh  Khalsa', title: 'Charan Kamal' }),
    file('Shabads/Darshan Singh Khalsa/b.mp3', { artist: 'Prof. Darshan Singh Khalsa', title: 'Garab Palat' }),
    file('Shabads/Darshan Singh Khalsa/c.mp3', { artist: 'Prof Darshan Singh Khalsa', title: 'Ek Suhagan' }),
    file('Shabads/Darshan Singh Khalsa/d.mp3', { title: 'Folder only' }),
    file('Shabads/Bhai Surinder Singh Jodhpuri/e.mp3'),
    file('Shabads/Bhai Surinder Singh Jodhpuri/e-copy.mp3', {}, { sha1: 'abc' }),
    file('Shabads/Bhai Surinder Singh Jodhpuri/e-same.mp3', {}, { sha1: 'abc' }),
    file('Shabads/Unnamed one.mp3'),
    file('Shabads/Katha/f.mp3'),
    file('Shabads/small.mp3', {}, { bytes: 1000 }),
  ];
  const r = classify(files, lib);
  const rows = countByRagi(r.items);
  assert.deepEqual(rows.map((x) => [x.name, x.count]), [['Prof Darshan Singh Khalsa', 4], ['Surinder Singh JodhPuri', 2], [UNKNOWN, 1]]);
  assert.ok(rows.find((x) => x.name === 'Surinder Singh JodhPuri').inLibrary);
  assert.equal(r.skipped['the same recording as another file'], 1);
  assert.equal(r.skipped['under 300 KB'], 1);
  assert.ok(Object.keys(r.skipped).some((k) => /katha/.test(k)));
  assert.equal(r.items.find((x) => x.file.endsWith('d.mp3')).ragi, 'Prof Darshan Singh Khalsa', 'a folder-only file takes the spelling of its neighbours');
  for (const it of r.items) assert.equal(it.id, LL.itemId(it.file));
});
test('spellings: one name written two ways is one name; a surname or town after Singh is still a name', () => {
  const a = ragiOf('Shabads/Bhai Surinder Singh Jodhpuri/one.mp3', { artist: 'Surender Singh Jodhpuri' });
  assert.equal(a.ragi, 'Surinder Singh JodhPuri', 'the library spells Surinder and Surender the same');
  for (const n of ['Bhai Davinder Singh Sodhi', 'Manpreet Singh Kanpuri', 'Bhai Test Singh Ji Sodhi']) assert.ok(looksLikeName(n), n);
  assert.ok(!looksLikeName('Bhai Test Singh Tusi Mehar'), 'a title is not a name');
  assert.equal(ragiOf('Shabads/Satgur Apne Suni Ardas - Bhai Davinder Singh Sodhi.mp3').ragi, 'Bhai Davinder Singh Sodhi');
});
test('banis of the Nitnem and a kathavachak\'s recitations are not kirtan, even with a kirtan word in the name', () => {
  for (const rel of ['Sisganj/27-Kirtan Sohila 4minutes.mp3', 'Sisganj/15-Shabad Hazare M5 8Minutes.mp3', 'Shabads/Giani Thakur Singh Ji - Anything.mp3', 'Shabads/GTS LATEST/Kirtan one.mp3']) {
    const f = file(rel); assert.equal(judge({ folders: f.folders, name: f.name, tags: f.tags, knownRagi: true }).keep, false, rel);
  }
  assert.equal(cleanName('Bhai Satvinder Singh (Delhi Wale)(Jatt.fm)'), 'Bhai Satvinder Singh (Delhi Wale)');
});
test('the album does not leave a kirtan out, and a number after the word still does', () => {
  const f = file('Amrit Vela/Bhai A Singh/2_Charnah_Gobind_Maarag.mp3', { album: 'Naam Simran' });
  assert.equal(judge({ folders: f.folders, name: f.name, tags: f.tags, knownRagi: false }).keep, true);
  const g = file('Shabads/Prof Darshan Singh  Khalsa - Gurbani Kirtain Te Viyakhia2.mp3');
  assert.equal(judge({ folders: g.folders, name: g.name, tags: g.tags, knownRagi: false }).keep, false);
});
test('the same recording in two folders is listed once (same bytes, or the same size and name)', () => {
  const a = file('Amrit Vela/Bhai Test Singh/5_Aavoh_Sajna.mp3', {}, { bytes: 600000 });
  const b = file('Gurbani Download/AmritVela Kirtan/Bhai Test Singh/5_Aavoh_Sajna.mp3', {}, { bytes: 600000 });
  const c = file('Gurbani Download/AmritVela Kirtan/Bhai Test Singh/5_Aavoh_Sajna_other.mp3', {}, { bytes: 600001 });
  const r = classify([a, b, c], lib);
  assert.equal(r.items.length, 2); assert.equal(r.skipped['the same recording as another file'], 1);
  assert.ok(r.items.some((x) => x.file === a.rel), 'the first path is kept');
});
test('the table in docs: counts per ragi, and what was left out', () => {
  const r = classify([file('Shabads/Bhai Surinder Singh Jodhpuri/e.mp3'), file('Shabads/Nobody.mp3'), file('Simrans/s.mp3')], lib);
  const md = renderDoc({ root: 'L:/Gurmat', rows: countByRagi(r.items), total: r.items.length, skipped: r.skipped, skipExamples: r.skipExamples, maybe: [], madeOn: '2026-12-24' });
  assert.match(md, /\| Surinder Singh JodhPuri \| 1 \| a ragi already in the Kirtan library \|/);
  assert.match(md, /\| Ragi not identified \| 1 \|/);
  assert.match(md, /## Left out/);
});

// ---------- the command, on a made-up folder ----------
function id3(artist, title) {
  const frame = (idv, text) => { const b = Buffer.concat([Buffer.from([0]), Buffer.from(text, 'latin1')]); const h = Buffer.alloc(10); h.write(idv, 0, 'latin1'); h.writeUInt32BE(b.length, 4); return Buffer.concat([h, b]); };
  const body = Buffer.concat([frame('TPE1', artist), frame('TIT2', title)].filter((x) => x.length > 12));
  const head = Buffer.alloc(10); head.write('ID3', 0, 'latin1'); head[3] = 3;
  head[6] = (body.length >> 21) & 0x7f; head[7] = (body.length >> 14) & 0x7f; head[8] = (body.length >> 7) & 0x7f; head[9] = body.length & 0x7f;
  return Buffer.concat([head, body]);
}
const snapshot = (dir) => { const out = []; (function w(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) w(f); else out.push(`${path.relative(dir, f)}:${fs.statSync(f).size}:${fs.statSync(f).mtimeMs}`); } })(dir); return out.sort(); };

test('the command: writes only local-library.json, reads the tags, leaves the audio alone', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-scan-'));
  try {
    const music = path.join(dir, 'music'), data = path.join(dir, 'data');
    const put = (rel, artist, title, fill = 0) => { const f = path.join(music, ...rel.split('/')); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.concat([id3(artist, title), Buffer.alloc(400 * 1024, fill)])); };
    put('Shabads/Favourite/one.mp3', 'Bhai Harjinder Singh Ji', 'Mera Man Lochai', 1);
    put('Shabads/Favourite/two.mp3', 'Bhai Harjinder Singh', 'Kirpa Karo', 2);
    put('Shabads/Other/three.mp3', 'Bhai Test Singh Ji', 'Hari Hari', 3);
    put('Shabads/Other/four.mp3', '', 'Nameless', 4);
    put('Shabads/Other/four-copy.mp3', '', 'Nameless', 4);
    put('Katha/talk.mp3', 'Giani Test Singh', 'Katha one', 5);
    put('Simrans/s.mp3', '', 'Waheguru', 6);
    fs.mkdirSync(data);
    const T = (tid, artist, title) => ({ id: tid, heading: 'Kirtan and Shabads', artist, album: '', title, url: `https://www.sikhlive.com/k/${tid}.mp3`, page: '', credit: 'Source: SikhLive.com', license: 'Permission given to owner', approved: true });
    fs.writeFileSync(path.join(data, 'library.json'), JSON.stringify({ format: 'sangat-saathi-library', importedAt: '2026-12-20T00:00:00Z', source: 'test', count: 1, tracks: [T('a00000000001', 'Bhai Harjinder Singh (Sri Nagar Wale)', 'Tera Naam')] }));
    const before = snapshot(music), dataBefore = fs.readdirSync(data).sort();
    const doc = path.join(dir, 'out', 'list.md');
    const out = execFileSync(process.execPath, [SCRIPT, music, data, '--doc', doc], { encoding: 'utf8' });
    assert.deepEqual(snapshot(music), before, 'the music folder is not changed');
    const added = fs.readdirSync(data).filter((f) => !dataBefore.includes(f));
    assert.deepEqual(added, ['local-library.json'], 'only the list is added to DATA_DIR');
    const j = JSON.parse(fs.readFileSync(path.join(data, 'local-library.json'), 'utf8'));
    assert.equal(j.format, LL.FORMAT); assert.equal(j.root, path.resolve(music));
    const by = {}; for (const it of j.items) (by[it.ragi] = by[it.ragi] || []).push(it.title);
    assert.deepEqual(Object.keys(by).sort(), ['Bhai Harjinder Singh (Sri Nagar Wale)', 'Bhai Test Singh Ji', UNKNOWN].sort());
    assert.equal(by['Bhai Harjinder Singh (Sri Nagar Wale)'].length, 2, 'more Harjinder Singh shabads go into the existing list');
    assert.equal(by[UNKNOWN].length, 1, 'the same recording twice is listed once');
    assert.ok(!j.items.some((it) => /katha|simran/i.test(it.file)));
    const idx = LL.cleanFile(j); assert.equal(idx.items.length, j.items.length, 'the server accepts every row');
    for (const it of idx.items) assert.ok(fs.existsSync(path.join(idx.root, ...it.file.split('/'))), it.file);
    assert.match(out, /4 recordings under 2 ragis/);
    assert.match(fs.readFileSync(doc, 'utf8'), /\| Bhai Harjinder Singh \(Sri Nagar Wale\) \| 2 \| a ragi already in the Kirtan library \|/);
    // Run again: the same list.
    execFileSync(process.execPath, [SCRIPT, music, data], { encoding: 'utf8' });
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(data, 'local-library.json'), 'utf8')).items, j.items);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
test('the command: two folders are needed, and both must exist', () => {
  const r1 = spawnSync(process.execPath, [SCRIPT, os.tmpdir()], { encoding: 'utf8' });
  assert.equal(r1.status, 1); assert.match(r1.stderr, /Usage: node scripts\/scan-gurmat\.mjs/);
  const r2 = spawnSync(process.execPath, [SCRIPT, path.join(os.tmpdir(), 'ss-no-such-folder'), os.tmpdir()], { encoding: 'utf8' });
  assert.equal(r2.status, 1); assert.match(r2.stderr, /is not a folder/);
});
test('scan(): a folder with no library still lists, every name exact', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-scan2-'));
  try {
    const f = path.join(dir, 'Kirtan', 'Bhai Test Singh', 'a.mp3'); fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, Buffer.alloc(400 * 1024, 7));
    const r = scan(dir, dir, { names: [] });
    assert.equal(r.total, 1); assert.equal(r.file.items[0].ragi, 'Bhai Test Singh');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('Nitnem and paath: the bani from the name, katha and series left out, the reciter from tags, folders or a jatha', () => {
  const bani = (rel, tags) => baniOfFile(file(rel, tags));
  assert.equal(bani('Paths/Bhai Test Singh - Japji Sahib.mp3'), 2);
  assert.equal(bani('Nitnem/Rehraas Sahib.mp3'), 21);
  assert.equal(bani('Nitnem/Kirtan Sohila.mp3'), 23);
  assert.equal(bani('Nitnem/01.mp3', { title: 'Anand Sahib', album: '', artist: '', albumArtist: '' }), 10, 'the title tag counts');
  assert.equal(bani('Nitnem/Japji Sahib and Jaap Sahib.mp3'), null, 'two banis in one name match none');
  for (const rel of ['Katha/Japji Sahib.mp3', 'Nitnem/Japji Sahib Katha.mp3', 'Nitnem/Japji Sahib Vyakhay.mp3', 'Sisganj/02-JapJiSahib 81 PART/01-Jap Ji Sahib.mp3',
    'Nitnem/Jap Ji Sahib Da Mahatam.mp3', 'Simrans/Japji Sahib.mp3', 'Sisganj/Giani Thakur Singh Anand Sahib Katha.mp3', 'Shabads/Bhai Test Singh/Gur Ki Mahima.mp3']) assert.equal(bani(rel), null, rel);
  const files = [
    file('Paths/Bhai Test Singh/Japji Sahib.mp3', { artist: 'Bhai Test Singh', title: '', album: '', albumArtist: '' }),
    file('Paths/Anahad Bani Jatha/Japji Sahib by Akal Academy - Anahad Bani Jatha Gurdwara.mp3'),
    file('Nitnem Bhai Qzx Singh Ji 16KBPS/Rehras Sahib.mp3'),
    file('Paths/[BHAI QZX SINGH JI]/Anand Sahib.mp3'),
    file('Paths/Nobody/Chaupai Sahib.mp3'),
    file('Paths/Two/Bhai A Singh and Bhai B Singh/Sukhmani Sahib.mp3'),
    file('Shabads/Bhai Test Singh/Kirtan Sohila Hazoori.mp3'),
  ];
  const r = classify(files, lib);
  const by = Object.fromEntries(r.paath.map((p) => [p.file.split('/').pop(), p]));
  assert.equal(by['Japji Sahib.mp3'].reciter, 'Bhai Test Singh'); assert.equal(by['Japji Sahib.mp3'].baniId, 2);
  assert.equal(by['Japji Sahib by Akal Academy - Anahad Bani Jatha Gurdwara.mp3'].reciter, 'Anahad Bani Jatha');
  assert.equal(by['Rehras Sahib.mp3'].reciter, 'Bhai Qzx Singh', 'a name inside a longer folder name');
  assert.equal(by['Anand Sahib.mp3'].reciter, 'Bhai Qzx Singh', 'a name in capitals and brackets is shown in ordinary capitals');
  assert.equal(by['Chaupai Sahib.mp3'].reciter, UNKNOWN_RECITER, 'no name: not identified, never guessed');
  const b = countByBani(r.paath);
  assert.deepEqual(b.map((x) => x.baniId), [2, 9, 10, 21, 23, 31], 'the Nitnem banis in their daily order, then the others');
  assert.ok(r.paath.every((p) => !p.file.includes('..') && p.id === LL.itemId(p.file)));
  const keptRagi = new Set(r.items.map((i) => i.file));
  assert.ok(r.paath.every((p) => !keptRagi.has(p.file)), 'a file is in the kirtan list or the Nitnem list, never both');
});

test('the command: the Nitnem and paath list is written beside the kirtan list, the server accepts every row, nothing is copied', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-scan3-'));
  try {
    const music = path.join(dir, 'music'), data = path.join(dir, 'data');
    fs.mkdirSync(path.join(music, 'Paths', 'Bhai Test Singh'), { recursive: true }); fs.mkdirSync(data);
    const a = path.join(music, 'Paths', 'Bhai Test Singh', 'Japji Sahib.mp3'); fs.writeFileSync(a, Buffer.alloc(400 * 1024, 3));
    fs.writeFileSync(path.join(music, 'Paths', 'Bhai Test Singh', 'Japji Sahib Katha.mp3'), Buffer.alloc(400 * 1024, 4));
    const before = fs.readFileSync(a);
    const r = scan(music, data, { names: [] });
    assert.equal(r.file.paath.length, 1); assert.equal(r.file.paath[0].baniId, 2); assert.equal(r.file.paath[0].reciter, 'Bhai Test Singh');
    const idx = LL.cleanFile(r.file); assert.equal(idx.paath.length, 1, 'the server accepts the row');
    assert.deepEqual(fs.readFileSync(a), before, 'the audio is unchanged');
    assert.deepEqual(fs.readdirSync(data), [], 'scan() itself writes nothing');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

let n = 0;
for (const [name, fn] of tests) { try { fn(); n++; console.log(`ok  : ${name}`); } catch (e) { console.error(`FAIL: ${name}\n${e.stack}`); process.exitCode = 1; } }
console.log(`${n} of ${tests.length} passed`);
