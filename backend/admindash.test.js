// Runs the dashboard's own script against a real server, with a small stand-in for the browser's page (no browser is
// needed or used): the first page, Changes, Helpers, the Review page in English and Punjabi, saving settings, Undo and
// the questions before a change (H38, H41, M57, M58, M59). It shows that the script runs and what it writes, not how it looks.
// Run: node admindash.test.js (part of npm test).
const assert = require('assert/strict');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path'); const vm = require('vm');
const { pickPort } = require('./testport.js'); const W = require('./adminwords');
const ok = (m) => console.log('ok  :', m);

// ---------- the stand-in page ----------
const unesc = (s) => s.replace(/&(amp|lt|gt|quot|#39);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }[k]));
const attr = (tag, name) => { const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag); return m ? unesc(m[1]) : null; };
function el(sel) {
  const st = { sel, innerHTML: '', textContent: '', value: '', hidden: false, checked: false, disabled: false, open: false, dataset: {}, listeners: {}, attrs: {} };
  const cls = new Set();
  const own = {
    classList: { add: (...c) => c.forEach((x) => cls.add(x)), remove: (...c) => c.forEach((x) => cls.delete(x)), toggle: (c, on) => ((on ?? !cls.has(c)) ? cls.add(c) : cls.delete(c)), contains: (c) => cls.has(c) },
    style: { setProperty() {}, removeProperty() {} }, tHead: null, tBodies: [], rows: [], cells: [], children: [], labels: [{ textContent: '' }],
    addEventListener: (k, f) => { (st.listeners[k] ??= []).push(f); }, removeEventListener() {}, setAttribute: (k, v) => { st.attrs[k] = v; }, getAttribute: (k) => st.attrs[k] ?? null, removeAttribute: (k) => { delete st.attrs[k]; },
    querySelector: () => el(sel + ' *'), querySelectorAll: () => [], closest: () => null, focus() {}, select() {}, click() { return st.onclick && st.onclick({ preventDefault() {}, target: this }); }, append() {}, appendChild() {}, remove() {}, replaceWith() {}, scrollIntoView() {}, setSelectionRange() {}, insertAdjacentHTML() {}, insertAdjacentElement() {}, before() {}, after() {}, contains: () => false, getContext: () => null, pause() {}, load() {},
    showModal() { st.open = true; if (page.answer) setTimeout(() => page.answer(), 0); }, close() { st.open = false; }, offsetHeight: 0, isConnected: true, tagName: 'DIV', parentElement: null, content: null,
  };
  return new Proxy(st, { get: (t, k) => (k in t ? t[k] : own[k]), set: (t, k, v) => { t[k] = v; if (k === 'innerHTML') page.drawn(sel, String(v)); return true; }, has: (t, k) => k in t || k in own });
}
const page = {
  els: new Map(), asked: [], answer: null, say: true,
  $(sel) { if (!this.els.has(sel)) this.els.set(sel, el(sel)); return this.els.get(sel); },
  main: '', drawn(sel, html) { if (sel === '#main') { this.main = html; for (const k of [...this.els.keys()]) if (!['#main', '#app', '#login', 'nav'].includes(k) && !this.shell.test(k)) this.els.delete(k); this.form(); } },
  shell: /^#(who|pw|loginBtn|loginErr|nav\w+|toast|undo\w+|ask\w+|dlg|form|status|whoami|sizeLbl|langLbl|themeLbl|offline|player|pl\w+|pv\w+|gq|gsWrap|importFile|view\w+|mq|\w+Dot|\w+Count)$/,
  // The settings form's boxes, read from what the page wrote.
  form() {
    const elements = {};
    for (const [tag] of this.main.matchAll(/<input[^>]*>/g)) { const n = attr(tag, 'name'); if (n) elements[n] = Object.assign(el(n), { value: attr(tag, 'value') ?? '', checked: /\schecked/.test(tag) }); }
    for (const m of this.main.matchAll(/<select([^>]*)>([\s\S]*?)<\/select>/g)) { const n = attr(m[1], 'name'); if (n) { const o = [...m[2].matchAll(/<option([^>]*)>([^<]*)/g)], c = o.find((x) => /selected/.test(x[1])) || o[0]; elements[n] = Object.assign(el(n), { value: attr(c[1], 'value') ?? unesc(c[2]) }); } }
    this.$('#cfg').elements = elements;
  },
  // Elements of the drawn page with a data- attribute, as the page's own code looks for them.
  all(sel) {
    if (sel === '.fb-item') return this.cards();
    const m = /^(?:#main )?\[data-([\w-]+)(?:="([^"]*)")?\](:checked)?$/.exec(sel); if (!m) return [];
    const key = m[1].replace(/-(\w)/g, (x, c) => c.toUpperCase()), out = [];
    for (const [tag] of this.main.matchAll(new RegExp(`<[a-z]+[^>]*\\sdata-${m[1]}(?:="[^"]*")?[^>]*>`, 'g'))) {
      if (m[2] !== undefined && attr(tag, 'data-' + m[1]) !== m[2]) continue;
      const id = `${sel.replace(':checked', '')}#${out.length}:${tag}`, e = this.els.get(id) || el(id); this.els.set(id, e);
      for (const d of tag.matchAll(/\sdata-([\w-]+)="([^"]*)"/g)) e.dataset[d[1].replace(/-(\w)/g, (x, c) => c.toUpperCase())] = unesc(d[2]);
      e.value = attr(tag, 'value') ?? e.value; e.attrs['aria-label'] = attr(tag, 'aria-label'); void key;
      if (!m[3] || this.picked?.has(e.value)) out.push(e);
    }
    return out;
  },
  // The cards of the Feedback and Kirat pages, each with the buttons written inside it.
  cards() {
    return this.main.split(/(?=<div class="fb-item)/).slice(1).map((html) => {
      const id = attr(html, 'data-id'), key = 'card:' + id; if (this.els.has(key)) return this.els.get(key);
      const card = el(key), kids = new Map(); this.els.set(key, card); card.dataset.id = id;
      const find = (s) => { const m = /^\[data-([\w-]+)(?:="([^"]*)")?\]$/.exec(s); return !m ? [] : [...html.matchAll(new RegExp(`<button[^>]*\\sdata-${m[1]}(?=[=\\s>])[^>]*>`, 'g'))].map(([t]) => t).filter((t) => m[2] === undefined || attr(t, 'data-' + m[1]) === m[2]).map((t) => { if (!kids.has(t)) { const b = el(key + t); b.dataset[m[1]] = attr(t, 'data-' + m[1]) ?? ''; kids.set(t, b); } return kids.get(t); }); };
      card.querySelectorAll = find; card.querySelector = (s) => find(s)[0] || null; return card;
    });
  },
};
// As a browser asks from the dashboard's own page: with Origin and Sec-Fetch-Site, which fetch does not let a program write.
const browserFetch = (u, o = {}) => new Promise((done, no) => {
  const q = require('http').request(u, { method: o.method || 'GET', headers: { ...o.headers, Origin: new URL(u).origin, 'Sec-Fetch-Site': 'same-origin' } }, (r) => { const parts = []; r.on('data', (c) => parts.push(c)); r.on('end', () => done(new Response([204, 304].includes(r.statusCode) ? null : Buffer.concat(parts), { status: r.statusCode, headers: Object.entries(r.headers).map(([k, v]) => [k, String(v)]) }))); });
  q.on('error', no); q.end(o.body);
});
const boxes = { local: new Map(), session: new Map() };
const storage = (m) => ({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) });

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-dash-')), port = pickPort(6700, 90), base = `http://localhost:${port}`, PW = 'dash-test-password';
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: PW, HUKAMNAMA_SCHEDULER: 'off' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const timers = [];
  try {
    for (const end = Date.now() + 60000; ; await new Promise((r) => setTimeout(r, 100))) { try { await fetch(base + '/api/version'); break; } catch (e) { if (Date.now() > end) throw e; } }
    const html = await (await fetch(base + '/admin')).text(), script = html.split(/<script nonce="[^"]+">/)[1].split('</script>')[0];
    for (const id of ['who', 'pw', 'navOverview', 'navChanges', 'navHelpers', 'navSize', 'navLang', 'undoBar', 'undoBtn', 'whoami']) assert.ok(html.includes(`id="${id}"`), id);
    const sent = [], outside = []; const document = { querySelector: (s) => page.$(s), querySelectorAll: (s) => page.all(s), addEventListener() {}, createElement: (t) => el(t), documentElement: el('html'), head: el('head'), body: el('body'), activeElement: el('x'), hidden: false };
    const env = { document, console, URL, URLSearchParams, Blob, FormData: class { *[Symbol.iterator]() {} }, MutationObserver: class { observe() {} }, IntersectionObserver: class { observe() {} }, navigator: { onLine: true, userAgent: 'test' }, location: { protocol: 'http:', origin: base, href: base + '/admin', hostname: 'localhost' }, localStorage: storage(boxes.local), sessionStorage: storage(boxes.session),
      setTimeout: (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; }, clearTimeout, setInterval: (f, ms) => { const t = setInterval(f, ms); timers.push(t); return t; }, clearInterval, requestAnimationFrame: (f) => setTimeout(f, 0), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, removeEventListener() {}, crypto, atob, btoa, TextEncoder, AbortController, AbortSignal, performance, Intl,
      fetch: async (u, o = {}) => { if (o.method && o.method !== 'GET') sent.push({ m: o.method, p: String(u), b: o.body ? JSON.parse(o.body) : undefined }); if (!String(u).startsWith('/')) { outside.push(String(u)); throw new Error('no other website is asked in a test'); } return browserFetch(base + u, o); } };
    env.window = env; env.globalThis = env; env.self = env;
    const ctx = vm.createContext(env); vm.runInContext(script + '\n;globalThis.__run = (code) => eval(code);', ctx, { filename: 'admin.html' });
    const run = (code) => env.__run(code);
    // Every question is noted, then answered yes or no.
    page.answer = () => { page.asked.push({ title: page.$('#askTitle').textContent, body: page.$('#askBody').innerHTML, cancel: page.$('#askNo').textContent }); (page.say ? page.$('#askYes') : page.$('#askNo')).onclick(); };
    const settle = async (test) => { for (const end = Date.now() + 15000; ; await new Promise((r) => setTimeout(r, 25))) { if (test()) return; if (Date.now() > end) throw new Error('nothing happened: ' + test + '\n' + page.main.slice(0, 600) + '\n' + page.$('#toast').innerHTML); } };
    const see = (re) => settle(() => re.test(page.main));

    page.$('#pw').value = PW; await run('login()'); await see(/<h1>Overview/);
    assert.match(page.main, /Sehaj Paath: 143 of 143 recordings are missing on this server/); assert.match(page.main, /Playing in the app/); assert.match(page.main, /Review queue/); assert.equal(page.$('#whoami').textContent, 'Signed in as the owner'); assert.ok(boxes.local.get('ss_admin_device')); assert.ok(!JSON.stringify([...boxes.local, ...boxes.session]).includes(PW));
    await settle(() => /Library \(SikhLive\)/.test(page.$('#libHealth').innerHTML)); assert.match(page.$('#libHealth').innerHTML, /No library has been imported on this server yet/); assert.ok(!/<b class="bad">/.test(page.$('#libHealth').innerHTML));
    ok('M58: the first page says that all 143 Sehaj Paath recordings are missing, and lists every list that plays');

    await run('openPage(showReviewQueue)'); await see(/<h1>Review queue/); assert.match(page.main, /Approve picked/); assert.ok(!/lang="pa"><div class="bar/.test(page.main));
    page.$('#navLang').onclick(); await see(/ਜਾਂਚ ਦੀ ਕਤਾਰ/);
    assert.match(page.main, /Draft translation: no Punjabi reader has checked these words yet/); assert.match(page.main, /ਖਰੜਾ ਅਨੁਵਾਦ/); assert.match(page.main, /ਚੁਣੀਆਂ ਮਨਜ਼ੂਰ ਕਰੋ/);
    const words = page.main.replace(/<tbody>[\s\S]*?<\/tbody>/g, '').replace(/<span lang="en">[\s\S]*?<\/span>/g, '').replace(/<[^>]*>/g, ' ').replace(/\bEnglish\b/, ''); assert.ok(!/[A-Za-z]{3,}/.test(words), 'no English is left on it: ' + (/[A-Za-z ]{3,}/.exec(words) || [''])[0]);
    ok('M59: the Review page is in Punjabi, marked as a draft in both languages');

    // Hide picked: asked first, in Punjabi, with Undo afterwards.
    const q = await (await fetch(base + '/api/admin/review-queue', { headers: { Authorization: 'Bearer ' + boxes.session.get('tok') } })).json(), sec = q.sections.find((x) => x.collection === 'sikh_terms'), two = sec.items.slice(0, 2).map((x) => x.id);
    page.picked = new Set(two); const picked = page.all('[data-picked]').find((b) => b.dataset.picked === 'hide' && b.dataset.col === 'sikh_terms');
    page.say = false; await picked.onclick(); assert.equal(sent.filter((x) => x.p.includes('review-queue')).length, 0, 'No means nothing is sent'); assert.match(page.asked.at(-1).title, /^ਚੁਣੀਆਂ 2/); assert.equal(page.asked.at(-1).cancel, 'ਰਹਿਣ ਦਿਓ');
    page.say = true; await picked.onclick(); await settle(() => page.$('#undoBar').hidden === false && sent.some((x) => x.p.includes('review-queue')));
    const terms = async () => (await (await fetch(base + '/api/admin/sikh_terms', { headers: { Authorization: 'Bearer ' + boxes.session.get('tok') } })).json()).filter((x) => x.review === 'hidden').length;
    assert.equal(await terms(), 2); await page.$('#undoBtn').onclick(); assert.equal(await terms(), 0); page.$('#navLang').onclick(); await see(/<h1>Review queue/);
    ok('M57: Hide picked asks first, then offers Undo, and Undo puts both back');

    // H41: only what was changed is sent; a newer change by somebody else is said, and kept unless this one is chosen.
    const H = { Authorization: 'Bearer ' + boxes.session.get('tok') }, cfg = async () => (await fetch(base + '/api/admin/config', { headers: H })).json(), other = async (k, v) => { const c = await cfg(); return fetch(base + '/api/admin/config', { method: 'PUT', headers: H, body: JSON.stringify({ changes: { [k]: v }, was: { [k]: c[k] } }) }); };
    await run('openPage(showSettings)'); await see(/<h1>App settings/); await other('maintenance', 'Noon message');
    const F = () => page.$('#cfg'); F().elements.tagline.value = 'From this page'; F().oninput(); sent.length = 0; await page.$('#saveCfg').onclick();
    assert.deepEqual(sent.find((x) => x.p.endsWith('/config')).b, { changes: { tagline: 'From this page' }, was: { tagline: 'Your companion on the path' } }); assert.equal((await cfg()).maintenance, 'Noon message', 'the change made elsewhere at noon stays');
    await see(/<h1>App settings/); await other('tagline', 'Theirs'); F().elements.tagline.value = 'Mine'; F().oninput(); page.say = false; await page.$('#saveCfg').onclick(); assert.match(page.asked.at(-1).body, /now <b>Theirs<\/b> \(Owner/); assert.equal((await cfg()).tagline, 'Theirs'); assert.equal(page.$('#cfgNewer').hidden, false); assert.match(page.$('#cfgNewerText').textContent, /changed after you opened this page/);
    page.say = true; await page.$('#saveCfg').onclick(); assert.equal((await cfg()).tagline, 'Mine');
    ok('H41: a page open since morning sends only its own change, warns of newer ones, and never writes over them unasked');

    // The two other pages that save a setting: Ask Sangat Saathi, and the switches of News.
    await run('openPage(showAsk)'); await see(/Switch and daily limits/); await other('maintenance', 'Afternoon'); sent.length = 0; page.$('#askOn').checked = false; page.$('#askPer').value = '7'; page.$('#askCap').value = '200'; await page.$('#askSave').onclick();
    assert.equal(page.$('#askErr').textContent, ''); assert.deepEqual(sent.filter((x) => x.p.endsWith('/config')).map((x) => x.b), [{ changes: { ask_ai_per_person: '7' }, was: { ask_ai_per_person: '10' } }]); assert.equal((await cfg()).ask_ai_per_person, '7'); assert.equal((await cfg()).maintenance, 'Afternoon');
    await run('openPage(showNews)'); await see(/<h1>News/); await page.$('#nwOn').onchange({ target: { checked: true } }); assert.equal((await cfg()).feat_news, 'on'); await see(/<h1>News/); await page.$('#nwOn').onchange({ target: { checked: false } }); assert.equal((await cfg()).feat_news, 'off');
    ok('Ask Sangat Saathi and News save their settings, and only their own');

    // H38 pages.
    await run('settingsDirty = false; openPage(showHelpers)'); await see(/<h1>Helpers/); page.$('#hpName').value = 'Bibi Kaur'; page.$('#hpPw').value = 'long enough words'; await page.$('#hpForm').onsubmit({ preventDefault() {} }); await see(/<b>Bibi Kaur<\/b>/); assert.ok(!page.main.includes('long enough words'));
    await run('openPage(showChanges)'); await see(/<h1>Changes/); assert.match(page.main, /Helpers: &quot;Bibi Kaur&quot; added/); assert.match(page.main, /Settings: .*Theirs → Mine/); assert.match(page.main, /Undid: /); assert.ok(page.all('[data-undo]').length >= 2);

    // Undo and History for points, Kirat, news, feedback, welcome texts and imports: every button really pressed.
    await run('settingsDirty = false'); for (const k of ['feat_feedback', 'feat_kirat']) await other(k, 'on');
    const pub = (p, b) => fetch(base + '/api/' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }), adm = async (p) => (await fetch(base + '/api/admin/' + p, { headers: H })).json();
    const bar = async () => { await settle(() => page.$('#undoBar').hidden === false); await page.$('#undoBtn').onclick(); assert.equal(page.$('#undoBar').hidden, true); }, press = async (area, item = '') => { const b = page.all('[data-history]').find((x) => x.dataset.history === area && x.dataset.item === item); assert.ok(b, 'a History button: ' + area + ' ' + item); await b.onclick(); await see(/<h1>Changes/); };
    for (const text of ['Private message one', 'Private message two']) assert.equal((await pub('feedback', { category: 'idea', text })).status, 201);
    const inbox = async () => (await adm('feedback')).items, before = await inbox(), [first, second] = before.map((x) => x.id), card = (id) => page.all('.fb-item').find((x) => x.dataset.id === id);
    await run('openPage(showFeedback)'); await see(/<h1>Feedback/); page.$('#askForever').checked = false; await card(first).querySelector('[data-del]').onclick(); assert.match(page.asked.at(-1).body, /for 24 hours/); assert.match(page.asked.at(-1).body, /id="askForever"/); assert.equal((await inbox()).length, 1); await bar(); assert.deepEqual(await inbox(), before); await see(/Private message two/);
    await card(second).querySelector('[data-status="done"]').onclick(); await settle(() => page.$('#undoBar').hidden === false); await press('feedback', second); assert.match(page.main, /Shown: <b>Feedback<\/b>, only one item/); assert.match(page.main, /marked Done/); assert.ok(!/deleted/.test(page.main.split('<tbody>')[1].split('</tbody>')[0]), 'the other message\'s changes are not listed'); assert.ok(!/Private message/.test(page.main));
    await page.all('[data-undo]')[0].onclick(); assert.deepEqual(await inbox(), before); await see(/Undid: Feedback/);
    await run('openPage(showFeedback)'); page.$('#askForever').checked = true; await card(first).querySelector('[data-del]').onclick(); page.$('#askForever').checked = false; await press('feedback'); assert.match(page.main, /deleted for good/); assert.match(page.main, /Deleted for good: nothing was kept to put back/); assert.equal((await inbox()).length, 1);
    const made = await (await pub('kirat/posts', { type: 'service', title: 'Private shop', description: 'Private words of a post', category: 'food', city: 'Amritsar', country: 'India', phone: '+91 98765 43210', consent: true })).json(), posts = async () => (await adm('kirat?status=all')).items, was = await posts();
    await run('openPage(showKirat)'); await see(/Private shop/); await card(made.id).querySelector('[data-act="approve"]').onclick(); assert.equal((await posts())[0].status, 'approved'); await bar(); assert.deepEqual(await posts(), was);
    await see(/Private shop/); await card(made.id).querySelector('[data-act="delete"]').onclick(); assert.equal((await posts()).length, 0); await run("openHistory('kirat')"); await see(/<h1>Changes/); assert.match(page.main, /<div class="hint">until \w/); assert.ok(!/Private|98765/.test(page.main)); await page.all('[data-undo]')[0].onclick(); assert.deepEqual(await posts(), was); await run('openPage(showKirat)'); await see(/Private shop/); await press('kirat', made.id); await run('openPage(showKirat)'); await press('kirat');
    const score = async () => (await adm('points/config')).config, old = await score(); await run('openPage(showPoints)'); await see(/<h1>Seva points/); await run(`api('PUT', '/admin/points/config', { ...${JSON.stringify(old)}, x: 7 })`); assert.equal((await score()).x, 7); await bar(); assert.deepEqual(await score(), old); await see(/<h1>Seva points/); await press('points'); assert.match(page.main, /points for a paath: 1 → 7/);
    await run('openPage(showNews)'); await see(/<h1>News/); page.$('#nwOwnId').value = ''; page.$('#nwOwnTitle').value = 'Langar on Sunday'; page.$('#nwOwnText').value = 'At noon'; page.$('#nwOwnLink').value = ''; page.$('#nwOwnTopic').value = 'panth'; await page.$('#nwOwnForm').onsubmit({ preventDefault() {} }); await see(/Langar on Sunday/); await bar(); assert.deepEqual((await adm('news')).own, []); await see(/None yet/); await press('news'); assert.match(page.main, /Your own news: &quot;Langar on Sunday&quot; added/);
    await run('openPage(showOnboarding)'); await see(/<h1>Welcome texts/); await run(`api('PUT', '/admin/onboarding', { lang: 'en', texts: { ${JSON.stringify(require('./onboarding').KEYS[0])}: 'New words' } })`); await bar(); assert.deepEqual((await adm('onboarding')).edits.en, {}); await see(/<h1>Welcome texts/); await press('onboarding'); assert.match(page.main, /Welcome texts, English/);
    const exported = await adm('export'), many = { ...exported, collections: { sakhis: Array.from({ length: 50 }, (_, i) => ({ ...exported.collections.sakhis[0], id: 'i' + i, body: 'word '.repeat(3000) })) }, config: undefined, libraryCredits: undefined };
    env.__file = { name: 'x.json', text: async () => JSON.stringify(many) }; await run('current = "sakhis"; importFile(globalThis.__file)'); assert.match(page.asked.at(-1).body, /take an import back under Changes/); assert.equal((await adm('sakhis')).length, 50); await run('showChanges()'); await page.$('#chArea').onchange({ target: { value: 'import' } }); await see(/Shown: <b>Imports and pasted lists/); await page.all('[data-undo]')[0].onclick(); assert.deepEqual(await adm('sakhis'), exported.collections.sakhis);
    ok('Undo and History: pressed on Feedback, Kirat, Seva points, News, Welcome texts and after a large import; the data is as it was, and no private words are on the Changes page');
    page.$('#navChanges').onclick(); await see(/Every part/);

    await run('logout()'); page.$('#who').value = 'bibi kaur'; page.$('#pw').value = 'long enough words'; await run('login()'); await see(/<h1>Overview/); await settle(() => page.$('#whoami').textContent === 'Signed in as Bibi Kaur'); assert.equal(page.$('#navHelpers').hidden, true); assert.equal(page.$('#navImport').hidden, true);
    ok('H38: the owner makes a helper, Changes names who did what, and the helper signs in without the owner\'s pages');

    // The hourly station check on the Radio page (backend/radiocheck.test.js has the rest).
    await run("openPage(() => showList('radio'))"); assert.match(page.$('#stationCheck').innerHTML, /No check has run yet.*Check now/s); assert.match(page.$('#tbl').innerHTML, /data-station="sikhnet-simran">Station check: Not checked yet/); assert.match(page.$('#tbl').innerHTML, /data-station="other-sikh-radio">Station check: Not checked: it is not shown in the app/);
    ok('the Radio page says what the hourly check knows of each station, with Check now');

    // The searches of these pages find while the letters are typed, with no Enter key (a phone has none to see).
    for (const [f, box, view] of [['showChanges', '#chQ', 'chView'], ['showKirat', '#kiQ', 'kiView'], ['showProfessionals', '#prQ', 'prView'], ['showGSound', '#gsQ', 'gsView']]) {
      await run(`settingsDirty = false; openPage(${f})`); const q = page.$(box); q.value = 'zz'; assert.ok(q.listeners.input, box); q.listeners.input.forEach((g) => g({ target: q })); await settle(() => page.main.includes('value="zz"')); assert.equal(await run(view + '.q'), 'zz'); await run(`${view}.q = ''`);
    }
    ok('Changes, Kirat, Professionals and Gurmukhi sounds search while you type');

    // The other pages still draw.
    for (const f of ['showPreviews', 'showPoints', 'showKirat', 'showFeedback', 'showFeatureCheck', 'showTitles', 'showCannotPlay', 'showLibrary', 'showPothi', 'showKirtanLib', 'showNews', 'showHukam', 'showAsk', 'showOnboarding', 'showGSound', 'showHShabads', 'showStructure', 'showAccounts', 'showTvCodes']) { page.main = ''; await run(`openPage(${f})`); assert.ok(page.main && !/This page did not load/.test(page.main), f + ': ' + page.main.replace(/<[^>]*>/g, ' ').slice(0, 300)); }
    await run('openPage(showPreviews)'); assert.match(page.main, /Ardas/);
    ok('the other pages still draw; the Nitnem preview lists Ardas (L19)');
    // Text size and language are kept in the browser.
    page.$('#navSize').onclick(); assert.equal(boxes.local.get('ss_admin_size'), '115'); assert.equal(page.$('#sizeLbl').textContent, 'Text size: 115%'); for (let i = 0; i < 3; i++) page.$('#navSize').onclick(); assert.equal(boxes.local.get('ss_admin_size'), '100');
    ok('text size goes 100, 115, 130, 150 and round again');

    // M59: every line of a ready page has its Punjabi, and the filled-in words match.
    const src = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8'), rq = src.slice(src.indexOf('async function showReviewQueue'), src.indexOf('// ---------- Cannot play inside'));
    const used = [...rq.matchAll(/\b(?:aw|w)\((?:yes \? )?'((?:[^'\\]|\\.)*)'(?: : '((?:[^'\\]|\\.)*)')?/g)].flatMap((m) => [m[1], m[2]]).filter(Boolean); assert.ok(used.length > 30);
    for (const t of used) assert.ok(t in W.PA, 'no Punjabi for: ' + t); for (const [k, v] of Object.entries(W.PA)) { assert.deepEqual((v.match(/\{\w+\}/g) || []).sort(), (k.match(/\{\w+\}/g) || []).sort(), k); assert.match(v, /[\u0A00-\u0A7F]/); assert.ok(!/[\u0900-\u0963\u0966-\u097F]/.test(v), 'no Hindi letters: ' + k); }
    for (const f of require('./review').FLAGS) assert.ok(W.PA[f.key], f.key); assert.equal(W.say('pa', '_settings', 'Hide'), 'Hide', 'a page that is not ready stays in English');
    ok('M59: every word of the Review page has a Punjabi draft');
    console.log('\nadmindash: all tests passed');
    timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); srv.kill(); await new Promise((r) => setTimeout(r, 200)); fs.rmSync(dir, { recursive: true, force: true }); process.exit(0);
  } catch (e) { console.error('FAIL:', e, logs.slice(-500)); srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); process.exit(1); }
})();
