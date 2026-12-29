// Tests for the owner's own recordings list (scripts/own-recordings.js) and what the app does with it (kirtanlocal.js, paath).
// Names are made up. Run: node own-recordings.test.js
const { pickPort } = require('./testport.js');
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn } = require('child_process');
const O = require('./scripts/own-recordings');
const RULES = require('./scripts/own-recordings-rules');
const KL = require('./kirtanlocal');

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const MB = 1e6;
const rules = { ...RULES, FIX: [], SKIP: [], KIRTAN: [], RAGIS: [{ dir: 'App/A', ragi: 'Bhai Test Singh' }, { dir: 'App/Live', ragi: 'Bhai Live Singh', kind: 'sgpc' }, { dir: 'App/Gone', ragi: 'Bhai Gone Singh' }],
  PAATH: [{ file: 'App/A/Asa 1.mp3', bani: [90], title: 'Asa di Vaar, Part 1', reciter: 'Bhai Test Singh' }, { file: 'App/A/Asa 2.mp3', bani: [90], title: 'Asa di Vaar, Part 2', reciter: 'Bhai Test Singh' }] };
const track = (id, title, artist) => ({ id, heading: 'Kirtan and Shabads', title, artist });
const library = { tracks: [track('a00000000001', 'Mera Man Lochai', 'Bhai Test Singh'), track('a00000000002', 'Deleted Shabad Here', 'Bhai Test Singh'), track('a00000000003', 'Some Shabad Words', 'Bhai Gone Singh')] };
const removed = { removed: [{ id: 'library:a00000000002' }], gone: ['library:a00000000003'] };
const f = (file, bytes = 5 * MB) => ({ file, bytes });

test('kirtan goes under its ragi, paath parts under the bani and reciter', () => {
  const r = O.build([f('App/A/01 Mera Man Lochai.mp3'), f('App/A/Asa 1.mp3'), f('App/A/Asa 2.mp3', 6 * MB)], { library, removed }, rules);
  assert.deepEqual(r.items.map((x) => [x.ragi, x.title, x.replaces]), [['Bhai Test Singh', 'Mera Man Lochai', ['library:a00000000001']]]);
  assert.deepEqual(r.paath.map((x) => [x.baniId, x.title, x.reciter]), [[90, 'Asa di Vaar, Part 1', 'Bhai Test Singh'], [90, 'Asa di Vaar, Part 2', 'Bhai Test Singh']]);
  assert.equal(KL.cleanFile({ format: KL.FORMAT, root: os.tmpdir(), items: r.items, paath: r.paath }).byId.size, 3, 'the server takes every row');
});
test('what the owner deleted is left out: a whole ragi, and one Shabad of another', () => {
  const r = O.build([f('App/A/Deleted Shabad Here.mp3'), f('App/Gone/Another One Entirely.mp3', 7 * MB)], { library, removed }, rules);
  assert.equal(r.items.length, 0); assert.equal(r.left.deleted.length, 2);
});
test('second copies and broken downloads are left out; two days of one size are two recordings', () => {
  const r = O.build([f('App/A/Tu Mera Pita.mp3'), f('App/A/x/02 Tu Mera Pita.mp3', 5 * MB + 206), f('App/A/Broken File.mp3', 15000),
    f('App/Live/Bhai Live Singh (4.20pm to 5.40pm) 27-11-2017.mp3'), f('App/Live/Bhai Live Singh (4.20pm to 5.40pm) 28-11-2017.mp3')], { library, removed }, rules);
  assert.deepEqual(r.items.map((x) => x.title), ['Tu Mera Pita', 'Live kirtan (SGPC), 27 Nov 2017, 4:20 pm to 5:40 pm', 'Live kirtan (SGPC), 28 Nov 2017, 4:20 pm to 5:40 pm']);
  assert.equal(r.left.copies.length, 1); assert.equal(r.left.broken.length, 1);
});
test('titles from the names the downloads have', () => {
  assert.equal(O.TITLES.sgpc('Bhai X Singh(9.15pm to Smapti) 20-08-2018'), 'Live kirtan (SGPC), 20 Aug 2018, 9:15 pm to the end');
  assert.equal(O.TITLES.heera('Bhai_Manpreet_Singh_Kanpur-Derby_Samagam-Rainsabhai-2015-04-05_5ec532c9bcbad'), 'Derby Samagam, Rainsabhai, 5 Apr 2015');
  assert.equal(O.TITLES.guriqbal('Bhai guriqbal singh ji bibi kaulan ji from amritsar punjab 23 dec 2020 [DrVGyhLf4yA]'), 'Kirtan, Amritsar Punjab 23 Dec 2020');
  assert.equal(O.TITLES.amritvela('Aas Pyasi (13Oct2017)'), 'Aas Pyasi (13 Oct 2017)');
  assert.equal(O.TITLES.plain('04 DEHO DARASH NANAK BALHARI-OK'), 'Deho Darash Nanak Balhari');
});
test('every paath rule names a bani BaniDB has, and a playable file', () => {
  const ids = new Set(require('./banis-names.json').map((b) => Number(b.ID)));
  for (const p of RULES.PAATH) { assert.ok(KL.safeRel(p.file), p.file); for (const b of p.bani) assert.ok(ids.has(b), `${p.file}: ${b}`); }
});

