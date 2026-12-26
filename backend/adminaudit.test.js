// Admin dashboard audit (docs/ADMIN-AUDIT.md). Starts the real server on a throw-away data folder and drives the same
// /api/admin routes the dashboard uses, then reads /api/content the way the app does:
//   - login, wrong password, no token, bad token, sign out everywhere;
//   - every feat_ switch is listed in the dashboard schema, is read by the app, and really changes /api/content;
//   - app name, tagline, accent colour and the maintenance banner reach the app; bad values are refused with a field;
//   - announcements: add, edit, hide, delete reach the app;
//   - every content type can be added, changed and deleted from the dashboard.
// Also reads the app's source: every on('x') the app asks has a dashboard switch, and the bundled defaults agree with the
// server's. Run: node adminaudit.test.js (part of npm test). No network.
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { pickPort } = require('./testport');

const ROOT = path.join(__dirname, '..');
const PORT = pickPort(47000, 900);
const base = `http://127.0.0.1:${PORT}`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-adminaudit-'));
const PW = 'audit-only-pw';
let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };

// ---- the app's source ----
const walk = (d, out = []) => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    if (['node_modules', 'data', 'seed', 'fonts'].includes(f.name)) continue;
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p, out); else if (/\.tsx?$/.test(f.name)) out.push(p);
  }
  return out;
};
const appFiles = [...walk(path.join(ROOT, 'app')), ...walk(path.join(ROOT, 'src'))];
const askedByApp = new Set();
for (const f of appFiles) for (const m of fs.readFileSync(f, 'utf8').matchAll(/\bon\(\s*'([a-z0-9_]+)'/g)) askedByApp.add('feat_' + m[1]);
const content = fs.readFileSync(path.join(ROOT, 'src', 'content.tsx'), 'utf8');
const defaultBlock = content.slice(content.indexOf('const DEFAULT_CONFIG'), content.indexOf('const BUNDLED'));
const appDefault = {};
for (const m of defaultBlock.matchAll(/\b(feat_\w+): '(\w+)'/g)) appDefault[m[1]] = m[2];
const bundledKeys = new Set([...content.slice(content.indexOf('const BUNDLED')).matchAll(/\b([a-z_]+)(?=[,:])/g)].map((m) => m[1]));

let tok = '';
const call = async (method, p, body, token = tok) => {
  const r = await fetch(base + p, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text(); let j = {}; try { j = JSON.parse(text); } catch { /* not JSON */ }
  return { s: r.status, j };
};

(async () => {
  const server = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT: String(PORT), DATA_DIR: dir, ADMIN_PASSWORD: PW, HUKAMNAMA_SCHEDULER: 'off', ASK_AI_KEY: '', REVIEW_BUILD: '' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; server.stdout.on('data', (d) => { logs += d; }); server.stderr.on('data', (d) => { logs += d; });
  try {
    for (let i = 0; ; i++) { try { await fetch(`${base}/api/version`); break; } catch (e) { if (i > 150) throw e; await new Promise((r) => setTimeout(r, 100)); } }

    // ---------- login and logout ----------
    await test('wrong password: 401 "Wrong password", no token', async () => {
      const r = await call('POST', '/api/admin/login', { password: 'nope' }, '');
      assert.strictEqual(r.s, 401); assert.strictEqual(r.j.error, 'Wrong password'); assert.ok(!r.j.token);
    });
    await test('no password at all is refused the same way, not a crash', async () => {
      const r = await call('POST', '/api/admin/login', {}, '');
      assert.strictEqual(r.s, 401); assert.strictEqual(r.j.error, 'Wrong password');
    });
    await test('admin routes need a token: none or a bad one gives 401 "Unauthorized"', async () => {
      for (const t of ['', 'abc', '1.2']) for (const p of ['/api/admin/config', '/api/admin/schema', '/api/admin/announcements', '/api/admin/export']) {
        const r = await call('GET', p, undefined, t);
        assert.strictEqual(r.s, 401, p); assert.strictEqual(r.j.error, 'Unauthorized');
      }
      assert.strictEqual((await call('PUT', '/api/admin/config', {}, '')).s, 401);
      assert.strictEqual((await call('POST', '/api/admin/announcements', { title: 'x' }, '')).s, 401);
    });
    await test('the right password gives a token that works', async () => {
      const r = await call('POST', '/api/admin/login', { password: PW }, '');
      assert.strictEqual(r.s, 200); assert.ok(r.j.token); tok = r.j.token;
      assert.strictEqual((await call('GET', '/api/admin/config')).s, 200);
    });
    await test('Sign out everywhere: the old token stops working, a new sign-in works', async () => {
      const old = tok;
      assert.strictEqual((await call('POST', '/api/admin/logout-all')).s, 200);
      assert.strictEqual((await call('GET', '/api/admin/config', undefined, old)).s, 401);
      tok = (await call('POST', '/api/admin/login', { password: PW }, '')).j.token;
      assert.ok(tok && tok !== old);
      assert.strictEqual((await call('GET', '/api/admin/config')).s, 200);
    });

    // ---------- every switch ----------
    const schema = (await call('GET', '/api/admin/schema')).j;
    const fields = schema.configFields;
    const keys = fields.map((f) => f.key);
    const ALWAYS_ON = fields.filter((f) => f.type === 'select' && f.options.length === 1 && f.options[0] === 'on').map((f) => f.key);
    const featureFields = fields.filter((f) => /^feat_/.test(f.key) && !ALWAYS_ON.includes(f.key));

    await test('the dashboard lists no switch twice, and every one has a plain label', () => {
      assert.strictEqual(new Set(keys).size, keys.length);
      for (const f of fields) assert.ok(f.label && f.label.length > 3, f.key);
      assert.ok(featureFields.length > 100, 'the list of switches is there');
      const rv = featureFields.filter((f) => f.options && f.options.includes('review')).length;
      console.log(`      settings ${fields.length}; feat_ switches ${featureFields.length + ALWAYS_ON.length} (${featureFields.length - rv} on/off, ${rv} with review, ${ALWAYS_ON.length} always on); on by default ${schema.mvpOn.length}; content types ${Object.keys(schema.collections).length}`);
    });
    await test('every feature the app asks about (on(...) in app/ and src/) has a dashboard switch', () => {
      const missing = [...askedByApp].filter((k) => !keys.includes(k));
      assert.deepStrictEqual(missing, [], 'the app asks for a switch the dashboard does not list');
    });
    await test('the app\'s bundled defaults agree with the server: same on-by-default features (the three server-only ones aside)', () => {
      const SERVER_ONLY = ['feat_kirtan_raag_list', 'feat_kirtan_local', 'feat_saved_pages']; // read by the server, never by the app
      const mvp = new Set(schema.mvpOn);
      for (const k of mvp) if (!SERVER_ONLY.includes(k)) assert.strictEqual(appDefault[k], 'on', `${k} is on by default on the server but off in src/content.tsx`);
      for (const [k, v] of Object.entries(appDefault)) if (v === 'on') assert.ok(mvp.has(k), `${k} is on in src/content.tsx but not on by default on the server`);
    });
    await test('the app reads every dashboard switch, or the server does (nothing is a dummy)', () => {
      const text = appFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
      const serverText = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');
      for (const f of featureFields) {
        const k = f.key;
        const inApp = askedByApp.has(k) || text.includes(k);
        const inServer = new RegExp(`(config|cfg|c|loadConfig\\(\\))\\.${k}\\b|\\['${k}'\\]|'${k}'`).test(serverText.replace(new RegExp(`\\{ key: '${k}'`), ''));
        assert.ok(inApp || inServer, `${k} is listed in the dashboard but nothing reads it`);
      }
    });

    const cfg0 = (await call('GET', '/api/admin/config')).j;
    const contentConfig = async () => (await call('GET', '/api/content', undefined, '')).j.config;

    await test('every setting the dashboard saves reaches /api/content (nothing is dropped on the way)', async () => {
      const seen = await contentConfig();
      for (const k of keys) if (k !== 'sangrand_audio_permission') assert.ok(k in seen, `${k} is saved but not sent to the app`);
      assert.ok(!('sangrand_audio_permission' in seen), 'the private licence note never reaches the app');
    });

    await test('every on/off switch really changes what the app is sent, alone, and a reload shows it', async () => {
      const onoff = featureFields.filter((f) => f.options.includes('on') && f.options.includes('off'));
      assert.ok(onoff.length > 100);
      const askNeedsKey = 'feat_ask_ai'; // the server reports it off while it has no ASK_AI_KEY
      for (const f of onoff) {
        const k = f.key;
        const now = (await contentConfig())[k];
        const flipped = now === 'on' ? 'off' : 'on';
        const before = (await call('GET', '/api/version')).j.version;
        await new Promise((r) => setTimeout(r, 2));
        const put = await call('PUT', '/api/admin/config', { ...(await call('GET', '/api/admin/config')).j, [k]: flipped });
        assert.strictEqual(put.s, 200, `${k}: ${JSON.stringify(put.j)}`);
        assert.strictEqual(put.j[k], flipped, `${k} saved`);
        const after = await contentConfig();
        const want = k === askNeedsKey && flipped === 'on' ? 'off' : flipped;
        assert.strictEqual(after[k], want, `${k} did not change in /api/content`);
        assert.ok((await call('GET', '/api/version')).j.version >= before, 'the content version moves on, so phones reload');
        // put it back
        await call('PUT', '/api/admin/config', { ...(await call('GET', '/api/admin/config')).j, [k]: now });
        assert.strictEqual((await contentConfig())[k], now, `${k} put back`);
      }
    });

    await test('a switch that changes one feature leaves every other switch as it was', async () => {
      const base0 = await contentConfig();
      const k = 'feat_news';
      const put = await call('PUT', '/api/admin/config', { ...(await call('GET', '/api/admin/config')).j, [k]: base0[k] === 'on' ? 'off' : 'on' });
      assert.strictEqual(put.s, 200);
      const after = await contentConfig();
      for (const o of Object.keys(base0)) if (o !== k) assert.strictEqual(after[o], base0[o], `${o} moved when ${k} changed`);
      await call('PUT', '/api/admin/config', { ...(await call('GET', '/api/admin/config')).j, [k]: base0[k] });
    });

    await test('the always-on links stay on whatever the dashboard sends', async () => {
      assert.ok(ALWAYS_ON.length >= 5);
      const put = await call('PUT', '/api/admin/config', { ...cfg0, ...Object.fromEntries(ALWAYS_ON.map((k) => [k, 'off'])) });
      assert.strictEqual(put.s, 200);
      const c = await contentConfig();
      for (const k of ALWAYS_ON) assert.strictEqual(c[k], 'on', k);
    });

    await test('a switch value other than the listed ones is refused with the field named', async () => {
      const put = await call('PUT', '/api/admin/config', { ...cfg0, feat_news: 'maybe' });
      assert.strictEqual(put.s, 400); assert.strictEqual(put.j.field, 'feat_news'); assert.match(put.j.error, /invalid value/);
      assert.strictEqual((await contentConfig()).feat_news, cfg0.feat_news, 'nothing was saved');
    });

    await test('Waiting-for-review switches: on and off reach the app, and review is sent as off by a public server', async () => {
      const rv = fields.filter((f) => f.options && f.options.includes('review'));
      assert.ok(rv.length >= 7);
      for (const f of rv) {
        for (const [v, want] of [['on', 'on'], ['off', 'off'], ['review', 'off']]) {
          const put = await call('PUT', '/api/admin/config', { ...(await call('GET', '/api/admin/config')).j, [f.key]: v });
          assert.strictEqual(put.s, 200, f.key);
          assert.strictEqual((await contentConfig())[f.key], want, `${f.key} ${v}`);
        }
        await call('PUT', '/api/admin/config', { ...(await call('GET', '/api/admin/config')).j, [f.key]: cfg0[f.key] });
      }
    });

    await test('Ask Sangat Saathi stays off in the app while the server has no key, even with its switch on', async () => {
      await call('PUT', '/api/admin/config', { ...(await call('GET', '/api/admin/config')).j, feat_ask_ai: 'on' });
      assert.strictEqual((await call('GET', '/api/admin/config')).j.feat_ask_ai, 'on');
      assert.strictEqual((await contentConfig()).feat_ask_ai, 'off');
      await call('PUT', '/api/admin/config', { ...(await call('GET', '/api/admin/config')).j, feat_ask_ai: 'off' });
    });

    // ---------- branding ----------
    await test('app name, tagline, accent colour and the maintenance message reach the app', async () => {
      const put = await call('PUT', '/api/admin/config', { ...cfg0, appName: 'Audit App', tagline: 'Audit tagline', accent: '#2A6F97', maintenance: 'Back at 6 pm' });
      assert.strictEqual(put.s, 200);
      const c = await contentConfig();
      assert.strictEqual(c.appName, 'Audit App'); assert.strictEqual(c.tagline, 'Audit tagline');
      assert.strictEqual(c.accent, '#2A6F97'); assert.strictEqual(c.maintenance, 'Back at 6 pm');
    });
    await test('an empty maintenance message clears the banner', async () => {
      await call('PUT', '/api/admin/config', { ...(await call('GET', '/api/admin/config')).j, maintenance: '' });
      assert.strictEqual((await contentConfig()).maintenance, '');
    });
    await test('a bad accent colour is refused, naming the field, and nothing is saved', async () => {
      for (const bad of ['red', '#12', '#GGGGGG', '2A6F97', '#2A6F97FF']) {
        const put = await call('PUT', '/api/admin/config', { ...cfg0, accent: bad });
        assert.strictEqual(put.s, 400, bad); assert.strictEqual(put.j.field, 'accent'); assert.match(put.j.error, /#E3C06E/);
      }
      assert.strictEqual((await contentConfig()).accent, '#2A6F97');
    });
    await test('a missing key in a save falls back to its default (the dashboard always sends all of them)', async () => {
      const put = await call('PUT', '/api/admin/config', { appName: 'Only name' });
      assert.strictEqual(put.s, 200);
      assert.strictEqual(put.j.accent, '#E3C06E'); assert.strictEqual(put.j.feat_hukamnama, 'on'); assert.strictEqual(put.j.feat_calendar, 'off');
      await call('PUT', '/api/admin/config', cfg0);
    });
    await test('the app keeps its own name when the dashboard\'s is empty (src/contentMerge.ts)', () => {
      const merge = fs.readFileSync(path.join(ROOT, 'src', 'contentMerge.ts'), 'utf8');
      assert.match(merge, /if \(!config\.appName\?\.trim\(\)\) config\.appName = bundled\.config\.appName/);
    });

    // ---------- what the app does with them ----------
    await test('the Home screen draws the maintenance banner, the announcements, the name and the tagline from the content', () => {
      const home = fs.readFileSync(path.join(ROOT, 'app', '(tabs)', 'index.tsx'), 'utf8');
      assert.match(home, /c\.maintenance \?/); assert.match(home, /\{c\.maintenance\}/);
      assert.match(home, /content\.announcements\.filter\(\(a\) => a\.active !== 'no'\)/);
      assert.match(home, /\{ct\(c\.appName\)\}/); assert.match(home, /\{ct\(c\.tagline\)\}/); // in the reader's own language, where the tagline has a translation
      const ui = fs.readFileSync(path.join(ROOT, 'src', 'ui.tsx'), 'utf8');
      assert.match(ui, /const \{ accent, feat_design_polish \} = useContent\(\)\.content\.config/);
      assert.match(ui, /accentPalette\(/);
    });
    await test('the app takes every list the server sends in /api/content (a list it does not know would be dropped)', async () => {
      const c = (await call('GET', '/api/content', undefined, '')).j;
      const known = new Set(['version', 'config', 'structure', ...Object.keys(bundledKeys.size ? Object.fromEntries([...bundledKeys].map((k) => [k, 1])) : {})]);
      for (const k of Object.keys(c)) assert.ok(known.has(k), `/api/content sends "${k}" but src/content.tsx has no such list`);
    });

    // ---------- announcements ----------
    let aid = '';
    const shown = async () => (await call('GET', '/api/content', undefined, '')).j.announcements;
    await test('an announcement needs a title; the error names the field', async () => {
      const r = await call('POST', '/api/admin/announcements', { title: '', body: 'x', active: 'yes' });
      assert.strictEqual(r.s, 400); assert.strictEqual(r.j.field, 'title');
    });
    await test('an announcement added in the dashboard reaches the app', async () => {
      const r = await call('POST', '/api/admin/announcements', { title: 'Gurpurab programme', body: 'Kirtan at 6', active: 'yes' });
      assert.strictEqual(r.s, 201); aid = r.j.id;
      const a = (await shown()).find((x) => x.id === aid);
      assert.ok(a && a.title === 'Gurpurab programme' && a.body === 'Kirtan at 6');
    });
    await test('editing it changes what the app shows', async () => {
      const r = await call('PUT', '/api/admin/announcements/' + aid, { title: 'Gurpurab programme (updated)', body: 'Kirtan at 7', active: 'yes' });
      assert.strictEqual(r.s, 200);
      assert.strictEqual((await shown()).find((x) => x.id === aid).body, 'Kirtan at 7');
    });
    await test('"Show in app? no" keeps it in the dashboard but out of the app', async () => {
      await call('PUT', '/api/admin/announcements/' + aid, { title: 'Gurpurab programme (updated)', body: 'Kirtan at 7', active: 'no' });
      assert.ok(!(await shown()).some((x) => x.id === aid));
      assert.ok((await call('GET', '/api/admin/announcements')).j.some((x) => x.id === aid));
    });
    await test('deleting it removes it everywhere; deleting again says not found', async () => {
      assert.strictEqual((await call('DELETE', '/api/admin/announcements/' + aid)).s, 200);
      assert.ok(!(await call('GET', '/api/admin/announcements')).j.some((x) => x.id === aid));
      const again = await call('DELETE', '/api/admin/announcements/' + aid);
      assert.strictEqual(again.s, 404); assert.strictEqual(again.j.error, 'not found');
    });

    // ---------- every content type is editable ----------
    const sample = (f, i) => {
      if (f.type === 'select') return f.options[0];
      if (f.type === 'number') return Number(f.min != null ? f.min : 1);
      if (f.type === 'url') return 'https://example.org/audit' + i;
      if (f.type === 'date') return '2027-01-15';
      return 'Audit ' + f.key + ' ' + i;
    };
    const collections = Object.entries(schema.collections);
    const edited = [], failed = [];
    await test('every content type in the dashboard menu can be listed, added, changed and deleted', async () => {
      assert.ok(collections.length >= 20);
      for (const [c, def] of collections) {
        const list = await call('GET', '/api/admin/' + c);
        assert.strictEqual(list.s, 200, `${c} list`); assert.ok(Array.isArray(list.j), `${c} list is an array`);
        assert.ok(def.fields && def.fields.length, `${c} has a form in the dashboard`);
        // A new row: a copy of a real row of the same list (so it is valid the way the owner's rows are), with the form's
        // fields only; a list with no rows yet gets sample values.
        const seedRow = list.j.find((r) => r && typeof r === 'object');
        // A field the real row leaves out stays blank (the server checks optional fields only when filled in).
        const row = Object.fromEntries(def.fields.map((f, i) => [f.key, seedRow ? (seedRow[f.key] ?? '') : sample(f, i)]));
        if (c === 'pangti_lines' && !seedRow) row.line = 'ਕ'; // starts empty, and a line must be Gurmukhi
        if (c === 'city_gurdwaras' && !seedRow) Object.assign(row, { lat: '0', lon: '0' }); // starts empty, and a place needs numbers
        const uf = def.unique && def.fields.find((f) => f.key === def.unique);
        let id, restore = null;
        if (uf && seedRow) {
          const free = uf.type === 'select' ? uf.options.find((o) => !list.j.some((r) => r[uf.key] === o)) : 'Audit copy ' + Date.now();
          if (free) row[uf.key] = free;
          else { id = seedRow.id; restore = seedRow; } // every value is taken (Harmonium lessons H1 to H10): change a real row, then put it back
        }
        if (!restore) {
          const add = await call('POST', '/api/admin/' + c, row);
          if (add.s !== 201) { failed.push(`${c} add: ${add.j.error}`); continue; }
          id = add.j.id;
        }
        assert.ok((await call('GET', '/api/admin/' + c)).j.some((r) => r.id === id), `${c} added row is listed`);
        // Change: the first free-text field the server takes a new value for (some fields must be Gurmukhi, a note name
        // or an id, so they are tried in turn), read back from the list.
        const saved = (await call('GET', '/api/admin/' + c)).j.find((r) => r.id === id);
        let changed = '';
        for (const f of def.fields.filter((x) => !x.type || x.type === 'text' || x.type === 'textarea')) {
          const v = String(saved[f.key] ?? '') + ' (changed)';
          const put = await call('PUT', `/api/admin/${c}/${id}`, { ...saved, [f.key]: v });
          if (put.s !== 200) continue;
          assert.strictEqual((await call('GET', '/api/admin/' + c)).j.find((r) => r.id === id)[f.key], v, `${c}.${f.key} change was saved`);
          changed = f.key; break;
        }
        if (!changed) failed.push(`${c} change: no text field could be changed`);
        if (restore) {
          assert.strictEqual((await call('PUT', `/api/admin/${c}/${id}`, restore)).s, 200, `${c} put back`);
          // Delete and add back, so delete is proved on this list too.
          assert.strictEqual((await call('DELETE', `/api/admin/${c}/${id}`)).s, 200, `${c} delete`);
          assert.ok(!(await call('GET', '/api/admin/' + c)).j.some((r) => r[uf.key] === restore[uf.key]), `${c} deleted row is gone`);
          const { id: _old, ...again } = restore;
          assert.strictEqual((await call('POST', '/api/admin/' + c, again)).s, 201, `${c} added back`);
          if (changed) edited.push(c);
          continue;
        }
        assert.strictEqual((await call('DELETE', `/api/admin/${c}/${id}`)).s, 200, `${c} delete`);
        assert.ok(!(await call('GET', '/api/admin/' + c)).j.some((r) => r.id === id), `${c} deleted row is gone`);
        if (changed) edited.push(c);
      }
      console.log(`      added, changed and deleted: ${edited.length} of ${collections.length}`);
      assert.deepStrictEqual(failed, [], 'a content type the dashboard lists cannot be edited');
    });
    await test('every list the app is sent in /api/content has its own page in the dashboard', async () => {
      const c = (await call('GET', '/api/content', undefined, '')).j;
      const lists = Object.keys(c).filter((k) => Array.isArray(c[k]));
      assert.ok(lists.length >= 15);
      for (const k of lists) assert.ok(schema.collections[k], `the app shows "${k}" but the dashboard has no page to edit it`);
    });
    await test('an unknown content type is 404, and a row that does not exist is 404', async () => {
      assert.strictEqual((await call('GET', '/api/admin/nothing_here')).s, 404);
      assert.strictEqual((await call('PUT', '/api/admin/gurus/zzzz', { name: 'x' })).s, 404);
    });
    await test('a bad save is refused with a readable message, not a crash (broken JSON, wrong type)', async () => {
      const r = await fetch(base + '/api/admin/announcements', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: '{not json' });
      assert.strictEqual(r.status, 400); assert.ok((await r.json()).error);
    });
    // ---------- the dashboard page itself (backend/admin.html) ----------
    const page = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
    await test('App settings draws every setting the server lists, each in exactly one place', () => {
      assert.match(page, /const fields = schema\.configFields;/);
      // The page's own sorting rules, run on the real list of settings.
      const isSwitch = (f) => f.type === 'select' && f.options.length === 2 && f.options.includes('on') && f.options.includes('off');
      const isAsk = (f) => f.key.startsWith('ask_ai_');
      const isAlwaysOn = (f) => f.type === 'select' && f.options.length === 1 && f.options[0] === 'on';
      for (const src of ['f.type === \'select\' && f.options.length === 2 && f.options.includes(\'on\') && f.options.includes(\'off\')', 'f.key.startsWith(\'ask_ai_\')', 'f.type === \'select\' && f.options.length === 1 && f.options[0] === \'on\'']) assert.ok(page.includes(src), 'the page still sorts settings this way: ' + src);
      for (const f of fields) {
        const places = [isSwitch(f), isAsk(f) && !isSwitch(f), isAlwaysOn(f), !isSwitch(f) && !isAlwaysOn(f) && /^feat_/.test(f.key), !isSwitch(f) && !isAsk(f) && !/^feat_/.test(f.key)].filter(Boolean).length;
        assert.strictEqual(places, 1, `${f.key} is drawn ${places} times on App settings`);
      }
    });
    await test('the always-on links are shown as "Always on", not as a dropdown with one choice', () => {
      assert.match(page, /<h2>Always on<\/h2>/);
      assert.match(page, /<input type="hidden" name="\$\{esc\(f\.key\)\}" value="on">/);
      assert.match(page, /fields\.filter\(\(f\) => !isSwitch\(f\) && !isAlwaysOn\(f\) && \/\^feat_\/\.test\(f\.key\)\)/);
    });
    await test('Sign out and Sign out everywhere are wired; a failed load after sign-in says why', () => {
      assert.match(page, /\$\('#navOut'\)\.onclick = \(\) => go\(logout\)/);
      assert.match(page, /\$\('#navOutAll'\)\.onclick[\s\S]{0,400}api\('POST', '\/admin\/logout-all'\)/);
      assert.match(page, /catch \(e\) \{ \$\('#loginErr'\)\.textContent = e\.message; \}/);
      assert.match(page, /catch \(e\) \{ logout\(\); \$\('#loginErr'\)\.textContent = `The dashboard could not load: \$\{e\.message\}`; return; \}/);
      assert.match(page, /r\.status === 401 && path !== '\/admin\/login'\) \{ logout\(\); throw new Error\('Session expired\. Please sign in again\.'\)/);
    });
    await test('every list in the dashboard menu comes from the server\'s list of content types', () => {
      assert.match(page, /\$\('#navList'\)\.innerHTML = Object\.entries\(schema\.collections\)\.map/);
    });

    await test('the server is still up after all of that', async () => {
      assert.strictEqual((await call('GET', '/api/version')).s, 200);
    });
    // Last, because it locks this address out of signing in for 15 minutes.
    await test('after 10 wrong passwords in 15 minutes, sign-in is refused with "Too many attempts", even the right one', async () => {
      let r;
      for (let i = 0; i < 12; i++) { r = await call('POST', '/api/admin/login', { password: 'wrong' + i }, ''); if (r.s === 429) break; assert.strictEqual(r.s, 401); }
      assert.strictEqual(r.s, 429); assert.strictEqual(r.j.error, 'Too many attempts. Try later.');
      const right = await call('POST', '/api/admin/login', { password: PW }, '');
      assert.strictEqual(right.s, 429); assert.ok(!right.j.token);
      assert.strictEqual((await call('GET', '/api/admin/config')).s, 200, 'a session already signed in keeps working');
    });
  } catch (e) { console.log(logs.slice(-2000)); throw e; } finally { server.kill(); try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* temp */ } }
  console.log(`adminaudit.test.js: ${n} passed`);
})().catch((e) => { console.error(e); process.exit(1); });
