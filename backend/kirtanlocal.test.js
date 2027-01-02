// Tests for our own kirtan copies (backend/kirtanlocal.js, feat_kirtan_local) and the sorter (scripts/kirtan-sort.js):
// the index file, the paths it may name, how copies change the Kirtan library, the plan (ragi, Shabad, duplicates),
// the tag reader, and the server: the switch, the list and the audio route. Names and titles are made up.
// Run: node kirtanlocal.test.js
const { pickPort } = require('./testport.js');
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn, execFileSync } = require('child_process');
const KL = require('./kirtanlocal');
const KS = require('./scripts/kirtan-sort');
const K = require('./kirtanlibrary');

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const ROOT = path.resolve(os.tmpdir(), 'copies');
const id = (n) => String(n).padStart(16, '0').replace(/^0/, 'a');

test('paths: only relative paths inside the folder, of a type we play', () => {
  assert.equal(KL.safeRel('Bhai Test Singh/one.mp3'), 'Bhai Test Singh/one.mp3');
  assert.equal(KL.safeRel('Bhai Test Singh\\one.MP3'), 'Bhai Test Singh/one.MP3');
  for (const bad of ['../x.mp3', 'a/../../x.mp3', '/etc/x.mp3', 'C:/x.mp3', 'c:x.mp3', 'a//x.mp3', 'a/x.exe', 'a/x', '', 'a/./x.mp3']) assert.equal(KL.safeRel(bad), '', bad);
  assert.equal(KL.fileOf(ROOT, 'a/x.mp3'), path.join(ROOT, 'a', 'x.mp3'));
  assert.equal(KL.fileOf(ROOT, '../x.mp3'), '');
  assert.equal(KL.fileOf('', 'a/x.mp3'), '');
  // The folder may be a whole drive (the owner's recordings are listed from L:\\ itself): its files are inside it too.
  const drive = path.parse(ROOT).root, rel = path.relative(drive, path.join(ROOT, 'x.mp3')).split(path.sep).join('/');
  assert.equal(KL.fileOf(drive, rel), path.join(ROOT, 'x.mp3'));
  assert.equal(KL.fileOf(drive, '../x.mp3'), '');
  assert.ok(!KL.inside(ROOT, ROOT + '-other' + path.sep + 'x.mp3') && KL.inside(drive, path.join(ROOT, 'x.mp3')));
});

test('the index: format, folder and items are checked; a link is given to one copy only', () => {
  assert.equal(KL.cleanFile(null).items.length, 0);
  assert.equal(KL.cleanFile({ format: 'other', root: ROOT, items: [{ id: id(1), file: 'a/x.mp3', ragi: 'R', title: 'T' }] }).items.length, 0);
  assert.equal(KL.cleanFile({ format: KL.FORMAT, root: 'relative/dir', items: [{ id: id(1), file: 'a/x.mp3', ragi: 'R', title: 'T' }] }).items.length, 0);
  const f = KL.cleanFile({ format: KL.FORMAT, root: ROOT, items: [
    { id: id(1), file: 'a/x.mp3', ragi: 'R', title: 'T', swap: 'library:a00000000001' },
    { id: id(2), file: 'a/y.mp3', ragi: 'R', title: 'T2', swap: 'library:a00000000001', replaces: ['list:k1', 'bad id with space'] },
    { id: id(3), file: '../z.mp3', ragi: 'R', title: 'T' },
    { id: 'short', file: 'a/w.mp3', ragi: 'R', title: 'T' },
    { id: id(4), file: 'a/v.mp3', ragi: '', title: 'T' },
    { id: id(1), file: 'a/u.mp3', ragi: 'R', title: 'T' },
  ] });
  assert.deepEqual(f.items.map((i) => i.id), [id(1), id(2)]);
  assert.equal(f.items[1].swap, '', 'the same Library track is not given to a second copy');
  assert.deepEqual(f.items[1].replaces, ['list:k1']);
  assert.ok(f.byId.has(id(1)));
});

const lib = (tid, title, ragi, extra = {}) => ({ id: `library:${tid}`, from: 'library', title, ragi, raga: '', via: '', ang: null, shabadId: null, source: 'SikhLive.com', credit: 'Source: SikhLive.com',
  url: `https://www.sikhlive.com/k/${tid}.mp3`, audio: `https://www.sikhlive.com/k/${tid}.mp3`, play: 'bar', opens: 'in-app player', trackId: tid, row: { id: tid, url: `https://www.sikhlive.com/k/${tid}.mp3` }, ...extra });
const row = (rid, title, ragi, extra = {}) => ({ id: `list:${rid}`, from: 'list', title, ragi, raga: '', via: '', source: 'SoundCloud', credit: 'c', url: `https://soundcloud.com/x/${rid}`, audio: '', play: 'official', opens: 'official page', trackId: '', ...extra });

