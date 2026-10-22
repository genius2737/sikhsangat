// Smoke test: starts the server on a temp dir and exercises the main endpoints. Run: npm test
const { spawn, spawnSync } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-'));
const port = 4500 + Math.floor(Math.random() * 400);
const base = `http://localhost:${port}`;
const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, b, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const login = async (b, password, fwd) => { const r = await fetch(b + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(fwd ? { 'X-Forwarded-For': fwd } : {}) }, body: JSON.stringify({ password }) }); return { s: r.status }; };
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); }; let fail = false;
// The app's pure-logic tests (scripts/test-*.mjs, src/**/*.test.mjs) run after the server tests, each in its own Node.
// They import .ts files directly, so they need Node 22.18+. Returns true if any failed.
function runOtherTests() {
  const root = path.join(__dirname, '..');
  const files = fs.readdirSync(path.join(root, 'scripts')).filter((f) => /^test-.*\.mjs$/.test(f)).map((f) => path.join('scripts', f));
  const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).forEach((e) => {
    const rel = path.join(d, e.name);
    if (e.isDirectory()) walk(rel); else if (/\.test\.mjs$/.test(e.name)) files.push(rel);
  });
  walk('src');
  const failed = files.filter((f) => {
    console.log('\n--- ' + f.split(path.sep).join('/'));
    return spawnSync(process.execPath, ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', f], { cwd: root, stdio: 'inherit' }).status !== 0;
  });
  console.log(failed.length ? `\nFAIL: ${failed.join(', ')}` : `\nok  : all ${files.length} app test files passed`);
  return failed.length > 0;
}
(async () => {
  await new Promise((r) => setTimeout(r, 1200));
  let r = await j('GET', '/api/content'); ok(r.s === 200 && r.j.config.feat_listen === 'off' && r.j.config.feat_hukamnama === 'on', 'content served with MVP flags');
  ok(r.j.config.accent === '#F2B134', 'default accent is the design marigold');
  const defOn = ['hukamnama', 'nitnem', 'simran', 'sakhis', 'sggs', 'gurus', 'gurdwaras', 'names'], defOff = ['listen', 'calendar', 'gurmukhi'];
  ok(defOn.every((f) => r.j.config['feat_' + f] === 'on') && defOff.every((f) => r.j.config['feat_' + f] === 'off'), 'default switches: sggs, gurus, gurdwaras, names on; listen, calendar, gurmukhi off');
  r = await j('POST', '/api/admin/sakhis', { title: 'x', body: 'y' }); ok(r.s === 401, 'admin write needs auth');
  r = await j('POST', '/api/admin/login', { password: 'bad' }); ok(r.s === 401, 'wrong password rejected');
  r = await j('POST', '/api/admin/login', { password: 'testpw' }); const t = r.j.token; ok(!!t, 'login works');
  r = await j('POST', '/api/admin/sakhis', { title: 'T', body: 'B' }, t); ok(r.s === 201, 'create'); const id = r.j.id;
  r = await j('POST', '/api/admin/sakhis', { title: '' }, t); ok(r.s === 400, 'validation rejects empty title');
  r = await j('PUT', '/api/admin/sakhis/' + id, { title: 'T2', body: 'B' }, t); ok(r.s === 200 && r.j.title === 'T2', 'update');
  r = await j('PUT', '/api/admin/config', { feat_listen: 'on' }, t); ok(r.s === 200 && r.j.feat_listen === 'on', 'toggle feature');
  r = await j('GET', '/api/content'); ok(r.j.config.feat_listen === 'on' && r.j.sakhis.some((s) => s.id === id), 'changes visible to app');
  r = await j('DELETE', '/api/admin/sakhis/' + id, null, t); ok(r.s === 200, 'delete');

  // sakhis: optional lesson field
  r = await j('GET', '/api/admin/schema', null, t); const sf = r.j.collections.sakhis.fields.find((f) => f.key === 'lesson');
  ok(sf && !sf.required && sf.type === 'textarea', 'sakhis schema has an optional lesson field');
  r = await j('POST', '/api/admin/sakhis', { title: 'L', guru: 'G', body: 'B', lesson: '  Share what you have.  ' }, t); const lid = r.j.id;
  ok(r.s === 201 && r.j.lesson === 'Share what you have.', 'create sakhi with lesson (trimmed)');
  r = await j('PUT', '/api/admin/sakhis/' + lid, { title: 'L', body: 'B' }, t); ok(r.s === 200 && r.j.lesson === '', 'lesson can be cleared');
  r = await j('GET', '/api/content'); ok(r.j.sakhis.some((s) => s.id === lid && 'lesson' in s), 'lesson visible to app');
  ok(r.j.sakhis.filter((s) => s.lesson).length >= 10, 'seed sakhis carry lessons');
  await j('DELETE', '/api/admin/sakhis/' + lid, null, t);

  // gurus: optional life fields
  r = await j('GET', '/api/admin/schema', null, t); const gf = Object.fromEntries(r.j.collections.gurus.fields.map((f) => [f.key, f]));
  ok(['summary', 'teachings'].every((k) => gf[k] && !gf[k].required && gf[k].type === 'textarea') && ['born', 'place'].every((k) => gf[k] && !gf[k].required && gf[k].type === 'text'), 'gurus schema has optional summary, teachings, born and place');
  r = await j('POST', '/api/admin/gurus', { name: 'N' }, t); const gid = r.j.id;
  ok(r.s === 201 && r.j.summary === '' && r.j.teachings === '' && r.j.born === '' && r.j.place === '', 'guru without the new fields still saves');
  r = await j('PUT', '/api/admin/gurus/' + gid, { name: 'N', summary: ' S ', teachings: 'A\nB', born: '1469', place: 'P' }, t);
  ok(r.s === 200 && r.j.summary === 'S' && r.j.teachings === 'A\nB' && r.j.born === '1469' && r.j.place === 'P', 'guru life fields saved (trimmed)');
  await j('DELETE', '/api/admin/gurus/' + gid, null, t);
  r = await j('GET', '/api/gurus'); ok(r.j.length === 10 && r.j.every((g) => g.summary && g.teachings && g.born && g.place), 'seed gurus carry life fields');
  // names: optional gurmukhi and pronunciation fields
  r = await j('GET', '/api/admin/schema', null, t); const nf = r.j.collections.names.fields;
  ok(['gurmukhi', 'pronunciation'].every((k) => nf.some((f) => f.key === k && !f.required && f.type === 'text')), 'names schema has optional gurmukhi and pronunciation fields');
  r = await j('POST', '/api/admin/names', { name: 'Test', meaning: 'M', gender: 'U', gurmukhi: ' ਟੈਸਟ ', pronunciation: 'TEST' }, t); const nid = r.j.id;
  ok(r.s === 201 && r.j.gurmukhi === 'ਟੈਸਟ' && r.j.pronunciation === 'TEST', 'create name with gurmukhi and pronunciation');
  r = await j('PUT', '/api/admin/names/' + nid, { name: 'Test', gender: 'U' }, t); ok(r.s === 200 && r.j.gurmukhi === '' && r.j.pronunciation === '', 'optional name fields can be cleared');
  r = await j('POST', '/api/admin/names', { name: 'X', gender: 'Q' }, t); ok(r.s === 400 && r.j.field === 'gender', 'name gender must be M, F or U');
  r = await j('GET', '/api/content'); const seedNames = r.j.names.filter((n) => n.id !== nid);
  ok(seedNames.length >= 60 && seedNames.every((n) => n.name && n.meaning && ['M', 'F', 'U'].includes(n.gender) && n.gurmukhi && n.pronunciation), 'seed has 60+ names, each with meaning, gender, gurmukhi and pronunciation');
  await j('DELETE', '/api/admin/names/' + nid, null, t);

  // field-level validation errors
  r = await j('POST', '/api/admin/radio', { name: 'R', url: 'ftp://x' }, t); ok(r.s === 400 && r.j.field === 'url', 'validation error names the field');
  r = await j('PUT', '/api/admin/config', { accent: 'red' }, t); ok(r.s === 400 && r.j.field === 'accent', 'config validation names the field');

  // accent colour: only #RRGGBB is saved, and the app sees it
  const cfg0 = (await j('GET', '/api/admin/config', null, t)).j;
  const badAccents = ['', '#FFF', 'F2B134', '#GGGGGG', '#F2B1345', '#F2B13', 'rgb(1,2,3)', '"><script>x</script>'];
  const badRes = await Promise.all(badAccents.map((accent) => j('PUT', '/api/admin/config', { ...cfg0, accent }, t)));
  ok(badRes.every((x) => x.s === 400 && x.j.field === 'accent'), 'invalid or empty accent rejected with the field named');
  r = await j('GET', '/api/content'); ok(r.j.config.accent === cfg0.accent, 'rejected accent leaves the saved one');
  r = await j('PUT', '/api/admin/config', { ...cfg0, accent: '  #0066cc ' }, t); ok(r.s === 200 && r.j.accent === '#0066cc', 'valid accent saved (trimmed, any case)');
  r = await j('GET', '/api/content'); ok(r.j.config.accent === '#0066cc' && r.j.config.feat_hukamnama === cfg0.feat_hukamnama, 'new accent visible to app');
  await j('PUT', '/api/admin/config', cfg0, t);

  // accent colour: the admin preview's rules (a copy of accentPalette in src/ui.tsx) keep text readable
  {
    const html = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
    const ctx = {}; require('vm').runInNewContext(html.slice(html.indexOf('const DEFAULT_ACCENT'), html.indexOf('async function showSettings')) + ';this.p=accentPalette;this.L=APP_LIGHT;this.D=APP_DARK;this.c=contrast;', ctx);
    const pal = (v, dark) => ctx.p(dark ? ctx.D : ctx.L, dark, v);
    ok(['', 'red', '#FFF', null, '#B7791F', '#f2b134'].every((v) => pal(v, false) === ctx.L && pal(v, true) === ctx.D), 'empty, invalid or legacy accent uses the default palette');
    ok(pal('#8B0000', false).accent === '#B45B5B' && pal('#8B0000', false).onAccent === '#FFFFFF' && pal('#FFFF00', false).accent === '#CCCC00', 'accent adjusted as the app does');
    const samples = ['#000000', '#FFFFFF', '#12303F', '#0C1718', '#F5EFE4', '#808080', '#8B0000', '#FFFF00', '#0066CC', '#2E7D32'];
    for (let i = 0; i < 300; i++) samples.push('#' + ((i * 2654435761) >>> 8 & 0xffffff).toString(16).padStart(6, '0'));
    const readable = samples.every((v) => [false, true].every((dark) => {
      const q = pal(v, dark), surfaces = dark ? [q.navy, q.card, q.bg] : [q.navy];
      return ctx.c(q.accent, q.onAccent) >= 4.5 && surfaces.every((s) => ctx.c(q.accent, s) >= 3) && ctx.c(q.icon, q.card) >= 3 && ctx.c(q.icon, q.sand) >= 3 && (dark ? ctx.c(q.primary, q.onPrimary) >= 4.5 : ctx.c(q.accent, q.bg) >= 1.5);
    }));
    ok(readable, 'any accent gives 4.5:1 text on it and 3:1 on navy, cards and chips');
  }

  // radio + kirtan: optional license field with a licensing warning
  r = await j('GET', '/api/admin/schema', null, t);
  const lf = ['radio', 'kirtan'].map((c) => r.j.collections[c].fields.find((f) => f.key === 'license'));
  ok(lf.every((f) => f && !f.required && f.type === 'text' && /licensed/i.test(f.label) && /licensed/i.test(f.hint)), 'radio and kirtan schema have an optional license field with a warning');
  r = await j('POST', '/api/admin/radio', { name: 'R', url: 'https://example.org/live', license: '  Written permission, 2026  ' }, t); const rid = r.j.id;
  ok(r.s === 201 && r.j.license === 'Written permission, 2026', 'create radio with license (trimmed)');
  r = await j('POST', '/api/admin/kirtan', { title: 'K', url: 'https://example.org/k.mp3' }, t); const kid = r.j.id;
  ok(r.s === 201 && r.j.license === '', 'license is optional');
  r = await j('GET', '/api/content'); ok(r.j.radio.some((x) => x.id === rid && x.license) && r.j.kirtan.some((x) => x.id === kid && 'license' in x), 'license visible to app');
  await j('DELETE', '/api/admin/radio/' + rid, null, t); await j('DELETE', '/api/admin/kirtan/' + kid, null, t);

  // events: date formats, category and checked
  r = await j('GET', '/api/admin/schema', null, t); const ef = Object.fromEntries(r.j.collections.events.fields.map((f) => [f.key, f]));
  ok(ef.category && ef.category.type === 'select' && ef.category.options.join() === 'Gurpurab,Historical,Other' && ef.checked && ef.checked.options.join() === 'yes,no', 'events schema has category and checked selects');
  ok(/lunar/i.test(ef.date.label) && /YYYY-MM-DD/.test(ef.date.label) && !('check' in ef.date), 'date label explains lunar dates, validator not sent to the dashboard');
  r = await j('GET', '/api/content'); ok(r.j.events.length > 0 && r.j.events.every((e) => e.checked === 'no' && /VERIFY BEFORE PUBLISHING/.test(e.note)), 'seed events are marked verify before publishing');
  r = await j('POST', '/api/admin/events', { date: '04-14', title: 'Yearly', category: 'Gurpurab' }, t); const eid = r.j.id;
  ok(r.s === 201 && r.j.date === '04-14' && r.j.category === 'Gurpurab', 'yearly MM-DD event saved');
  r = await j('POST', '/api/admin/events', { date: ' 2028-02-29 ', title: 'One-off', category: 'Historical', checked: 'yes' }, t); const eid2 = r.j.id;
  ok(r.s === 201 && r.j.date === '2028-02-29', 'one-off YYYY-MM-DD event saved (leap day, trimmed)');
  r = await j('POST', '/api/admin/events', { date: '02-29', title: 'Leap' }, t); ok(r.s === 201, 'yearly 02-29 allowed'); await j('DELETE', '/api/admin/events/' + r.j.id, null, t);
  for (const [bad, re] of [['14/04', /MM-DD/], ['4-14', /MM-DD/], ['2026-4-14', /MM-DD/], ['13-01', /Month must be 01 to 12/], ['04-31', /Day must be 01 to 30/], ['2027-02-29', /Day must be 01 to 28 .* in 2027/], ['1800-01-01', /Year/], ['04-14x', /MM-DD/]]) {
    r = await j('POST', '/api/admin/events', { date: bad, title: 'Bad' }, t); ok(r.s === 400 && r.j.field === 'date' && re.test(r.j.error), `bad date "${bad}" rejected: ${r.j.error}`);
  }
  r = await j('POST', '/api/admin/events', { date: '04-14', title: 'Bad', category: 'Mela' }, t); ok(r.s === 400 && r.j.field === 'category', 'unknown category rejected');
  r = await j('PUT', '/api/admin/events/' + eid, { date: '2026-13-01', title: 'Yearly' }, t); ok(r.s === 400 && r.j.field === 'date', 'update validates date too');
  r = await j('GET', '/api/content'); ok(r.j.events.some((e) => e.id === eid && e.date === '04-14') && r.j.events.some((e) => e.id === eid2 && e.date === '2028-02-29'), 'new events visible to app');
  await j('DELETE', '/api/admin/events/' + eid, null, t); await j('DELETE', '/api/admin/events/' + eid2, null, t);

  // parse errors never echo the request body (it may hold a password)
  let raw = await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: 'password=hunter2' });
  let rj = await raw.json(); ok(raw.status === 400 && !JSON.stringify(rj).includes('hunter2'), 'bad JSON does not echo input');

  // dashboard is served with a CSP nonce
  raw = await fetch(base + '/admin'); const html = await raw.text(); const csp = raw.headers.get('content-security-policy') || '';
  const nonce = (csp.match(/'nonce-([^']+)'/) || [])[1];
  ok(raw.status === 200 && nonce && html.includes(`<script nonce="${nonce}">`) && raw.headers.get('x-frame-options') === 'DENY', 'dashboard has CSP nonce and frame protection');

  // schema + stats
  r = await j('GET', '/api/admin/schema', null, t); ok(r.s === 200 && r.j.orderable.includes('gurus') && r.j.mvpOn.includes('feat_sakhis') && r.j.mvpOn.includes('feat_names') && !r.j.mvpOn.includes('feat_listen'), 'schema lists orderable collections and MVP flags');
  r = await j('GET', '/api/admin/stats', null, t); const seedGurus = r.j.counts && r.j.counts.gurus;
  ok(r.s === 200 && typeof r.j.version === 'number' && seedGurus > 0, 'stats returns counts and version');
  r = await j('GET', '/api/admin/stats'); ok(r.s === 401, 'stats needs auth');

  // reorder
  r = await j('GET', '/api/gurus'); const ids = r.j.map((g) => g.id); const rev = [...ids].reverse();
  r = await j('PUT', '/api/admin/gurus/order', rev, t); ok(r.s === 200, 'reorder gurus');
  r = await j('GET', '/api/gurus'); ok(r.j.map((g) => g.id).join() === rev.join(), 'new order visible to app');
  r = await j('PUT', '/api/admin/gurus/order', rev.slice(1), t); ok(r.s === 400, 'reorder rejects missing ids');
  r = await j('PUT', '/api/admin/gurus/order', [...rev.slice(1), rev[1]], t); ok(r.s === 400, 'reorder rejects duplicate ids');
  r = await j('PUT', '/api/admin/gurus/order', [...rev.slice(1), 'nope'], t); ok(r.s === 400, 'reorder rejects unknown ids');
  r = await j('PUT', '/api/admin/sakhis/order', [], t); ok(r.s === 400, 'reorder only for orderable collections');
  r = await j('PUT', '/api/admin/gurus/order', rev); ok(r.s === 401, 'reorder needs auth');

  // export / import
  r = await j('GET', '/api/admin/export'); ok(r.s === 401, 'export needs auth');
  r = await j('GET', '/api/admin/export', null, t); const exp = r.j;
  ok(r.s === 200 && exp.format === 'sangat-saathi-content' && exp.collections.gurus.length === seedGurus && exp.config.feat_listen === 'on', 'export contains all content and config');
  r = await j('POST', '/api/admin/import', exp); ok(r.s === 401, 'import needs auth');
  const bad = JSON.parse(JSON.stringify(exp)); bad.collections.gurus = []; bad.collections.sakhis.push({ title: '' });
  r = await j('POST', '/api/admin/import', bad, t); ok(r.s === 400 && /Sakhis #\d+: Title is required/.test(r.j.error), 'import runs clean() rules');
  r = await j('GET', '/api/gurus'); ok(r.j.length === seedGurus, 'failed import changes nothing');
  r = await j('POST', '/api/admin/import', { format: 'other' }, t); ok(r.s === 400, 'import rejects foreign files');
  r = await j('POST', '/api/admin/import', { format: 'sangat-saathi-content', collections: { nope: [] } }, t); ok(r.s === 400, 'import rejects unknown collections');
  const dup = { format: 'sangat-saathi-content', collections: { radio: [{ id: 'a', name: 'A', url: 'https://a' }, { id: 'a', name: 'B', url: 'https://b' }] } };
  r = await j('POST', '/api/admin/import', dup, t); ok(r.s === 400 && /duplicate id/.test(r.j.error), 'import rejects duplicate ids');
  const mod = JSON.parse(JSON.stringify(exp)); mod.collections.radio = [{ id: 'r1', name: 'Imported', url: 'https://example.org/s', extra: '<b>' }, { name: 'No id', url: 'https://example.org/t' }]; mod.config.feat_listen = 'off';
  r = await j('POST', '/api/admin/import', mod, t); ok(r.s === 200 && r.j.counts.radio === 2, 'import valid file');
  r = await j('GET', '/api/content');
  ok(r.j.radio.length === 2 && r.j.radio[0].id === 'r1' && !('extra' in r.j.radio[0]) && /^[0-9a-f]{10}$/.test(r.j.radio[1].id) && r.j.config.feat_listen === 'off' && r.j.gurus.length === seedGurus, 'imported content visible, unknown fields dropped, ids kept or made');

  // sign out everywhere
  r = await j('POST', '/api/admin/logout-all', null, t); ok(r.s === 200, 'sign out everywhere');
  r = await j('GET', '/api/admin/schema', null, t); ok(r.s === 401, 'old token rejected after sign out everywhere');
  r = await j('POST', '/api/admin/login', { password: 'testpw' }); ok(r.s === 200 && (await j('GET', '/api/admin/schema', null, r.j.token)).s === 200, 'can sign in again');

  // rate limiting (last: it locks this IP out)
  for (let i = 0; i < 10; i++) await j('POST', '/api/admin/login', { password: 'wrong' + i });
  r = await j('POST', '/api/admin/login', { password: 'testpw' }); ok(r.s === 429, 'login rate limited after 10 failures');
  ok(!logs.includes('testpw') && !logs.includes('hunter2') && !logs.includes('wrong1'), 'passwords never logged');
  r = await login(base, 'testpw', '203.0.113.9'); ok(r.s === 429, 'X-Forwarded-For ignored without TRUST_PROXY');

  // behind a proxy (TRUST_PROXY=1) the throttle uses the last X-Forwarded-For entry
  {
    const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-')); const base2 = `http://localhost:${port + 1}`;
    const srv2 = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port + 1, DATA_DIR: dir2, ADMIN_PASSWORD: 'testpw', TRUST_PROXY: '1' }, stdio: 'ignore' });
    await new Promise((res) => setTimeout(res, 1200));
    for (let i = 0; i < 10; i++) await login(base2, 'wrong' + i, '198.51.100.1, 203.0.113.1');
    r = await login(base2, 'testpw', '203.0.113.1'); ok(r.s === 429, 'proxy: client locked out by its forwarded address');
    r = await login(base2, 'testpw', '203.0.113.1, 203.0.113.2'); ok(r.s === 200, 'proxy: other clients can still sign in');
    r = await login(base2, 'testpw'); ok(r.s === 200, 'proxy: a direct request uses the socket address');
    srv2.kill(); fs.rmSync(dir2, { recursive: true, force: true });
  }

  srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  if (runOtherTests()) fail = true;
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
