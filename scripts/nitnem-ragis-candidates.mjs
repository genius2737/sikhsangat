#!/usr/bin/env node
// Lists, from the SikhNet Play catalogue already in the repo (src/data/seed/sikhnet_play_links.json, read 13 Dec 2026),
// the tracks whose title names one of the Nitnem banis, by reciter. Read-only: it reads the seed and prints. It opens
// no address and downloads nothing.
//   node scripts/nitnem-ragis-candidates.mjs [bani token]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const cat = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'src', 'data', 'seed', 'sikhnet_play_links.json'), 'utf8'));
const flat = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const WORDS = {
  japji: /\b(japji|jap ji|japuji|japjee)\b/,
  jaap: /\b(jaap|jap) sahib\b/,
  svaiye: /\b(tav|tva|twa)\s?prasad\b|\bsavaiye?\b|\bswaiye\b/,
  chaupai: /\b(benti )?(chaupai|choupai|chaupaee|chaupayee|choupaee)\b/,
  anand: /\banand(u)? sahib\b/,
  rehras: /\b(rehras|rehraas|rahiras|rehraas)\b/,
  sohila: /\b(sohila|sohilaa|kirtan sohila)\b/,
  ardas: /\b(ardas|ardaas)\b/,
};
const NOT = /\b(katha|vichar|vyakhya|steek|arth|santhya|lesson|learn|explain|translation|ringtone|ringtones|intro)\b/;
const only = process.argv[2];
for (const [token, re] of Object.entries(WORDS)) {
  if (only && only !== token) continue;
  console.log(`\n## ${token}`);
  const rows = [];
  for (const [title, artist, dur, slug] of cat.tracks) {
    const t = flat(title);
    if (!re.test(t) || NOT.test(t)) continue;
    // Whole readings only: no numbered parts, pauris or Ang-by-Ang tracks, no multi-hour series.
    if (/\b(part|pauri|ang\d+|ang)\b|\d{2}\s*$|\bvol\b/.test(t) || /pinderpal|satpal singh uk|rajinder singh gill/.test(flat(cat.artists[artist] || ''))) continue;
    if (process.argv[3] && !new RegExp(process.argv[3], 'i').test(cat.artists[artist] || '')) continue;
    rows.push(`${cat.artists[artist] || '?'} | ${title} | ${dur} | https://play.sikhnet.com/track/${slug}`);
  }
  rows.sort();
  for (const r of rows.slice(0, 120)) console.log(r);
  console.log(`(${rows.length} tracks)`);
}
