// TV app (tv/): the TV's own affirmation lists, and "Send to TV" copies of a phone list kept under a TV code.
// The TV app is separate from the phone's Subliminal Affirmation: its lists, modes, timers and settings are its own.
//
// 1. TV lists (dashboard collection tv_lists): lists the owner edits in /admin, read by the TV at GET /api/tv_lists.
//    They are not part of /api/content, so the phone never sees them.
// 2. TV codes: the TV shows a 6-character code. The phone's Send to TV uploads a COPY of one list (plain text) under
//    that code. Nothing links the copy back to the phone list: editing one never changes the other. No accounts.
//    Copies are kept 30 days after their last change, then deleted. Rate limited, with length limits.
//
// Public API (no sign-in: the code is the only key):
//   GET    /api/tv/:code/lists               -> { code, lists: [{ id, name, lines, updatedAt }], keepDays }
//   POST   /api/tv/:code/lists  { name, lines } -> 201 new copy, or 200 replacing the copy with the same name
//   PUT    /api/tv/:code/lists/:id { name?, lines } -> the edited copy
//   DELETE /api/tv/:code/lists/:id           -> { ok }
//   DELETE /api/tv/:code                     -> { ok, removed }  everything kept for that code
// Admin API: GET /api/admin/tv-codes (counts only), DELETE /api/admin/tv-codes/:code (delete on request).
// File in DATA_DIR (never committed): tv-codes.json { format, codes: { <CODE>: { lists: [...] } } }
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const FORMAT = 'sangat-saathi-tv-codes';
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I, easy to read off a TV
const CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;
const KEEP_DAYS = 30;
const MAX_LISTS = 20; // per code
const MAX_LINES = 100;
const MAX_LINE = 140;
const MAX_NAME = 40;
const MAX_CODES = 20000;
const IP_WRITES = 30; // uploads, edits and deletes from one address per hour
const CODE_WRITES = 60; // changes to one code per hour
const IP_READS = 600; // list fetches from one address per hour (a TV refreshing now and then needs far fewer)
const HOUR = 3600 * 1000;

// Gurbani is never looped as affirmation text (same rule as the phone's Subliminal Affirmation, checked separately here).
const GURBANI_MARKS = /[॥ੴ]|ਵਾਹਿਗੁਰੂ|ਸਤਿ ?ਨਾਮੁ|ਸਤਿਨਾਮੁ|waheguru|vaheguru|wahiguru|vahiguru|satnam/i;
const ROMAN_MOOL_MANTAR = [
  /\b(ik|ek|ikk)\s*o+a?n+g?\s*kaa?r\b/, /\bsat+i?\s*naa?mu?\b/, /\bkart[aā]a?\s*pur[ae]kh/, /\bnirbh[ao]u\b.*\bnirvai?r\b/,
  /\bakaa?l\s*moo?ra?ti?\b/, /\baj(oo|u)n(i|ee)\s*s(ai|e)bh/, /\bgur\s*pa?ra?saa?di?\b/, /\baad\s*sach\s*jugaad\s*sach\b/,
];
function looksLikeGurbani(text) {
  if (GURBANI_MARKS.test(text)) return true;
  const roman = String(text).toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ');
  return ROMAN_MOOL_MANTAR.some((r) => r.test(roman));
}

// Plain text only: tags and angle brackets, control characters and extra spaces are removed.
function plain(v, max) {
  if (typeof v !== 'string') return '';
  return v.normalize('NFC').replace(/<[^>]*>/g, ' ').replace(/[<>]/g, ' ').replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E\u2066-\u2069]/g, ' ')
    .replace(/\s+/g, ' ').trim().slice(0, max);
}
const fieldError = (field, msg, status = 400) => Object.assign(new Error(msg), { field, status });

// A list as sent by the phone or typed in the dashboard: a name and its lines. Lines that look like Gurbani are
// dropped (and counted), long lines are refused rather than cut, so nobody's words change without them seeing it.
function cleanList(input, { requireName = true } = {}) {
  const v = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const name = plain(v.name, MAX_NAME + 1);
  if (requireName && !name) throw fieldError('name', 'Give the list a name.');
  if (name.length > MAX_NAME) throw fieldError('name', `A list name can be at most ${MAX_NAME} letters.`);
  const raw = Array.isArray(v.lines) ? v.lines : typeof v.lines === 'string' ? v.lines.split(/\r?\n/) : null;
  if (!raw) throw fieldError('lines', 'Send the lines as a list of text.');
  if (raw.length > MAX_LINES * 2) throw fieldError('lines', `A list can have at most ${MAX_LINES} lines.`);
  const lines = []; let dropped = 0;
  for (const l of raw) {
    const t = plain(l, MAX_LINE + 1);
    if (!t) continue;
    if (t.length > MAX_LINE) throw fieldError('lines', `Each line can be at most ${MAX_LINE} letters.`);
    if (looksLikeGurbani(t)) { dropped++; continue; }
    lines.push(t);
  }
  if (lines.length > MAX_LINES) throw fieldError('lines', `A list can have at most ${MAX_LINES} lines.`);
  if (!lines.length) throw fieldError('lines', dropped ? 'Gurbani is not used as affirmation text, so no lines were left.' : 'The list has no lines.');
  return { name, lines, dropped };
}

