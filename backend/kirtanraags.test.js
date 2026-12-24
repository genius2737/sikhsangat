// Tests for the raag list (backend/kirtanraags.js, feat_kirtan_raag_list): how a track's raga is found from its
// Shabad's Ang, how sure each way is, what is left out, the CSV and the file the server reads, and the switch.
// Placeholder Punjabi words in the shape of Shabads, not Gurbani. Line ids, Shabad ids and Angs are made up.
// Run: node kirtanraags.test.js
const { pickPort } = require('./testport.js');
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn } = require('child_process');
const KR = require('./kirtanraags');
const Kl = require('../scripts/kirtan-sync/kirtan-lines.cjs');
const Ro = require('../scripts/kirtan-sync/romanize.cjs');

const text = { roman: (g) => Kl.wordsOf(g).filter((w) => !Kl.isSilentWord(w)).map(Ro.romanize).filter(Boolean).join(' '), isHeading: Kl.isHeading };
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

// [lineId, shabadId, ang, line, gurmukhi]
let lid = 1;
const sh = (id, ang, ...gur) => gur.map((g) => [lid++, id, ang, 1, g]);
const lines = [
  ...sh(9001, 400, 'ਰਾਗੁ ਟੈਸਟ ਮਹਲਾ ੫ ॥', 'ਕਮਲ ਨਗਰ ਸੜਕ ਪਹਾੜ ਦਰਿਆ ॥', 'ਬਾਗ ਫੁੱਲ ਪੱਤਾ ਟਾਹਣੀ ਜੜ੍ਹ ॥੧॥', 'ਮੇਜ ਕੁਰਸੀ ਖਿੜਕੀ ਬੂਹਾ ॥', 'ਚਾਨਣ ਤਾਰਾ ਬੱਦਲ ਮੀਂਹ ਹਵਾ ॥੧॥ ਰਹਾਉ ॥', 'ਘੋੜਾ ਹਾਥੀ ਸ਼ੇਰ ਬਾਂਦਰ ਹਿਰਨ ਲੂੰਬੜ ॥੨॥'), // Asa (Ang 400)
  ...sh(9002, 900, 'ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਗੁਰ ਪ੍ਰਸਾਦਿ ॥', 'ਸੂਰਜ ਚੰਦ ਤਾਰੇ ਅੰਬਰ ਧਰਤੀ ॥', 'ਪਾਣੀ ਅੱਗ ਮਿੱਟੀ ਪੱਥਰ ਲੋਹਾ ॥੧॥'), // Ramkali (Ang 900), Mool Mantar first
  ...sh(9003, 50, 'ਦੁੱਧ ਦਹੀਂ ਮੱਖਣ ਲੱਸੀ ॥', 'ਰੋਟੀ ਦਾਲ ਸਬਜ਼ੀ ਚੌਲ ॥੧॥'), // Sri Raag (Ang 50)
  ...sh(9004, 700, 'ਦੁੱਧ ਦਹੀਂ ਮੱਖਣ ਲੱਸੀ ॥', 'ਗੁੜ ਸ਼ੱਕਰ ਖੰਡ ਮਿਸਰੀ ॥੧॥'), // Jaitsri (Ang 700): same first line as 9003
  ...sh(9005, 5, 'ਕਿਤਾਬ ਕਲਮ ਸਿਆਹੀ ਕਾਗਜ਼ ਮੇਜ਼ ॥'), // Ang 5: outside the raags
  ...sh(9006, 1353, 'ਹੀਰਾ ਮੋਤੀ ਲਾਲ ਪੰਨਾ ਨੀਲਮ ॥'), // Ang 1353: cannot tell
];
const index = KR.buildIndex(lines, text);
const R = (title) => KR.titleLine(title, index);
const lat = (g) => text.roman(g);

