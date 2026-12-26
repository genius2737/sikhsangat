// The native reader's file and its way back (backend/readerpack.js): the order, the table and the page, a filled file read
// in every form a spreadsheet saves it, what is refused and why, and the dashboard's address with its Undo.
// Run: node readerpack.test.js (part of npm test; starts the server in a temp folder)
const assert = require('assert/strict'); const fs = require('fs'); const os = require('os'); const path = require('path'); const vm = require('vm');
const { spawn } = require('child_process');
const R = require('./readerpack'), W = require('./appwords'), { pickPort } = require('./testport');
const ok = (m) => console.log('ok  :', m), tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ss-reader-'));
const tour = require('./onboarding').rowsOf({ pa: {}, hi: {} }), seed = (c) => (c === 'welcome' ? tour : JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src/data/seed', `${c}.json`), 'utf8')));

const dir0 = tmp(), words = W.create(dir0).rows(), pa = R.rows('pa', words, seed), hi = R.rows('hi', words, seed);
assert.ok(pa.length > 7000 && hi.length > 6000); assert.equal(new Set([...pa, ...hi].map((r) => r.key)).size, pa.length + hi.length, 'every line has a key of its own');
assert.equal(pa[0].part, 'Seen everywhere'); assert.ok(pa.findIndex((r) => r.part === 'Home, tabs and menu') < pa.findIndex((r) => r.part === 'Learn Harmonium')); assert.equal(pa.at(-1).part, 'Baby names');
assert.deepEqual([pa[0].no, hi[0].no], ['P0001', 'H0001']); assert.ok(!pa.some((r) => r.part === 'Pangti lines'));
assert.deepEqual([...new Set(pa.map((r) => r.part))].slice(0, 5), ['Seen everywhere', 'Home, tabs and menu', 'Names of banis and Granths', 'Welcome tour', 'Hukamnama']); assert.equal(pa.filter((r) => r.list === 'welcome').length, tour.length);
const birthdays = seed('events').filter((e) => e.title === 'Prakash Purab: Guru Nanak Dev Ji').length;
assert.ok(birthdays > 1 && pa.filter((r) => r.list === 'events' && r.english === 'Prakash Purab: Guru Nanak Dev Ji').length === 1, 'a day that comes every year is read once');
assert.throws(() => R.rows('fr', words, seed), /Punjabi or Hindi/);
ok(`${pa.length} Punjabi and ${hi.length} Hindi lines, the most seen first, each once`);

// ---------- the table, out and in ----------
const csv = R.toCsv(pa), back = R.parse(csv);
assert.equal(back.length, pa.length + 1); assert.deepEqual(back[0], R.COLUMNS);
pa.forEach((r, i) => { assert.equal(back[i + 1][5], r.now); assert.equal(back[i + 1][7], r.key); });
assert.equal(R.answers(csv, pa).read, 0, 'an empty file answers nothing');
const fill = (list, how) => R.toCsv(list.map((r) => ({ ...r, answer: how[r.key] || '' })));
const home = pa.find((r) => r.english === 'Home' && !r.list), sakhi = pa.find((r) => r.list === 'sakhis' && r.field === 'bodyPa'), day = pa.find((r) => r.list === 'events' && r.english === 'Prakash Purab: Guru Nanak Dev Ji'), hole = pa.find((r) => /\{n\}/.test(r.english) && /\{n\}/.test(r.now));
const filled = fill(pa, { [home.key]: 'ਘਰ', [pa[3].key]: 'OK', [pa[4].key]: 'ਠੀਕ ਹੈ', [pa[5].key]: ` ${pa[5].now} `, [sakhi.key]: 'ਪਹਿਲੀ ਲਾਈਨ\nਦੂਜੀ, "ਹਵਾਲਾ"' });
for (const [name, text] of [['as it was made', filled], ['without the mark, lines ending in \\n', filled.slice(1).replace(/\r\n/g, '\n')], ['with semicolons', '\ufeff' + R.parse(filled).map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(';')).join('\r\n')], ['with tabs', R.parse(filled).map((r) => r.map((c) => (/[\t\n"]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join('\t')).join('\n')], ['only the lines that were answered', R.toCsv([]) + filled.split('\r\n').filter((l) => l.includes(home.key)).join('\r\n')]]) {
  const a = R.answers(text, pa), only = /^only/.test(name);
  assert.deepEqual([a.read, a.ok, a.changes.map((x) => x.to), a.stopped], only ? [1, 0, ['ਘਰ'], []] : [5, 3, ['ਘਰ', 'ਪਹਿਲੀ ਲਾਈਨ\nਦੂਜੀ, "ਹਵਾਲਾ"'], []], name);
}
ok('read back from commas, semicolons and tabs; OK in three languages changes nothing');
const why = (text, all = pa) => R.answers(text, all).stopped.map((x) => x.why).join();
assert.throws(() => R.answers('a,b\n1,2', pa), /reader's file/); assert.throws(() => R.answers('', pa), /reader's file/); assert.throws(() => R.answers('\u0000P\u0000K', pa), /reader's file/);
assert.match(why(fill(pa, { [home.key]: '???? ???' })), /letters were lost/); assert.match(why(filled, pa.filter((r) => r !== home)), /does not have these words/);
assert.match(why(filled, pa.map((r) => (r === home ? { ...r, now: 'ਹੋਰ' } : r))), /changed after the file was made/);
assert.match(why(filled + filled.split('\r\n').find((l) => l.includes(home.key))), /in the file twice/);
{ const odd = { ...home, now: '=1+1', key: 'w.pa.x' }, t = R.toCsv([{ ...odd, answer: 'ਘਰ' }]); assert.ok(t.includes(`"'=1+1"`)); assert.equal(R.answers(t, [odd]).changes.length, 1, 'no formula for the spreadsheet, and still known'); }
ok('lost letters, words changed since, words that are gone and a line written twice are named and left alone');

// ---------- the reading page: its own script, pressed with a small stand-in ----------
{
  const few = [home, sakhi, hi[0]], html = R.page(few, '27 Dec 2026');
  assert.ok(!/https?:\/\//.test(html), 'the page asks nobody for anything'); assert.equal((html.match(/<script>/g) || []).length, 1);
  assert.ok(R.page([{ ...home, now: '</script><b>' }], 'x').split('</script>').length === 2, 'a word can never end the script');
  const made = [], el = (tag) => ({ tag, children: [], dataset: {}, attrs: {}, set innerHTML(v) { throw new Error('no innerHTML'); }, append(...c) { this.children.push(...c); }, replaceChildren(...c) { this.children = c; if (tag === 'part') this.value = c[0].value; }, setAttribute(k, v) { this.attrs[k] = v; }, click() { this.onclick && this.onclick(); }, remove() {} });
  const ids = { lang: el('lang'), part: el('part'), show: el('show'), count: el('count'), list: el('list'), more: el('more'), done: el('done'), save: el('save'), load: el('load') }; ids.lang.value = 'pa'; ids.show.value = 'all';
  const kept = {}; let blob = '';
  const env = { document: { querySelector: (s) => ids[s.slice(1)], createElement: (t) => { const e = el(t); made.push(e); return e; }, body: el('body') }, localStorage: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } }, URL: { createObjectURL: () => 'blob:' }, Blob: function (p) { blob = p.join(''); } };
  vm.runInNewContext(/<script>([\s\S]*)<\/script>/.exec(html)[1], env);
  assert.equal(ids.list.children.length, 1); const box = () => ids.list.children[0].children.find((x) => x.tag === 'textarea'), okBtn = () => ids.list.children[0].children.find((x) => x.tag === 'button');
  ids.save.onclick(); assert.equal(blob, '', 'nothing to save yet');
  okBtn().onclick(); assert.equal(okBtn().attrs['aria-pressed'], 'true'); box().value = 'ਘਰ'; box().oninput(); assert.equal(okBtn().attrs['aria-pressed'], 'false');
  ids.part.value = 'Sakhis'; ids.part.onchange(); okBtn().onclick(); assert.match(ids.done.textContent, /^2 of 2 read/); assert.match(Object.values(kept)[0], /ਘਰ/);
  ids.save.onclick();
  const a = R.answers(blob, [...pa, ...hi]); assert.deepEqual([a.read, a.ok, a.changes.map((x) => [x.word, x.to]), a.stopped], [2, 1, [['Home', 'ਘਰ']], []]);
}
ok('the reading page keeps the answers and saves the same table');

// ---------- the server ----------
(async () => {
  const dir = tmp(), port = pickPort(5400, 500), base = `http://127.0.0.1:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-reader' }, stdio: 'ignore' });
  let tok = '';
  const api = async (m, p, b, t = tok) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }), text = await r.text(); let j = {}; try { j = JSON.parse(text); } catch { /* a file */ } return { s: r.status, j, text, h: r.headers }; };
  try {
    for (let i = 0; i < 80; i++) { try { if ((await fetch(base + '/api/version')).ok) break; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 100)); }
    for (const [m, p] of [['GET', ''], ['POST', '/check'], ['POST', '']]) assert.equal((await api(m, '/api/admin/words/reader' + p, m === 'POST' ? { csv: '' } : null, '')).s, 401);
    tok = (await api('POST', '/api/admin/login', { password: 'testpw-reader' })).j.token;
    const f = await api('GET', '/api/admin/words/reader?lang=pa&as=csv'), rows = R.parse(f.text);
    assert.match(f.h.get('content-disposition'), /sangat-saathi-punjabi-\d{4}-\d\d-\d\d\.csv/); assert.equal(rows.length, pa.length + 1);
    assert.match((await api('GET', '/api/admin/words/reader?lang=hi&as=page')).text, /^<!doctype html>/);
    const step = pa.find((r) => r.list === 'welcome' && r.id === 'step'), skip = pa.find((r) => r.list === 'welcome' && r.id === 'skip');
    const events = (await api('GET', '/api/admin/events')).j, csv = fill(pa, { [home.key]: 'ਘਰ', [day.key]: 'ਪ੍ਰਕਾਸ਼ ਦਿਹਾੜਾ', [hole.key]: 'ਖ਼ਾਲੀ', [sakhi.key]: 'ਨਵੀਂ ਸਾਖੀ', [step.key]: 'ਗਿਣਤੀ ਨਹੀਂ', [skip.key]: 'ਲੰਘੋ', [pa.find((r) => r.list === 'learn_words').key]: 'abc', [pa[3].key]: 'ok' });
    const c = (await api('POST', '/api/admin/words/reader/check', { csv })).j;
    assert.deepEqual([c.read, c.ok, c.changes.length, c.saved], [8, 1, 4, false]); assert.equal(c.stopped.length, 3); assert.match(c.stopped.map((x) => x.why).join(' '), /must stay in the words.*Gurmukhi.*by hand in its list.*missing from the Punjabi/);
    assert.deepEqual((await api('GET', '/api/admin/words?changed=1')).j.total, 0, 'a check saves nothing'); assert.equal((await api('GET', '/api/admin/changes')).j.total, 0, 'and is no change');
    const s = await api('POST', '/api/admin/words/reader', { csv }); assert.equal(s.s, 200); assert.deepEqual([s.j.saved, s.j.changes.length, s.h.get('x-undo')], [true, 4, '1']); assert.equal((await api('GET', '/api/admin/onboarding')).j.edits.pa.skip, 'ਲੰਘੋ');
    const now = (await api('GET', '/api/admin/events')).j; assert.equal(now.filter((e) => e.gurmukhi === 'ਪ੍ਰਕਾਸ਼ ਦਿਹਾੜਾ').length, birthdays, 'both years'); assert.deepEqual(now.map((e) => [e.id, e.date, e.review, e.checked]), events.map((e) => [e.id, e.date, e.review, e.checked]), 'nothing is marked as checked');
    assert.equal((await api('GET', '/api/content')).j.words.k.Home.pa, 'ਘਰ'); assert.equal((await api('GET', '/api/admin/sakhis')).j.find((r) => r.id === sakhi.id).bodyPa, 'ਨਵੀਂ ਸਾਖੀ');
    const log = (await api('GET', '/api/admin/changes')).j.items[0]; assert.equal(log.what, "Native reader's file (Punjabi): 4 lines changed"); assert.equal(log.area, 'words');
    const again = await api('POST', '/api/admin/words/reader', { csv }); assert.equal(again.s, 409); assert.match(again.j.error, /nothing to change/);
    assert.equal((await api('POST', '/api/admin/changes/undo', { id: log.id })).s, 200);
    assert.deepEqual((await api('GET', '/api/admin/events')).j, events); assert.deepEqual((await api('GET', '/api/admin/onboarding')).j.edits, { pa: {}, hi: {}, en: {} }); assert.equal('words' in (await api('GET', '/api/content')).j, false); assert.equal((await api('GET', '/api/admin/sakhis')).j.find((r) => r.id === sakhi.id).bodyPa, sakhi.now);
    ok('the dashboard gives the file, says first what it would change, saves it in one step, and one Undo takes it all back');
    assert.equal((await api('POST', '/api/admin/words/reader/check', { csv: 'x' })).s, 400); assert.equal((await api('PUT', '/api/admin/words/reader', {})).s, 404); assert.equal((await api('GET', '/api/admin/words/reader/other')).s, 404);
    console.log('\nreader pack: all tests passed');
  } finally { srv.kill(); await new Promise((r) => { if (srv.exitCode !== null || srv.signalCode) r(); else srv.on('exit', r); }); for (const d of [dir, dir0]) fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 }); }
})().catch((e) => { console.error(e); process.exit(1); });
