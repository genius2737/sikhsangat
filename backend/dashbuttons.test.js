// Buttons of the dashboard under trouble (docs/DASHBOARD-BUTTONS.md): pressed twice, with the server gone, after the
// sign-in ended, by two people at once, and with words typed that were not sent yet. The dashboard's own script runs
// against a real server with a small stand-in for the browser's page, as in admindash.test.js; no browser is used.
// Run: node dashbuttons.test.js (part of npm test).
const assert = require('assert/strict');
const { spawn } = require('child_process');
const fs = require('fs'); const http = require('http'); const os = require('os'); const path = require('path'); const vm = require('vm');
const { pickPort } = require('./testport.js');
const ok = (m) => console.log('ok  :', m);

// ---------- the stand-in page ----------
function el(sel, more = {}) {
  const cls = new Set(), st = { sel, innerHTML: '', textContent: '', value: '', defaultValue: '', hidden: false, checked: false, defaultChecked: false, disabled: false, open: false, dataset: {}, type: '', tagName: 'DIV', options: [], files: [], ...more };
  const own = {
    classList: { add: (...c) => c.forEach((x) => cls.add(x)), remove: (...c) => c.forEach((x) => cls.delete(x)), toggle: (c, on) => ((on ?? !cls.has(c)) ? cls.add(c) : cls.delete(c)), contains: (c) => cls.has(c) },
    style: { setProperty() {}, removeProperty() {} }, tHead: null, tBodies: [], rows: [], cells: [], children: [], labels: [{ textContent: '' }], elements: {}, isConnected: true, offsetHeight: 0, parentElement: null, content: null,
    addEventListener() {}, removeEventListener() {}, setAttribute() {}, getAttribute: () => null, removeAttribute() {}, querySelector: () => el(sel + ' *'), querySelectorAll: (s) => page.under(st, s), closest: () => null, focus() {}, select() {}, scrollIntoView() {}, setSelectionRange() {},
    click() { return st.onclick && st.onclick({ preventDefault() {}, target: this }); }, append() {}, appendChild() {}, remove() {}, replaceWith() {}, before() {}, after() {}, reset() {}, showModal() { st.open = true; if (sel === '#askDlg' && page.say !== null) setTimeout(() => page.answer(page.say), 0); }, close() { st.open = false; },
  };
  return new Proxy(st, { get: (t, k) => (k in t ? t[k] : own[k]), set: (t, k, v) => { t[k] = v; if (k === 'innerHTML' && sel === '#main') page.drawn(String(v)); return true; }, has: (t, k) => k in t || k in own });
}
const SHELL = /^(#main|#app|#login|nav|#(who|pw|loginBtn|loginErr|nav\w+|toast|undo\w+|ask(Dlg|Title|Body|Yes|No)|dlg|form|whoami|sizeLbl|langLbl|themeLbl|offline|player|pl\w+|pv\w+|gq|gsWrap|importFile|view\w+|mq|\w+Dot|\w+Count))$/;
const page = {
  els: new Map(), main: '', say: true, asked: [], typed: [], nav: [], form: [],
  $(sel) { if (/>/.test(sel) || (sel === '#klList' && !/id="klList"/.test(this.main))) return null; if (!this.els.has(sel)) this.els.set(sel, el(sel)); return this.els.get(sel); },
  drawn(html) { this.main = html; this.draws = (this.draws || 0) + 1; for (const k of [...this.els.keys()]) if (!SHELL.test(k)) this.els.delete(k); if (this.redrawn) this.redrawn(html); },
  // The only boxes the stand-in knows: the ones a test puts into page.typed (they stand inside [data-typed]).
  under(root, sel) { return /\[data-typed\] input/.test(sel) || (/^#main input, /.test(sel)) || /^input,/.test(sel) ? this.typed.slice() : /^nav \.item$/.test(sel) ? this.nav : []; },
  answer(yes) { this.asked.push(this.$('#askTitle').textContent); (yes ? this.$('#askYes') : this.$('#askNo')).onclick(); },
};
const box = (id, value, more = {}) => el('#' + id, { id, tagName: 'INPUT', type: 'text', value, defaultValue: '', closest: () => page.$('#main'), ...more });
const store = (m) => ({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) });
const browserFetch = (u, o = {}) => new Promise((done, no) => {
  const q = http.request(u, { method: o.method || 'GET', headers: { ...o.headers, Origin: new URL(u).origin, 'Sec-Fetch-Site': 'same-origin' } }, (r) => { const parts = []; r.on('data', (c) => parts.push(c)); r.on('end', () => done(new Response([204, 304].includes(r.statusCode) ? null : Buffer.concat(parts), { status: r.statusCode, headers: Object.entries(r.headers).map(([k, v]) => [k, String(v)]) }))); });
  q.on('error', no); q.end(o.body);
});

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-dashb-')), port = pickPort(6800, 90), base = `http://localhost:${port}`, PW = 'dash-test-password';
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: PW, HUKAMNAMA_SCHEDULER: 'off' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const timers = [], done = (code) => { timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); srv.once('exit', () => { fs.rmSync(dir, { recursive: true, force: true }); process.exit(code); }); srv.kill(); };
  try {
    for (const end = Date.now() + 60000; ; await new Promise((r) => setTimeout(r, 100))) { try { await fetch(base + '/api/version'); break; } catch (e) { if (Date.now() > end) throw e; } }
    const J = { 'Content-Type': 'application/json' }, tok = (await (await fetch(base + '/api/admin/login', { method: 'POST', headers: J, body: JSON.stringify({ password: PW }) })).json()).token, H = { ...J, Authorization: 'Bearer ' + tok };
    const call = async (method, p, b) => { const r = await fetch(base + '/api' + p, { method, headers: H, body: b && JSON.stringify(b) }); return { s: r.status, j: await r.json().catch(() => null) }; };

    // ---------- the server: two people editing the same row or post ----------
    const row = (await call('POST', '/admin/announcements', { title: 'Test note 1', body: 'Test words' })).j, put = (b) => call('PUT', '/admin/announcements/' + row.id, b);
    assert.equal((await put({ ...row, title: 'Theirs', _was: row })).s, 200, 'the row as it was opened: saved');
    let r = await put({ ...row, title: 'Mine', _was: row });
    assert.equal(r.s, 409); assert.equal(r.j.now.title, 'Theirs'); assert.equal((await call('GET', '/admin/announcements')).j.find((x) => x.id === row.id).title, 'Theirs', 'the newer words are still there');
    assert.equal((await put({ ...row, title: 'Mine', _was: r.j.now })).s, 200, 'saved over it once the page knows the newer row');
    const last = await put({ ...row, title: 'Plain' }); assert.equal(last.s, 200, 'without _was as before'); assert.ok(!('_was' in last.j));
    await call('PUT', '/admin/config', { changes: { feat_kirat: 'on' }, was: { feat_kirat: (await call('GET', '/admin/config')).j.feat_kirat } });
    const post = await (await fetch(base + '/api/kirat/posts', { method: 'POST', headers: J, body: JSON.stringify({ type: 'satsang', title: 'Test satsang one', description: 'Test words for a test post.', city: 'Hyderabad', country: 'India', venue: 'Test hall', startsOn: new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10), startTime: '18:30', phone: '+91 90000 00000', consent: true }) })).json();
    const seen = (await call('GET', '/admin/kirat?status=all')).j.items.find((x) => x.id === post.id); assert.ok(seen && seen.updatedAt, JSON.stringify(post));
    assert.equal((await call('PUT', '/admin/kirat/' + post.id, { title: 'Theirs is newer', _seen: seen.updatedAt })).s, 200);
    r = await call('PUT', '/admin/kirat/' + post.id, { title: 'Mine is older', _seen: seen.updatedAt - 1 }); assert.equal(r.s, 409); assert.equal(r.j.now.title, 'Theirs is newer');
    assert.equal((await call('PUT', '/admin/kirat/' + post.id, { title: 'Mine is older', _seen: r.j.now.updatedAt })).s, 200);
    ok('a row or a Kirat post that somebody else changed meanwhile is not written over without a word');

    // ---------- the page ----------
    const html = await (await fetch(base + '/admin')).text(), script = html.split(/<script nonce="[^"]+">/)[1].split('</script>')[0];
    const sent = [], net = { up: true, wait: 0 }, session = new Map();
    const document = { querySelector: (s) => page.$(s), querySelectorAll: (s) => page.under(null, s), addEventListener() {}, createElement: (t) => el(t), documentElement: el('html'), head: el('head'), body: el('body'), activeElement: el('x'), hidden: false };
    const env = { document, console, URL, URLSearchParams, Blob, FormData: class { *[Symbol.iterator]() { yield* page.form; } }, MutationObserver: class { observe() {} }, IntersectionObserver: class { observe() {} }, navigator: { onLine: true, userAgent: 'test' }, location: { protocol: 'http:', origin: base, href: base + '/admin', hostname: 'localhost' }, localStorage: store(new Map()), sessionStorage: store(session),
      setTimeout: (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; }, clearTimeout, setInterval: (f, ms) => { const t = setInterval(f, ms); timers.push(t); return t; }, clearInterval, requestAnimationFrame: (f) => setTimeout(f, 0), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, removeEventListener() {}, crypto, atob, btoa, TextEncoder, AbortController, AbortSignal, performance, Intl,
      fetch: async (u, o = {}) => { if (o.method && o.method !== 'GET') sent.push(`${o.method} ${u}`); if (net.wait) await new Promise((x) => setTimeout(x, net.wait)); if (!net.up) throw new TypeError('Failed to fetch'); if (!String(u).startsWith('/')) throw new Error('no other website is asked in a test'); return browserFetch(base + u, o); } };
    env.window = env; env.globalThis = env; env.self = env;
    const ctx = vm.createContext(env); vm.runInContext(script + '\n;globalThis.__run = (code) => eval(code);', ctx, { filename: 'admin.html' });
    const run = (code) => env.__run(code), rest = (ms = 30) => new Promise((x) => setTimeout(x, ms));
    const until = async (test, what) => { for (const end = Date.now() + 15000; ; await rest(20)) { if (test()) return; if (Date.now() > end) throw new Error(`did not happen: ${what}\n${page.main.slice(0, 400)}\n${page.$('#toast').innerHTML}`); } };
    const see = (re) => until(() => re.test(page.main), 'the page ' + re), signIn = async (pw = PW) => { page.$('#pw').value = pw; await run('login()'); };
    const end = () => run("token = 'ended.session.token'");
    await signIn(); await see(/<h1>Overview/);

    // Pressed twice: one request, and what follows is done once.
    net.wait = 60; sent.length = 0; const count = async () => (await call('GET', '/admin/announcements')).j.length, before = await count();
    let after = 0; const add = () => run("api('POST', '/admin/announcements', { title: 'Test note 2' })").then(() => { after++; });
    add(); add(); await until(() => after, 'the first press'); await rest(150); assert.equal(sent.length, 1); assert.equal(after, 1); assert.equal(await count(), before + 1);
    await run("api('POST', '/admin/announcements', { title: 'Test note 2' })"); assert.equal(await count(), before + 2, 'the same words again, later, are sent again'); net.wait = 0;
    net.up = false; await assert.rejects(run("api('POST', '/admin/announcements', { title: 'Test note 3' })"), /Could not reach the server/); net.up = true;
    await run("api('POST', '/admin/announcements', { title: 'Test note 3' })"); assert.equal(await count(), before + 3, 'after a failure it can be pressed again');
    await assert.rejects(run("api('DELETE', '/admin/announcements/nothere')"), /somebody deleted it/);
    net.wait = 60; const asks = await Promise.all([1, 2].map(() => run("api('POST', '/admin/probe', { url: '/api/version' })"))); net.wait = 0; assert.deepEqual(asks.map((x) => x.status), [200, 200], 'a question asked twice at once is answered twice (Feature check)');
    for (const p of ['login', 'probe', 'check-links', 'ask/preview', 'points/preview']) assert.equal(run(`ASKS.test('/admin/${p}')`), true, p); for (const p of ['news/fetch', 'import', 'config']) assert.equal(run(`ASKS.test('/admin/${p}')`), false, p);
    ok('a double press sends one change and does what follows once');

    // The sign-in ended: a reason, and the page with its open form comes back for the same person.
    await run("openPage(() => showList('announcements'))"); await see(/<h1>Announcements/);
    const mine = await run('view.rows[0]'); page.form = [['title', 'Words typed before'], ['body', '']]; run("openForm(schema.collections.announcements, view.rows[0])"); assert.equal(page.$('#dlg').open, true);
    end(); const draws = page.draws; await page.$('#save').onclick(); assert.match(page.$('#loginErr').textContent, /Your sign-in has ended\. Please sign in again/); assert.equal(page.$('#dlg').open, false); assert.equal(page.$('#login').style.display, 'grid');
    await signIn(); assert.equal(page.$('#app').style.display, 'grid'); assert.equal(page.$('#dlg').open, true, 'the form is open again'); assert.equal(page.draws, draws, 'the page was not drawn again'); await page.$('#save').onclick();
    await until(() => !page.$('#dlg').open, 'saved'); assert.equal((await call('GET', '/admin/announcements')).j.find((x) => x.id === mine.id).title, 'Words typed before');
    await call('POST', '/admin/helpers', { name: 'Test Helper', password: 'long enough words' });
    end(); await run("api('GET', '/admin/stats')").catch(() => {}); page.$('#who').value = 'Test Helper'; await signIn('long enough words'); await see(/<h1>Overview/); assert.equal(page.$('#whoami').textContent, 'Signed in as Test Helper', 'another person starts at the first page');
    run('logout(true)'); assert.equal(page.$('#loginErr').textContent, ''); page.$('#who').value = ''; await signIn(); await see(/<h1>Overview/);
    ok('after the sign-in ended the box says so, and the page and its form come back for the same person only');

    // The edit window and somebody else's newer row.
    await run("openPage(() => showList('announcements'))"); await see(/<h1>Announcements/); page.form = [['title', 'My title'], ['body', 'My words']]; run('openForm(schema.collections.announcements, view.rows[0])');
    const cur = run('view.rows[0]'); await call('PUT', '/admin/announcements/' + cur.id, { ...cur, title: 'Their title' }); page.say = false; page.asked = [];
    await page.$('#save').onclick(); assert.deepEqual(page.asked, ['Someone changed this item after you opened it']); assert.match(page.$('#askBody').innerHTML, /now <b>Their title<\/b>, yours is <b>My title<\/b>/); assert.equal(page.$('#dlg').open, true); assert.match(page.$('#formErr').textContent, /Not saved/);
    const now = async () => (await call('GET', '/admin/announcements')).j.find((x) => x.id === cur.id).title; assert.equal(await now(), 'Their title'); page.say = true; await page.$('#save').onclick(); assert.equal(await now(), 'My title'); assert.equal(page.$('#dlg').open, false);
    ok('the edit window shows what somebody else saved, and asks before it is written over');

    // Words typed and not sent yet.
    page.typed = [box('one', 'typed words'), box('two', 'same', { defaultValue: 'same' }), box('three', '', { type: 'checkbox', checked: true }), box('four', 'b', { tagName: 'SELECT', options: [{ value: 'a', selected: false, defaultSelected: false }, { value: 'b', selected: true, defaultSelected: false }] })]; assert.equal(run('unsaved()'), true);
    page.asked = []; page.say = false; await run('go(showAccounts)'); assert.deepEqual(page.asked, ['Leave without saving?']); assert.match(page.main, /<h1>Announcements/, 'No: the page stays');
    const back = run("typedIn($('#main'))"); page.typed = [box('one', ''), box('two', 'same', { defaultValue: 'same' }), box('three', '', { type: 'checkbox' }), box('four', 'a', { tagName: 'SELECT', options: [{ value: 'a', selected: false }, { value: 'b', selected: true }] })]; back();
    assert.deepEqual(page.typed.map((x) => (x.type === 'checkbox' ? x.checked : x.value)), ['typed words', 'same', true, 'b'], 'put back into the boxes drawn since');
    run("sentBoxes($('#main'))"); assert.equal(run('unsaved()'), false); page.typed = []; page.say = true;
    // A page that draws itself again keeps the words, also when the server does not answer; and never comes back by itself.
    await run('openPage(showNews)'); await see(/<h1>News and alerts/); page.typed = [box('nwOwnTitle', 'News I am writing')]; page.redrawn = () => { page.typed = [box('nwOwnTitle', '')]; };
    await run('showNews()'); assert.equal(page.typed[0].value, 'News I am writing'); page.redrawn = null; net.up = false; const was = page.draws; await run('showNews()'); assert.equal(page.draws, was, 'the page is not taken away'); assert.match(page.$('#toast').innerHTML, /Could not reach the server/); net.up = true; page.typed = [];
    await run('openPage(showAccounts)'); await see(/<h1>Accounts/); await run('showNews()'); await run('showHukam()'); await run('showKirat()'); assert.match(page.main, /<h1>Accounts/, 'another page is on screen: it stays');
    ok('typed words outlive another button, a failed answer and a question; a left page does not come back');

    // Single buttons.
    page.nav = [el('a', { id: 'navTitles' }), el('a', { id: 'navNews' })]; await run('openPage(showTitles)'); assert.equal(page.nav[0].classList.contains('on'), true); assert.equal(page.nav[1].classList.contains('on'), false); page.nav = [];
    await run('openPage(showOverview)'); await see(/<h1>Overview/); const file = { name: 'content.json', text: async () => JSON.stringify({ format: 'sangat-saathi-content', collections: { announcements: [{ id: 'a1', title: 'Imported note' }] } }) };
    env.testFile = file; page.asked = []; await run('importFile(testFile)'); await rest(100); assert.deepEqual(page.asked, ['Import content?']); assert.match(page.main, /<h1>Overview/); assert.ok(!/did not load/.test(page.main)); assert.equal((await call('GET', '/admin/announcements')).j[0].title, 'Imported note');
    page.asked = []; await run('openPage(lastPage)'); assert.deepEqual(page.asked, [], 'drawing the page again does not ask to import again');
    await run("api('PUT', '/admin/hidden', { collection: 'announcements', id: 'a1', hidden: true })").catch(() => run("api('POST', '/admin/announcements', { title: 'Test note 4' })")); assert.equal(page.$('#undoBar').hidden, false);
    net.up = false; await page.$('#undoBtn').onclick(); assert.equal(page.$('#undoBar').hidden, false, 'the server was not reached: Undo stays'); assert.equal(page.$('#undoBtn').disabled, false); net.up = true; await page.$('#undoBtn').onclick(); assert.equal(page.$('#undoBar').hidden, true);
    await run('openPage(showOnboarding)'); await see(/<h1>Welcome texts/); if (page.els.has('#goSettings') && page.$('#goSettings').onclick) assert.equal(typeof page.$('#goSettings').onkeydown, 'function', 'Enter opens App settings too');
    await run('openPage(showAsk)'); await see(/<h1>Ask/); page.$('#askQ').value = 'Test question'; net.wait = 80; const asking = page.$('#askGo').onclick(); await run('openPage(showAccounts)'); await asking; net.wait = 0;
    ok('Titles is marked in the menu, Import draws the page again, Undo waits for the server, Ask can be left');

    // The Library: a page number that is not there; Kirtan library opened with the server gone.
    assert.match(script, /There are \$\{pages\} pages: type a number from 1 to \$\{pages\}/);
    net.up = false; await run('openPage(showKirtanLib)'); net.up = true; assert.match(page.main, /This page did not load[\s\S]*Try again/, 'not the page that was there before');
    // Harmonium shabads and Kirat: what a press must not lose.
    env.testPost = { id: 'k1', type: 'satsang', title: 'Test post', photos: [] }; env.testKinds = { forms: [{ id: 'sangat', title: 'Satsang', kinds: [{ id: 'satsang', label: 'Satsang' }] }], categories: [], sevaCategories: [], limits: { custom: 40 } };
    page.form = [['title', 'Test post']]; run('kiEdit(testKinds, testPost, () => {})'); assert.equal(page.$('#dlg').open, true); page.form = [['title', 'Typed words']]; page.asked = []; page.say = false;
    for (const close of [() => page.$('#cancel').onclick(), () => page.$('#dlg').oncancel({ preventDefault() {} }), () => page.$('#dlg').onclick({ target: page.$('#dlg') })]) { await close(); await rest(); assert.equal(page.$('#dlg').open, true, 'No: the window stays'); }
    assert.deepEqual(page.asked, ['Discard changes?', 'Discard changes?', 'Discard changes?']); page.say = true; await page.$('#cancel').onclick(); assert.equal(page.$('#dlg').open, false);
    assert.match(script, /Save the corrections first, then mark the shabad as checked/);
    ok('a Kirtan library that did not load says so; the Kirat window asks before typed words are lost');
    console.log('\ndashbuttons: all tests passed'); done(0);
  } catch (e) { console.error('FAIL:', e, logs.slice(-500)); done(1); }
})();
