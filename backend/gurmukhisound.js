// Gurmukhi sound (feat_gurmukhi_sound, off by default): spoken recordings of letters, vowel signs, barakhadi cells and words
// that the owner uploads in the dashboard, each with a licence note. Only "approved" recordings reach the app.
// Nothing is fetched from other sites. Zero dependencies; used by server.js and backend/gurmukhisound.test.js.
//
// Public API:  GET /api/gurmukhi-sound            -> { on, clips: { key: { text, url, speaker } } }  (404 while the switch is off)
//              GET /api/gurmukhi-sound/file/<key> -> the audio of an approved clip (Range supported)
// Admin API (dashboard sign-in, checked by server.js before these run):
//   GET    /api/admin/gurmukhi-sound                  -> { on, items, counts, limits }
//   PUT    /api/admin/gurmukhi-sound/<key>            { audio (base64), speaker, licence }  saves a clip as "pending"
//   POST   /api/admin/gurmukhi-sound/<key>/approve    { approved: true|false }
//   DELETE /api/admin/gurmukhi-sound/<key>            takes the clip out (the file itself is kept in the folder)
//   GET    /api/admin/gurmukhi-sound/file/<key>       -> the audio of any clip, for the dashboard player
//   GET    /api/admin/gurmukhi-sound/missing.csv      -> every item without an approved recording
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ITEMS = JSON.parse(fs.readFileSync(path.join(__dirname, 'gurmukhi-sound-items.json'), 'utf8'));
const BY_KEY = new Map(ITEMS.map((i) => [i.key, i]));
const MAX_AUDIO = 600_000; // bytes of one clip: a letter or a word is a second or two
const MAX_BODY = 900_000; // the clip as base64 plus the two notes
const MAX_NOTE = 300;