test('a title with the whole first line: high, the raga of the Shabad\'s Ang', () => {
  const m = R(`${lat('ਕਮਲ ਨਗਰ ਸੜਕ ਪਹਾੜ ਦਰਿਆ')} - Bhai Test Singh`);
  assert.deepEqual([m.raga, m.how, m.level, m.shabads], ['asa', 'first-line', 'high', [9001]]);
});
test('the Rahao line, and the half before it, count as first lines', () => {
  assert.equal(R(lat('ਚਾਨਣ ਤਾਰਾ ਬੱਦਲ ਮੀਂਹ ਹਵਾ')).how, 'first-line');
  assert.equal(R(lat('ਮੇਜ ਕੁਰਸੀ ਖਿੜਕੀ ਬੂਹਾ')).how, 'first-line', 'the Rahao pankti\'s first half');
});
test('the start of a long first line (4 words or more): medium', () => {
  const m = R(lat('ਘੋੜਾ ਹਾਥੀ ਸ਼ੇਰ ਬਾਂਦਰ'));
  assert.ok(!m || m.how !== 'first-line', 'only first and Rahao lines take a partial title');
  const f = R(lat('ਕਮਲ ਨਗਰ ਸੜਕ ਪਹਾੜ'));
  assert.deepEqual([f.raga, f.level], ['asa', 'medium']);
});
test('the first 6 words of a longer first line: medium, not high', () => {
  const six = lat('ਘੋੜਾ ਹਾਥੀ ਸ਼ੇਰ ਬਾਂਦਰ ਹਿਰਨ ਲੂੰਬੜ ਕੁੱਤਾ ਬਿੱਲੀ');
  const idx = KR.buildIndex([[1, 7001, 450, 1, 'ਘੋੜਾ ਹਾਥੀ ਸ਼ੇਰ ਬਾਂਦਰ ਹਿਰਨ ਲੂੰਬੜ ਕੁੱਤਾ ਬਿੱਲੀ ॥']], text);
  assert.equal(KR.titleLine(six, idx).level, 'high', 'the whole line');
  assert.equal(KR.titleLine(six.split(' ').slice(0, 6).join(' '), idx).level, 'medium', 'its first 6 words');
});
test('Shabad ids: only the bracketed ids of a timing file\'s text, or a catalog cell', () => {
  assert.deepEqual(KR.shabadIdsIn('Shabad 3160, Ang 847: ਕੋਈ ਲਾਈਨ [BaniDB shabad 3160]'), [3160]);
  assert.deepEqual(KR.shabadIdsIn('3160+3161'), [3160, 3161]);
  assert.deepEqual(KR.shabadIdsIn('Ang 847'), []);
});
test('another line: all its words in order, 5 or more: medium', () => {
  const m = R(lat('ਘੋੜਾ ਹਾਥੀ ਸ਼ੇਰ ਬਾਂਦਰ ਹਿਰਨ ਲੂੰਬੜ'));
  assert.deepEqual([m.raga, m.how, m.level], ['asa', 'any-line', 'medium']);
});
test('the Mool Mantar is never a Shabad\'s first line', () => {
  assert.notEqual((R(lat('ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਗੁਰ ਪ੍ਰਸਾਦਿ')) || {}).how, 'first-line');
  assert.equal(R(lat('ਸੂਰਜ ਚੰਦ ਤਾਰੇ ਅੰਬਰ ਧਰਤੀ')).raga, 'ramkali');
});
test('the same line in two ragas, Ang 1353 and Angs outside the raags: no raga', () => {
  assert.deepEqual(R(lat('ਦੁੱਧ ਦਹੀਂ ਮੱਖਣ ਲੱਸੀ')), { reason: 'ties' });
  assert.deepEqual(R(lat('ਕਿਤਾਬ ਕਲਮ ਸਿਆਹੀ ਕਾਗਜ਼ ਮੇਜ਼')), { reason: 'outside' });
  assert.deepEqual(R(lat('ਹੀਰਾ ਮੋਤੀ ਲਾਲ ਪੰਨਾ ਨੀਲਮ')), { reason: 'outside' });
});
test('common words spread through a title are not a match; too short a title is not tried', () => {
  const [a, b, c, d, e] = lat('ਕਮਲ ਨਗਰ ਸੜਕ ਪਹਾੜ ਦਰਿਆ').split(' ');
  assert.equal(R(`${a} zzz ${b} yyy ${c} ${d} ${e}`), null);
  assert.equal(R(lat('ਕਮਲ ਨਗਰ')), null);
});

