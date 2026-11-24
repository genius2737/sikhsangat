#!/usr/bin/env node
// Adds the starter Radio stations or Kirtan library rows from src/data/seed/<list>.json to the dashboard's own list
// (DATA_DIR/<list>.json).
//
//   npm run seed:radio     npm run seed:kirtan     (or: node backend/scripts/seed-listen.js radio|kirtan [--dry])
//
// Safe to run any number of times, with the server running or stopped (see mergeSeed in backend/listenseed.js):
//   - rows the owner edited, hid, reordered or deleted in the dashboard are never changed or brought back;
//   - a starter row whose link or name the dashboard already has is not added again (no duplicates);
//   - rows the seed added before and nobody touched are refreshed when the starter list changed, and taken out when
//     they left it (the live feeds that moved from the Kirtan library to Radio stations; an edited one stays, with a warning).
// What it wrote is remembered in DATA_DIR/<list>-seed.json.
const fs = require('fs');
const path = require('path');
const { mergeSeed, problems } = require('../listenseed');
const { isLiveFeed } = require('../kirtanlibrary');

const LIST = process.argv[2];
const DRY = process.argv.includes('--dry');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');

const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw new Error(`${f} is not valid JSON: ${e.message}`); } };
const writeJson = (f, v) => { fs.writeFileSync(f + '.tmp', JSON.stringify(v, null, 2)); fs.renameSync(f + '.tmp', f); };

function run() {
  if (!['radio', 'kirtan'].includes(LIST)) throw new Error('Say which list: node backend/scripts/seed-listen.js radio|kirtan [--dry]');
  const SEED = path.join(__dirname, '..', '..', 'src', 'data', 'seed', `${LIST}.json`);
  const FILE = path.join(DATA_DIR, `${LIST}.json`);
  const APPLIED = path.join(DATA_DIR, `${LIST}-seed.json`);
  const seed = readJson(SEED, null);
  if (!Array.isArray(seed)) throw new Error(`${SEED} must be a list`);
  const bad = problems(seed, LIST);
  if (bad.length) throw new Error(`The starter list has problems:\n${bad.join('\n')}`);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const stored = readJson(FILE, []);
  if (!Array.isArray(stored)) throw new Error(`${FILE} must be a list`);
  const before = readJson(APPLIED, { applied: {} });
  const r = mergeSeed(stored, seed, before.applied);
  console.log(`${LIST}: ${r.added} added, ${r.updated} refreshed, ${r.removed} taken out (no longer a starter row, never edited), ${r.kept} kept as the owner left them; ${r.rows.length} stored.`);
  if (LIST === 'kirtan') {
    const live = r.rows.filter(isLiveFeed);
    if (live.length) console.log(`Warning: ${live.length} live feed${live.length === 1 ? '' : 's'} in the Kirtan library (${live.map((x) => x.title).join('; ')}). The app leaves ${live.length === 1 ? 'it' : 'them'} out: live feeds belong in Radio stations (npm run seed:radio). Delete ${live.length === 1 ? 'it' : 'them'} from the Kirtan library in the dashboard.`);
  }
  if (DRY) { console.log('Dry run: nothing written.'); return; }
  if (r.added || r.updated || r.removed || !fs.existsSync(FILE)) {
    writeJson(FILE, r.rows);
    fs.writeFileSync(path.join(DATA_DIR, 'version.json'), JSON.stringify({ version: Date.now() }));
  }
  writeJson(APPLIED, { applied: r.applied, updatedAt: new Date().toISOString() });
}

try { run(); } catch (e) { console.error(e.message); process.exit(1); }
