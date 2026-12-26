// Possible ragi spelling variants, for the owner to check (the app never merges them): per Library heading, every pair
// of artist names that are the same without honorifics (Bhai, Ji, Sahib...) or one or two letters apart, and how many
// names would merge for certain (same letters after case, spaces and punctuation). Rules: src/listen/ragi.ts.
// Run (the backend running, with the Library on):
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/ragis/variants.mjs --api http://127.0.0.1:4000 [--out docs/RAGI-VARIANTS.md]
import fs from 'node:fs';
import { doubtfulPairs, ragiList, sameName } from '../../src/listen/ragi.ts';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const API = arg('--api', 'http://127.0.0.1:4000').replace(/\/$/, '');
const OUT = arg('--out', '');
const get = async (p) => { const r = await fetch(`${API}/api/library/${p}`); if (!r.ok) throw new Error(`${p}: HTTP ${r.status}`); return r.json(); };

const lines = ['# Ragi names: possible spelling variants', '', `Made by \`scripts/ragis/variants.mjs\` on ${new Date().toISOString().slice(0, 10)}. The app merges names only when certain`,
  '(the same letters after case, spaces and punctuation). The pairs below are **not** merged: the owner decides. To merge a', 'pair, set the same artist name for those tracks in the dashboard (Library).', ''];
let total = 0;
for (const h of (await get('headings')).headings) {
  const raw = await get(`artists?heading=${encodeURIComponent(h.name)}`);
  const named = raw.artists.filter((a) => a.name);
  const merged = named.length - ragiList(raw).length;
  const pairs = doubtfulPairs(ragiList(raw));
  total += pairs.length;
  lines.push(`## ${h.name}`, '', `${named.length} named ragis (${raw.artists.length - named.length ? 'plus Unknown artist, left out of Next Ragi' : 'no Unknown artist'}); merged for certain: ${merged}; possible variants: ${pairs.length}.`, '');
  for (const [a, b, why] of pairs) lines.push(`- ${a.name} (${a.count}) / ${b.name} (${b.count}): ${why}${sameName(a.name, b.name) ? ' (merged)' : ''}`);
  if (pairs.length) lines.push('');
}
lines.push(`Total possible variants: ${total}.`, '');
// What was looked up by hand stays below the lists when they are made again.
const HAND = '## Looked up by hand';
const before = OUT && fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
const at = before.indexOf(HAND);
const text = lines.join('\n') + (at < 0 ? '' : '\n' + before.slice(at));
if (OUT) fs.writeFileSync(OUT, text);
console.log(text);