test('applying the copies: same recording plays ours, same Shabad leaves, new ones join, the rest stays', () => {
  const entries = [
    lib('a00000000001', 'Mera Man Lochai', 'Bhai Test Singh', { raga: 'majh', via: 'ang', ang: 96, karaoke: 'A' }),
    row('k1', 'Kirpa Karo Prabh', 'Bhai Test Singh', { raga: 'asa', via: 'owner', ang: 400 }),
    lib('a00000000003', 'Untouched Shabad', 'Bhai Other Singh'),
  ];
  const index = KL.cleanFile({ format: KL.FORMAT, root: ROOT, items: [
    { id: id(1), file: 'Bhai Test Singh/a.mp3', ragi: 'Bhai Test Singh', title: 'Mera Man Lochai', swap: 'library:a00000000001' },
    { id: id(2), file: 'Bhai Test Singh/b.mp3', ragi: 'Bhai Test Singh', title: 'kirpa karo prabh live', replaces: ['list:k1'] },
    { id: id(3), file: 'Bhai Test Singh/c.mp3', ragi: 'Bhai Test Singh', title: 'Something new (Raag Bilaval)' },
  ] });
  const out = KL.applyLocal(entries, index, { ragaFromTitle: K.ragaFromTitle });
  assert.equal(out.length, 4);
  const a = out.find((e) => e.id === 'library:a00000000001');
  assert.equal(a.audio, `/api/kirtan-local/${id(1)}`); assert.equal(a.url, a.audio);
  assert.equal(a.raga, 'majh'); assert.equal(a.trackId, 'a00000000001'); assert.equal(a.karaoke, 'A', 'the same recording keeps its karaoke');
  assert.equal(a.row.url, a.audio, 'the dashboard plays our copy too');
  assert.ok(!out.some((e) => e.id === 'list:k1'), 'the outside link of the same Shabad by the same ragi leaves');
  const b = out.find((e) => e.id === `local:${id(2)}`);
  assert.equal(b.title, 'Kirpa Karo Prabh'); assert.equal(b.raga, 'asa'); assert.equal(b.ang, 400); assert.equal(b.play, 'bar'); assert.equal(b.trackId, '');
  const c = out.find((e) => e.id === `local:${id(3)}`);
  assert.equal(c.raga, 'bilaval'); assert.equal(c.via, 'title'); assert.equal(c.ragi, 'Bhai Test Singh'); assert.equal(c.source, KL.SOURCE);
  assert.deepEqual(out.find((e) => e.id === 'library:a00000000003'), entries[2], 'every other entry is unchanged');
  assert.equal(KL.applyLocal(entries, KL.cleanFile(null)), entries);
  // A copy whose Library track is gone still shows, as a new entry.
  const lone = KL.applyLocal([], KL.cleanFile({ format: KL.FORMAT, root: ROOT, items: [{ id: id(5), file: 'R/x.mp3', ragi: 'R', title: 'Gone Track', swap: 'library:a0000000000f' }] }));
  assert.deepEqual(lone.map((e) => e.id), [`local:${id(5)}`]);
  // Over https the paths become full addresses (apps built before our copies play https only).
  const abs = KL.absolute({ items: [a, entries[2]], portals: [] }, KL.httpsBase({ headers: { host: 'ss.example.org', 'x-forwarded-proto': 'https' } }));
  assert.equal(abs.items[0].audio, `https://ss.example.org/api/kirtan-local/${id(1)}`); assert.equal(abs.items[0].url, abs.items[0].audio);
  assert.equal(abs.items[1], entries[2]);
  assert.equal(KL.httpsBase({ headers: { host: '192.168.1.5:4000' }, socket: {} }), '', 'plain http: the path stays, the app adds its server');
  assert.equal(KL.httpsBase({ headers: { host: 'evil.org/x', 'x-forwarded-proto': 'https' } }), '');
  // The public answer keeps our copies (play bar, a link) and never lists them as Portals.
  const v = K.view(out, { offset: 0, limit: 50 });
  assert.equal(v.total, 4); assert.ok(!v.portals.some((p) => p.id.startsWith('local:')));
});