// The dashboard collection tv_lists: one affirmation per line in a text box.
const TV_LIST_NOTICE = 'These lists are for the TV app only (separate from the phone app). Write one short affirmation per line, in your own words. No Gurbani, no health or cure claims.';
const TV_LIST_FIELDS = [
  { key: 'name', label: `List name (up to ${MAX_NAME} letters)`, type: 'text', required: true },
  { key: 'lines', label: `Affirmations, one per line (up to ${MAX_LINES} lines, ${MAX_LINE} letters each)`, type: 'textarea', required: true,
    hint: 'Plain everyday encouragement. Gurbani is never used here, and lines that look like it are refused.' },
  { key: 'active', label: 'Show on the TV?', type: 'select', options: ['yes', 'no'], default: 'yes' },
];
function checkTvList(row) {
  if (row.name.length > MAX_NAME) return { field: 'name', msg: `A list name can be at most ${MAX_NAME} letters.` };
  const raw = String(row.lines || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (raw.length > MAX_LINES) return { field: 'lines', msg: `A list can have at most ${MAX_LINES} lines.` };
  const long = raw.findIndex((l) => l.length > MAX_LINE);
  if (long >= 0) return { field: 'lines', msg: `Line ${long + 1} is longer than ${MAX_LINE} letters.` };
  const gb = raw.findIndex(looksLikeGurbani);
  if (gb >= 0) return { field: 'lines', msg: `Line ${gb + 1} looks like Gurbani, which is not used as affirmation text.` };
  if (raw.some((l) => /[<>]/.test(l))) return { field: 'lines', msg: 'Plain text only: no < or > signs.' };
  return null;
}
// What the TV reads: shown lists only, lines as an array.
const tvListsView = (rows) => rows.filter((r) => r.active !== 'no').map((r) => ({
  id: r.id, name: r.name, lines: String(r.lines || '').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !looksLikeGurbani(l)).slice(0, MAX_LINES),
})).filter((r) => r.lines.length);

function limiter(max, windowMs) {
  const seen = new Map();
  return {
    take(k) {
      const now = Date.now();
      if (seen.size > 10000) for (const [x, v] of seen) if (!v.some((t) => now - t < windowMs)) seen.delete(x);
      const a = (seen.get(k) || []).filter((t) => now - t < windowMs);
      if (a.length >= max) { seen.set(k, a); return false; }
      a.push(now); seen.set(k, a); return true;
    },
  };
}

