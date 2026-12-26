// App words (backend/appwords.js): the rules of a word, the store, the public answer, the dashboard's address with its
// conflict check, History and Undo. Run: node appwords.test.js (part of npm test; starts the server in a temp folder)
const assert = require('assert/strict'); const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn } = require('child_process');
const W = require('./appwords'), { pickPort } = require('./testport');
const ok = (m) => console.log('ok  :', m);
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ss-words-'));
const refused = (fn, field, re, status = 400) => assert.throws(fn, (e) => { assert.equal(e.field, field); assert.match(e.message, re); assert.equal(e.status, status); return true; });

// ---------- a word ----------
assert.equal(W.cleanWord('en', '  Main \u200b  page\t', 'Home'), 'Main page');
assert.equal(W.cleanWord('en', 'Home', 'Home'), '', 'the app\'s own word is no change'); assert.equal(W.cleanWord('pa', '', 'ਮੁੱਖ'), '');
assert.equal(W.cleanWord('en', 'Settings > System', 'Open settings'), 'Settings > System'); assert.equal(W.cleanWord('en', '3 < 5', 'Less'), '3 < 5');
for (const bad of ['<b>Home</b>', 'x </script>', '< img src=x>', '<!-- x']) refused(() => W.cleanWord('en', bad, 'Home'), 'en', /plain text/);
refused(() => W.cleanWord('en', 'x'.repeat(121), 'Home'), 'en', /at most 120 characters, and this has 121/);
assert.equal(W.cleanWord('en', '{total}: {n} read', '{n} of {total}'), '{total}: {n} read');
refused(() => W.cleanWord('en', '{n} read', '{n} of {total}'), 'en', /^\{total\} is missing/); refused(() => W.cleanWord('pa', 'ਪੜ੍ਹਿਆ', '{total} ਵਿੱਚੋਂ {n}'), 'pa', /\{n\} and \{total\} are missing/);
refused(() => W.cleanWord('en', '{n} {total} {m}', '{n} of {total}'), 'en', /nothing to put at \{m\}/); refused(() => W.cleanWord('en', 'Home {x}', 'Home'), 'en', /Take the \{ \} out/);
refused(() => W.cleanWord('pa', 'होम', 'ਮੁੱਖ'), 'pa', /Hindi letters/); refused(() => W.cleanWord('hi', 'ਘਰ', 'होम'), 'hi', /Gurmukhi/);
assert.equal(W.cleanWord('pa', 'SikhNet', 'ਸਿੱਖਨੈੱਟ'), 'SikhNet', 'a name in English letters is allowed');
ok('plain text, a length, the {places} kept, and each language in its own letters');