test('katha, a second Sehaj Paath and banis by Ang go in their own list, by person and series, in order', () => {
  const more = { ...rules, NOT_WANTED: /bibi test kaur/i, MORE: [
    { kind: 'katha', by: 'Giani Test Singh', dir: 'App/K', series: 'Bani Katha', title: 'part' },
    { kind: 'katha', by: 'Giani Test Singh', dir: 'App/A', series: 'Talks', only: /Talk/, title: (n) => n.replace(/^\d+ /, '') },
    { kind: 'sehaj', by: '', dir: 'App/S', series: 'Paath', title: (n) => n.replace(/^\d+\((\d+)-(\d+)\)$/, 'Ang $1 to $2') }] };
  const r = O.build([f('App/K/31-Bani.mp3'), f('App/K/40-Bani.mp3'), f('App/K/32-Bani.mp3', 2 * MB), f('App/K/33-Bani.mp3', 9000), f('App/A/2 Talk Ten.mp3'), f('App/A/Bibi Test Kaur Shabad.mp3'), f('App/A/Real Shabad Words.mp3', 6 * MB), f('App/S/01(1-23).mp3')], { library, removed }, more);
  assert.deepEqual(r.more.map((x) => [x.kind, x.by, x.series, x.title]), [['katha', 'Giani Test Singh', 'Bani Katha', 'Part 1'], ['katha', 'Giani Test Singh', 'Bani Katha', 'Part 2'], ['katha', 'Giani Test Singh', 'Bani Katha', 'Part 10'], ['katha', 'Giani Test Singh', 'Talks', 'Talk Ten'], ['sehaj', '', 'Paath', 'Ang 1 to 23']]);
  assert.deepEqual(r.items.map((x) => x.title), ['Real Shabad Words'], 'a talk is not a Shabad, and a name he does not want is not listed');
  assert.equal(r.left.deleted.length, 1); assert.equal(r.left.broken.length, 1);
  const idx = KL.cleanFile({ format: KL.FORMAT, root: os.tmpdir(), items: r.items, paath: r.paath, more: [...r.more, { ...r.more[0], id: 'c'.repeat(16), kind: 'song' }, { ...r.more[0], id: 'd'.repeat(16), file: '../x.mp3' }] });
  assert.equal(idx.more.length, 5, 'another kind or a path outside the folder is refused');
  const [p] = KL.moreOf(idx, 'katha', new Set([`local:${r.more[0].id}`]));
  assert.deepEqual([p.name, p.count, p.series.map((x) => [x.name, x.items.length])], ['Giani Test Singh', 3, [['Bani Katha', 2], ['Talks', 1]]], 'one he deleted is not shown');
});
test('one of his own that he deleted is not listed when the list is made again', () => {
  const [x] = O.build([f('App/A/Tu Mera Pita.mp3')], { library, removed }, rules).items;
  assert.equal(O.build([f('App/A/Tu Mera Pita.mp3')], { library, removed: { removed: [{ id: `local:${x.id}` }] } }, rules).items.length, 0);
});

