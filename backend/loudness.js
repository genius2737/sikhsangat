// Even volume (owner request B, 29 Nov 2026): the measured loudness of Library recordings, for the player's per-track
// gain. The numbers come from the PC measuring run (scripts/loudness, docs/EVEN-VOLUME.md) as DATA_DIR/loudness.json:
// { format, collectedAt, target, rule, counts, tracks: { <library id>: { lufs, peak } } }. Numbers only, no audio.
//
//   GET /api/loudness        { target, collectedAt, counts }        (404 when the file is missing or unreadable)
//   GET /api/loudness/:id    { id, lufs, peak, target }             (404 when that recording was not measured)
//
// The file is read again when it changes (mtime), so a new run's numbers reach the app without a restart.
const fs = require('fs');
const path = require('path');
const { isRemovedTrack } = require('./removed');

const ID = /^[0-9a-f]{12}$/;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

// Keeps only well-formed rows: a bad row is dropped, never served.
function check(raw) {
  if (!raw || typeof raw !== 'object' || raw.format !== 'sangat-saathi-loudness-1') throw new Error('not a loudness file');
  // A sensible target only: a wrong number (say -45) would turn every recording nearly silent (review finding 7).
  if (!isNum(raw.target) || raw.target > -10 || raw.target < -30) throw new Error('target must be a LUFS level between -30 and -10');
  const tracks = {};
  let dropped = 0;
  for (const [id, v] of Object.entries(raw.tracks || {})) {
    if (isRemovedTrack(id)) continue; // removed by the owner (backend/removed.js)
    if (ID.test(id) && v && isNum(v.lufs) && v.lufs > -70 && v.lufs < 10) tracks[id] = { lufs: v.lufs, peak: isNum(v.peak) ? v.peak : null };
    else dropped++;
  }
  return { target: raw.target, collectedAt: String(raw.collectedAt || ''), provisional: raw.provisional === true, counts: raw.counts && typeof raw.counts === 'object' ? raw.counts : {}, tracks, dropped };
}

function store(dataDir) {
  const file = path.join(dataDir, 'loudness.json');
  let cache = { m: -1, data: null };
  const load = () => {
    let m = 0;
    try { m = fs.statSync(file).mtimeMs; } catch { m = 0; }
    if (m === cache.m) return cache.data;
    let data = null;
    if (m) { try { data = check(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch (e) { console.error('loudness.json not loaded:', e.message); } }
    cache = { m, data };
    return data;
  };
  return {
    load,
    summary() { const d = load(); return d ? { target: d.target, collectedAt: d.collectedAt, provisional: d.provisional, counts: d.counts, served: Object.keys(d.tracks).length } : null; },
    one(id) { const d = load(); const t = d && ID.test(id) ? d.tracks[id] : null; return t ? { id, lufs: t.lufs, peak: t.peak, target: d.target } : null; },
  };
}

module.exports = { store, check };
