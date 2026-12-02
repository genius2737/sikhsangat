#!/usr/bin/env node
// Builds the workflow manifest: every check of the app and every Library track, each with a stable id.
//
//   node scripts/workflow/manifest.cjs --out <manifest.json> [--data <DATA_DIR>] [--no-heavy]
//
// Items (run in this order by scripts/workflow/workflow.ps1):
//   check:typecheck, check:backend       - npm run typecheck, npm test (backend)
//   check:<script>                       - every "test:*" script in package.json (smoke and browser ones are heavy)
//   audit:timing, audit:aids             - the whole-collection timing audit and the BaniDB script/meaning check
//   track:<library id>                   - one item per Library track (4,779 now): its timing file audited, or
//                                          skipped with the reason "no timing file" (stated, never hidden)
// The manifest names commands only; it holds no credentials. Nothing in the data folder is changed.
const fs = require('fs');
const path = require('path');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve(__dirname, '..', '..');
const DATA = arg('--data', 'C:\\Users\\Welcome\\sangat-saathi-work\\data\\backend');
const OUT = arg('--out', '');
if (!OUT) { console.error('--out <manifest.json> is required'); process.exit(2); }
const heavyOk = !process.argv.includes('--no-heavy');

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const HEAVY = new Set(['test:smoke', 'test:player-web', 'test:tv-soak', 'test:admin-play', 'test:keyboard', 'test:audio-clean']);
const items = [
  { id: 'check:typecheck', title: 'TypeScript check', kind: 'check', cmd: 'npm run -s typecheck', timeoutSec: 600 },
  { id: 'check:backend', title: 'Backend tests (npm test)', kind: 'check', cmd: 'npm test', timeoutSec: 900 },
];
for (const name of Object.keys(pkg.scripts).filter((s) => s.startsWith('test:')).sort()) {
  const heavy = HEAVY.has(name);
  if (heavy && !heavyOk) continue;
  items.push({ id: `check:${name.slice(5)}`, title: `npm run ${name}`, kind: 'check', cmd: `npm run -s ${name}`, timeoutSec: heavy ? 1800 : 600, heavy });
}
items.push({ id: 'audit:timing', title: 'Timing audit of every timing file', kind: 'audit', cmd: `node scripts/timing-audit/audit.cjs --data "${DATA}"`, timeoutSec: 900 });
items.push({ id: 'audit:aids', title: 'Scripts and meanings for every kirtan karaoke line (BaniDB)', kind: 'audit', cmd: `node scripts/kirtan-sync/check-aids.cjs --data "${DATA}"`, timeoutSec: 3600 });

let tracks = [];
try { tracks = JSON.parse(fs.readFileSync(path.join(DATA, 'library.json'), 'utf8')).tracks || []; } catch (e) { console.error(`No Library at ${DATA}: ${e.message}`); }
const timed = new Set(fs.existsSync(path.join(DATA, 'wordsync')) ? fs.readdirSync(path.join(DATA, 'wordsync')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)) : []);
for (const t of tracks) {
  const base = { id: `track:${t.id}`, title: `${t.heading} | ${t.artist || 'artist not known'} | ${t.title}`, kind: 'track' };
  if (timed.has(t.id)) items.push({ ...base, cmd: `node scripts/timing-audit/audit.cjs --data "${DATA}" --id ${t.id} --json`, timeoutSec: 120, outcome: 'json.result' });
  else items.push({ ...base, cmd: '', skip: t.approved ? 'no timing file' : 'not approved, no timing file' });
}
fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ builtAt: new Date().toISOString(), root: ROOT, data: DATA, items }, null, 1));
const c = (f) => items.filter(f).length;
console.log(`manifest: ${items.length} items (${c((i) => i.kind === 'check')} checks, ${c((i) => i.kind === 'audit')} audits, ${c((i) => i.kind === 'track')} tracks, ${c((i) => i.kind === 'track' && !i.skip)} with timing) -> ${OUT}`);
