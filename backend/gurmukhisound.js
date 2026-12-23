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
//
// Record the letters in the app (feat_gurmukhi_record, on by default): the owner makes a recorder code for a person he
// chooses (or for himself). With it, that person records items in the app or on the website. A code that may publish puts
// a recording straight into the course ("approved"); any other code saves it as "pending" for the owner's Approve here.
// Only a sha256 of each code is kept; the code itself is shown once, when it is made. Ten wrong codes from one address in
// 15 minutes lock that address out for 15 minutes.
//   GET    /api/admin/gurmukhi-sound/recorders           -> { recorders: [{ id, name, canPublish, created, lastUsed, revoked, clips }] }
//   POST   /api/admin/gurmukhi-sound/recorders           { name, canPublish }  -> { recorder, code }  (the only time the code is given)
//   POST   /api/admin/gurmukhi-sound/recorders/<id>      { canPublish?, revoked? }
//   DELETE /api/admin/gurmukhi-sound/recorders/<id>      the code stops working; its recordings stay
// Public, with the header  Authorization: Recorder <code>  (404 while feat_gurmukhi_record is off):
//   GET    /api/gurmukhi-sound/recorder                  -> { name, canPublish, items: [{ key, kind, text, name, roman, english, status, mine, speaker }] }
//   PUT    /api/gurmukhi-sound/recorder/<key>            { audio (base64), consent: true } -> { status }
//   DELETE /api/gurmukhi-sound/recorder/<key>            takes out the recorder's own recording
//   GET    /api/gurmukhi-sound/recorder/file/<key>       -> the audio of any clip, to hear what is there now
const fs = require('fs');
const path = require('path');
const { writeAtomic, writeVersion } = require('./atomicjson');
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
// `hasFile`: whether a clip's audio file is really in the folder. An approved clip whose file is gone is missing too.
function missingCsv(clips, hasFile = () => true) {
  const lines = ['key,kind,gurmukhi,name,roman,english,status,text_check,recorded_by,licence_note'];
  for (const it of ITEMS) {
    const c = clips[it.key];
    const gone = c && !hasFile(c);
    if (c && c.status === 'approved' && !gone) continue;
    lines.push([it.key, it.kind, it.text, it.name, it.roman, it.english, gone ? 'file missing' : c ? c.status : 'no recording', it.review, '', ''].map(csvCell).join(','));
  }
  return '﻿' + lines.join('\r\n') + '\r\n';
}

