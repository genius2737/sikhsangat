// Tests for the in-app keyboard on the server side (feat_keyboard): the shared keys (backend/keyboard.js) load in Node
// and in a browser, the dashboard inlines them with the panel (backend/adminkeyboard.js), and the switch is off by
// default and reaches the app. The panel itself is driven in a real browser by adminkeyboard.browser.test.mjs.
//   node backend/keyboard.test.js   (part of npm test in backend/ and of npm run test:keyboard)
const { pickPort } = require('./testport.js');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { spawn } = require('node:child_process');
const K = require('./keyboard');
const makeAdminKeyboard = require('./adminkeyboard');

let passed = 0, failed = 0;
const ok = (cond, name) => { if (cond) passed++; else { failed++; console.error('FAIL', name); } };

// ---------- the shared keys ----------
ok(K.LANGS.join() === 'en,hi,pa' && K.keysFor('pa', 'base', false)[0][0] === 'ੌ', 'Node: the layouts load');
ok(typeof K.typeKey === 'function' && K.transliterate('vaahiguroo', 'pa') === 'ਵਾਹਿਗੁਰੂ', 'Node: Phonetic works');
{
  // The same file as a browser <script>: it sets window.SSKeyboard and leaks nothing else.
  const win = {};
  win.self = win;
  const before = Object.keys(win).sort().join();
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'keyboard.js'), 'utf8'), win);
  ok(win.SSKeyboard && win.SSKeyboard.transliterate('namaste', 'hi') === 'नमस्ते', 'browser: window.SSKeyboard types the same');
  ok(Object.keys(win).sort().join() === [...before.split(',').filter(Boolean), 'SSKeyboard'].sort().join(), 'browser: no other globals');
  const win2 = { SSKeyboard: win.SSKeyboard, document: {} };
  win2.self = win2;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'adminkeyboard.js'), 'utf8'), win2);
  ok(win2.AdminKeyboard && typeof win2.AdminKeyboard.setEnabled === 'function', 'browser: window.AdminKeyboard is made from SSKeyboard');
}
{
  // Which dashboard boxes get the keyboard.
  const AK = makeAdminKeyboard(K, {}, {});
  const el = (tag, type, extra = {}) => ({ tagName: tag, disabled: false, readOnly: false, getAttribute: (k) => (k === 'type' ? type : null), hasAttribute: (k) => !!extra[k], ...extra });
  ok(AK.eligible(el('INPUT', null)) && AK.eligible(el('INPUT', 'search')) && AK.eligible(el('TEXTAREA', null)) && AK.eligible(el('INPUT', 'password')), 'dashboard: text, search, password boxes and textareas');
  ok(!AK.eligible(el('INPUT', 'checkbox')) && !AK.eligible(el('INPUT', 'number')) && !AK.eligible(el('INPUT', 'color')) && !AK.eligible(el('INPUT', 'range')) && !AK.eligible(el('SELECT', null)), 'dashboard: not checkboxes, numbers, colours, sliders or lists');
  ok(!AK.eligible(el('INPUT', 'text', { disabled: true })) && !AK.eligible(el('INPUT', 'text', { readOnly: true })) && !AK.eligible(el('INPUT', 'text', { 'data-nokb': true })), 'dashboard: not disabled, read-only or data-nokb boxes');
  ok(AK.state().enabled === false && AK.isOpen() === false, 'dashboard: off until the switch says on');
}
const admin = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
ok(admin.indexOf('/* adminpreview.js */') < admin.indexOf('/* keyboard.js */') && admin.indexOf('/* keyboard.js */') < admin.indexOf('/* adminkeyboard.js */'), 'admin.html: the keys load before the panel');
ok(/AdminKeyboard\.setEnabled\(stats\.config\.feat_keyboard === 'on'\)/.test(admin), 'admin.html: the panel follows the switch');
ok(/AdminKeyboard\.setThree\(stats\.config\.feat_keypads === 'on'\)/.test(admin), 'admin.html: the three-keypad switcher follows its switch');
{
  const src = fs.readFileSync(path.join(__dirname, 'adminkeyboard.js'), 'utf8');
  ok(!/fetch\(|XMLHttpRequest|sessionStorage/.test(src), 'the dashboard panel sends nothing');
  ok((src.match(/localStorage\.(get|set)Item\(STORE/g) || []).length === 2 && (src.match(/localStorage/g) || []).length === 2, 'it saves only the keypad choice');
}

// ---------- the server ----------
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-keyboard-'));
const port = pickPort(6300, 90), base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-keyboard' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json, text, headers: r.headers };
};

(async () => {
  for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  try {
    let r = await j('GET', '/admin');
    ok(r.s === 200 && r.text.includes('root.SSKeyboard = factory()') && r.text.includes('root.AdminKeyboard = factory(root.SSKeyboard'), '/admin: the keys and the panel are inlined');
    ok(!r.text.includes('/* keyboard.js */') && !r.text.includes('/* adminkeyboard.js */'), '/admin: no placeholder is left');
    ok(/script-src 'nonce-/.test(r.headers.get('content-security-policy') || '') && !/<script>/.test(r.text), '/admin: the inlined scripts run under the nonce');
    const t = (await j('POST', '/api/admin/login', { password: 'testpw-keyboard' })).j.token;
    r = await j('GET', '/api/content');
    ok(r.j.config.feat_keyboard === 'off', 'feat_keyboard is off by default');
    r = await j('GET', '/api/admin/schema', null, t);
    ok(r.j.configFields.some((f) => f.key === 'feat_keyboard' && f.type === 'select' && f.options.join() === 'on,off') && !r.j.mvpOn.includes('feat_keyboard'), 'the switch is on/off for /admin and not an MVP switch');
    const cfg = (await j('GET', '/api/admin/config', null, t)).j;
    r = await j('PUT', '/api/admin/config', { ...cfg, feat_keyboard: 'on' }, t);
    ok(r.s === 200, 'the switch can be turned on');
    r = await j('GET', '/api/content');
    ok(r.j.config.feat_keyboard === 'on', 'the app sees it on');
    r = await j('GET', '/api/admin/stats', null, t);
    ok(r.j.config && r.j.config.feat_keyboard === 'on', 'the dashboard sees it on (its own panel)');
    r = await j('PUT', '/api/admin/config', { ...cfg, feat_keyboard: 'maybe' }, t);
    ok(r.s === 400, 'only on or off');
  } catch (e) {
    failed++; console.error(e);
  } finally {
    srv.kill();
    fs.rmSync(dir, { recursive: true, force: true });
    if (failed) { console.error(logs); console.error(`${failed} keyboard server tests failed`); process.exit(1); }
    console.log(`${passed} keyboard server tests passed`);
  }
})();
