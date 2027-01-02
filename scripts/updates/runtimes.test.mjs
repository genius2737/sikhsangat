// Two kinds of phones at the same time, as on the day a new app file (APK) is given out: one with the phone part before (n1, 1.0.19) and one
// with the new one (app.json, runtimeVersion). Each is given updates made for its own part and never another one's, which would close the app.
// The update is made by the script itself, as on the owner's PC. Run: node scripts/updates/runtimes.test.mjs
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { keep, manifestOf } from './make-update.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), NEW = JSON.parse(readFileSync(join(ROOT, 'app.json'), 'utf8')).expo.runtimeVersion;
const ok = (m) => console.log('ok  :', m);
assert.match(NEW, /^n\d+$/);
const OLD = `n${Number(NEW.slice(1)) - 1}`, LATER = `n${Number(NEW.slice(1)) + 1}`;

const tmp = mkdtempSync(join(tmpdir(), 'runtimes-')), data = join(tmp, 'data'), out = join(tmp, 'out'), updates = join(data, 'app-updates');
mkdirSync(join(out, 'assets'), { recursive: true }); mkdirSync(data);
const code = (js) => { writeFileSync(join(out, 'index.hbc'), js); writeFileSync(join(out, 'assets/aa'), `font ${js}`); writeFileSync(join(out, 'metadata.json'), JSON.stringify({ fileMetadata: { android: { bundle: 'index.hbc', assets: [{ path: 'assets/aa', ext: 'ttf' }] } } })); };
const all = (d) => readdirSync(d).sort().flatMap((f) => (statSync(join(d, f)).isDirectory() ? all(join(d, f)) : [`${join(d, f)} ${readFileSync(join(d, f), 'hex')}`]));
const make = (js) => {
  code(js);
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts/updates/make-update.mjs'), data, 'BASE', out], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, EXPO_PUBLIC_API_URL: 'https://example.test' } });
  assert.equal(r.status, 0, r.stdout + r.stderr); return r.stdout.trim();
};
const port = createRequire(import.meta.url)('../../backend/testport').pickPort(6400, 200), base = `http://127.0.0.1:${port}/api/updates`;
const server = spawn(process.execPath, [join(ROOT, 'backend/server.js')], { cwd: join(ROOT, 'backend'), env: { ...process.env, PORT: String(port), DATA_DIR: data, ADMIN_PASSWORD: 'test-password-1', HUKAMNAMA_SCHEDULER: 'off' }, stdio: 'ignore' });
// A phone as expo-updates asks: its phone part, and the update it has.
const phone = async (runtime, has = '') => {
  const r = await fetch(base, { headers: { 'expo-platform': 'android', 'expo-runtime-version': runtime, 'expo-protocol-version': '1', accept: 'application/expo+json', ...(has ? { 'expo-current-update-id': has } : {}) } });
  return r.status === 200 ? r.json() : r.status;
};
const program = async (m) => (await fetch(m.launchAsset.url.replace('BASE/api/updates', base))).text();
let failed = null;
try {
  for (let i = 0; i < 100; i++) { try { await fetch(base); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  // The last update of the old phone part, as it lies on the PC.
  code('old pages'); keep(join(updates, OLD), manifestOf(out, { runtime: OLD, base: 'BASE', config: { name: 'x' } }));
  const before = all(join(updates, OLD)), last = await phone(OLD);
  assert.equal(last.runtimeVersion, OLD); assert.equal(await phone(NEW), 204, 'the new app file has nothing to fetch yet, and no update of the old one');
  ok(`before the new code is live: an ${OLD} phone has its update, an ${NEW} phone is given none`);

  assert.match(make('new pages'), /has a new update/);
  assert.deepEqual(readdirSync(updates).sort(), [OLD, NEW].sort(), 'the code of today writes into the folder of its own phone part only');
  assert.deepEqual(all(join(updates, OLD)), before, 'and not one byte of the old one is changed');
  ok(`the new code makes its update for ${NEW} and leaves the one for ${OLD} as it was`);

  assert.equal(await phone(OLD, last.id), 204); ok(`an ${OLD} phone that has the last ${OLD} update is given nothing`);
  const late = await phone(OLD); assert.equal(late.id, last.id); assert.equal(late.runtimeVersion, OLD); assert.equal(await program(late), 'old pages');
  for (const a of [late.launchAsset, ...late.assets]) assert.ok(a.url.startsWith(`BASE/api/updates/${OLD}/`), a.url);
  ok(`an ${OLD} phone that was away for weeks still gets the last one made for it, which tells of the new app file`);
  const mine = await phone(NEW); assert.equal(mine.runtimeVersion, NEW); assert.notEqual(mine.id, last.id); assert.equal(await program(mine), 'new pages');
  assert.equal(await phone(NEW, mine.id), 204); ok(`an ${NEW} phone gets the new one`);
  assert.equal((await phone(NEW, last.id)).id, mine.id, `the phone that had ${OLD} and has now installed the new app file`);

  await new Promise((r) => setTimeout(r, 20)); make('newer pages');
  assert.equal(await phone(OLD, last.id), 204); assert.equal((await phone(OLD)).id, last.id); assert.equal(await program(await phone(NEW, mine.id)), 'newer pages'); assert.deepEqual(all(join(updates, OLD)), before);
  ok(`every later update goes to ${NEW} alone`);
  assert.equal(await phone(LATER), 204); ok(`and an app file newer than the server (${LATER}) is given nothing either`);
} catch (e) { failed = e; } finally { server.kill(); await new Promise((r) => server.on('exit', r)); rmSync(tmp, { recursive: true, force: true }); }
if (failed) { console.error(failed); process.exit(1); }
console.log('\nruntimes: all passed');
