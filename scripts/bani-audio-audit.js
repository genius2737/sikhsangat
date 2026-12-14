#!/usr/bin/env node
// Bani audio audit (feat_bani_audio_fix). Read-only: reads library.json, wordsync/ and the owner's attached recordings from a
// data folder and writes two CSV files. It downloads nothing and never opens an audio file.
//   node scripts/bani-audio-audit.js <dataDir> <outDir>
//   bani-audio-audit.csv   every bani: has audio / audio without timing / none, and why
//   bani-needs-recording.csv  the banis with no audio, with places to ask permission (a person writes to them; nothing is fetched)
const fs = require('fs');
const path = require('path');
const { buildIndex, checkLibrary, cleanSettings, checkWords, baniIdOf } = require('../backend/library');
const baniaudio = require('../backend/baniaudio');

const dataDir = path.resolve(process.argv[2] || path.join(__dirname, '..', 'backend', 'data'));
const outDir = path.resolve(process.argv[3] || '.');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')); } catch { return d; } };

// Where the owner can ask for permission. Names only, no download; a granthi or the owner writes the request.
const SOURCES = 'SikhLive.com (existing licence note, ask for the missing bani); SikhNet Play (play.sikhnet.com, ask the reciter or SikhNet); '
  + 'Amritvela Trust (own recordings, ask the trust); a local gurdwara or ragi jatha that records its own paath';

const csv = (rows, cols) => [cols.join(',')].concat(rows.map((r) => cols.map((c) => {
  const v = String(r[c] == null ? '' : r[c]);
  return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}).join(','))).join('\r\n') + '\r\n';

const lib = checkLibrary(readJson('library.json', null));
const index = buildIndex(lib, cleanSettings(readJson('library-settings.json', {})), {});
const all = lib.tracks;
const shownIds = new Set(all.filter((t) => index.track(t.id)).map((t) => t.id));
const timedByBani = new Map();
const wordsDir = path.join(dataDir, 'wordsync');
const hidden = cleanSettings(readJson('library-settings.json', {})).words;
for (const n of fs.existsSync(wordsDir) ? fs.readdirSync(wordsDir) : []) {
  if (!/^[0-9a-f]{12}\.json$/.test(n)) continue;
  const id = n.slice(0, 12);
  if (hidden[id] === false) continue;
  try {
    const w = checkWords(JSON.parse(fs.readFileSync(path.join(wordsDir, n), 'utf8')), id);
    const b = w && baniIdOf(w.bani_or_shabad);
    if (b) timedByBani.set(b, [...(timedByBani.get(b) || []), id]);
  } catch { /* not a word-timing file */ }
}
const banis = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'backend', 'banis-names.json'), 'utf8'));
const owned = baniaudio.cleanOwnedList(readJson('bani-owned-audio.json', []));
const rows = baniaudio.audit({ banis, all, shownIds, timedByBani, owned });

fs.mkdirSync(outDir, { recursive: true });
const A = path.join(outDir, 'bani-audio-audit.csv');
const N = path.join(outDir, 'bani-needs-recording.csv');
fs.writeFileSync(A, csv(rows, ['baniId', 'name', 'gurmukhi', 'status', 'timedTracks', 'approvedTitleMatches', 'attachedApproved', 'unapprovedRows', 'reason']));
const need = rows.filter((r) => r.status === 'none').map((r) => ({ ...r, askFor: 'Permission to link or host one recitation (paath) of this bani', suggestedSources: SOURCES }));
fs.writeFileSync(N, csv(need, ['baniId', 'name', 'gurmukhi', 'reason', 'askFor', 'suggestedSources']));
const by = (s) => rows.filter((r) => r.status === s).length;
console.log(`banis ${rows.length}: with timing ${by('audio with word timing')}, without timing ${by('audio without timing (auto-scroll follows)')}, none ${need.length}`);
console.log(A + '\n' + N);