const MAX_RECORDERS = 30;
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I, so a code read aloud is never mistaken
const normCode = (c) => String(c == null ? '' : c).toUpperCase().replace(/[^A-Z0-9]/g, '');
const hashCode = (c) => crypto.createHash('sha256').update('gs-recorder:' + normCode(c)).digest('hex');
function newCode() {
  const b = crypto.randomBytes(12);
  const raw = Array.from(b, (x) => CODE_ABC[x % CODE_ABC.length]).join('');
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

function create({ dataDir, send, body, config, clientIp = (req) => (req.socket && req.socket.remoteAddress) || '' }) {
  const dir = path.join(dataDir, 'gurmukhi-sound');
  const indexFile = path.join(dir, 'index.json');
  const recordersFile = path.join(dir, 'recorders.json');
  const isOn = () => config().feat_gurmukhi_sound === 'on';
  const recordOn = () => config().feat_gurmukhi_record === 'on';
  const readRecorders = () => {
    try {
      const raw = JSON.parse(fs.readFileSync(recordersFile, 'utf8'));
      return Array.isArray(raw.recorders) ? raw.recorders.filter((r) => r && /^r[0-9a-f]{8}$/.test(r.id) && /^[0-9a-f]{64}$/.test(r.hash)) : [];
    } catch { return []; }
  };
  const writeRecorders = (list) => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(recordersFile + '.tmp', JSON.stringify({ recorders: list }, null, 1), { mode: 0o600 });
    fs.renameSync(recordersFile + '.tmp', recordersFile);
  };
  // Wrong codes, per address: { n, first, until }.
  const misses = new Map();
  const LOCK_MS = 15 * 60 * 1000, MAX_MISSES = 10;
  function recorderOf(req) {
    const ip = clientIp(req);
    const m = misses.get(ip);
    const now = Date.now();
    if (m && m.until > now) return { locked: true };
    const head = String(req.headers.authorization || '');
    const code = /^Recorder\s+(.+)$/i.exec(head);
    if (!code) return null; // no code at all is not a wrong try: it never counts toward a lockout
    const list = readRecorders();
    const h = code ? hashCode(code[1]) : '';
    const r = normCode(code[1]).length === 12 ? list.find((x) => !x.revoked && crypto.timingSafeEqual(Buffer.from(x.hash), Buffer.from(h))) : null;
    if (!r) {
      const cur = m && now - m.first < LOCK_MS ? m : { n: 0, first: now, until: 0 };
      cur.n++;
      if (cur.n >= MAX_MISSES) cur.until = now + LOCK_MS;
      misses.delete(ip);
      misses.set(ip, cur); // newest last, so the oldest go first when the list is full
      while (misses.size > 5000) misses.delete(misses.keys().next().value);
      return null;
    }
    misses.delete(ip);
    if (!r.lastUsed || now - Date.parse(r.lastUsed) > 60_000) { r.lastUsed = new Date(now).toISOString(); writeRecorders(list); }
    return r;
  }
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
    writeVersion(dataDir); // the app asks again after a change
  };

  // The audio file is really there (an index entry can outlive its file, for example after a restore of index.json only).
  const hasFile = (clip) => { try { return fs.statSync(path.join(dir, clip.file)).isFile(); } catch { return false; } };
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

  // One clip from a base64 upload: checked, written beside the others, its entry made. Throws a field error when refused.
  function saveClip(clips, key, audio, speaker, licence, status, extra = {}) {
    if (typeof audio !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(audio)) throw fieldError('audio', 'The recording is missing or not readable.');
    if (audio.length > Math.ceil(MAX_AUDIO / 3) * 4 + 4) throw fieldError('audio', `The recording is too big. Keep a clip under ${Math.round(MAX_AUDIO / 1000)} KB (a second or two).`);
    const buf = Buffer.from(audio, 'base64');
    if (buf.length > MAX_AUDIO) throw fieldError('audio', `The recording is too big. Keep a clip under ${Math.round(MAX_AUDIO / 1000)} KB (a second or two).`);
    const kind = sniff(buf);
    if (!kind) throw fieldError('audio', 'This is not an audio file the app can play. Use mp3, m4a, ogg, wav or webm.');
    const sha = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);
    const file = `${key}-${sha}.${kind.ext}`;
    fs.mkdirSync(dir, { recursive: true });
    writeAtomic(path.join(dir, file), buf, { mode: 0o600 }); // an earlier file of this item stays in the folder
    clips[key] = { file, bytes: buf.length, speaker, licence, status, updated: new Date().toISOString(), ...extra };
    write(clips);
    return clips[key];
  }

  async function recorderRoute(req, res, parts) {
    if (!recordOn()) return send(res, 404, { error: 'Recording the letters in the app is turned off' });
    const r = recorderOf(req);
    if (r && r.locked) return send(res, 429, { error: 'Too many wrong codes. Wait 15 minutes, then try again.' });
    if (!r) return send(res, 401, { error: 'This recorder code is not right, or it was taken back. Ask the owner for a new one.' });
    const sub = parts[3];
    if (!sub) {
      if (req.method !== 'GET') return send(res, 404, { error: 'not found' });
      const clips = read();
      const items = ITEMS.map((i) => {
        const c = clips[i.key];
        return { key: i.key, kind: i.kind, text: i.text, name: i.name, roman: i.roman, english: i.english, status: c ? c.status : 'none', mine: !!(c && c.recorder === r.id), speaker: c ? c.speaker : '' };
      });
      return send(res, 200, { name: r.name, canPublish: !!r.canPublish, items, limits: { maxBytes: MAX_AUDIO } }, { 'Cache-Control': 'no-store' });
    }
    if (sub === 'file' && parts.length === 5 && (req.method === 'GET' || req.method === 'HEAD')) {
      const clips = read();
      return validKey(parts[4]) && clips[parts[4]] ? sendFile(req, res, clips[parts[4]], 'no-store') : send(res, 404, { error: 'No recording' });
    }
    if (!validKey(sub) || parts.length !== 4) return send(res, 404, { error: 'Unknown letter, sign or word' });
    // A recorder who may not publish changes only their own recording that is still waiting: never someone else's,
    // and never one the owner already approved (it stays in the course; the owner can send it back to pending).
    const mayChange = (c) => r.canPublish || !c || (c.recorder === r.id && c.status !== 'approved');
    const refusal = (c) => (c.recorder !== r.id ? 'This one already has a recording by someone else. Only the owner can replace it.'
      : 'Your recording of this one is approved and in the course. To record it again, ask the owner to send it back to pending first.');
    if (req.method === 'PUT') {
      if (!mayChange(read()[sub])) throw fieldError('audio', refusal(read()[sub]));
      const b = await body(req, MAX_BODY);
      if (b.consent !== true) throw fieldError('consent', 'Tick that you agree your voice is used in Sangat Saathi first.');
      // Read again now that the upload has arrived: the owner or another recorder may have changed it meanwhile.
      const clips = read();
      if (!mayChange(clips[sub])) throw fieldError('audio', refusal(clips[sub]));
      const day = new Date().toISOString().slice(0, 10);
      const saved = saveClip(clips, sub, b.audio, r.name, `Recorded in the app by ${r.name}, who agreed to its use in Sangat Saathi (${day})`, r.canPublish ? 'approved' : 'pending', { recorder: r.id });
      return send(res, 200, { ok: true, status: saved.status, bytes: saved.bytes });
    }
    if (req.method === 'DELETE') {
      const clips = read();
      const c = clips[sub];
      if (!c) return send(res, 404, { error: 'No recording' });
      if (c.recorder !== r.id) throw fieldError('key', 'Only your own recordings can be taken out here.');
      if (c.status === 'approved' && !r.canPublish) throw fieldError('key', 'This one is approved and in the course. Only the owner can take it out.');
      delete clips[sub];
      write(clips);
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: 'not found' });
  }

  async function recordersAdmin(req, res, parts) {
    const list = readRecorders();
    const clips = read();
    const count = (id) => Object.values(clips).filter((c) => c.recorder === id).length;
    const view = (x) => ({ id: x.id, name: x.name, canPublish: !!x.canPublish, created: x.created, lastUsed: x.lastUsed || '', revoked: !!x.revoked, clips: count(x.id) });
    const id = parts[4];
    if (!id) {
      if (req.method === 'GET') return send(res, 200, { on: recordOn(), recorders: list.map(view) }, { 'Cache-Control': 'no-store' });
      if (req.method !== 'POST') return send(res, 404, { error: 'not found' });
      const b = await body(req, 2000);
      const name = plain(b.name);
      if (name.length < 2) throw fieldError('name', 'Write the name of the person who will record (it is shown as the speaker).');
      if (name.length > 80) throw fieldError('name', 'Keep the name under 80 characters.');
      // The list as it is now: a code taken back while this body was arriving must stay taken back.
      const now = readRecorders();
      if (now.filter((x) => !x.revoked).length >= MAX_RECORDERS) throw fieldError('name', `At most ${MAX_RECORDERS} recorder codes. Take one back first.`);
      const code = newCode();
      const rec = { id: 'r' + crypto.randomBytes(4).toString('hex'), name, hash: hashCode(code), canPublish: b.canPublish === true, created: new Date().toISOString(), lastUsed: '', revoked: false };
      writeRecorders([...now, rec]);
      return send(res, 200, { ok: true, recorder: view(rec), code }, { 'Cache-Control': 'no-store' });
    }
    if (list.findIndex((x) => x.id === id) < 0) return send(res, 404, { error: 'No such recorder' });
    if (req.method === 'POST' && parts.length === 5) {
      const b = await body(req, 2000);
      // Read again now that the body is here, so another change made meanwhile (a code taken back) is not written over.
      const fresh = readRecorders();
      const i = fresh.findIndex((x) => x.id === id);
      if (i < 0) return send(res, 404, { error: 'No such recorder' });
      const next = { ...fresh[i] };
      if (typeof b.canPublish === 'boolean') next.canPublish = b.canPublish;
      if (typeof b.revoked === 'boolean') next.revoked = b.revoked;
      fresh[i] = next;
      writeRecorders(fresh);
      return send(res, 200, { ok: true, recorder: view(next) });
    }
    if (req.method === 'DELETE' && parts.length === 5) {
      writeRecorders(list.filter((x) => x.id !== id));
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: 'not found' });
  }

  async function publicRoute(req, res, parts) {
    if (parts[2] === 'recorder') return recorderRoute(req, res, parts);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 404, { error: 'not found' });
    if (!isOn()) return send(res, 404, { error: 'Gurmukhi sound is turned off' });
    const clips = read();
    if (!parts[2]) {
      const out = {};
      // Only clips whose file is there: the app shows a Hear button for every clip listed, so a lost file would be a dead button.
      for (const [k, c] of Object.entries(clips)) if (c.status === 'approved' && hasFile(c)) out[k] = { text: BY_KEY.get(k).text, url: `/api/gurmukhi-sound/file/${k}?v=${c.file.split('-').pop().split('.')[0]}`, speaker: c.speaker };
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
        return { ...i, status: c ? c.status : 'none', speaker: c ? c.speaker : '', licence: c ? c.licence : '', bytes: c ? c.bytes : 0, updated: c ? c.updated : '', inApp: !!(c && c.recorder) };
      });
      const counts = { total: items.length, approved: 0, pending: 0, none: 0 };
      for (const i of items) counts[i.status]++;
      return send(res, 200, { on: isOn(), items, counts, limits: { maxBytes: MAX_AUDIO, types: Object.keys(MIME) } }, { 'Cache-Control': 'no-store' });
    }
    if (sub === 'missing.csv' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="gurmukhi-sound-missing.csv"', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' });
      return res.end(missingCsv(clips, hasFile));
    }
    if (sub === 'file' && parts.length === 5 && req.method === 'GET') {
      return validKey(parts[4]) && clips[parts[4]] ? sendFile(req, res, clips[parts[4]], 'no-store') : send(res, 404, { error: 'No recording' });
    }
    if (sub === 'recorders') return recordersAdmin(req, res, parts);
    if (!validKey(sub)) return send(res, 404, { error: 'Unknown letter, sign or word' });

    if (parts.length === 4 && req.method === 'PUT') {
      const b = await body(req, MAX_BODY);
      const speaker = plain(b.speaker), licence = plain(b.licence);
      if (!speaker) throw fieldError('speaker', 'Say who is speaking (a name, or "owner").');
      if (speaker.length > 80) throw fieldError('speaker', 'Keep the name under 80 characters.');
      if (licence.length < 3) throw fieldError('licence', 'Write the licence note: who recorded it and that you may use it (for example "recorded by me, my own voice").');
      if (licence.length > MAX_NOTE) throw fieldError('licence', `Keep the licence note under ${MAX_NOTE} characters.`);
      const saved = saveClip(read(), sub, b.audio, speaker, licence, 'pending'); // read again: the upload may have taken a while
      return send(res, 200, { ok: true, status: 'pending', bytes: saved.bytes });
    }
    if (parts.length === 5 && parts[4] === 'approve' && req.method === 'POST') {
      const b = await body(req, 2000);
      // The index as it is now: a recording sent or taken out while this body was arriving is kept as it is.
      const now = read();
      if (!now[sub]) throw fieldError('approved', 'Upload a recording first.');
      if (typeof b.approved !== 'boolean') throw fieldError('approved', 'Say approve or not.');
      // A new recording arrived meanwhile: the owner has not heard it, so it is not approved unheard.
      if (clips[sub] && now[sub].file !== clips[sub].file) throw fieldError('approved', 'A new recording of this one has just arrived. Listen to it, then approve it.');
      now[sub] = { ...now[sub], status: b.approved ? 'approved' : 'pending' };
      write(now);
      return send(res, 200, { ok: true, status: now[sub].status });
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

module.exports = { create, sniff, missingCsv, ITEMS, MAX_AUDIO, MAX_BODY, validKey, newCode, normCode, hashCode };
