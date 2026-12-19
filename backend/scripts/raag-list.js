#!/usr/bin/env node
// The raag list for the Kirtan library (backend/kirtanraags.js): works out the raga of the Library's kirtan tracks from
// their Shabad's place in Sri Guru Granth Sahib, writes a list for the owner to check, and (with --apply) the file the
// server reads when feat_kirtan_raag_list is on. Text only: no audio is read, downloaded or changed.
//
//   npm run raag:list -- [--data <DATA_DIR>] [--kirtan <folder>] [--out <folder>] [--use-medium] [--apply]
//   npm run raag:list -- --reviewed <edited list.csv> [--data <DATA_DIR>]   (writes kirtan-raags.json from the Use column)
//
//   --data     the backend data folder with library.json, pothi.json and wordsync\ (default: DATA_DIR, else backend/data)
//   --kirtan   the kirtan batch folder with sggs-lines.json and catalog.csv (default: KIRTAN_DIR, else <data>\..\kirtan).
//              Without sggs-lines.json there is no title matching; build it once with
//              node scripts/kirtan-sync/kirtan-sync.cjs index (KIRTAN_WORK set to the folder above it).
//   --out      where raag-list-<date>.csv and raag-list-<date>.txt go (default: <data>\raag-list)
//   --use-medium   Use = yes for medium rows too (default: high only)
//   --apply    also write <data>\kirtan-raags.json from the rows with Use = yes
// Never writes anywhere else. Safe to run again: each run writes new dated files and replaces kirtan-raags.json only
// with --apply or --reviewed.
const fs = require('fs');
const path = require('path');
const KR = require('../kirtanraags');
const { parseCsv } = require('../library');
const { checkKirtanLines, servable } = require('../kirtanlines');

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const has = (name) => args.includes(name);
// Paths typed by the owner are taken from the folder he ran the command in (npm run moves to the repo folder).
const HERE = process.env.INIT_CWD || process.cwd();
const fromHere = (p) => path.resolve(HERE, p);
const DATA_DIR = fromHere(opt('--data') || process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
const KIRTAN_DIR = fromHere(opt('--kirtan') || process.env.KIRTAN_DIR || path.join(DATA_DIR, '..', 'kirtan'));
const OUT = fromHere(opt('--out') || path.join(DATA_DIR, 'raag-list'));
const FILE = path.join(DATA_DIR, 'kirtan-raags.json');

const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw new Error(`${f} is not valid JSON: ${e.message}`); } };
const writeFile = (f, text) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.tmp', text); fs.renameSync(f + '.tmp', f); };

function gurmukhiHelpers() {
  try {
    const K = require('../../scripts/kirtan-sync/kirtan-lines.cjs');
    const R = require('../../scripts/kirtan-sync/romanize.cjs');
    return { roman: (gur) => K.wordsOf(gur).filter((w) => !K.isSilentWord(w)).map(R.romanize).filter(Boolean).join(' '), isHeading: K.isHeading };
  } catch { return null; }
}

// The deployed kirtan timing files: [{ id, shabads, grade, servable }].
function kirtanFiles() {
  const dir = path.join(DATA_DIR, 'wordsync');
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir)) {
    const m = /^([0-9a-f]{12})\.json$/.exec(f); if (!m) continue;
    const raw = readJson(path.join(dir, f), null);
    if (!raw || raw.kind !== 'kirtan') continue;
    let k; try { k = checkKirtanLines(raw, m[1]); } catch { continue; }
    const shabads = [...new Set(k.lines.map((l) => l.shabad).filter(Number.isInteger))];
    const ids = shabads.length ? shabads : KR.shabadIdsIn(/\[BaniDB shabad (\d+)\]/.exec(k.bani_or_shabad || '')?.[1]);
    const ang = Number(/Ang\s+(\d+)/.exec(k.bani_or_shabad || '')?.[1]) || null;
    if (ids.length) out.push({ id: m[1], shabads: ids, grade: k.grade, servable: !!servable(k), ang });
  }
  return out;
}

