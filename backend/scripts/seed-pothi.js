#!/usr/bin/env node
// Fills the Kirtan Pothi (DATA_DIR/pothi.json) from the Library and the kirtan sync results (backend/pothiseed.js).
//
//   npm run seed:pothi                       (from the repo root; or: node backend/scripts/seed-pothi.js)
//   npm run seed:pothi -- --dry              count only, write nothing
//   npm run seed:pothi -- --kirtan <folder>  the kirtan batch folder (default: KIRTAN_DIR, else C:\SGGS_Work\wordsync\kirtan)
//
// Safe to run any number of times, with the server running or stopped (backend/pothi.js mergeSeed):
//   - only tracks graded A or B by the kirtan sync are attached, and only to Shabads the owner has not touched;
//   - everything else (grade C, title matches) waits as "suggested, needs review" in the dashboard;
//   - a track it offered once is never offered again for that Shabad, so one the owner removed or rejected stays out;
//   - nothing the owner made or edited is changed or removed.
// Text only: Shabad ids and track ids. No audio is downloaded, stored or proxied.
const fs = require('fs');
const path = require('path');
const P = require('../pothi');
const S = require('../pothiseed');
const { parseCsv } = require('../library');

const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const KIRTAN_DIR = opt('--kirtan') || process.env.KIRTAN_DIR || 'C:\\SGGS_Work\\wordsync\\kirtan';
const FILE = path.join(DATA_DIR, 'pothi.json');

const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw new Error(`${f} is not valid JSON: ${e.message}`); } };
const writeJson = (f, v) => { fs.writeFileSync(f + '.tmp', JSON.stringify(v, null, 2)); fs.renameSync(f + '.tmp', f); };

// The Gurmukhi helpers of the kirtan sync (romanizer and heading rule), from the repo's scripts folder.
function gurmukhiHelpers() {
  try {
    const K = require('../../scripts/kirtan-sync/kirtan-lines.cjs');
    const R = require('../../scripts/kirtan-sync/romanize.cjs');
    return { roman: (gur) => K.wordsOf(gur).filter((w) => !K.isSilentWord(w)).map(R.romanize).filter(Boolean).join(' '), isHeading: K.isHeading };
  } catch { return null; }
}

function run() {
  const lib = readJson(path.join(DATA_DIR, 'library.json'), null);
  if (!lib || !Array.isArray(lib.tracks)) throw new Error(`No Library in ${DATA_DIR} (library.json). Import the Library first.`);
  const wsDir = path.join(DATA_DIR, 'wordsync');
  const kirtanFiles = [];
  if (fs.existsSync(wsDir)) {
    for (const f of fs.readdirSync(wsDir)) {
      const m = /^([0-9a-f]{12})\.json$/.exec(f); if (!m) continue;
      const raw = readJson(path.join(wsDir, f), null);
      if (raw && raw.kind === 'kirtan') kirtanFiles.push({ id: m[1], raw });
    }
  }
  const catFile = path.join(KIRTAN_DIR, 'catalog.csv');
  const catalog = fs.existsSync(catFile) ? parseCsv(fs.readFileSync(catFile, 'utf8')) : [];
  const idxFile = path.join(KIRTAN_DIR, 'sggs-lines.json');
  const text = gurmukhiHelpers();
  const lines = text && fs.existsSync(idxFile) ? (readJson(idxFile, {}).lines || null) : null;

  console.log(`Library: ${lib.tracks.length} tracks. Kirtan timing files on the server: ${kirtanFiles.length}. Kirtan catalog: ${catalog.length ? `${catalog.length} rows (${catFile})` : 'not found'}. SGGS line index: ${lines ? `${lines.length} lines` : 'not found, so no title matching'}.`);
  const { proposals, counts } = S.buildProposals({ tracks: lib.tracks, kirtanFiles, catalog, lines, text });
  console.log(`Found: ${counts.kirtanFiles} tracks from timing files, ${counts.catalog} from the catalog, ${counts.title} by title. ${counts.confident} confident links, ${counts.review} to review.${counts.badFiles ? ` ${counts.badFiles} timing files did not pass the check and were left out.` : ''}`);

  const before = P.cleanLinks(readJson(FILE, {}));
  const { links, attached, suggested, skipped } = P.mergeSeed(before, proposals);
  const listed = Object.values(links.shabads).filter((e) => e.tracks.length || e.suggested.length).length;
  console.log(`${attached} tracks attached, ${suggested} suggestions added for review, ${skipped} already there or offered before. ${listed} Shabads in the Pothi.`);
  if (DRY) { console.log('Dry run: nothing written.'); return; }
  if (attached || suggested) { fs.mkdirSync(DATA_DIR, { recursive: true }); writeJson(FILE, links); console.log(`Written: ${FILE}`); }
  else console.log('Nothing new: pothi.json not changed.');
}

try { run(); } catch (e) { console.error(e.message); process.exit(1); }
