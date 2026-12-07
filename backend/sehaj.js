// Sehaj Paath - Giani Mehnga Singh (docs/SEHAJ-PAATH.md): plays the owner's own copies of the recordings from one
// folder on the server (SEHAJ_AUDIO_DIR). Only the 143 file names listed in the app's data are ever served, and the
// files are only read. Byte ranges are answered, so the player can seek. Zero dependencies; tested by sehaj.test.js.
const fs = require('fs');
const path = require('path');
const NAMES = new Set(require('../src/data/seed/sehaj_mehnga.json').tracks.map((t) => t.file));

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

const audio = (dir) => (req, res, encoded) => {
  let name = '';
  try { name = decodeURIComponent(encoded); } catch {}
  if (!NAMES.has(name)) return refuse(res, 404, 'not found');
  const file = path.join(dir, name);
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return refuse(res, 404, 'This recording is not on the server');
    const range = rangeOf(req.headers.range, st.size);
    if (range && !range.length) return refuse(res, 416, 'Range not satisfiable', { 'Content-Range': `bytes */${st.size}` });
    const [first, last] = range || [0, st.size - 1];
    res.writeHead(range ? 206 : 200, {
      ...HEAD, 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Length': last - first + 1,
      'Cache-Control': 'public, max-age=86400', ...(range ? { 'Content-Range': `bytes ${first}-${last}/${st.size}` } : {}),
    });
    if (req.method === 'HEAD' || !st.size) return res.end();
    const stream = fs.createReadStream(file, { start: first, end: last });
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy()); // the listener stopped or sought elsewhere
    stream.pipe(res);
  });
};

module.exports = { audio, rangeOf };