function routes({ dataDir, send, body, clientIp, keepMs }) {
  const KEEP = Number(keepMs) > 0 ? Number(keepMs) : KEEP_DAYS * 24 * HOUR;
  const f = path.join(dataDir, 'tv-codes.json');
  const read = () => { try { const v = JSON.parse(fs.readFileSync(f, 'utf8')); return v && v.codes && typeof v.codes === 'object' ? v : null; } catch { return null; } };
  const db = read() || { format: FORMAT, codes: {} };
  const save = () => { fs.writeFileSync(f + '.tmp', JSON.stringify(db), { mode: 0o600 }); fs.renameSync(f + '.tmp', f); };
  const ipWrites = limiter(IP_WRITES, HOUR), codeWrites = limiter(CODE_WRITES, HOUR), ipReads = limiter(IP_READS, HOUR);

  // Copies not changed for KEEP are deleted, then codes with nothing left.
  function purge() {
    const now = Date.now(); let changed = false;
    for (const [code, c] of Object.entries(db.codes)) {
      const keep = (c.lists || []).filter((l) => now - l.updatedAt < KEEP);
      if (keep.length !== (c.lists || []).length) { changed = true; c.lists = keep; }
      if (!keep.length) { delete db.codes[code]; changed = true; }
    }
    if (changed) save();
  }
  purge();
  const timer = setInterval(purge, Math.min(HOUR, KEEP)); if (timer.unref) timer.unref();

  const view = (l) => ({ id: l.id, name: l.name, lines: l.lines, updatedAt: l.updatedAt, expiresAt: l.updatedAt + KEEP });
  const keepDays = Math.round(KEEP / (24 * HOUR) * 1000) / 1000;

  async function publicRoute(req, res, parts) {
    // parts: ['api', 'tv', CODE, 'lists', id?]
    const code = String(parts[2] || '').toUpperCase();
    if (!CODE_RE.test(code)) return send(res, 400, { error: 'A TV code is 6 letters and numbers, as shown on the TV.', field: 'code' });
    const ip = clientIp(req);
    purge();
    if (req.method === 'GET' && parts[3] === 'lists' && !parts[4]) {
      if (!ipReads.take(ip)) return send(res, 429, { error: 'Too many requests. Please try again later.' });
      const c = db.codes[code];
      return send(res, 200, { code, lists: c ? c.lists.map(view) : [], keepDays }, { 'Cache-Control': 'no-store' });
    }
    if (!['POST', 'PUT', 'DELETE'].includes(req.method)) return send(res, 404, { error: 'not found' });
    if (!ipWrites.take(ip) || !codeWrites.take(code)) return send(res, 429, { error: 'Too many changes. Please try again later.' });
    if (req.method === 'DELETE' && !parts[3]) {
      const n = db.codes[code] ? db.codes[code].lists.length : 0;
      delete db.codes[code]; save();
      return send(res, 200, { ok: true, removed: n });
    }
    if (parts[3] !== 'lists') return send(res, 404, { error: 'not found' });
    let c = db.codes[code];
    if (req.method === 'POST' && !parts[4]) {
      const { name, lines, dropped } = cleanList(await body(req, 64_000));
      c = db.codes[code]; // as it is now: the code may have been cleared while the body was arriving
      const now = Date.now();
      const same = c && c.lists.find((l) => l.name.toLowerCase() === name.toLowerCase());
      if (same) { Object.assign(same, { name, lines, updatedAt: now }); save(); return send(res, 200, { ...view(same), dropped, replaced: true }); }
      if (!c && Object.keys(db.codes).length >= MAX_CODES) return send(res, 503, { error: 'The TV list store is full. Please try again later.' });
      if (c && c.lists.length >= MAX_LISTS) return send(res, 400, { error: `A TV can hold ${MAX_LISTS} lists. Remove one on the TV first.`, field: 'code' });
      const l = { id: crypto.randomBytes(5).toString('hex'), name, lines, createdAt: now, updatedAt: now };
      (db.codes[code] ||= { lists: [] }).lists.push(l); save();
      return send(res, 201, { ...view(l), dropped, replaced: false });
    }
    const findList = () => { c = db.codes[code]; return c && parts[4] ? c.lists.find((x) => x.id === parts[4]) : null; };
    const notHere = { error: 'That list is not on this TV code (copies are kept for 30 days).' };
    let l = findList();
    if (!l) return send(res, 404, notHere);
    if (req.method === 'PUT') {
      const input = await body(req, 64_000);
      if (!(l = findList())) return send(res, 404, notHere); // removed while the body was arriving
      const out = cleanList({ name: input.name == null ? l.name : input.name, lines: input.lines });
      if (out.name.toLowerCase() !== l.name.toLowerCase() && c.lists.some((x) => x !== l && x.name.toLowerCase() === out.name.toLowerCase())) throw fieldError('name', 'This TV already has a list with that name.');
      Object.assign(l, { name: out.name, lines: out.lines, updatedAt: Date.now() }); save();
      return send(res, 200, { ...view(l), dropped: out.dropped });
    }
    if (req.method === 'DELETE') {
      c.lists = c.lists.filter((x) => x !== l);
      if (!c.lists.length) delete db.codes[code];
      save(); return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: 'not found' });
  }

  // Dashboard: counts only (no list text), and deleting one code's data when someone asks.
  function adminRoute(req, res, parts) {
    purge();
    if (req.method === 'GET' && !parts[3]) {
      const codes = Object.values(db.codes);
      return send(res, 200, { codes: codes.length, lists: codes.reduce((n, c) => n + c.lists.length, 0), keepDays });
    }
    if (req.method === 'DELETE' && parts[3]) {
      const code = String(parts[3]).toUpperCase();
      if (!CODE_RE.test(code)) return send(res, 400, { error: 'A TV code is 6 letters and numbers.', field: 'code' });
      const n = db.codes[code] ? db.codes[code].lists.length : 0;
      if (n) { delete db.codes[code]; save(); }
      return send(res, 200, { ok: true, removed: n });
    }
    return send(res, 404, { error: 'not found' });
  }
  return { publicRoute, adminRoute, purge };
}

module.exports = {
  CODE_CHARS, CODE_RE, KEEP_DAYS, MAX_LISTS, MAX_LINES, MAX_LINE, MAX_NAME, IP_WRITES,
  TV_LIST_FIELDS, TV_LIST_NOTICE, checkTvList, tvListsView, cleanList, looksLikeGurbani, plain, routes,
};