test('ragi names: titles of courtesy and spellings meet; a name without its bracket only when one ragi has it', () => {
  const idx = KL.ragiIndex(['Ravinder Singh', 'Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)', 'Bhai Harjinder Singh (Sri Nagar Wale)', 'Jaswant Singh (A)', 'Jaswant Singh (B)']);
  assert.deepEqual(KL.ragiOf('Bhai Sahib Bhai Ravinder Singh Ji', idx), { name: 'Ravinder Singh', level: 'sure' });
  assert.deepEqual(KL.ragiOf('Raveender Sing', idx), { name: 'Ravinder Singh', level: 'sure' });
  assert.deepEqual(KL.ragiOf('03 - Ravinder Singh - Mera Man', idx), { name: 'Ravinder Singh', level: 'sure' });
  assert.deepEqual(KL.ragiOf('Bhai Harjinder Singh Ji Srinagar Wale', idx), { name: 'Bhai Harjinder Singh (Sri Nagar Wale)', level: 'sure' });
  assert.deepEqual(KL.ragiOf('Bhai Balbir Singh', idx), { name: 'Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)', level: 'likely' });
  assert.equal(KL.ragiOf('Jaswant Singh', idx), null, 'two ragis share the short name: no guess');
  assert.equal(KL.ragiOf('Bhai Unknown Singh', idx), null);
  assert.equal(KL.ragiOf('Harjinder Singh', idx, (n) => (n === 'Harjinder Singh' ? 'Bhai Harjinder Singh (Sri Nagar Wale)' : n)).name, 'Bhai Harjinder Singh (Sri Nagar Wale)', 'the owner\'s merges count');
  assert.equal(KL.suggestRagi('Bhai Ravinder Singh Ji Live Delhi 2019', idx), 'Ravinder Singh');
});

test('title keys: ragi name, numbers and watermark words do not count', () => {
  assert.equal(KL.titleKey('01 - Kirpa Karo Prabh - Bhai Test Singh (SikhLive.Com).mp3', 'Bhai Test Singh'), KL.titleKey('Kirpa Karo Prabh', 'Bhai Test Singh'));
  assert.equal(KL.titleKey('Keerpa Karo Prabh Ji', 'Bhai Test Singh'), KL.titleKey('Kirpa Karo Prabh', ''));
  assert.equal(KL.titleKey('Shabad', ''), '', 'under two words: no key');
  assert.notEqual(KL.titleKey('Kirpa Karo Prabh', ''), KL.titleKey('Kirpa Karo Hari', ''));
});

const file = (p, extra = {}) => ({ path: p, name: path.basename(p), folders: path.dirname(p).split('/').filter(Boolean).reverse(), bytes: 5e6, sha1: '', tags: { title: '', artist: '', albumArtist: '', album: '' }, ...extra });
test('the plan: sure ragi sorts, the same Shabad is found, anything unsure goes to review, duplicates are skipped', () => {
  const entries = [
    lib('a00000000001', 'Mera Man Lochai', 'Ravinder Singh'),
    lib('a00000000002', 'Kirpa Karo Prabh', 'Ravinder Singh'),
    lib('a00000000004', 'Two Takes Shabad', 'Ravinder Singh'), lib('a00000000005', 'Two Takes Shabad', 'Ravinder Singh'),
    row('k1', 'Jo Mange Thakur', 'Ravinder Singh'),
    lib('a00000000003', 'Other Lovely Words', 'Balbir Singh (Hazoori Ragi)'),
  ];
  const files = [
    file('/L/audio-library/files/a00000000001.mp3'),
    file('/L/Downloads/Kirtan/Bhai Ravinder Singh Ji/02 Kirpa Karo Prabh.mp3', { sha1: 'h1' }),
    file('/L/Downloads/Kirtan/copy/02 Kirpa Karo Prabh.mp3', { sha1: 'h1' }),
    file('/L/Downloads/x/jo mange thakur.mp3', { tags: { title: 'Jo Mange Thakur', artist: 'Bhai Sahib Ravinder Singh', albumArtist: '', album: '' } }),
    file('/L/Downloads/x/two takes.mp3', { tags: { title: 'Two Takes Shabad', artist: 'Ravinder Singh', albumArtist: '', album: '' } }),
    file('/L/Downloads/Bhai Balbir Singh/Other Lovely Words.mp3'),
    file('/L/Downloads/Ravinder Singh/mix.mp3', { tags: { title: 'Mix', artist: 'Bhai Balbir Singh (Hazoori Ragi)', albumArtist: '', album: '' } }),
    file('/L/Downloads/Misc/Bhai Ravinder Singh Live Delhi/song.mp3'),
    file('/L/Downloads/Misc/k00000000001.mp3', { name: 'k00000000001.mp3' }),
  ];
  const rows = KL.plan(files, entries);
  const at = (p) => rows.find((r) => r.file === p);
  assert.deepEqual([at(files[0].path).action, at(files[0].path).swap, at(files[0].path).how], ['sort', 'library:a00000000001', 'Library track id']);
  const b = at(files[1].path);
  assert.deepEqual([b.action, b.ragi, b.how, b.replaces], ['sort', 'Ravinder Singh', 'folder', 'library:a00000000002']);
  assert.equal(at(files[2].path).action, 'duplicate');
  const d = at(files[3].path);
  assert.deepEqual([d.action, d.how, d.replaces], ['sort', 'artist tag', 'list:k1']);
  const e = at(files[4].path);
  assert.equal(e.action, 'sort'); assert.equal(e.replaces, ''); assert.match(e.note, /2 recordings/, 'two takes of the Shabad: no link removed');
  const f = at(files[5].path);
  const sure = KL.plan([file('/L/d/Bhai Balbir Singh (Hazoori Ragi)/Other Lovely Words.mp3', { tags: { title: '', artist: 'Bhai Balbir Singh', albumArtist: '', album: '' } })], entries)[0];
  assert.deepEqual([sure.level, sure.how, sure.replaces], ['sure', 'folder', 'library:a00000000003'], 'a sure name wins over a likely one');
  assert.deepEqual([f.action, f.level, f.replaces], ['sort', 'likely', ''], 'a likely ragi sorts but takes no link away');
  const g = at(files[6].path);
  assert.equal(g.action, 'review'); assert.match(g.note, /Two ragis/);
  const h = at(files[7].path);
  assert.equal(h.action, 'review'); assert.match(h.note, /maybe Ravinder Singh/);
  assert.equal(at(files[8].path).action, 'review');
});