// ---------- the store ----------
{
  const dir = tmp(), list = path.join(dir, 'list.txt');
  fs.writeFileSync(list, JSON.stringify([
    { id: 31, en: 'Sukhmani Sahib', pa: 'ਸੁਖਮਨੀ ਸਾਹਿਬ', hi: 'सुखमनी साहिब', in: ['Names of banis'], same: ['Sukhmani Sahib'] },
    { en: 'Home', pa: 'ਮੁੱਖ', hi: 'होम', in: ['Home, tabs and menu'], also: { pa: ['ਮੁੱਖ ਪੰਨਾ'], hi: [] } },
    { en: '{n} days', pa: '{n} ਦਿਨ', hi: '{n} दिन', in: ['Calendar'], v: 1 },
    { en: '', pa: 'ਸਤਿਕਾਰ ਸਹਿਤ', hi: '', in: ['Calendar'], v: 1 },
    { en: 'Home and repairs', pa: '', hi: '', in: ['Kirat'] },
  ]));
  let told = 0; const A = W.create(dir, { listFile: list, onChange: () => { told++; } });
  assert.equal(A.publicWords(), undefined, 'nothing changed: nothing is sent');
  const r = A.change({ key: 'Home', was: '', en: 'Main page', pa: 'ਘਰ' });
  assert.deepEqual([r.what, r.changed, r.item.own, r.item.en, told], [['en', 'pa'], 1, { en: 'Main page', pa: 'ਘਰ' }, 'Home', 1]);
  assert.deepEqual(A.publicWords(), { k: { Home: { en: 'Main page', pa: 'ਘਰ' } }, v: {} });
  assert.throws(() => A.change({ key: 'Home', was: '', en: 'Other' }), (e) => e.status === 409 && e.item.own.en === 'Main page' && e.item.was === r.item.was, 'somebody else changed it');
  A.change({ key: 'Home', was: r.item.was, hi: 'घर' }); assert.deepEqual(A.item('Home').own, { en: 'Main page', pa: 'ਘਰ', hi: 'घर' }, 'a language left out is kept');
  A.change({ key: 'Home', en: 'Home', pa: '', hi: '' }); assert.equal(A.publicWords(), undefined, 'back to the original');
  told = 0; assert.deepEqual(A.change({ key: 'Home', en: 'Home' }).what, []); assert.equal(told, 0, 'no change writes nothing');
  A.change({ key: 'bani:31', en: 'Sukhmani' }); A.change({ key: '{n} days', pa: '{n} ਦਿਹਾੜੇ' }); A.change({ key: '~ਸਤਿਕਾਰ ਸਹਿਤ', pa: 'ਸਤਿਕਾਰ ਨਾਲ' });
  assert.deepEqual(A.publicWords(), { k: { 'bani:31': { en: 'Sukhmani' }, 'Sukhmani Sahib': { en: 'Sukhmani' }, '{n} days': { pa: '{n} ਦਿਹਾੜੇ' } }, v: { '{n} ਦਿਨ': '{n} ਦਿਹਾੜੇ', 'ਸਤਿਕਾਰ ਸਹਿਤ': 'ਸਤਿਕਾਰ ਨਾਲ' } });
  refused(() => A.change({ key: '~ਸਤਿਕਾਰ ਸਹਿਤ', en: 'x' }), 'en', /no English words in this place/); refused(() => A.change({ key: 'nope', en: 'x' }), 'key', /no such word/, 404);
  // search: old and new words, the exact one first; part of the app; only changed
  assert.deepEqual(A.page({ q: 'home' }).items.map((x) => x.key), ['Home', 'Home and repairs']); assert.equal(A.page({ q: 'ਦਿਹਾੜੇ' }).items[0].key, '{n} days'); assert.equal(A.page({ q: 'ਮੁੱਖ ਪੰਨਾ' }).total, 1);
  assert.deepEqual([A.page({ only: true }).total, A.page({ area: 'Calendar' }).total, A.page({ offset: 4, limit: 2 }).items.length, A.page({ q: 'zzz' }).total], [3, 2, 1, 0]);
  assert.deepEqual(A.page({ q: 'sukhmani', tree: { 'bani:31': { en: 'X' } } }).items[0].tree, { en: 'X' });
  // a word the app does not use any more: still listed, can only go back
  const f = path.join(dir, 'word-edits.json'), kept = JSON.parse(fs.readFileSync(f, 'utf8')); kept.words.Gone = { en: 'Was here' }; fs.writeFileSync(f, JSON.stringify(kept));
  assert.equal(A.page({ only: true }).items.at(-1).gone, true); refused(() => A.change({ key: 'Gone', en: 'again' }), 'key', /not use this word any more/); assert.equal(A.change({ key: 'Gone', en: '' }).changed, 3);
  // a damaged file: said, never written over
  fs.writeFileSync(f, '{"words": {'); assert.throws(() => A.read(), /damaged/); assert.throws(() => A.change({ key: 'Home', en: 'x' }), /damaged/); assert.equal(fs.readFileSync(f, 'utf8'), '{"words": {');
  assert.deepEqual(W.clean({ words: { a: { en: 5 }, b: 'x', c: { en: 'C', xx: 'y' }, '': { en: 'z' } } }).words, { c: { en: 'C' } });
  assert.deepEqual(fs.readdirSync(dir).filter((x) => x.endsWith('.tmp')), []);
  fs.rmSync(dir, { recursive: true, force: true });
}
ok('changed, kept, back, searched, damaged: only the changed words are kept and sent');