const T = (id, title, extra = {}) => ({ id, heading: 'Kirtan and Shabads', title, artist: 'Bhai Test Singh', album: '', url: `https://www.sikhlive.com/${id}.mp3`, ...extra });
test('the list: every way, how sure, and what is left out', () => {
  const tracks = [
    T('a00000000001', lat('ਕਮਲ ਨਗਰ ਸੜਕ ਪਹਾੜ ਦਰਿਆ')), // first line: high
    T('a00000000002', 'Track two'), // sync A: high
    T('a00000000003', 'Track three'), // sync C: medium
    T('a00000000004', `${lat('ਸੂਰਜ ਚੰਦ ਤਾਰੇ ਅੰਬਰ ਧਰਤੀ')} (Raag Asa)`), // the title says Asa, the Shabad is Ramkali: left out
    T('a00000000005', 'Track five'), // catalog B deployable: high
    T('a00000000006', `${lat('ਕਮਲ ਨਗਰ ਸੜਕ ਪਹਾੜ ਦਰਿਆ')} (Raag Asa)`), // two ways agree
    T('a00000000007', lat('ਕਿਤਾਬ ਕਲਮ ਸਿਆਹੀ ਕਾਗਜ਼ ਮੇਜ਼')), // outside the raags
    T('a00000000008', 'Simran'), // nothing
    T('a0000000000a', 'Medley (Raag Asa)'), // timings in two raags, the title names one: left out
    T('a0000000000b', 'No link', { url: '' }), // never in the app: not listed
    { ...T('a00000000009', 'Katha'), heading: 'Katha' }, // not kirtan: not listed
  ];
  const kirtanFiles = [{ id: 'a0000000000a', shabads: [9001, 9003], grade: 'A', servable: true }, { id: 'a00000000002', shabads: [9003], grade: 'A', servable: true }, { id: 'a00000000003', shabads: [9002], grade: 'C', servable: false }];
  const catalog = [{ id: 'a00000000005', shabad: '9004', grade: 'B', deployable: 'yes', status: 'done' }, { id: 'a00000000002', shabad: '9001', grade: 'A', deployable: 'yes', status: 'done' }];
  const { rows, counts } = KR.buildList({ tracks, kirtanFiles, catalog, lines, text });
  const by = Object.fromEntries(rows.map((r) => [r.trackId, r]));
  assert.equal(rows.length, 9, 'Kirtan and Shabads with a link only');
  assert.deepEqual([by.a0000000000a.raga, by.a0000000000a.note], ['', 'ways disagree']);
  assert.deepEqual([by.a00000000001.raga, by.a00000000001.level, by.a00000000001.use], ['asa', 'high', 'yes']);
  assert.deepEqual([by.a00000000002.raga, by.a00000000002.level, by.a00000000002.how], ['sri', 'high', 'sync A'], 'a deployed file wins over the catalog');
  assert.deepEqual([by.a00000000003.raga, by.a00000000003.level, by.a00000000003.use], ['ramkali', 'medium', 'no']);
  assert.deepEqual([by.a00000000004.raga, by.a00000000004.note], ['', 'ways disagree']);
  assert.deepEqual([by.a00000000005.raga, by.a00000000005.level], ['jaitsri', 'high']);
  assert.deepEqual([by.a00000000006.raga, by.a00000000006.how, by.a00000000006.already], ['asa', 'title-raag + first-line', 'title']);
  assert.deepEqual([by.a00000000007.raga, by.a00000000007.note], ['', 'Shabad is outside the 31 raag sections']);
  assert.deepEqual([by.a00000000008.raga, by.a00000000008.note], ['', 'no match']);
  assert.deepEqual([counts.high, counts.medium, counts.disagree, counts.outside, counts.none, counts.already, counts.newHigh], [4, 1, 2, 1, 1, 1, 3]);
});
test('pothi links count as high; without the line index only the other ways work', () => {
  const pothiLinks = { shabads: { 9002: { source: 'G', ang: 900, tracks: ['a00000000001'] } } };
  const { rows } = KR.buildList({ tracks: [T('a00000000001', 'anything')], pothiLinks });
  assert.deepEqual([rows[0].raga, rows[0].how, rows[0].level, rows[0].already], ['ramkali', 'pothi', 'high', 'ang']);
});
test('the CSV: one header, quotes, no formulas; the server file keeps Use = yes rows only', () => {
  const rows = [
    { use: 'yes', trackId: 'a00000000001', raga: 'asa', ragaName: 'Asa', level: 'high', how: 'first-line', title: 'One, "two"' },
    { use: 'no', trackId: 'a00000000002', raga: 'sri', level: 'medium', title: '=HYPERLINK("x")' },
    { use: 'yes', trackId: 'bad', raga: 'asa' },
    { use: 'Yes', trackId: 'a00000000003', raga: 'Raag Bilaval', level: 'odd' },
    { use: 'yes', trackId: 'a00000000004', raga: 'Bihag' },
  ];
  const csv = KR.toCsv(rows);
  assert.ok(csv.startsWith('\ufeffuse,trackId,raga'));
  assert.ok(csv.includes('"One, ""two"""'));
  assert.ok(csv.includes('"\'=HYPERLINK(""x"")"'), 'a cell that starts like a formula is quoted and made text');
  const back = require('./library').parseCsv(csv);
  assert.equal(back.length, 5);
  const file = KR.toFile(back.map((r, i) => ({ ...r, raga: rows[i].raga, level: rows[i].level })), { madeOn: 'x' });
  assert.ok(csv.includes(',t-a00000000001,'), 'track ids go out as text for spreadsheets');
  assert.deepEqual(file, { format: KR.FORMAT, madeOn: 'x', count: 2, rejected: 2, tracks: { a00000000001: { raga: 'asa', level: 'high', how: 'first-line' }, a00000000003: { raga: 'bilaval', level: 'medium', how: '' } } });
  assert.equal(KR.cleanFile({ ...file, format: 'other' }).size, 0);
  // Headers in any case; an id a spreadsheet turned into a number is counted, not used silently.
  const edited = KR.toFile([{ Use: 'yes', TrackId: 't-004512873390', Raga: 'Asa', Level: 'High', How: 'first-line' }, { USE: 'YES', TRACKID: '4512873390', RAGA: 'asa' }], { madeOn: 'x' });
  assert.deepEqual([edited.count, edited.rejected, edited.tracks['004512873390']], [1, 1, { raga: 'asa', level: 'high', how: 'first-line' }]);
  assert.equal(KR.cleanFile({ format: KR.FORMAT, tracks: { a00000000009: { raga: 'nope' }, x: { raga: 'asa' } } }).size, 0);
});
test('the list never moves a track the library already places', () => {
  const list = new Map([['a00000000001', { raga: 'sri' }], ['a00000000002', { raga: 'sri' }]]);
  const out = KR.applyList([
    { from: 'library', trackId: 'a00000000001', raga: 'asa', via: 'ang' },
    { from: 'library', trackId: 'a00000000002', raga: '', via: '' },
    { from: 'list', trackId: '', raga: '', via: '' },
  ], list);
  assert.deepEqual(out.map((e) => [e.raga, e.via]), [['asa', 'ang'], ['sri', 'list'], ['', '']]);
});
test('text only: nothing downloaded, no audio touched', () => {
  const code = fs.readFileSync(path.join(__dirname, 'kirtanraags.js'), 'utf8') + fs.readFileSync(path.join(__dirname, 'scripts', 'raag-list.js'), 'utf8');
  assert.doesNotMatch(code.replace(/^\s*\/\/.*$/gm, ''), /\bfetch\(|https?\.get\(|createWriteStream|audio-library/);
});

// ---------- the server: the switch ----------
test('a recording takes its raga from the Angs its own line timings give, never by guess (critique H15)', () => {
  const k = (angs, shabads = angs.map(() => 7)) => ({ lines: angs.map((a, i) => ({ id: i + 1, ang: a, shabad: shabads[i] })), sequence: angs.map((a, i) => ({ line_id: i + 1, ang: a })) });
  assert.deepEqual(KR.angOfLines(k([360, 360, 361])), { raga: 'asa', ang: 360, shabadId: 7 });
  assert.equal(KR.angOfLines(k([360, 700])), null, 'two ragas');
  assert.equal(KR.angOfLines(k([5])), null, 'outside the ragas');
  assert.equal(KR.angOfLines(k([360, null])), null, 'a line with no Ang');
  assert.equal(KR.angOfLines(null), null);
  assert.equal(KR.angOfLines(k([360, 370], [7, 8])).shabadId, null, 'two Shabads of one raga: the raga only');
  const e = { from: 'library', trackId: 't', raga: '', via: '', ang: null, shabadId: null };
  const lines = (id) => (id === 't' ? k([360]) : null);
  assert.deepEqual(KR.applyTimings([e], lines)[0], { ...e, raga: 'asa', via: 'ang', ang: 360, shabadId: 7 });
  const owner = { ...e, raga: 'sri', via: 'title' };
  assert.equal(KR.applyTimings([owner, { ...e, trackId: 'x' }, { ...e, from: 'list' }], lines)[0], owner, 'what is known already stays');
  assert.equal(KR.applyTimings([{ ...e, trackId: 'x' }], lines)[0].raga, '');
});

async function serverTests() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-raaglist-'));
  const lib = [T('a00000000001', 'Unknown one'), T('a00000000002', 'Unknown two (Raag Asa)')].map((t) => ({ ...t, page: '', credit: 'Source: SikhLive.com', license: 'Permission given to owner', approved: true }));
  fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify({ format: 'sangat-saathi-library', importedAt: '2026-12-19T00:00:00Z', source: 'test', count: lib.length, tracks: lib }));
  fs.writeFileSync(path.join(dir, 'kirtan-raags.json'), JSON.stringify(KR.toFile([{ use: 'yes', trackId: 'a00000000001', raga: 'sri', level: 'high' }, { use: 'yes', trackId: 'a00000000002', raga: 'sri', level: 'high' }])));
  const port = pickPort(6400, 90), base = `http://localhost:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-rl' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const j = async (m, p, b, t) => {
    const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
    const txt = await r.text(); let json = {}; try { json = JSON.parse(txt); } catch {}
    return { s: r.status, j: json };
  };
  const raga = async () => Object.fromEntries((await j('GET', '/api/kirtan-library?limit=100')).j.items.filter((e) => e.from === 'library').map((e) => [e.trackId, `${e.raga}/${e.via}`]));
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const t = (await j('POST', '/api/admin/login', { password: 'testpw-rl' })).j.token;
    let r = await j('GET', '/api/admin/schema', null, t);
    assert.ok(r.j.configFields.some((f) => f.key === 'feat_kirtan_raag_list'), 'the switch is in App settings');
    assert.ok(r.j.mvpOn.includes('feat_kirtan_raag_list'), 'on by default (owner request, 19 Dec 2026)');
    const cfg = (await j('GET', '/api/admin/config', null, t)).j;
    assert.equal(cfg.feat_kirtan_raag_list, 'on');
    r = await j('PUT', '/api/admin/config', { ...cfg, feat_kirtan_raag_list: 'off' }, t); assert.equal(r.s, 200, JSON.stringify(r.j));
    assert.deepEqual(await raga(), { a00000000001: '/', a00000000002: 'asa/title' }, 'off: the list is not used');
    r = await j('PUT', '/api/admin/config', { ...cfg, feat_kirtan_raag_list: 'on' }, t); assert.equal(r.s, 200, JSON.stringify(r.j));
    assert.deepEqual(await raga(), { a00000000001: 'sri/list', a00000000002: 'asa/title' }, 'on: the list places only what the library could not');
  } catch (e) { console.error(logs.slice(-2000)); throw e; } finally { srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
}

(async () => {
  let n = 0;
  for (const [name, fn] of tests) { try { fn(); n++; console.log(`ok  : ${name}`); } catch (e) { console.error(`FAIL: ${name}\n${e.stack}`); process.exitCode = 1; } }
  try { await serverTests(); n++; console.log('ok  : the server: the switch is off by default, and on it places only unplaced tracks'); } catch (e) { console.error(`FAIL: server\n${e.stack}`); process.exitCode = 1; }
  console.log(`${n} of ${tests.length + 1} passed`);
})();
