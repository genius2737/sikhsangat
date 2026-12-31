// The phone's own part of the app: what an update cannot change. When any of it changes, the runtime version in app.json is raised (n1,
// n2, ...) and a new APK is needed; else an older APK would be given pages that ask for something it does not have, and would close.
// Run: node scripts/updates/native.mjs --write   after raising it. Test: scripts/updates/updates.test.mjs.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), KEPT = join(ROOT, 'scripts/updates/native.json');
const walk = (d) => (existsSync(d) ? readdirSync(d).sort().flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)])) : []);
export function native() {
  const app = JSON.parse(readFileSync(join(ROOT, 'app.json'), 'utf8')).expo, runtime = app.runtimeVersion;
  // What only says which app it is, or is read by the pages, is no change of the phone's part.
  for (const k of ['version', 'runtimeVersion', 'web', 'extra', 'name', 'slug', 'ios', 'experiments']) delete app[k];
  delete app.android.versionCode;
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')), deps = Object.keys(pkg.dependencies).sort();
  if (pkg.expo?.autolinking) app.autolinking = pkg.expo.autolinking; // which packages are compiled from their source
  const lock = JSON.parse(readFileSync(join(ROOT, 'package-lock.json'), 'utf8')).packages;
  const parts = { app: JSON.stringify(app), code: ['modules', 'plugins'].flatMap((d) => walk(join(ROOT, d))).map((f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n')).join('\n'), packages: deps.filter((d) => existsSync(join(ROOT, 'node_modules', d, 'android'))).map((d) => `${d}@${lock[`node_modules/${d}`]?.version}`).join('\n') };
  return { runtime, ...Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, createHash('sha256').update(v).digest('hex').slice(0, 16)])) };
}
export const kept = () => JSON.parse(readFileSync(KEPT, 'utf8'));
if (process.argv.includes('--write')) { writeFileSync(KEPT, JSON.stringify(native(), null, 1) + '\n'); console.log(native()); }
