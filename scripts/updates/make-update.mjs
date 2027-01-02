// Makes the update the phone app takes in by itself (backend/appupdates.js, docs/APP-UPDATES.md), from the code of this folder.
// Run in the project folder, with EXPO_PUBLIC_API_URL set as for the APK:
//   node scripts/updates/make-update.mjs <DATA_DIR> [address of the server] [a folder already made by expo export]
// The very first update of a runtime version has the date of the newest commit, not of this moment: the APK given out with it was built later
// from the same code, and need not fetch it again. Every one after it has the date of now, which is what makes a phone take it.
// The same code gives the same id, and then nothing is changed, unless a file of it is missing or broken (this computer went off while it was
// written): then it is written again. Code that was given out before and comes back after another gets a new id, or a phone that still has the
// old one would say it has it and go on with the other. current.json is written last, and only when all files are on the disk for sure, so a
// phone never gets half an update. given.json: what was given out (the id the code makes, and the id it got). A folder without it (made before
// 3 January 2027, or the book is broken) may have given out more than can be seen: its book begins with '*', and every id after that is a new one.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, existsSync, fsyncSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';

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

// Written beside it and on the disk, not only in Windows' memory, then put in its place at once: whoever reads it meanwhile gets a whole one.
// Windows does not let go of a file for a moment while the server, a virus scanner or its search reads it.
function write(file, data) {
  const made = `${file}.${process.pid}.new`, f = openSync(made, 'w');
  try { writeFileSync(f, data); fsyncSync(f); } finally { closeSync(f); }
  for (let n = 0; ; n++) try { return renameSync(made, file); } catch (e) {
    if (n >= 50 || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) { rmSync(made, { force: true }); throw e; }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
  }
}
const json = (file) => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return null; } };
const whole = (dir, name, data) => {
  try { return readFileSync(join(dir, name)).equals(data) && (!name.endsWith('.bundle') || gunzipSync(readFileSync(join(dir, `${name}.gz`))).equals(data)); } catch { return false; }
};
const renamed = (manifest, id) => { const a = (x) => ({ ...x, url: x.url.replace(`/${manifest.id}/`, `/${id}/`) }); return { ...manifest, id, launchAsset: a(manifest.launchAsset), assets: manifest.assets.map(a) }; };

// The answer: is there something new for the phones?
export function keep(dir, { files, manifest }) {
  const now = join(dir, 'current.json'), book = join(dir, 'given.json'), before = json(now), was = before?.id;
  mkdirSync(dir, { recursive: true });
  const known = json(book), given = (Array.isArray(known) ? known : []).filter((x) => x && x.code && x.id);
  const folders = () => readdirSync(dir).filter((f) => /^[0-9a-f-]{36}$/.test(f));
  if (!Array.isArray(known) && (existsSync(now) || folders().length)) given.push({ code: '*', id: '*' });
  // A phone takes only an update made later than its own, so a clock that went back (a computer that lost its power) must not hide one.
  if (Date.parse(before?.createdAt) >= Date.parse(manifest.createdAt)) manifest = { ...manifest, createdAt: new Date(Date.parse(before.createdAt) + 1000).toISOString() };
  const last = given.find((x) => x.id === was)?.code ?? was;
  if (last && last === manifest.id) {
    if ([...files].every(([name, data]) => whole(join(dir, was), name, data))) return false;
    console.log('A file of this update was broken: it is written again.'); // the same id: a phone that fetched half of it goes on where it was
  } else if (given.some((x) => x.code === manifest.id || x.code === '*') || existsSync(join(dir, manifest.id))) {
    const h = digest(manifest.id + manifest.createdAt, 'sha256', 'hex');
    given.push({ code: manifest.id, id: `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}` });
  } else given.push({ code: manifest.id, id: manifest.id });
  const same = last === manifest.id, id = same ? was : given[given.length - 1].id, to = join(dir, id);
  mkdirSync(to, { recursive: true });
  for (const [name, data] of files) { if (whole(to, name, data)) continue; write(join(to, name), data); if (name.endsWith('.bundle')) write(join(to, `${name}.gz`), gzipSync(data, { level: 9 })); }
  if (same) return false;
  write(book, JSON.stringify(given.length > 200 ? [{ code: '*', id: '*' }, ...given.slice(-200)] : given));
  write(now, JSON.stringify(id === manifest.id ? manifest : renamed(manifest, id)));
  // The one before stays, for phones in the middle of fetching it; older ones go.
  const old = folders().map((f) => ({ f, t: statSync(join(dir, f)).mtimeMs })).sort((a, b) => b.t - a.t).slice(3);
  for (const { f } of old) if (f !== id) try { rmSync(join(dir, f), { recursive: true, force: true }); } catch {} // a file of it is being read: the next time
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
    if (r.status !== 0) { rmSync(tmp, { recursive: true, force: true }); console.error(`${r.stdout || ''}${r.stderr || ''}${r.error || ''}`.slice(-2500)); process.exit(1); }
  }
  delete config._internal; delete config.hooks;
  const dir = join(data, 'app-updates', runtime), first = !existsSync(join(dir, 'current.json')) && process.env.UPDATE_FIRST !== 'now';
  const code = first ? new Date((spawnSync('git', ['log', '-1', '--format=%cI'], { cwd: ROOT, encoding: 'utf8' }).stdout || '').trim()) : null;
  const update = manifestOf(out, { runtime, base, config, date: code && !isNaN(code) ? code : undefined }), fresh = keep(dir, update);
  if (tmp) try { rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} // the update is made; what Windows still holds of this may stay
  console.log(`${fresh ? 'The phone app has a new update' : 'The phone app already has this update'}: ${String(json(join(dir, 'current.json'))?.id).slice(0, 8)}, ${update.files.size} files, ${(([...update.files.values()].reduce((n, b) => n + b.length, 0)) / 1048576).toFixed(1)} MB`);
}
