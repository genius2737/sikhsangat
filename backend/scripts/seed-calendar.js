#!/usr/bin/env node
// Adds the Sikh calendar from src/data/seed/events.json to the dashboard's own list (DATA_DIR/events.json).
//
//   npm run seed:calendar            (from the repo root; or: node backend/scripts/seed-calendar.js [--dry])
//
// Safe to run any number of times, with the server running or stopped (see backend/calendar.js):
//   - rows the owner edited or deleted in the dashboard are never changed or brought back;
//   - rows the seed added before and nobody touched are refreshed when the seed file has a newer version;
//   - the three placeholder rows of the first release are removed only if they are exactly as shipped.
// What it wrote is remembered in DATA_DIR/events-seed.json. To add a new year: npm run calendar:generate -- 2028,
// then run this script.
const fs = require('fs');
const path = require('path');
const { mergeSeed } = require('../calendar');

const SEED = path.join(__dirname, '..', '..', 'src', 'data', 'seed', 'events.json');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const FILE = path.join(DATA_DIR, 'events.json');
const APPLIED = path.join(DATA_DIR, 'events-seed.json');
const DRY = process.argv.includes('--dry');

const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw new Error(`${f} is not valid JSON: ${e.message}`); } };
const writeJson = (f, v) => { fs.writeFileSync(f + '.tmp', JSON.stringify(v, null, 2)); fs.renameSync(f + '.tmp', f); };

function run() {
  const seed = readJson(SEED, null);
  if (!Array.isArray(seed)) throw new Error(`${SEED} must be a list`);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const stored = readJson(FILE, []);
  if (!Array.isArray(stored)) throw new Error(`${FILE} must be a list`);
  const before = readJson(APPLIED, { applied: {} });
  const r = mergeSeed(stored, seed, before.applied);
  console.log(`${r.added} events added, ${r.updated} refreshed, ${r.removed} old placeholders removed, ${r.kept} kept as the owner left them; ${r.rows.length} events stored.`);
  if (DRY) { console.log('Dry run: nothing written.'); return; }
  if (r.added || r.updated || r.removed || !fs.existsSync(FILE)) {
    writeJson(FILE, r.rows);
    fs.writeFileSync(path.join(DATA_DIR, 'version.json'), JSON.stringify({ version: Date.now() }));
  }
  writeJson(APPLIED, { applied: r.applied, updatedAt: new Date().toISOString() });
}

try { run(); } catch (e) { console.error(e.message); process.exit(1); }
