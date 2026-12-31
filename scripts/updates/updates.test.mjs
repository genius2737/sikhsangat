// Run: node scripts/updates/updates.test.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { keep, manifestOf } from './make-update.mjs';
import { kept, native } from './native.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), app = JSON.parse(readFileSync(join(ROOT, 'app.json'), 'utf8')).expo;
const ok = (m) => console.log('ok  :', m);

assert.deepEqual(native(), kept(), 'The phone\'s own part changed (a native package, modules/, plugins/ or app.json). Raise runtimeVersion in app.json, run "node scripts/updates/native.mjs --write", and give people a new APK.');
ok('the phone\'s own part is the one this runtime version was made for');
assert.match(app.runtimeVersion, /^n\d+$/); assert.equal(app.updates.url, 'https://sangat-saathi.genius2737.workers.dev/api/updates'); assert.equal(app.updates.fallbackToCacheTimeout, 0);
ok('the app opens at once, and looks for an update meanwhile, at our own address');

const { versionRow } = await import('../../src/updates/state.ts'), quiet = { ready: false, checking: false, getting: false, asked: 'no' };
assert.equal(versionRow(quiet).press, 'check'); assert.equal(versionRow({ ...quiet, checking: true }).press, null); assert.equal(versionRow({ ...quiet, getting: true, checking: true }).detail, 'A new version is coming. You can go on using the app.');
assert.equal(versionRow({ ...quiet, asked: 'newest' }).detail, 'You have the newest version.'); assert.equal(versionRow({ ...quiet, asked: 'failed' }).press, 'check'); assert.equal(versionRow({ ...quiet, asked: 'failed', ready: true }).press, 'use');
ok('Settings, About: the row for a new version says what is so');
// The line and the row ask the same place whether an update waits (src/updates/ready.ts); the package's own hook can miss it at a slow start.
for (const f of ['AppUpdate.tsx', 'useVersion.ts']) { const code = readFileSync(join(ROOT, 'src/updates', f), 'utf8'); assert.match(code, /useUpdateReady\(\)/, f); assert.doesNotMatch(code, /isUpdatePending/, f); }
assert.match(readFileSync(join(ROOT, 'node_modules/expo-updates/build/UpdatesEmitter.js'), 'utf8'), /export let latestContext[\s\S]*export const addUpdatesStateChangeListener/, 'src/updates/ready.ts needs both');
ok('an update that is ready is never missed by the line at the bottom');
const tmp = mkdtempSync(join(tmpdir(), 'updates-')), out = join(tmp, 'out'), data = join(tmp, 'data'), dir = join(data, 'app-updates', 'n1');
mkdirSync(join(out, 'assets'), { recursive: true }); mkdirSync(data);
const make = (js) => { writeFileSync(join(out, 'index.hbc'), js); writeFileSync(join(out, 'assets/aa'), 'font'); writeFileSync(join(out, 'metadata.json'), JSON.stringify({ fileMetadata: { android: { bundle: 'index.hbc', assets: [{ path: 'assets/aa', ext: 'ttf' }] } } })); return manifestOf(out, { runtime: 'n1', base: 'BASE', config: { name: 'x' } }); };
const port = createRequire(import.meta.url)('../../backend/testport').pickPort(6100, 200), base = `http://127.0.0.1:${port}/api/updates`;
const server = spawn(process.execPath, [join(ROOT, 'backend/server.js')], { cwd: join(ROOT, 'backend'), env: { ...process.env, PORT: String(port), DATA_DIR: data, ADMIN_PASSWORD: 'test-password-1', HUKAMNAMA_SCHEDULER: 'off' }, stdio: 'ignore' });
const ask = (h = {}) => fetch(base, { headers: { 'expo-platform': 'android', 'expo-runtime-version': 'n1', 'expo-protocol-version': '1', accept: 'application/expo+json', ...h } });
let failed = null;
try {
  for (let i = 0; i < 100; i++) { try { await fetch(base); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  assert.equal((await ask()).status, 204, 'nothing yet'); assert.equal((await fetch(base)).status, 400);
  const one = make('first'); assert.equal(keep(dir, one), true); assert.equal(keep(dir, make('first')), false, 'the same code is the same update');
  const r = await ask(), m = await r.json();
  assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'application/expo+json'); assert.equal(r.headers.get('expo-protocol-version'), '1'); assert.equal(r.headers.get('expo-sfv-version'), '0');
  assert.equal(m.id, one.manifest.id); assert.match(m.id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/); assert.equal(m.runtimeVersion, 'n1'); assert.equal(m.extra.expoClient.name, 'x'); assert.ok(Date.parse(m.createdAt) > 0);
  for (const a of [m.launchAsset, ...m.assets]) {
    const f = await fetch(a.url.replace('BASE/api/updates', base)), b = Buffer.from(await f.arrayBuffer());
    assert.equal(f.status, 200); assert.equal(createHash('sha256').update(b).digest('base64url'), a.hash, 'the phone checks this sum'); assert.equal(createHash('md5').update(b).digest('hex'), a.key);
  }
  assert.equal(m.launchAsset.contentType, 'application/javascript'); assert.equal(m.assets[0].fileExtension, '.ttf');
  ok('an app without it is given the update, and every file has the sum it was told');
  assert.equal((await ask({ 'expo-current-update-id': m.id })).status, 204); ok('an app that has it is told so');
  assert.equal((await ask({ 'expo-runtime-version': 'n2' })).status, 204); ok('an app with another phone part is never given it');
  const two = make('second'); keep(dir, two); assert.equal((await (await ask({ 'expo-current-update-id': m.id })).json()).id, two.manifest.id); assert.ok(existsSync(join(dir, m.id)), 'the one before stays for those who are fetching it');
  for (const s of ['third', 'fourth']) { keep(dir, make(s)); await new Promise((x) => setTimeout(x, 20)); }
  assert.ok(!existsSync(join(dir, m.id)), 'older ones go'); ok('the next update takes its place');
  for (const bad of ['n1/current.json', `n1/${two.manifest.id}/..%2Fcurrent.json`, `..%2F..%2F/${two.manifest.id}/x`, `n1/${two.manifest.id}/none`]) assert.equal((await fetch(`${base}/${bad}`)).status, 404, bad);
  assert.equal((await ask({ 'expo-runtime-version': '../..' })).status, 400); ok('nothing else is served');
} catch (e) { failed = e; } finally { server.kill(); await new Promise((r) => server.on('exit', r)); rmSync(tmp, { recursive: true, force: true }); }
if (failed) { console.error(failed); process.exit(1); }
console.log('\nupdates: all passed');
