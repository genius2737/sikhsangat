#!/usr/bin/env node
// Adds the starter official links (SikhNet Play, SikhLive.com and the Amritvela Trust recordings) from src/data/seed/<list>.json to the dashboard's own
// lists (DATA_DIR/<list>.json). A new server copies them by itself on first start; this is for a server that already ran.
//
//   npm run seed:links            (all the lists, one per folder)
//   node backend/scripts/seed-links.js katha_links [--dry]
//
// Safe to run any number of times (mergeSeed in backend/listenseed.js): rows the owner edited, hid or deleted are never
// changed or brought back, a link or name the list already has is not added again, and untouched starter rows are
// refreshed. What it wrote is remembered in DATA_DIR/<list>-seed.json.
const fs = require('fs');
const path = require('path');
const { mergeSeed } = require('../listenseed');
const { NAMES, nameKeyOf, problems } = require('../officiallinks');
const { moveStoredLinks } = require('../linksmove');

const DRY = process.argv.includes('--dry');
const ASKED = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw new Error(`${f} is not valid JSON: ${e.message}`); } };
const writeJson = (f, v) => { fs.writeFileSync(f + '.tmp', JSON.stringify(v, null, 2)); fs.renameSync(f + '.tmp', f); };

function seedOne(list) {
  const seed = readJson(path.join(__dirname, '..', '..', 'src', 'data', 'seed', `${list}.json`), null);
  if (!Array.isArray(seed)) throw new Error(`src/data/seed/${list}.json must be a list`);
  const bad = problems(seed, list);
  if (bad.length) throw new Error(`The starter list ${list} has problems:\n${bad.join('\n')}`);
  const FILE = path.join(DATA_DIR, `${list}.json`), APPLIED = path.join(DATA_DIR, `${list}-seed.json`);
  const stored = readJson(FILE, []);
  if (!Array.isArray(stored)) throw new Error(`${FILE} must be a list`);
  const r = mergeSeed(stored, seed, readJson(APPLIED, { applied: {} }).applied, { nameKey: nameKeyOf(list) });
  console.log(`${list}: ${r.added} added, ${r.updated} refreshed, ${r.removed} taken out, ${r.kept} kept as the owner left them; ${r.rows.length} stored.`);
  if (DRY) return false;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const changed = r.added || r.updated || r.removed || !fs.existsSync(FILE);
  if (changed) writeJson(FILE, r.rows);
  writeJson(APPLIED, { applied: r.applied, updatedAt: new Date().toISOString() });
  return changed;
}

try {
  // Rows stored before the media folders were split move to their own folder lists first (backend/linksmove.js).
  if (!DRY && fs.existsSync(DATA_DIR)) {
    const m = moveStoredLinks(DATA_DIR, path.join(__dirname, '..', '..', 'src', 'data', 'seed'));
    if (m.changed) console.log(`Moved to their folders: ${JSON.stringify(m.moved)}; placed in a section: ${JSON.stringify(m.placed)}`);
  }
  const lists = ASKED.length ? ASKED : NAMES;
  for (const l of lists) if (!NAMES.includes(l)) throw new Error(`Unknown list ${l}. Lists: ${NAMES.join(', ')}`);
  let changed = false;
  for (const l of lists) changed = seedOne(l) || changed;
  if (changed) fs.writeFileSync(path.join(DATA_DIR, 'version.json'), JSON.stringify({ version: Date.now() }));
  if (DRY) console.log('Dry run: nothing written.');
} catch (e) { console.error(e.message); process.exit(1); }
