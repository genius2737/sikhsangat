// The owner's own checked Gurdwaras by city (H18, docs/CITY-GURDWARAS.md): the dashboard list, and what the app gets.
// Run: node citygurdwaras.test.js (from backend/). Part of npm test. The rows here are made up and in the sea.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
ok(!fs.existsSync(path.join(__dirname, '..', 'src', 'data', 'seed', 'city_gurdwaras.json')), 'the app carries no list of its own: nothing here may be invented');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-citygurdwaras-'));
const port = pickPort(6900, 90), base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-city', HUKAMNAMA_SCHEDULER: 'off' }, stdio: 'ignore' });
const j = async (m, p, b, t) => {
  const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  return { s: r.status, j: await r.json().catch(() => ({})) };
};
const row = (over = {}) => ({ city: 'Test City', name: 'Test name', gurmukhi: '', address: 'Test address', lat: '0.01', lon: '-0.02', by: 'Test person, 1 Jan 2027', active: 'yes', ...over });

// The box before Delete names the Gurdwara, not only its city: a city has many.
const line = /^const rowCalled = .*$/m.exec(fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8'))?.[0] || '';
const rowCalled = new Function(line + '; return rowCalled;')();
ok(rowCalled({ fields: [{ key: 'city' }, { key: 'name' }] }, row()) === 'Test name', 'Delete names the Gurdwara');
ok(rowCalled({ fields: [{ key: 'gurmukhi' }] }, { gurmukhi: 'ਕੰਮ' }) === 'ਕੰਮ', 'a row with no title or name goes by its first box');

(async () => {
  for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const t = (await j('POST', '/api/admin/login', { password: 'testpw-city' })).j.token;
  ok(JSON.stringify((await j('GET', '/api/content')).j.city_gurdwaras) === '[]', 'it starts empty');
  for (const [over, what] of [[{ by: '' }, 'who checked it'], [{ address: '' }, 'an address'], [{ lat: '' }, 'a latitude'], [{ lat: '91' }, 'a latitude on the globe'], [{ lon: 'east' }, 'a longitude in numbers']]) {
    ok((await j('POST', '/api/admin/city_gurdwaras', row(over), t)).s === 400, 'refused without ' + what);
  }
  ok((await j('POST', '/api/admin/city_gurdwaras', row(), t)).s === 201, 'a whole row is kept');
  await j('POST', '/api/admin/city_gurdwaras', row({ name: 'Hidden', active: 'no' }), t);
  const list = (await j('GET', '/api/content')).j.city_gurdwaras;
  ok(list.length === 1 && list[0].name === 'Test name' && list[0].lat === '0.01', 'the app gets the shown row');
  ok(!('by' in list[0]) && !JSON.stringify(list).includes('Test person'), 'who checked it stays in the dashboard');
  srv.kill(); fs.rmSync(dir, { recursive: true, force: true });
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
