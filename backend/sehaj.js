// Sehaj Paath - Giani Mehnga Singh (docs/SEHAJ-PAATH.md): plays the owner's own copies of the recordings from one
// folder on the server (SEHAJ_AUDIO_DIR). Only the 143 file names listed in the app's data are ever served, and the
// files are only read. Byte ranges are answered, so the player can seek. Zero dependencies; tested by sehaj.test.js.
// feat_sehaj_speed_fix: a second folder (SEHAJ_CORRECTED_DIR) may hold corrected-speed copies under the same names,
// with corrected.json: { "<file name>": { "timeScale": new length / original length } } for their word timings.
const fs = require('fs');
const path = require('path');
const TRACKS = require('../src/data/seed/sehaj_mehnga.json').tracks;
const NAMES = new Set(TRACKS.map((t) => t.file));
const SCALED = 'timing scaled, not verified';

const HEAD = { 'Access-Control-Allow-Origin': '*' };
function refuse(res, code, error, extra = {}) {
  res.writeHead(code, { ...HEAD, 'Content-Type': 'application/json', ...extra });
  res.end(JSON.stringify({ error }));
}

// One range "a-b", "a-" or "-n" -> [first, last]; null for no (or an unknown) Range header; [] when it cannot be met.
function rangeOf(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header || '');
  if (!m || (!m[1] && !m[2])) return null;
  const first = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const last = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  return first <= last && first < size ? [first, last] : [];
}

const isFile = (f) => { try { return fs.statSync(f).isFile(); } catch { return false; } };

// The word timings to serve for mehnga-NNN. The published ones are of the original recording, so for a corrected copy
// every time is scaled; null when the copy has no usable scale (no highlight is better than a wrong one).
function correctedWords(correctedDir, id, words) {
  const track = TRACKS.find((t) => t.no === Number(id.slice(7)));
  if (!words || !track || !isFile(path.join(correctedDir, track.file))) return words;
  let k = 0;
  try { k = Number(JSON.parse(fs.readFileSync(path.join(correctedDir, 'corrected.json'), 'utf8'))[track.file].timeScale); } catch {}
  if (!(k > 0 && Number.isFinite(k))) return null;
  const at = (s) => Math.round(s * k * 1000) / 1000;
  return {
    ...words, tier: 'unverified', note: SCALED, method: `${SCALED}; ${words.method}`,
    sequence: words.sequence.map((l) => ({ ...l, words: l.words.map((w) => ({ ...w, start: at(w.start), end: at(w.end) })) })),
  };
}

// names: the allowed file names (a Set, or a function returning one so a list can change); types: file extension -> Content-Type.
const audio = (dir, correctedDir, names = NAMES, types = {}) => (req, res, encoded, useCorrected) => {
  let name = '';
  try { name = decodeURIComponent(encoded); } catch {}
  if (!(typeof names === 'function' ? names() : names).has(name)) return refuse(res, 404, 'not found');
  const copy = useCorrected ? path.join(correctedDir, name) : '';
  const file = copy && isFile(copy) ? copy : path.join(dir, name);
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return refuse(res, 404, 'This recording is not on the server');
    const range = rangeOf(req.headers.range, st.size);
    if (range && !range.length) return refuse(res, 416, 'Range not satisfiable', { 'Content-Range': `bytes */${st.size}` });
    const [first, last] = range || [0, st.size - 1];
    res.writeHead(range ? 206 : 200, {
      ...HEAD, 'Content-Type': types[path.extname(name).toLowerCase()] || 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Length': last - first + 1,
      'Cache-Control': useCorrected ? 'no-cache' : 'public, max-age=86400', ...(range ? { 'Content-Range': `bytes ${first}-${last}/${st.size}` } : {}),
    });
    if (req.method === 'HEAD' || !st.size) return res.end();
    const stream = fs.createReadStream(file, { start: first, end: last });
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy()); // the listener stopped or sought elsewhere
    stream.pipe(res);
  });
};

// Which of the listed recordings this server really has (C3): their numbers, so the app shows only those. An empty file is
// not a recording. With the corrected-speed switch on, a corrected copy counts too, as it is the one played.
function available(dir, correctedDir, useCorrected) {
  const there = (f) => { try { const st = fs.statSync(f); return st.isFile() && st.size > 0; } catch { return false; } };
  return TRACKS.filter((t) => there(path.join(dir, t.file)) || (useCorrected && there(path.join(correctedDir, t.file)))).map((t) => t.no);
}

module.exports = { TRACKS, audio, available, correctedWords, rangeOf };
