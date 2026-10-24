#!/usr/bin/env node
// Imports the SikhLive.com audio list into DATA_DIR/library.json (text and links only; no audio is downloaded).
//   node scripts/import-library.js <file.csv> [--dry-run]
// CSV columns: Heading, Artist, Album, Title, AudioUrl, SourcePage, Credit, LicenceNote, Approved.
// Every heading is imported switched on except "Sikh Songs" (switch it on in the dashboard, Library page).
// Artist spellings are merged with backend/library-artists.json. Dashboard switches and licence notes live in
// DATA_DIR/library-settings.json and are kept across imports. The running server picks up the new file by itself.
// Never commit the CSV or library.json: backend/data/ and *.csv are ignored by git.
const fs = require('fs');
const path = require('path');
const { parseCsv, cleanRows, makeLibrary } = require('../library');

const REQUIRED = ['Heading', 'Artist', 'Album', 'Title', 'AudioUrl'];

function main(argv) {
  const args = argv.slice(2);
  const i = args.indexOf('--dry-run'); const dryRun = i >= 0; if (dryRun) args.splice(i, 1);
  const csvPath = args[0];
  if (!csvPath || args.length > 1) {
    console.error('Usage: node scripts/import-library.js <file.csv> [--dry-run]');
    return 2;
  }
  const rows = parseCsv(fs.readFileSync(csvPath, 'utf8'));
  const missing = REQUIRED.filter((c) => rows.length && !(c in rows[0]));
  if (!rows.length || missing.length) {
    console.error(rows.length ? `CSV is missing columns: ${missing.join(', ')}` : 'CSV has no rows');
    return 1;
  }
  const { tracks, skipped, merged } = cleanRows(rows);

  console.log(`Read ${rows.length} rows. Kept ${tracks.length} tracks, skipped ${skipped.length}.`);
  const byReason = {};
  for (const s of skipped) (byReason[s.reason] ||= []).push(s.row);
  for (const [reason, lines] of Object.entries(byReason)) console.log(`  skipped ${lines.length}: ${reason} (CSV line${lines.length > 1 ? 's' : ''} ${lines.slice(0, 10).join(', ')}${lines.length > 10 ? ', ...' : ''})`);
  console.log(`Artists: ${new Set(tracks.map((t) => t.artist)).size}. Spellings merged or tidied: ${merged.length}.`);
  for (const [from, to] of merged.filter(([a, b]) => a.toLowerCase() !== b.toLowerCase())) console.log(`  "${from}" -> "${to}"`);
  const headings = {};
  for (const t of tracks) { const h = (headings[t.heading] ||= { n: 0, on: t.approved }); h.n++; }
  for (const [h, { n, on }] of Object.entries(headings)) console.log(`  ${h}: ${n}${on ? '' : ' (off until switched on in the dashboard)'}`);
  if (!tracks.length) { console.error('Nothing to import.'); return 1; }
  if (dryRun) { console.log('Dry run: nothing written.'); return 0; }

  const dataDir = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  const out = path.join(dataDir, 'library.json');
  // Compact JSON: the server reads it, not people.
  fs.writeFileSync(out + '.tmp', JSON.stringify(makeLibrary(tracks)));
  fs.renameSync(out + '.tmp', out);
  console.log(`Wrote ${out} (${(fs.statSync(out).size / 1024).toFixed(0)} KB).`);
  return 0;
}

if (require.main === module) process.exitCode = main(process.argv);
module.exports = { main };