test('the plan: the same file name as a Library link is the same recording', () => {
  const entries = [lib('a00000000001', 'Mera Man Lochai', 'Ravinder Singh', { audio: 'https://www.sikhlive.com/k/Mera%20Man%20Lochai%20-%20Ravinder%20Singh.mp3' })];
  const rows = KL.plan([file('/L/d/Ravinder Singh/Mera Man Lochai - Ravinder Singh.mp3')], entries);
  assert.equal(rows[0].swap, 'library:a00000000001');
});

// A small ID3v2.3 tag: TIT2 in UTF-16, TPE1 in Latin-1, then frames of audio.
function id3(frames) {
  const body = Buffer.concat(frames.map(([fid, data]) => { const h = Buffer.alloc(10); h.write(fid, 0, 'latin1'); h.writeUInt32BE(data.length, 4); return Buffer.concat([h, data]); }));
  const size = body.length + 64, head = Buffer.from([0x49, 0x44, 0x33, 3, 0, 0, (size >> 21) & 0x7f, (size >> 14) & 0x7f, (size >> 7) & 0x7f, size & 0x7f]);
  return Buffer.concat([head, body, Buffer.alloc(64)]);
}
test('tags: ID3v2 (UTF-16 and Latin-1) and ID3v1', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-tags-'));
  try {
    const utf16 = Buffer.concat([Buffer.from([1, 0xff, 0xfe]), Buffer.from('ਮੇਰਾ ਮਨੁ', 'utf16le')]);
    fs.writeFileSync(path.join(dir, 'a.mp3'), Buffer.concat([id3([['TIT2', utf16], ['TPE1', Buffer.from('\0Bhai Test Singh', 'latin1')], ['TALB', Buffer.from('\x03Album', 'utf8')]]), Buffer.alloc(4000, 0xff)]));
    assert.deepEqual(KS.readTags(path.join(dir, 'a.mp3')), { title: 'ਮੇਰਾ ਮਨੁ', artist: 'Bhai Test Singh', albumArtist: '', album: 'Album' });
    const v1 = Buffer.alloc(128); v1.write('TAG', 0, 'latin1'); v1.write('Old Title', 3, 'latin1'); v1.write('Old Ragi', 33, 'latin1');
    fs.writeFileSync(path.join(dir, 'b.mp3'), Buffer.concat([Buffer.alloc(4000, 0xff), v1]));
    assert.deepEqual(KS.readTags(path.join(dir, 'b.mp3')), { title: 'Old Title', artist: 'Old Ragi', albumArtist: '', album: '' });
    fs.writeFileSync(path.join(dir, 'c.mp3'), Buffer.from('ID3garbage'));
    assert.doesNotThrow(() => KS.readTags(path.join(dir, 'c.mp3')));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('the sorter: work folders and our own output are left out; names do not collide; dry run then apply copies', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-sort-'));
  try {
    const big = Buffer.alloc(400 * 1024, 1);
    const put = (rel, buf = big) => { const f = path.join(dir, ...rel.split('/')); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf); return f; };
    put('drive/Downloads/Bhai Ravinder Singh/Kirpa Karo Prabh.mp3');
    put('drive/Downloads/Ravinder Singh/Kirpa Karo Prabh.mp3', Buffer.alloc(410 * 1024, 2));
    put('drive/node_modules/x/Ravinder Singh.mp3'); put('drive/sing-kit/out/Ravinder Singh.mp3'); put('drive/kirtan/a00000000009/audio.mp3');
    put('drive/Downloads/Ravinder Singh/tiny.mp3', Buffer.alloc(1000));
    put('drive/Downloads/Unknown/Hello World.mp3', Buffer.alloc(420 * 1024, 3));
    const data = path.join(dir, 'data'); fs.mkdirSync(data);
    const t = (tid, title) => ({ id: tid, heading: 'Kirtan and Shabads', artist: 'Ravinder Singh', album: '', title, url: `https://www.sikhlive.com/k/${tid}.mp3`, page: '', credit: 'Source: SikhLive.com', license: 'Permission given to owner', approved: true });
    fs.writeFileSync(path.join(data, 'library.json'), JSON.stringify({ format: 'sangat-saathi-library', importedAt: '2026-12-20T00:00:00Z', source: 'test', count: 1, tracks: [t('a00000000002', 'Kirpa Karo Prabh')] }));
    const dest = path.join(dir, 'drive', 'Gurbani App Data', 'audio-library', 'kirtan-by-ragi'), out = path.join(dir, 'plans');
    const script = path.join(__dirname, 'scripts', 'kirtan-sort.js');
    const log = execFileSync(process.execPath, [script, '--data', data, '--scan', path.join(dir, 'drive'), '--dest', dest, '--out', out], { encoding: 'utf8' });
    assert.match(log, /Files found: 3/); assert.match(log, /To sort: 2 into 1 ragi folders/); assert.match(log, /For review \(no sure ragi\): 1/);
    const plan = require('./library').parseCsv(fs.readFileSync(path.join(out, 'plan.csv'), 'utf8'));
    const targets = plan.filter((r) => r.Action === 'sort').map((r) => path.basename(r.Target)).sort();
    assert.deepEqual(targets, ['Kirpa Karo Prabh (2).mp3', 'Kirpa Karo Prabh.mp3'], 'two different files of one name both keep a place');
    assert.equal(plan.filter((r) => r.Replaces === 'library:a00000000002').length, 1, 'one copy takes the link\'s place');
    assert.ok(!fs.existsSync(dest), 'the dry run copies nothing');
    for (const f of ['review.csv', 'review-folders.csv', 'links.csv', 'summary.txt']) assert.ok(fs.existsSync(path.join(out, f)), f);
    // A Ragi changed by hand takes no link away (the link was matched to the other ragi).
    const csvText = fs.readFileSync(path.join(out, 'plan.csv'), 'utf8');
    assert.match(csvText, /LinkRagi/);
    put('drive/Downloads/Kirtan/plain.mp3', Buffer.alloc(430 * 1024, 4));
    const log0 = execFileSync(process.execPath, [script, '--data', data, '--scan', path.join(dir, 'drive', 'Downloads', 'Kirtan'), '--dest', path.join(dir, 'drive', 'Downloads', 'Kir'), '--out', path.join(dir, 'p0')], { encoding: 'utf8' });
    assert.match(log0, /Files found: 1/, 'a folder whose name only starts like the output folder is still scanned');
    const log2 = execFileSync(process.execPath, [script, '--data', data, '--dest', dest, '--apply', path.join(out, 'plan.csv')], { encoding: 'utf8' });
    assert.match(log2, /Copied 2, already there 0, source missing 0, failed 0\. 2 recordings listed/);
    assert.ok(fs.existsSync(path.join(dir, 'drive/Downloads/Bhai Ravinder Singh/Kirpa Karo Prabh.mp3')), 'the original stays');
    const idx = KL.cleanFile(JSON.parse(fs.readFileSync(path.join(data, KL.FILE), 'utf8')));
    assert.equal(idx.items.length, 2); assert.ok(idx.items.every((it) => fs.existsSync(KL.fileOf(idx.root, it.file))));
    assert.match(execFileSync(process.execPath, [script, '--data', data, '--dest', dest, '--apply', path.join(out, 'plan.csv')], { encoding: 'utf8' }), /Copied 0, already there 2/, 'a second run copies nothing again');
    const edited = csvText.replace(/,Ravinder Singh,sure,folder,/, ',Bhai Other Singh,sure,folder,');
    fs.writeFileSync(path.join(out, 'edited.csv'), edited);
    execFileSync(process.execPath, [script, '--data', data, '--dest', dest, '--apply', path.join(out, 'edited.csv')], { encoding: 'utf8' });
    const idx2 = KL.cleanFile(JSON.parse(fs.readFileSync(path.join(data, KL.FILE), 'utf8')));
    const moved = idx2.items.filter((it) => it.ragi === 'Bhai Other Singh');
    assert.equal(moved.length, 1); assert.deepEqual([moved[0].swap, moved[0].replaces], ['', []]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

// ---------- the server ----------
async function serverTests() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-klocal-'));
  const copies = path.join(dir, 'copies');
  fs.mkdirSync(path.join(copies, 'Ravinder Singh'), { recursive: true });
  const audio = Buffer.from(Array.from({ length: 2000 }, (_, i) => i % 256));
  fs.writeFileSync(path.join(copies, 'Ravinder Singh', 'a.mp3'), audio);
  fs.writeFileSync(path.join(copies, 'secret.mp3'), audio);
  const T = (tid, title) => ({ id: tid, heading: 'Kirtan and Shabads', artist: 'Ravinder Singh', album: '', title, url: `https://www.sikhlive.com/k/${tid}.mp3`, page: '', credit: 'Source: SikhLive.com', license: 'Permission given to owner', approved: true });
  fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify({ format: 'sangat-saathi-library', importedAt: '2026-12-20T00:00:00Z', source: 'test', count: 2, tracks: [T('a00000000001', 'Mera Man Lochai'), T('a00000000002', 'Kirpa Karo Prabh')] }));
  fs.writeFileSync(path.join(dir, KL.FILE), JSON.stringify({ format: KL.FORMAT, root: copies, items: [
    { id: id(1), file: 'Ravinder Singh/a.mp3', ragi: 'Ravinder Singh', title: 'Mera Man Lochai', swap: 'library:a00000000001' },
    { id: id(2), file: 'Ravinder Singh/missing.mp3', ragi: 'Ravinder Singh', title: 'New One' },
  ] }));
  const port = pickPort(6500, 90), base = `http://localhost:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-kl' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const j = async (m, p, b, t) => {
    const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
    const txt = await r.text(); let json = {}; try { json = JSON.parse(txt); } catch {}
    return { s: r.status, j: json };
  };
  const items = async () => (await j('GET', '/api/kirtan-library?limit=100')).j.items;
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const t = (await j('POST', '/api/admin/login', { password: 'testpw-kl' })).j.token;
    const schema = (await j('GET', '/api/admin/schema', null, t)).j;
    assert.ok(schema.configFields.some((f) => f.key === 'feat_kirtan_local'), 'the switch is in App settings');
    assert.ok(schema.mvpOn.includes('feat_kirtan_local'), 'on by default');
    const cfg = (await j('GET', '/api/admin/config', null, t)).j;
    assert.equal(cfg.feat_kirtan_local, 'on');
    let list = await items();
    const a = list.find((e) => e.id === 'library:a00000000001');
    assert.equal(a.audio, `/api/kirtan-local/${id(1)}`); assert.equal(a.source, KL.SOURCE);
    assert.ok(list.some((e) => e.id === `local:${id(2)}` && e.ragi === 'Ravinder Singh'));
    assert.equal(list.find((e) => e.id === 'library:a00000000002').audio, 'https://www.sikhlive.com/k/a00000000002.mp3', 'other links stay');
    let r = await fetch(base + `/api/kirtan-local/${id(1)}`);
    assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'audio/mpeg'); assert.deepEqual(Buffer.from(await r.arrayBuffer()), audio);
    r = await fetch(base + `/api/kirtan-local/${id(1)}`, { headers: { Range: 'bytes=10-19' } });
    assert.equal(r.status, 206); assert.equal(r.headers.get('content-range'), 'bytes 10-19/2000'); assert.deepEqual(Buffer.from(await r.arrayBuffer()), audio.subarray(10, 20));
    assert.equal((await fetch(base + `/api/kirtan-local/${id(2)}`)).status, 404, 'a listed file that is not there');
    assert.equal((await fetch(base + `/api/kirtan-local/${id(9)}`)).status, 404, 'an id not listed');
    assert.equal((await fetch(base + '/api/kirtan-local/..%2Fsecret.mp3')).status, 404);
    const viaTunnel = await (await fetch(base + '/api/kirtan-library?limit=100', { headers: { 'X-Forwarded-Proto': 'https' } })).json();
    assert.equal(viaTunnel.items.find((e) => e.id === 'library:a00000000001').audio, `https://localhost:${port}/api/kirtan-local/${id(1)}`);
    r = await j('PUT', '/api/admin/config', { ...cfg, feat_kirtan_local: 'off' }, t); assert.equal(r.s, 200, JSON.stringify(r.j));
    list = await items();
    assert.equal(list.find((e) => e.id === 'library:a00000000001').audio, 'https://www.sikhlive.com/k/a00000000001.mp3', 'off: the link is back');
    assert.ok(!list.some((e) => e.id.startsWith('local:')));
    assert.equal((await fetch(base + `/api/kirtan-local/${id(1)}`)).status, 404, 'off: nothing is served');
  } catch (e) { console.error(logs.slice(-2000)); throw e; } finally { srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
}

// ---------- karaoke for our own copies ----------
// One small line timing file as the batch on the PC writes it.
const timing = (tid, gur, { grade = 'A', deployable = 'yes', ang = 347 } = {}) => ({
  id: tid, kind: 'kirtan', bani_or_shabad: `Shabad 1, Ang ${ang}`, method: 'test', avg_conf: -0.5, grade, deployable, duration: 30,
  lines: [{ id: 7, shabad: 1, ang, line: 3, gur }], sequence: [{ line_id: 7, ang, line: 3, start: 1, end: 5, conf: -0.4 }],
});
test('kirtanOf and swapOf: only kirtan copies that are not deleted', () => {
  const x = KL.cleanFile({ format: KL.FORMAT, root: '/L', items: [{ id: id(1), file: 'a.mp3', ragi: 'R', title: 'A', swap: 'library:a00000000001' }, { id: id(2), file: 'b.mp3', ragi: 'R', title: 'B', replaces: ['library:a00000000002'] }],
    paath: [{ id: id(3), file: 'c.mp3', baniId: 2, title: 'P' }], more: [{ id: id(4), file: 'd.mp3', kind: 'katha', series: 'S', title: 'K' }] });
  assert.equal(KL.kirtanOf(x, id(1)).title, 'A');
  for (const bad of [id(3), id(4), id(9), '', null, '../' + id(1), id(1).toUpperCase().replace(/0/, 'O')]) assert.equal(KL.kirtanOf(x, bad), null, String(bad));
  assert.equal(KL.kirtanOf(x, id(2), new Set(['library:a00000000002'])), null, 'a copy of a deleted recording');
  assert.equal(KL.swapOf(x, 'a00000000001').id, id(1)); assert.equal(KL.swapOf(x, 'a00000000002'), null, 'replaces is not the same recording');
  assert.equal(KL.swapOf(x, 'a00000000001', new Set([`local:${id(1)}`])), null);
});
async function karaokeTests() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-kkar-')), ws = path.join(dir, 'wordsync');
  fs.mkdirSync(ws); fs.writeFileSync(path.join(dir, 'a.mp3'), Buffer.alloc(100));
  const T = (tid, title) => ({ id: tid, heading: 'Kirtan and Shabads', artist: 'Ravinder Singh', album: '', title, url: `https://www.sikhlive.com/k/${tid}.mp3`, page: '', credit: 'Source: SikhLive.com', license: 'Permission given to owner', approved: true });
  fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify({ format: 'sangat-saathi-library', importedAt: '2026-12-20T00:00:00Z', source: 'test', count: 3, tracks: [T('a00000000001', 'Same recording'), T('a00000000002', 'Old sound'), T('a00000000003', 'Plain')] }));
  const it = (n, title, x = {}) => ({ id: id(n), file: 'a.mp3', ragi: 'Ravinder Singh', title, ...x });
  fs.writeFileSync(path.join(dir, KL.FILE), JSON.stringify({ format: KL.FORMAT, root: dir, items: [it(1, 'Same recording', { swap: 'library:a00000000001' }), it(2, 'New sound', { replaces: ['library:a00000000002'] }), it(3, 'Mine A'), it(4, 'Mine C'), it(5, 'Mine with none')] }));
  const put = (tid, x) => fs.writeFileSync(path.join(ws, tid + '.json'), JSON.stringify(x));
  put(id(1), timing(id(1), 'copy line')); put('a00000000002', timing('a00000000002', 'old sound line')); put(id(3), timing(id(3), 'mine line'));
  put(id(4), timing(id(4), 'weak line', { grade: 'C', deployable: 'no' })); put(id(7), timing(id(7), 'not listed'));
  const port = pickPort(6600, 90), base = `http://localhost:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-kk' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const j = async (m, p, b, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); const txt = await r.text(); let json = {}; try { json = JSON.parse(txt); } catch {} return { s: r.status, j: json }; };
  const lib = async (q = '') => (await j('GET', `/api/kirtan-library?limit=100${q}`)).j;
  const lines = (tid) => j('GET', `/api/library/track/${tid}/lines`);
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const t = (await j('POST', '/api/admin/login', { password: 'testpw-kk' })).j.token;
    let d = await lib(); const grade = (eid) => d.items.find((e) => e.id === eid).karaoke;
    assert.equal(grade(`local:${id(3)}`), 'A', 'our own recording has the sing-along mark');
    assert.equal(grade('library:a00000000001'), 'A', 'the same recording, timed from our copy');
    assert.equal(grade(`local:${id(2)}`), undefined, 'another sound took the track\'s place: the old sound\'s timing is not its timing');
    assert.equal(grade(`local:${id(4)}`), undefined, 'grade C never'); assert.equal(grade(`local:${id(5)}`), undefined); assert.equal(grade('library:a00000000003'), undefined);
    assert.equal(d.items.find((e) => e.id === `local:${id(3)}`).raga, 'asa', 'its raga from the Ang of its own lines');
    d = await lib('&karaoke=1'); assert.deepEqual(d.items.map((e) => e.id).sort(), ['library:a00000000001', `local:${id(3)}`]); assert.equal(d.karaoke, 2); assert.equal(d.sing, 2);
    let r = await lines(id(3)); assert.equal(r.s, 200); assert.equal(r.j.id, id(3)); assert.equal(r.j.lines[0].gur, 'mine line');
    r = await lines('a00000000001'); assert.equal(r.j.id, 'a00000000001', 'under the id it was asked by'); assert.equal(r.j.lines[0].gur, 'copy line');
    r = await lines(id(2)); assert.deepEqual([r.s, r.j.none], [200, true]);
    r = await lines(id(4)); assert.deepEqual([r.s, r.j.none], [200, true]);
    for (const bad of [id(7), id(9), '..%2Flibrary', '%2e%2e%2fkirtan-local', id(3) + '.json', `local:${id(3)}`, id(3).slice(0, 15)]) assert.equal((await lines(bad)).s, 404, bad);
    // Its own timing, once it has one, and no other.
    put(id(2), timing(id(2), 'new sound line')); await new Promise((x) => setTimeout(x, 1100));
    d = await lib(); assert.equal(grade(`local:${id(2)}`), 'A'); assert.equal((await lines(id(2))).j.lines[0].gur, 'new sound line');
    // The dashboard: the same recordings, their lines, and the switch of each.
    const A = (await j('GET', '/api/admin/kirtan-library?from=local&limit=100', null, t)).j;
    assert.equal(A.total, 4); assert.equal(A.from.local, 4); assert.equal(A.items.find((e) => e.id === `local:${id(3)}`).karaoke, 'A');
    assert.equal((await j('GET', '/api/admin/kirtan-library?from=web', null, t)).s, 400);
    r = await j('GET', `/api/admin/library/track/${id(3)}/lines`, null, t); assert.equal(r.j.served, true); assert.equal(r.j.lines[0].gur, 'mine line');
    assert.equal((await j('GET', `/api/admin/library/track/${id(7)}/lines`, null, t)).s, 404);
    r = await j('GET', '/api/admin/library/track/a00000000001/lines', null, t); assert.deepEqual([r.s, r.j.id, r.j.served, r.j.lines && r.j.lines[0].gur], [200, 'a00000000001', true, 'copy line'], 'a track that plays our exact copy shows the copy\'s lines under the dashboard\'s player too');
    assert.equal((await j('GET', '/api/admin/library/track/a00000000003/lines', null, t)).s, 404);
    let W = (await j('GET', '/api/admin/library', null, t)).j.words; const row = W.find((w) => w.id === id(3));
    assert.deepEqual([row.title, row.artist, row.own, row.served, row.hidden], ['Mine A', 'Ravinder Singh', true, true, false]);
    r = await j('PUT', '/api/admin/library', { kind: 'words', name: id(3), value: false }, t); assert.equal(r.s, 200, JSON.stringify(r.j));
    assert.equal(r.j.words.find((w) => w.id === id(3)).hidden, true); assert.equal((await lines(id(3))).j.none, true, 'switched off: no lines'); d = await lib(); assert.equal(grade(`local:${id(3)}`), undefined);
    await j('PUT', '/api/admin/library', { kind: 'words', name: id(3), value: null }, t); assert.equal((await lines(id(3))).j.lines.length, 1);
    await j('PUT', '/api/admin/library', { kind: 'words', name: 'a00000000001', value: false }, t); assert.equal((await lines('a00000000001')).j.none, true, 'switched off for the track: the copy\'s timing does not come in its place');
    assert.equal((await j('PUT', '/api/admin/library', { kind: 'words', name: '../x', value: false }, t)).s, 400);
    assert.notEqual((await j('PUT', '/api/admin/library', { kind: 'track', name: id(3), value: false }, t)).s, 200, 'a whole recording is hidden by its Library id only');
    // Deleted by the owner: gone with its lines.
    assert.deepEqual((await j('GET', '/api/kirtan-removed')).j.lists, []);
    r = await j('POST', '/api/admin/kirtan-removed/delete', { ids: [`local:${id(3)}`, 'library:a00000000001'], confirm: 2 }, t); assert.equal(r.s, 200, JSON.stringify(r.j));
    assert.deepEqual((await j('GET', '/api/kirtan-removed')).j.lists, [`local:${id(1)}`, `local:${id(3)}`], 'the Continue card and the alarm learn that our own copies are gone, also the copy of a deleted track');
    d = await lib(); assert.equal(d.items.some((e) => e.id === `local:${id(3)}`), false); assert.ok(!d.items.some((e) => e.id === `local:${id(1)}`));
    assert.equal((await lines(id(3))).s, 404);
  } catch (e) { console.error(logs.slice(-2000)); throw e; } finally { srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
}

(async () => {
  let n = 0;
  for (const [name, fn] of tests) { try { fn(); n++; console.log(`ok  : ${name}`); } catch (e) { console.error(`FAIL: ${name}\n${e.stack}`); process.exitCode = 1; } }
  try { await serverTests(); n++; console.log('ok  : the server: the switch, our copies in the list, and the audio route'); } catch (e) { console.error(`FAIL: server\n${e.stack}`); process.exitCode = 1; }
  try { await karaokeTests(); n++; console.log('ok  : the server: sing along with our own copies, each with its own timing'); } catch (e) { console.error(`FAIL: karaoke\n${e.stack}`); process.exitCode = 1; }
  console.log(`${n} of ${tests.length + 2} passed`);
})();
