// Makes the update the phone app takes in by itself (backend/appupdates.js, docs/APP-UPDATES.md), from the code of this folder.
// Run in the project folder, with EXPO_PUBLIC_API_URL set as for the APK:
//   node scripts/updates/make-update.mjs <DATA_DIR> [address of the server] [a folder already made by expo export]
// The very first update of a runtime version has the date of the code, not of this moment: the APK given out with it was built later from
// the same code, and need not fetch it again. Every one after it has the date of now, which is what makes a phone take it.
// The same code gives the same id, and then nothing is changed. current.json is written last, so a phone never gets half an update.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const TYPES = { ttf: 'font/ttf', otf: 'font/otf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', wav: 'audio/wav', mp3: 'audio/mpeg', json: 'application/json', html: 'text/html' };
const digest = (b, how, as) => createHash(how).update(b).digest(as);

// What the phone is told, from the folder expo export made. Pure but for reading the files.
export function manifestOf(exported, { runtime, base, config, date }) {
  const meta = JSON.parse(readFileSync(join(exported, 'metadata.json'), 'utf8')).fileMetadata?.android;
  if (!meta?.bundle) throw new Error('expo export made no Android program');
  const files = new Map();
  const one = (path, ext) => {
    const data = readFileSync(join(exported, path)), key = digest(data, 'md5', 'hex'), launch = !ext, name = launch ? `${key}.bundle` : key;
    files.set(name, data);
    return { hash: digest(data, 'sha256', 'base64url'), key, contentType: launch ? 'application/javascript' : TYPES[ext.toLowerCase()] || 'application/octet-stream', fileExtension: launch ? '.bundle' : `.${ext}`, url: name };
  };
  const launchAsset = one(meta.bundle), assets = [...new Map(meta.assets.map((a) => { const x = one(a.path, a.ext); return [x.key, x]; })).values()].sort((a, b) => a.key.localeCompare(b.key));
  const h = digest(JSON.stringify([runtime, launchAsset.hash, assets.map((a) => a.hash), config]), 'sha256', 'hex');
  const id = `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
  const at = (a) => ({ ...a, url: `${base}/api/updates/${runtime}/${id}/${a.url}` });
  return { files, manifest: { id, createdAt: (date || new Date()).toISOString(), runtimeVersion: runtime, launchAsset: at(launchAsset), assets: assets.map(at), metadata: {}, extra: { expoClient: config } } };
}

export function keep(dir, { files, manifest }) {
  const now = join(dir, 'current.json');
  try { if (JSON.parse(readFileSync(now, 'utf8')).id === manifest.id) return false; } catch {}
  const to = join(dir, manifest.id);
  mkdirSync(to, { recursive: true });
  for (const [name, data] of files) { writeFileSync(join(to, name), data); if (name.endsWith('.bundle')) writeFileSync(join(to, `${name}.gz`), gzipSync(data, { level: 9 })); }
  writeFileSync(`${now}.new`, JSON.stringify(manifest)); renameSync(`${now}.new`, now);
  // The one before stays, for phones in the middle of fetching it; older ones go.
  const old = readdirSync(dir).filter((f) => /^[0-9a-f-]{36}$/.test(f)).map((f) => ({ f, t: statSync(join(dir, f)).mtimeMs })).sort((a, b) => b.t - a.t).slice(3);
  for (const { f } of old) if (f !== manifest.id) rmSync(join(dir, f), { recursive: true, force: true });
  return true;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [data, address, made] = process.argv.slice(2);
  if (!data || !existsSync(data)) { console.error('Which data folder? It is not there: ' + data); process.exit(1); }
  if (!process.env.EXPO_PUBLIC_API_URL) { console.error('EXPO_PUBLIC_API_URL is not set: the app would have no server.'); process.exit(1); }
  const run = (args, more = {}) => spawnSync('npx', args, { cwd: ROOT, shell: process.platform === 'win32', encoding: 'utf8', maxBuffer: 1 << 28, ...more });
  const shown = run(['expo', 'config', '--type', 'public', '--json']);
  let config; try { config = JSON.parse(shown.stdout.slice(shown.stdout.indexOf('{'))); } catch { console.error('The app\'s settings could not be read. ' + (shown.stderr || '').slice(-400)); process.exit(1); }
  const runtime = config.runtimeVersion, base = (address || new URL(config.updates.url).origin).replace(/\/$/, '');
  let out = made, tmp = '';
  if (!out) {
    tmp = mkdtempSync(join(process.env.TEMP || tmpdir(), 'ss-update-')); out = join(tmp, 'out');
    console.log('Making the update for the phone app...');
    const r = run(['expo', 'export', '--platform', 'android', '--output-dir', `"${out}"`.slice(process.platform === 'win32' ? 0 : 1, process.platform === 'win32' ? undefined : -1), '--clear']);
    if (r.status) { console.error((r.stdout + r.stderr).slice(-2500)); process.exit(1); }
  }
  delete config._internal; delete config.hooks;
  const dir = join(data, 'app-updates', runtime), first = !existsSync(join(dir, 'current.json')) && process.env.UPDATE_FIRST !== 'now';
  const code = first ? new Date(spawnSync('git', ['log', '-1', '--no-merges', '--format=%cI', '--', 'app', 'routes', 'src', 'assets', 'app.json'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim()) : null;
  const update = manifestOf(out, { runtime, base, config, date: code && !isNaN(code) ? code : undefined }), fresh = keep(dir, update);
  if (tmp) rmSync(tmp, { recursive: true, force: true });
  console.log(`${fresh ? 'The phone app has a new update' : 'The phone app already has this update'}: ${update.manifest.id.slice(0, 8)}, ${update.files.size} files, ${(([...update.files.values()].reduce((n, b) => n + b.length, 0)) / 1048576).toFixed(1)} MB`);
}
