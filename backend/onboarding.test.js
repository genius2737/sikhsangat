// Welcome tour texts (backend/onboarding.js): off by default, the public and admin endpoints, and their limits.
// Run: node onboarding.test.js (from backend/). Part of npm test.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const O = require('./onboarding');
const DATA = require('./onboarding-texts.json');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

{
  ok(O.cleanEdits({ pa: { skip: '<b>ਛੱਡੋ</b>' } }).pa.skip === 'bਛੱਡੋ/b', 'cleanEdits: angle brackets are removed');
  const c = O.cleanEdits({ pa: { skip: 'ਛੱਡੋ', nope: 'x', back: '  ' }, xx: { skip: 'y' }, en: { next: 5 } });
  ok(c.pa.skip === 'ਛੱਡੋ' && !('nope' in c.pa) && !('back' in c.pa) && !('xx' in c) && !('next' in c.en), 'cleanEdits: known keys and text only, empty ones dropped');
  ok(O.cleanEdits({ en: { skip: 'x'.repeat(900) } }).en.skip.length === O.MAX_TEXT, 'cleanEdits: cut at the limit');
  ok(O.cleanEdits('junk').en && Object.keys(O.cleanEdits(null).pa).length === 0, 'cleanEdits: junk gives empty edits');
  for (const l of O.LANGS) ok(DATA.keys.every((k) => typeof DATA.texts[l][k.key] === 'string' && DATA.texts[l][k.key].length <= O.MAX_TEXT), `built-in words: every key has ${l} text within the limit`);
}

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-onboarding-'));
const port = pickPort(6000, 90), base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-onboarding' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
  return { s: r.status, j: json };
};

(async () => {
  for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const t = (await j('POST', '/api/admin/login', { password: 'testpw-onboarding' })).j.token;
  let r = await j('GET', '/api/content');
  ok(r.j.config.feat_onboarding === 'off', 'feat_onboarding is off by default');
  r = await j('GET', '/api/admin/schema', null, t);
  ok(r.j.configFields.some((f) => f.key === 'feat_onboarding' && f.options.join() === 'on,off') && !r.j.mvpOn.includes('feat_onboarding'), 'the switch is listed for /admin and is not an MVP switch');
  ok(r.j.configFields.some((f) => f.key === 'onboarding_welcome' && f.options.join() === 'once,signedout'), 'the Welcome screen setting is listed (once or signedout)');
  r = await j('GET', '/api/onboarding'); ok(r.s === 404, 'while off, GET /api/onboarding answers 404');
  r = await j('GET', '/api/admin/onboarding'); ok(r.s === 401, 'the admin route needs sign-in');
  r = await j('PUT', '/api/admin/onboarding', { lang: 'en', texts: { skip: 'x' } }); ok(r.s === 401, 'saving needs sign-in');

  r = await j('GET', '/api/admin/onboarding', null, t);
  ok(r.s === 200 && r.j.on === false && r.j.keys.length === DATA.keys.length && r.j.defaults.pa.skip === DATA.texts.pa.skip, 'admin GET lists every key with its built-in words, even while off');

  r = await j('PUT', '/api/admin/onboarding', { lang: 'pa', texts: { welcome_guest: ' ਮਹਿਮਾਨ <i>ਵਜੋਂ</i> ' } }, t);
  ok(r.s === 200 && r.j.edits.pa.welcome_guest === 'ਮਹਿਮਾਨ iਵਜੋਂ/i', 'PUT saves a Punjabi text, plain');
  r = await j('PUT', '/api/admin/onboarding', { lang: 'pa', texts: { welcome_guest: 'x'.repeat(401) } }, t);
  ok(r.s === 400 && r.j.field === 'welcome_guest', 'a text over 400 characters is refused, not cut');
  r = await j('PUT', '/api/admin/onboarding', { lang: 'fr', texts: {} }, t); ok(r.s === 400 && r.j.field === 'lang', 'an unknown language is refused');
  r = await j('PUT', '/api/admin/onboarding', { lang: 'en', texts: { skip: 7 } }, t); ok(r.s === 400, 'a non-text value is refused');
  r = await j('PUT', '/api/admin/onboarding', { lang: 'en', texts: { skip: DATA.texts.en.skip, next: 'Onward' } }, t);
  ok(r.j.edits.en.next === 'Onward' && !('skip' in r.j.edits.en), 'a text equal to the built-in words is not stored as an edit');
  ok(fs.existsSync(path.join(dir, 'onboarding.json')), 'edits are kept in DATA_DIR/onboarding.json');

  const cfg = (await j('GET', '/api/admin/config', null, t)).j;
  await j('PUT', '/api/admin/config', { ...cfg, feat_onboarding: 'on' }, t);
  r = await j('GET', '/api/onboarding');
  ok(r.s === 200 && r.j.on === true && r.j.edits.en.next === 'Onward' && r.j.edits.pa.welcome_guest === 'ਮਹਿਮਾਨ iਵਜੋਂ/i', 'switched on: the app gets the edits');
  r = await j('PUT', '/api/admin/onboarding', { lang: 'en', texts: { next: '' } }, t);
  ok(!('next' in r.j.edits.en), 'an empty text puts the built-in words back');
  // Two people have the page open: each sends only the boxes they changed, and one box changed by both is not written over.
  r = await j('PUT', '/api/admin/onboarding', { lang: 'en', texts: { next: 'Further' }, was: { next: '' } }, t);
  r = await j('PUT', '/api/admin/onboarding', { lang: 'en', texts: { skip: 'Leave it' }, was: { skip: '' } }, t);
  ok(r.s === 200 && r.j.edits.en.next === 'Further' && r.j.edits.en.skip === 'Leave it', 'a second person\'s save keeps what the first one changed meanwhile');
  r = await j('PUT', '/api/admin/onboarding', { lang: 'en', texts: { next: 'Forward' }, was: { next: '' } }, t);
  ok(r.s === 409 && r.j.field === 'next' && (await j('GET', '/api/admin/onboarding', null, t)).j.edits.en.next === 'Further', 'the same text changed by both: the second is told, nothing is saved');
  r = await j('PUT', '/api/admin/onboarding', { lang: 'en', texts: { next: '' }, was: { next: 'Further' } }, t);
  ok(r.s === 200 && !('next' in r.j.edits.en) && r.j.edits.en.skip === 'Leave it', 'emptying one box puts back only that text');
  const page = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
  ok(page.includes('id="navOnboarding"') && page.includes('function showOnboarding') && page.includes('feat_onboarding:'), 'the dashboard has the Welcome texts page and the switch description');
  ok(fs.readFileSync(path.join(__dirname, 'adminpreview.js'), 'utf8').includes("flag: 'feat_onboarding'"), 'Feature check has a row for the switch');
  ok(!/testpw-onboarding/.test(logs), 'the password is not logged');

  srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  if (fail) { console.error(logs.slice(-800)); process.exit(1); }
  console.log('all onboarding tests passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