async function serverTest() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'own-')), root = path.join(dir, 'rec'), data = path.join(dir, 'data');
  fs.mkdirSync(root); fs.mkdirSync(data);
  fs.writeFileSync(path.join(root, 'one.mp3'), Buffer.alloc(3000, 7)); fs.writeFileSync(path.join(root, 'japji.mp3'), Buffer.alloc(4000, 8));
  const A = 'a'.repeat(16), B = 'b'.repeat(16), C = 'c'.repeat(16);
  fs.writeFileSync(path.join(data, 'library.json'), JSON.stringify({ format: 'sangat-saathi-library', importedAt: '2026-01-01T00:00:00Z', source: 'SikhLive.com', count: 1, tracks: [{ ...track('a00000000001', 'Mera Man Lochai', 'Bhai Test Singh'), album: '', url: 'https://sikhlive.com/k/1.mp3', page: 'https://sikhlive.com/k/1.htm', credit: 'Source: SikhLive.com', license: 'Permission given to owner (keep reply as proof)', approved: true }] }));
  fs.writeFileSync(path.join(data, KL.FILE), JSON.stringify({ format: KL.FORMAT, root, items: [{ id: A, file: 'one.mp3', ragi: 'Bhai New Singh', title: 'A New Shabad' }, { id: C, file: 'one.mp3', ragi: 'Bhai Test Singh', title: 'Mera Man Lochai', replaces: ['library:a00000000001'] }],
    paath: [{ id: B, file: 'japji.mp3', baniId: 2, title: 'Japji Sahib, Part 1', reciter: 'Bhai New Singh' }], more: [{ id: 'e'.repeat(16), file: 'one.mp3', kind: 'katha', by: 'Giani New Singh', series: 'Talks', title: 'Part 1' }] }));
  const port = pickPort(6700, 90), base = `http://localhost:${port}`, https = { 'X-Forwarded-Proto': 'https' };
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: data, ADMIN_PASSWORD: 'testpw-own' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const get = async (p, headers = https) => (await fetch(base + p, { headers })).json();
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const post = async (p, b, t) => { const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}) }, body: JSON.stringify(b) }); return { s: r.status, j: await r.json() }; };
    const mine = async () => (await get('/api/library/bani/2/tracks')).filter((t) => t.id === `local:${B}`);
    const [p] = await mine();
    assert.deepEqual([p.title, p.artist, p.audioUrl, p.timed, p.follow], ['Japji Sahib, Part 1', 'Bhai New Singh', `https://localhost:${port}/api/kirtan-local/${B}`, false, false]);
    assert.ok((await get('/api/library/banis')).banis.find((b) => b.baniId === 2).tracks.some((t) => t.id === `local:${B}`), 'Paath audio lists it');
    assert.equal((await fetch(`${base}/api/kirtan-local/${B}`, { headers: { Range: 'bytes=0-9' } })).status, 206, 'it plays');
    assert.deepEqual((await get('/api/own-recordings/katha')).people, [{ name: 'Giani New Singh', count: 1, series: [{ name: 'Talks', items: [{ id: 'e'.repeat(16), title: 'Part 1' }] }] }]);
    assert.equal((await fetch(`${base}/api/kirtan-local/${'e'.repeat(16)}`)).status, 200, 'a katha plays'); assert.equal((await fetch(`${base}/api/own-recordings/song`)).status, 404);
    let list = (await get('/api/kirtan-library?limit=100')).items;
    assert.ok(list.some((e) => e.id === `local:${A}` && e.ragi === 'Bhai New Singh')); assert.ok(!list.some((e) => e.id === `local:${B}`), 'a paath is not a Shabad');
    // Delete works on our own recordings too, and a deleted link does not come back as our copy.
    const t = (await post('/api/admin/login', { password: 'testpw-own' })).j.token;
    assert.equal((await post('/api/admin/kirtan-ragis/move', { ids: [`local:${A}`], name: 'Bhai Other Singh' }, t)).j.done, 1);
    assert.equal((await get('/api/kirtan-library?limit=100')).items.find((e) => e.id === `local:${A}`).ragi, 'Bhai Other Singh', 'Move to ragi works on it');
    assert.equal((await post('/api/admin/kirtan-removed/delete', { ids: [`local:${A}`] }, t)).j.done, 1);
    list = (await get('/api/kirtan-library?limit=100')).items;
    assert.ok(!list.some((e) => e.id === `local:${A}`)); assert.equal((await fetch(`${base}/api/kirtan-local/${A}`)).status, 404, 'and no longer plays');
    assert.equal((await post('/api/admin/kirtan-removed/forever', { ids: [`local:${A}`] }, t)).j.done, 1);
    assert.ok(!(await get('/api/kirtan-library?limit=100')).items.some((e) => e.id === `local:${A}`), 'deleted forever stays deleted');
    const cur = JSON.parse(fs.readFileSync(path.join(data, 'kirtan-removed.json'), 'utf8'));
    fs.writeFileSync(path.join(data, 'kirtan-removed.json'), JSON.stringify({ ...cur, gone: [...cur.gone, 'library:a00000000001'] }));
    assert.equal((await get('/api/kirtan-library?limit=100')).items.filter((e) => /Lochai/.test(e.title)).length, 0, 'the copy of a deleted link is not shown');
  } catch (e) { console.error(logs.slice(-2000)); throw e; } finally { srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
}
(async () => {
  let n = 0;
  for (const [name, fn] of tests) { try { fn(); n++; console.log(`ok  : ${name}`); } catch (e) { console.error(`FAIL: ${name}\n${e.stack}`); process.exitCode = 1; } }
  try { await serverTest(); n++; console.log('ok  : the server: a bani\'s own recordings, Move, Delete and Delete forever'); } catch (e) { console.error(`FAIL: server\n${e.stack}`); process.exitCode = 1; }
  console.log(`${n} of ${tests.length + 1} passed`);
})();