// What the first bytes of the file must look like, so a renamed text or image file is refused.
function sniff(buf) {
  if (buf.length < 12) return null;
  const s = (a, b) => buf.toString('latin1', a, b);
  if (s(0, 3) === 'ID3' || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)) return { ext: 'mp3', mime: 'audio/mpeg' };
  if (s(0, 4) === 'OggS') return { ext: 'ogg', mime: 'audio/ogg' };
  if (s(0, 4) === 'RIFF' && s(8, 12) === 'WAVE') return { ext: 'wav', mime: 'audio/wav' };
  if (s(4, 8) === 'ftyp') return { ext: 'm4a', mime: 'audio/mp4' };
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return { ext: 'webm', mime: 'audio/webm' };
  return null;
}
const MIME = { mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', m4a: 'audio/mp4', webm: 'audio/webm' };

const fieldError = (field, msg) => Object.assign(new Error(msg), { field });
const plain = (v) => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
const validKey = (k) => typeof k === 'string' && BY_KEY.has(k);

// A cell that starts with = + - @ could run as a formula in a spreadsheet, so it is made plain text.
const csvCell = (v) => {
  let s = String(v == null ? '' : v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
function missingCsv(clips) {
  const lines = ['key,kind,gurmukhi,name,roman,english,status,text_check,recorded_by,licence_note'];
  for (const it of ITEMS) {
    const c = clips[it.key];
    if (c && c.status === 'approved') continue;
    lines.push([it.key, it.kind, it.text, it.name, it.roman, it.english, c ? c.status : 'no recording', it.review, '', ''].map(csvCell).join(','));
  }
  return '﻿' + lines.join('\r\n') + '\r\n';
}

function create({ dataDir, send, body, config }) {
  const dir = path.join(dataDir, 'gurmukhi-sound');
  const indexFile = path.join(dir, 'index.json');
  const isOn = () => config().feat_gurmukhi_sound === 'on';
  const read = () => {
    try {
      const raw = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
      const out = {};
      for (const [k, c] of Object.entries(raw.clips || {})) if (validKey(k) && c && /^[a-z0-9_.-]+$/.test(c.file || '')) out[k] = c;
      return out;
    } catch { return {}; }
  };
  const write = (clips) => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(indexFile + '.tmp', JSON.stringify({ clips }, null, 1), { mode: 0o600 });
    fs.renameSync(indexFile + '.tmp', indexFile);
    fs.writeFileSync(path.join(dataDir, 'version.json'), JSON.stringify({ version: Date.now() })); // the app asks again after a change
  };

  function sendFile(req, res, clip, cache) {
    let buf;
    try { buf = fs.readFileSync(path.join(dir, clip.file)); } catch { return send(res, 404, { error: 'No recording' }); }
    const head = { 'Content-Type': MIME[clip.file.split('.').pop()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': cache };
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (m && (m[1] || m[2])) {
      let a = m[1] ? Number(m[1]) : buf.length - Number(m[2]);
      let b = m[1] && m[2] ? Number(m[2]) : buf.length - 1;
      b = Math.min(b, buf.length - 1);
      if (!(a >= 0 && a <= b)) { res.writeHead(416, { 'Content-Range': `bytes */${buf.length}` }); return res.end(); }
      res.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${b}/${buf.length}`, 'Content-Length': b - a + 1 });
      return res.end(req.method === 'HEAD' ? undefined : buf.subarray(a, b + 1));
    }
    res.writeHead(200, { ...head, 'Content-Length': buf.length });
    return res.end(req.method === 'HEAD' ? undefined : buf);
  }

  function publicRoute(req, res, parts) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 404, { error: 'not found' });
    if (!isOn()) return send(res, 404, { error: 'Gurmukhi sound is turned off' });
    const clips = read();
    if (!parts[2]) {
      const out = {};
      for (const [k, c] of Object.entries(clips)) if (c.status === 'approved') out[k] = { text: BY_KEY.get(k).text, url: `/api/gurmukhi-sound/file/${k}?v=${c.file.split('-').pop().split('.')[0]}`, speaker: c.speaker };
      return send(res, 200, { on: true, clips: out }, { 'Cache-Control': 'no-cache' });
    }
    if (parts[2] === 'file' && parts.length === 4 && validKey(parts[3]) && clips[parts[3]] && clips[parts[3]].status === 'approved') {
      return sendFile(req, res, clips[parts[3]], 'public, max-age=86400');
    }
    return send(res, 404, { error: 'No recording' });
  }

  async function adminRoute(req, res, parts) {
    const clips = read();
    const sub = parts[3];
    if (!sub) {
      if (req.method !== 'GET') return send(res, 404, { error: 'not found' });
      const items = ITEMS.map((i) => {
        const c = clips[i.key];
        return { ...i, status: c ? c.status : 'none', speaker: c ? c.speaker : '', licence: c ? c.licence : '', bytes: c ? c.bytes : 0, updated: c ? c.updated : '' };
      });
      const counts = { total: items.length, approved: 0, pending: 0, none: 0 };
      for (const i of items) counts[i.status]++;
      return send(res, 200, { on: isOn(), items, counts, limits: { maxBytes: MAX_AUDIO, types: Object.keys(MIME) } }, { 'Cache-Control': 'no-store' });
    }
    if (sub === 'missing.csv' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="gurmukhi-sound-missing.csv"', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' });
      return res.end(missingCsv(clips));
    }
    if (sub === 'file' && parts.length === 5 && req.method === 'GET') {
      return validKey(parts[4]) && clips[parts[4]] ? sendFile(req, res, clips[parts[4]], 'no-store') : send(res, 404, { error: 'No recording' });
    }
    if (!validKey(sub)) return send(res, 404, { error: 'Unknown letter, sign or word' });

    if (parts.length === 4 && req.method === 'PUT') {
      const b = await body(req, MAX_BODY);
      const speaker = plain(b.speaker), licence = plain(b.licence);
      if (!speaker) throw fieldError('speaker', 'Say who is speaking (a name, or "owner").');
      if (speaker.length > 80) throw fieldError('speaker', 'Keep the name under 80 characters.');
      if (licence.length < 3) throw fieldError('licence', 'Write the licence note: who recorded it and that you may use it (for example "recorded by me, my own voice").');
      if (licence.length > MAX_NOTE) throw fieldError('licence', `Keep the licence note under ${MAX_NOTE} characters.`);
      if (typeof b.audio !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(b.audio)) throw fieldError('audio', 'The recording is missing or not readable.');
      if (b.audio.length > Math.ceil(MAX_AUDIO / 3) * 4 + 4) throw fieldError('audio', `The recording is too big. Keep a clip under ${Math.round(MAX_AUDIO / 1000)} KB (a second or two).`);
      const buf = Buffer.from(b.audio, 'base64');
      if (buf.length > MAX_AUDIO) throw fieldError('audio', `The recording is too big. Keep a clip under ${Math.round(MAX_AUDIO / 1000)} KB (a second or two).`);
      const kind = sniff(buf);
      if (!kind) throw fieldError('audio', 'This is not an audio file the app can play. Use mp3, m4a, ogg, wav or webm.');
      const sha = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);
      const file = `${sub}-${sha}.${kind.ext}`;
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, file), buf, { mode: 0o600 }); // an earlier file of this item stays in the folder
      clips[sub] = { file, bytes: buf.length, speaker, licence, status: 'pending', updated: new Date().toISOString() };
      write(clips);
      return send(res, 200, { ok: true, status: 'pending', bytes: buf.length });
    }
    if (parts.length === 5 && parts[4] === 'approve' && req.method === 'POST') {
      const b = await body(req, 2000);
      if (!clips[sub]) throw fieldError('approved', 'Upload a recording first.');
      if (typeof b.approved !== 'boolean') throw fieldError('approved', 'Say approve or not.');
      clips[sub] = { ...clips[sub], status: b.approved ? 'approved' : 'pending' };
      write(clips);
      return send(res, 200, { ok: true, status: clips[sub].status });
    }
    if (parts.length === 4 && req.method === 'DELETE') {
      if (!clips[sub]) return send(res, 404, { error: 'No recording' });
      delete clips[sub];
      write(clips);
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: 'not found' });
  }

  return { publicRoute, adminRoute, clips: read };
}

module.exports = { create, sniff, missingCsv, ITEMS, MAX_AUDIO, MAX_BODY, validKey };
