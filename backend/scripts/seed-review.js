#!/usr/bin/env node
// Adds the starter rows of the sections waiting for review (owner request v4, part 2; backend/review.js) to the
// dashboard's own lists (DATA_DIR/<list>.json). A new server copies new lists by itself on first start; this is for a
// server that already ran, and for the preview copy of the data.
//
//   npm run seed:review            (sakhis, historic_gurdwaras, personalities, sikh_terms, about_sikhism)
//   node backend/scripts/seed-review.js sakhis [--dry]
//
// Safe to run any number of times:
//   - a starter row whose id the list does not have is added, unless this script added it once and the owner deleted it;
//   - a row the list already has is never changed, except that an EMPTY Punjabi, Hindi or sources field is filled from
//     the starter row (the owner's own text always wins);
//   - what it added is remembered in DATA_DIR/<list>-seed.json.
// The rows stay hidden from public users until their switch is set to on in the dashboard (backend/review.js).
const fs = require('fs');
const path = require('path');
const { SAKHI_LANG_FIELDS } = require('../review');

const LISTS = ['sakhis', 'historic_gurdwaras', 'personalities', 'sikh_terms', 'about_sikhism', 'guru_facts', 'pictures', 'questions', 'journeys', 'topics'];
const FILL = { sakhis: [...SAKHI_LANG_FIELDS, 'sources'] };
const DRY = process.argv.includes('--dry');
const ASKED = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw new Error(`${f} is not valid JSON: ${e.message}`); } };
const writeJson = (f, v) => { fs.writeFileSync(f + '.tmp', JSON.stringify(v, null, 2)); fs.renameSync(f + '.tmp', f); };
const empty = (v) => v == null || String(v).trim() === '';

// Pure: the merged rows and counts. stored and seed are lists; applied is { id: true } from earlier runs.
function mergeReview(stored, seed, applied = {}, fill = []) {
  const rows = (Array.isArray(stored) ? stored : []).map((r) => ({ ...r }));
  const done = { ...applied };
  let added = 0, filled = 0, kept = 0;
  for (const row of Array.isArray(seed) ? seed : []) {
    if (!row || !row.id) continue;
    const at = rows.findIndex((r) => r && r.id === row.id);
    if (at < 0) {
      if (done[row.id]) { kept++; continue; } // added once, deleted by the owner since
      rows.push({ ...row }); done[row.id] = true; added++;
      continue;
    }
    let n = 0;
    for (const k of fill) if (empty(rows[at][k]) && !empty(row[k])) { rows[at][k] = row[k]; n++; }
    if (n) filled++; else kept++;
    done[row.id] = true;
  }
  return { rows, added, filled, kept, applied: done };
}

function seedOne(list) {
  const seed = readJson(path.join(__dirname, '..', '..', 'src', 'data', 'seed', `${list}.json`), null);
  if (!Array.isArray(seed)) throw new Error(`src/data/seed/${list}.json must be a list`);
  const FILE = path.join(DATA_DIR, `${list}.json`), APPLIED = path.join(DATA_DIR, `${list}-seed.json`);
  const r = mergeReview(readJson(FILE, []), seed, readJson(APPLIED, { applied: {} }).applied, FILL[list] || []);
  console.log(`${list}: ${r.added} added, ${r.filled} given their Punjabi / Hindi text, ${r.kept} kept as they were; ${r.rows.length} stored.`);
  if (DRY) return;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (r.added || r.filled || !fs.existsSync(FILE)) {
    writeJson(FILE, r.rows);
    writeJson(path.join(DATA_DIR, 'version.json'), { version: Date.now() });
  }
  writeJson(APPLIED, { applied: r.applied, updatedAt: new Date().toISOString() });
}

if (require.main === module) {
  const lists = ASKED.length ? ASKED : LISTS;
  for (const l of lists) if (!LISTS.includes(l)) { console.error(`Unknown list ${l}. Lists: ${LISTS.join(', ')}`); process.exit(1); }
  for (const l of lists) seedOne(l);
  console.log(DRY ? 'Dry run: nothing written.' : `Done. Data folder: ${DATA_DIR}`);
}
module.exports = { mergeReview, LISTS };