function fromReviewed(csvFile) {
  const rows = parseCsv(fs.readFileSync(csvFile, 'utf8'));
  const file = KR.toFile(rows);
  writeFile(FILE, JSON.stringify(file, null, 1));
  console.log(`Read ${rows.length} rows from ${csvFile}. ${file.count} tracks with Use = yes written to ${FILE}.`);
  if (file.rejected) console.log(`${file.rejected} rows with Use = yes were left out: their track id or raga is not valid (a track id must be t- and 12 letters or digits, as the list gave it).`);
}

function run() {
  if (opt('--reviewed')) return fromReviewed(fromHere(opt('--reviewed')));
  const lib = readJson(path.join(DATA_DIR, 'library.json'), null);
  if (!lib || !Array.isArray(lib.tracks)) throw new Error(`No Library in ${DATA_DIR} (library.json). Pass --data with the backend data folder.`);
  const text = gurmukhiHelpers();
  const idx = path.join(KIRTAN_DIR, 'sggs-lines.json');
  const lines = text && fs.existsSync(idx) ? readJson(idx, {}).lines || null : null;
  const catFile = path.join(KIRTAN_DIR, 'catalog.csv');
  const catalog = fs.existsSync(catFile) ? parseCsv(fs.readFileSync(catFile, 'utf8')) : [];
  const pothiLinks = readJson(path.join(DATA_DIR, 'pothi.json'), null);
  const files = kirtanFiles();

  const { rows, counts } = KR.buildList({ tracks: lib.tracks, kirtanFiles: files, catalog, pothiLinks, lines, text });
  if (has('--use-medium')) for (const r of rows) if (r.level === 'medium' && r.raga) r.use = 'yes';
  // Placed rows first (by raga in SGGS order), then the rest.
  const order = new Map(require('../kirtanlibrary').RAGAS.map((r) => [r.id, r.n]));
  rows.sort((a, b) => (order.get(a.raga) || 99) - (order.get(b.raga) || 99) || String(a.ang).localeCompare(String(b.ang), undefined, { numeric: true }) || a.title.localeCompare(b.title));

  const day = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '').replace(/^(\d{8})/, '$1-');
  const csv = path.join(OUT, `raag-list-${day}.csv`);
  writeFile(csv, KR.toCsv(rows));
  const placed = counts.high + counts.medium;
  const summary = [
    `Raag list for the Kirtan library, ${new Date().toISOString()}`,
    `Data: ${DATA_DIR}`,
    `Kirtan tracks: ${counts.tracks}. Timing files: ${files.length}. Catalog rows: ${catalog.length || 'not found'} (${catFile}). SGGS line index: ${lines ? `${lines.length} lines` : !text ? 'not read: the Gurmukhi helpers in scripts/kirtan-sync are missing, so no title matching and no catalog rows' : `not found (${idx}), so no title matching and no catalog rows (their Ang comes from the index)`}.`,
    `Raag found: ${placed} (high ${counts.high}, medium ${counts.medium}). Already placed by the app before this list: ${counts.already}. New: high ${counts.newHigh}, medium ${counts.newMedium}.`,
    `Left out: ${counts.disagree} where two ways disagree, ${counts.outside} where the Shabad is outside the 31 raag sections, ${counts.common} with a line too common to tell, ${counts.none} with no match.`,
    `Ways used: ${Object.entries(counts.by).map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}.`,
    `List: ${csv}. Use = ${has('--use-medium') ? 'yes for high and medium' : 'yes for high only'}.`,
  ];
  if (has('--apply')) {
    const file = KR.toFile(rows);
    writeFile(FILE, JSON.stringify(file, null, 1));
    summary.push(`Written: ${FILE} (${file.count} tracks). The app uses it only while feat_kirtan_raag_list is on.`);
  } else summary.push('kirtan-raags.json not changed (add --apply, or --reviewed <list.csv> after editing the Use column).');
  writeFile(path.join(OUT, `raag-list-${day}.txt`), summary.join('\r\n') + '\r\n');
  console.log(summary.join('\n'));
}

try { run(); } catch (e) { console.error(e.message); process.exit(1); }
