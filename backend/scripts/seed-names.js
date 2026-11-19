#!/usr/bin/env node
// Adds the starter baby names from src/data/seed/names.json to the dashboard's own list (DATA_DIR/names.json).
//
//   npm run seed:names            (from the repo root; or: node backend/scripts/seed-names.js [--dry])
//
// Safe to run any number of times, with the server running or stopped:
//   - Only names the stored list does not have are added (same id, same Gurmukhi spelling or same roman spelling
//     counts as having it). Stored names are never changed, reordered or deleted, so dashboard edits are kept.
//   - Each name it adds is remembered in DATA_DIR/names-seed.json, so a name the owner deletes later is not added back.
//   - The first 70 names (the rows without a "review" field) were copied to every server when it first started, so they
//     are never offered again: one the owner deleted stays deleted.
// New names arrive marked "needs review" until a Punjabi speaker checks them in the dashboard.
const fs = require('fs');
const path = require('path');
const { mergeSeed, problems } = require('../names');

const SEED = path.join(__dirname, '..', '..', 'src', 'data', 'seed', 'names.json');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const FILE = path.join(DATA_DIR, 'names.json');
const APPLIED = path.join(DATA_DIR, 'names-seed.json');
const DRY = process.argv.includes('--dry');

const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw new Error(`${f} is not valid JSON: ${e.message}`); } };
const writeJson = (f, v) => { fs.writeFileSync(f + '.tmp', JSON.stringify(v, null, 2)); fs.renameSync(f + '.tmp', f); };

function run() {
  const seed = readJson(SEED, null);
  if (!Array.isArray(seed)) throw new Error(`${SEED} must be a list`);
  const bad = problems(seed);
  if (bad.length) throw new Error(`The seed file has problems:\n${bad.join('\n')}`);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  // No stored list yet: the server would copy the whole seed on first start, so do the same.
  const fresh = !fs.existsSync(FILE);
  const stored = fresh ? [] : readJson(FILE, []);
  if (!Array.isArray(stored)) throw new Error(`${FILE} must be a list`);
  const offered = fresh ? seed : seed.filter((r) => r && r.review);
  const before = readJson(APPLIED, { applied: [] });
  const { rows, added, skipped, applied } = mergeSeed(stored, offered, before.applied);
  console.log(`${added} names added, ${skipped} already there or added before; ${rows.length} names stored.`);
  if (DRY) { console.log('Dry run: nothing written.'); return; }
  if (added) {
    writeJson(FILE, rows);
    fs.writeFileSync(path.join(DATA_DIR, 'version.json'), JSON.stringify({ version: Date.now() }));
  }
  writeJson(APPLIED, { applied: applied.sort(), updatedAt: new Date().toISOString() });
}

try { run(); } catch (e) { console.error(e.message); process.exit(1); }
