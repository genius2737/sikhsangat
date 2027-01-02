// The update on the server's disk: whole, never older than the one before, and said truthfully (make-update.mjs, backend/appupdates.js).
// Run: node scripts/updates/keep.test.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { keep, manifestOf } from './make-update.mjs';
const appUpdates = createRequire(import.meta.url)('../../backend/appupdates.js'), ok = (m) => console.log('ok  :', m);
const tmp = mkdtempSync(join(tmpdir(), 'keep-')), out = join(tmp, 'out'), all = join(tmp, 'app-updates'), dir = join(all, 'n1');
mkdirSync(join(out, 'assets'), { recursive: true });
const make = (js, date) => { writeFileSync(join(out, 'index.hbc'), js); writeFileSync(join(out, 'assets/aa'), 'font'); writeFileSync(join(out, 'metadata.json'), JSON.stringify({ fileMetadata: { android: { bundle: 'index.hbc', assets: [{ path: 'assets/aa', ext: 'ttf' }] } } })); return manifestOf(out, { runtime: 'n1', base: 'B', config: { version: '1.0.19' }, date }); };
const now = () => JSON.parse(readFileSync(join(dir, 'current.json'), 'utf8')), file = (m, more = '') => join(dir, m.id, m.launchAsset.url.split('/').pop() + more);
const send = (res, code, obj, extra = {}) => { res.writeHead(code, { 'Content-Type': 'application/json', ...extra }); res.end(JSON.stringify(obj)); };
const server = createServer((req, res) => appUpdates({ dir: all, send })(req, res, req.url.split('/').filter(Boolean).slice(2))).listen(0, '127.0.0.1');
await new Promise((r) => server.on('listening', r));
const base = `http://127.0.0.1:${server.address().port}/api/updates`, ask = (h = {}) => fetch(base, { headers: { 'expo-platform': 'android', 'expo-runtime-version': 'n1', ...h } });
console.error = () => {};
try {
  assert.deepEqual(appUpdates.given(all), []); assert.equal((await ask()).status, 204, 'never made: nothing new');
  assert.equal(keep(dir, make('first')), true); const a = now();
  assert.equal(keep(dir, make('second')), true); const b = now();
  assert.ok(Date.parse(b.createdAt) > Date.parse(a.createdAt));
  // Back to the code of before: a phone that has the first one on its disk, with its old date, must take it as a new one.
  assert.equal(keep(dir, make('first')), true); const c = now();
  assert.notEqual(c.id, a.id); assert.match(c.id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/); assert.ok(Date.parse(c.createdAt) > Date.parse(b.createdAt)); assert.equal(c.launchAsset.hash, a.launchAsset.hash);
  for (const x of [c.launchAsset, ...c.assets]) { const f = await fetch(x.url.replace('B/api/updates', base)); assert.equal(f.status, 200); assert.equal(createHash('sha256').update(Buffer.from(await f.arrayBuffer())).digest('base64url'), x.hash); }
  assert.equal(keep(dir, make('first')), false, 'the same code again is still the same update'); assert.equal(now().id, c.id);
  ok('code that comes back after another reaches the phones too');
  assert.equal(keep(dir, make('third', new Date('2020-01-01'))), true); const d = now(); assert.ok(Date.parse(d.createdAt) > Date.parse(c.createdAt)); ok('a clock that went back hides no update');
  // The computer went off while the files were written: half a program, an empty one, no small copy.
  for (const harm of [() => writeFileSync(file(d), 'thi'), () => writeFileSync(file(d, '.gz'), ''), () => rmSync(file(d, '.gz')), () => rmSync(join(dir, d.id), { recursive: true })]) {
    harm(); assert.equal(keep(dir, make('third')), false); assert.equal(now().id, d.id); assert.equal(readFileSync(file(d), 'utf8'), 'third'); assert.ok(existsSync(file(d, '.gz')));
  }
  ok('a broken file is written again at the next start');
  assert.equal((await ask()).status, 200); assert.equal((await ask({ 'expo-current-update-id': d.id.toUpperCase() })).status, 204);
  rmSync(file(d)); let r = await ask(); assert.equal(r.status, 503); assert.ok(r.headers.get('retry-after')); assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.equal(appUpdates.given(all)[0].ok, false);
  assert.equal(keep(dir, make('third')), false); assert.equal((await ask()).status, 200);
  writeFileSync(join(dir, 'current.json'), ''); assert.equal((await ask()).status, 503, 'never "you have the newest" when it cannot be read'); assert.equal((await ask({ 'expo-runtime-version': 'n2' })).status, 204);
  assert.equal(keep(dir, make('third')), true); r = await ask(); assert.equal(r.status, 200); assert.equal((await r.json()).id, now().id);
  ok('an update that is broken on the server is never told as "nothing new"');
  const g = appUpdates.given(all); assert.equal(g.length, 1); assert.deepEqual({ ...g[0], made: '' }, { runtime: 'n1', ok: true, id: now().id.slice(0, 8), made: '', version: '1.0.19' }); ok('the dashboard is told which one is given out');
} finally { server.close(); rmSync(tmp, { recursive: true, force: true }); }
console.log('\nkeep: all passed');
