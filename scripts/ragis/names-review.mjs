// Two review CSVs for the owner (feat_clean_names): every merge (old spelling -> canonical) and the names we were unsure about.
// Reads only; no source file or track is changed. Safe to run twice (it overwrites its own two CSVs and writes a log line).
// Run (the backend running, with the Library on):
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/ragis/names-review.mjs --api http://127.0.0.1:4000 --out docs/ragi-names
import fs from 'node:fs';
import { reviewRows } from '../../src/raginame/logic.ts';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const API = arg('--api', 'http://127.0.0.1:4000').replace(/\/$/, '');
const OUT = arg('--out', 'docs/ragi-names');
const get = async (p) => { const r = await fetch(`${API}/api/library/${p}`); if (!r.ok) throw new Error(`${p}: HTTP ${r.status}`); return r.json(); };
const csv = (rows, cols) => [cols.join(','), ...rows.map((r) => cols.map((c) => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n') + '\n';

const items = [];
for (const h of (await get('headings')).headings) {
  const raw = await get(`artists?heading=${encodeURIComponent(h.name)}`);
  for (const a of raw.artists) items.push({ name: a.name || '', gurmukhi: a.gurmukhi, count: a.count });
}
const { merges, unsure } = reviewRows(items);
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(`${OUT}/merges.csv`, csv(merges, ['from', 'to', 'count', 'why']));
fs.writeFileSync(`${OUT}/unsure.csv`, csv(unsure, ['name', 'count', 'reason', 'other']));
console.log(`${items.length} artist names read; ${merges.length} merges, ${unsure.length} unsure. Written to ${OUT}/merges.csv and unsure.csv`);
