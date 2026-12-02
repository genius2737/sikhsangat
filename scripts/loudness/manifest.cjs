#!/usr/bin/env node
// The even-volume run's list: one item per Library recording, for the PowerShell workflow runner
// (scripts/workflow/workflow.ps1 -Manifest). Every approved track is measured; every other one is listed as skipped with
// its reason, so the counts always add up to the whole Library.
//
//   node scripts/loudness/manifest.cjs --data <DATA_DIR> --results <folder> --out <manifest.json> [--limit N] [--ids a,b]
//
// The commands name the measuring script only; no credentials. Nothing in the data folder is changed.
const fs = require('fs');
const path = require('path');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve(__dirname, '..', '..');
const DATA = arg('--data', 'C:\\Users\\Welcome\\sangat-saathi-work\\data\\backend');
const RESULTS = arg('--results', '');
const OUT = arg('--out', '');
const LIMIT = Number(arg('--limit', '0')) || 0;
const IDS = arg('--ids', '') ? new Set(arg('--ids', '').split(',')) : null;
if (!OUT || !RESULTS) { console.error('--out <manifest.json> and --results <folder> are required'); process.exit(2); }

function build(tracks) {
  const items = [];
  let measured = 0;
  for (const t of tracks) {
    if (IDS && !IDS.has(t.id)) continue;
    const base = { id: `loud:${t.id}`, title: `${t.heading} | ${t.artist || 'artist not known'} | ${t.title}`, kind: 'track' };
    if (!t.approved) { items.push({ ...base, cmd: '', skip: 'not approved: not played in the app' }); continue; }
    if (!/^https:\/\//.test(t.url || '')) { items.push({ ...base, cmd: '', skip: 'no https link' }); continue; }
    if (LIMIT && measured >= LIMIT) continue;
    measured++;
    items.push({ ...base, cmd: `node scripts/loudness/measure.cjs --data "${DATA}" --id ${t.id} --results "${RESULTS}"`, timeoutSec: 1200, outcome: 'json.result' });
  }
  return items;
}

if (require.main === module) {
  const tracks = JSON.parse(fs.readFileSync(path.join(DATA, 'library.json'), 'utf8')).tracks || [];
  const items = build(tracks);
  fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify({ builtAt: new Date().toISOString(), root: ROOT, data: DATA, items }, null, 1));
  const c = (f) => items.filter(f).length;
  console.log(`loudness manifest: ${items.length} items, ${c((i) => !i.skip)} to measure, ${c((i) => i.skip)} skipped -> ${OUT}`);
}
module.exports = { build };