// ---------- the server ----------
(async () => {
  const dir = tmp(), port = pickPort(5400, 500), base = `http://127.0.0.1:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-words' }, stdio: 'ignore' });
  let tok = '';
  const api = async (m, p, b, t = tok) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, h: r.headers, j: await r.json().catch(() => ({})) }; };
  try {
    for (let i = 0; i < 80; i++) { try { if ((await fetch(base + '/api/version')).ok) break; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 100)); }
    assert.equal((await api('GET', '/api/admin/words', null, '')).s, 401); assert.equal((await api('PUT', '/api/admin/words', { key: 'Home', en: 'x' }, '')).s, 401);
    tok = (await api('POST', '/api/admin/login', { password: 'testpw-words' })).j.token;
    const first = await api('GET', '/api/content'), tag = first.h.get('etag'), v0 = first.j.version;
    assert.equal('words' in first.j, false);
    const p = (await api('GET', '/api/admin/words?q=Home&limit=5')).j;
    assert.equal(p.items[0].key, 'Home'); assert.equal(p.items.length, 5); assert.ok(p.all > 6000 && p.changed === 0 && p.areas.length > 10);
    const put = await api('PUT', '/api/admin/words', { key: 'Home', was: '', en: 'Main page', pa: 'ਘਰ' });
    assert.equal(put.s, 200, JSON.stringify(put.j)); assert.equal(put.h.get('x-undo'), '1');
    const r = await fetch(base + '/api/content', { headers: { 'If-None-Match': tag } }), c = await r.json();
    assert.deepEqual(c.words, { k: { Home: { en: 'Main page', pa: 'ਘਰ' } }, v: {} }); assert.ok(c.version > v0);
    assert.equal((await fetch(base + '/api/content', { headers: { 'If-None-Match': r.headers.get('etag') } })).status, 304);
    ok('the app gets the changed words with the content, and a short "not changed" afterwards');

    const clash = await api('PUT', '/api/admin/words', { key: 'Home', was: '', en: 'Third' });
    assert.equal(clash.s, 409); assert.equal(clash.j.now.own.en, 'Main page');
    const hole = await api('PUT', '/api/admin/words', { key: 'Ang {n}', was: '', en: 'Page' }); assert.equal(hole.s, 400); assert.equal(hole.j.field, 'en'); assert.match(hole.j.error, /\{n\} is missing/);
    const log = (await api('GET', '/api/admin/changes?area=words')).j;
    assert.equal(log.total, 1); assert.match(log.items[0].what, /^App words: "Home" changed to "Main page" \(English, Punjabi\)$/); assert.ok(log.items[0].canUndo && log.areas.some((a) => a.id === 'words'));
    assert.equal((await api('POST', '/api/admin/changes/undo', { id: put.h.get('x-change') })).s, 200);
    assert.equal('words' in (await api('GET', '/api/content')).j, false);
    const one = await api('PUT', '/api/admin/words', { key: 'Home', was: '', en: 'A' }); await api('PUT', '/api/admin/words', { key: 'Home', was: 'A\u0001\u0001', en: 'B' });
    assert.equal((await api('POST', '/api/admin/changes/undo', { id: one.h.get('x-change') })).s, 409, 'changed again since: Undo does not write over it');
    ok('a clash is said and nothing written over; History and Undo');

    // the name a bani has in the Structure editor is shown beside the word; export and import carry the words
    await api('PUT', '/api/admin/config', { changes: { feat_granths_regroup: 'on' }, was: { feat_granths_regroup: (await api('GET', '/api/admin/config')).j.feat_granths_regroup } });
    assert.equal((await api('POST', '/api/admin/structure', { op: 'rename', id: 'bani:31', names: { en: 'Peace' } })).s, 200);
    assert.deepEqual((await api('GET', '/api/admin/words?q=Sukhmani%20Sahib')).j.items.find((x) => x.bani === 31).tree, { en: 'Peace' });
    const out = (await api('GET', '/api/admin/export')).j; assert.deepEqual(out.appWords, { Home: { en: 'B' } });
    out.appWords = { Home: { en: 'C', pa: 5 } }; assert.equal((await api('POST', '/api/admin/import', out)).s, 200); assert.deepEqual((await api('GET', '/api/content')).j.words.k, { Home: { en: 'C' } });
    fs.writeFileSync(path.join(dir, 'word-edits.json'), 'not json'); const hurt = await api('GET', '/api/content'); assert.equal(hurt.s, 200, 'a damaged file never takes the app\'s content away');
    assert.equal((await api('PUT', '/api/admin/words', { key: 'Home', en: 'D' })).s, 500); assert.equal(fs.readFileSync(path.join(dir, 'word-edits.json'), 'utf8'), 'not json');
    const names = async () => (await api('GET', '/api/content')).j.gurus, before = await names(), bad = await api('POST', '/api/admin/import', { ...out, collections: { gurus: [] } });
    assert.equal(bad.s, 500); assert.ok(before.length > 1); assert.deepEqual(await names(), before, 'an import that cannot save the words writes nothing at all');
    ok('Structure editor names beside the word, export and import, and a damaged file left as it is');
  } finally { srv.kill(); await new Promise((r) => { srv.once('exit', r); setTimeout(r, 2000); }); try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* Windows may still hold it */ } }
  console.log('\napp words: all tests passed');
})().catch((e) => { console.error(e); process.exit(1); });
