// Send feedback (feat_feedback, off by default): messages from the app, read in the dashboard's Feedback inbox.
// The app side is src/feedback/logic.ts (same categories and limits; everything is checked again here).
//
// Public API:
//   GET  /api/feedback   -> { on: true, categories, maxText, maxContact }   (404 while feat_feedback is off)
//   POST /api/feedback   { category, text, contact?, screen?, appVersion?, language? } -> 201 { ok, message }
//        Rate limited per address, body size limited, plain text only (tags and angle brackets removed).
// Admin API (dashboard sign-in):
//   GET    /api/admin/feedback?category=&status=   -> { items (newest first), counts, categories, statuses }
//   GET    /api/admin/feedback/export.csv?category=&status=   -> text/csv
//   PUT    /api/admin/feedback/:id  { status: 'new' | 'seen' | 'done' }
//   DELETE /api/admin/feedback/:id            Undo (Changes) can put it back for 24 hours; ?forever=1 keeps no copy
// File in DATA_DIR (never committed): feedback.json [{ id, createdAt, category, text, contact, screen, appVersion, language, status }]
// Nothing else is stored: no address, device identifier, location or account. Request bodies are never logged.
const fs = require('fs');
const path = require('path');
const { readStore, writeAtomic } = require('./atomicjson');
const crypto = require('crypto');
const { NO_LOG, rowSteps } = require('./changelog');

const CATEGORIES = [
  { id: 'gurbani', label: 'Gurbani or text mistake' },
  { id: 'audio', label: 'Kirtan or audio problem' },
  { id: 'translation', label: 'Translation or meaning' },
  { id: 'bug', label: 'App problem' },
  { id: 'idea', label: 'Idea' },
];
const STATUSES = [{ id: 'new', label: 'New' }, { id: 'seen', label: 'Seen' }, { id: 'done', label: 'Done' }];
const CATEGORY_IDS = CATEGORIES.map((c) => c.id), STATUS_IDS = STATUSES.map((s) => s.id);
const MAX_TEXT = 1000;
const MAX_CONTACT = 120;
const MAX_BODY = 8_000; // bytes; a full message in Gurmukhi (3 bytes a letter) still fits
const MAX_ITEMS = 5000; // the oldest Done items go first when the inbox is full
const HOUR = 3600 * 1000;
const IP_PER_HOUR = 10;
const IP_PER_DAY = 30;
const TRIES_PER_HOUR = 60; // a form with a mistake counts only here
const THANKS = 'Thank you. Your feedback has been sent, and it will be read with care.';

const fieldError = (field, msg) => Object.assign(new Error(msg), { field });

// Plain text only: tags and angle brackets are removed, so nothing is ever stored or shown as markup.
function plain(v, max, multiline = false) {
  if (typeof v !== 'string') return '';
  let s = v.normalize('NFC').replace(/\r\n?/g, '\n').replace(/<\/?[a-zA-Z!][^<>]*>/g, ' ').replace(/[<>]/g, ' ')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E\u2066-\u2069]/g, ' ');
  s = multiline ? s.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
  return s.trim().slice(0, max);
}
const SCREEN_RE = /^[a-z][a-z0-9-]{0,30}$/;
const VERSION_RE = /^[0-9A-Za-z.+-]{1,20}$/;
const LANG_RE = /^[a-z]{2,3}$/;

// One message as sent by the app. Unknown fields are dropped; long text is refused rather than cut.
function cleanFeedback(input) {
  const v = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  if (!CATEGORY_IDS.includes(v.category)) throw fieldError('category', 'Choose what your feedback is about.');
  if (typeof v.text !== 'string' || v.text.length > MAX_TEXT) throw fieldError('text', `The message can be at most ${MAX_TEXT} characters.`);
  const text = plain(v.text, MAX_TEXT, true);
  if (!text) throw fieldError('text', 'Write a few words first.');
  if (v.contact != null && (typeof v.contact !== 'string' || v.contact.length > MAX_CONTACT)) throw fieldError('contact', `The name or contact can be at most ${MAX_CONTACT} characters.`);
  const pick = (x, re, dflt) => (typeof x === 'string' && re.test(x) ? x : dflt);
  return {
    category: v.category, text, contact: plain(v.contact, MAX_CONTACT),
    screen: pick(v.screen, SCREEN_RE, 'other'), appVersion: pick(v.appVersion, VERSION_RE, 'unknown'), language: pick(v.language, LANG_RE, 'unknown'),
  };
}

// Newest first, filtered by category and status ('' = all).
function filterItems(items, { category = '', status = '' } = {}) {
  return items.filter((x) => (!category || x.category === category) && (!status || x.status === status)).sort((a, b) => b.createdAt - a.createdAt);
}
function countItems(items) {
  const out = { total: items.length, new: 0, seen: 0, done: 0, byCategory: Object.fromEntries(CATEGORY_IDS.map((c) => [c, 0])) };
  for (const x of items) { out[x.status] = (out[x.status] || 0) + 1; out.byCategory[x.category] = (out.byCategory[x.category] || 0) + 1; }
  return out;
}

// CSV for a spreadsheet. Cells that a spreadsheet would run as a formula (= + - @ and tab or return first) get a
// leading apostrophe; every cell is quoted.
const BOM = String.fromCharCode(0xfeff); // so Excel reads the file as UTF-8 (Gurmukhi)
const CSV_COLUMNS = ['id', 'received', 'status', 'category', 'message', 'name or contact', 'screen', 'app version', 'language'];
function csvCell(v) {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
function toCsv(items) {
  const label = (list, id) => (list.find((x) => x.id === id) || { label: id }).label;
  const rows = items.map((x) => [x.id, new Date(x.createdAt).toISOString(), label(STATUSES, x.status), label(CATEGORIES, x.category), x.text, x.contact, x.screen, x.appVersion, x.language]);
  return BOM + [CSV_COLUMNS, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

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

// changes: the dashboard's change log (backend/changelog.js), for Undo and History.
function routes({ dataDir, send, body, clientIp, config, changes = NO_LOG }) {
  const f = path.join(dataDir, 'feedback.json');
  const read = () => { try { const v = readStore(f); return Array.isArray(v) ? v : []; } catch { return []; } };
  let items = read();
  let rev = 0; // goes up on every change, so the admin search knows when to read the messages again
  const save = () => { rev++; writeAtomic(f, JSON.stringify(items, null, 1), { mode: 0o600 }); };
  const tries = limiter(TRIES_PER_HOUR, HOUR), hourly = limiter(IP_PER_HOUR, HOUR), daily = limiter(IP_PER_DAY, 24 * HOUR);
  const isOn = () => config().feat_feedback === 'on';
  // Full: drop the oldest Done item, else the oldest item. It is gone for good, with any copy kept for Undo.
  const makeRoom = () => { if (items.length > MAX_ITEMS) { const done = items.findIndex((x) => x.status === 'done'); for (const x of items.splice(done >= 0 ? done : 0, 1)) changes.forget('feedback:' + x.id); } };

  // ---------- Undo (backend/server.js undoDoc) ----------
  // 'feedback:status' holds only ids and New / Seen / Done, so it may stand in the log. 'feedback' is a deleted message:
  // its words go to the short-lived copy only (backend/undostore.js), never into the log.
  const statuses = () => Object.fromEntries(items.map((x) => [x.id, x.status]));
  function setStatus(i, status) {
    const x = items[i], label = STATUSES.find((s) => s.id === status).label;
    changes.noteSteps('feedback:status', x.status === status ? [] : [{ p: [x.id], b: x.status, a: status }]);
    changes.say(`Feedback ${x.id}: marked ${label}`, x.id);
    items[i] = { ...x, status }; save();
  }
  function setItems(next, id) {
    changes.noteSteps('feedback', rowSteps(['items'], items, next, (x) => x.id === id), { keep: { subject: 'feedback:' + id } });
    items = next; save();
  }
  const undoDoc = (doc) => (doc === 'feedback:status'
    ? { read: statuses, save: (v, steps) => { for (const s of steps) setStatus(items.findIndex((x) => x.id === s.p[0]), v[s.p[0]]); } }
    : { read: () => ({ items }), check: (v) => (v.items.length > MAX_ITEMS ? 'The inbox is full, so nothing was undone. Delete an old message first.' : ''), save: (v, steps) => setItems(v.items, steps[0].id) });

  async function publicRoute(req, res, parts) {
    if (parts[2]) return send(res, 404, { error: 'not found' });
    if (!isOn()) return send(res, 404, { error: 'Send feedback is turned off' });
    if (req.method === 'GET') return send(res, 200, { on: true, categories: CATEGORIES, maxText: MAX_TEXT, maxContact: MAX_CONTACT });
    if (req.method !== 'POST') return send(res, 404, { error: 'not found' });
    const ip = clientIp(req);
    const busy = { error: 'You have sent a lot of feedback in a short time. Please try again a little later.' };
    if (!tries.take(ip)) return send(res, 429, busy);
    const clean = cleanFeedback(await body(req, MAX_BODY));
    if (!hourly.take(ip) || !daily.take(ip)) return send(res, 429, busy);
    const row = { id: crypto.randomBytes(6).toString('hex'), createdAt: Date.now(), ...clean, status: 'new' };
    items.push(row);
    makeRoom();
    save();
    return send(res, 201, { ok: true, message: THANKS });
  }

  // A message made on this server (Ask Sangat Saathi's thumbs down, backend/ask.js): checked like any other one, kept
  // even while Send feedback is off, so the inbox always gets it. The caller does its own rate limiting.
  function addInternal(input) {
    const row = { id: crypto.randomBytes(6).toString('hex'), createdAt: Date.now(), ...cleanFeedback({ ...input, text: String(input.text || '').slice(0, MAX_TEXT) }), status: 'new' };
    items.push(row);
    makeRoom();
    save();
    return row;
  }

  async function adminRoute(req, res, parts, url) {
    const q = { category: String(url.searchParams.get('category') || ''), status: String(url.searchParams.get('status') || '') };
    if (q.category && !CATEGORY_IDS.includes(q.category)) return send(res, 400, { error: 'Unknown category', field: 'category' });
    if (q.status && !STATUS_IDS.includes(q.status)) return send(res, 400, { error: 'Unknown status', field: 'status' });
    if (req.method === 'GET' && !parts[3]) return send(res, 200, { items: filterItems(items, q), counts: countItems(items), categories: CATEGORIES, statuses: STATUSES, on: isOn() }, { 'Cache-Control': 'no-store' });
    if (req.method === 'GET' && parts[3] === 'export.csv' && !parts[4]) {
      res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="sangat-saathi-feedback-${new Date().toISOString().slice(0, 10)}.csv"`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      return res.end(toCsv(filterItems(items, q)));
    }
    const find = () => (parts[3] && !parts[4] ? items.findIndex((x) => x.id === parts[3]) : -1);
    const gone = { error: 'That feedback is not there (it may have been deleted).' };
    let i = find();
    if (i < 0) return send(res, 404, gone);
    if (req.method === 'PUT') {
      const { status } = await body(req, 1000);
      if (!STATUS_IDS.includes(status)) throw fieldError('status', 'Status must be New, Seen or Done.');
      // Found again by id: a message deleted or added while the body was arriving moves the others along the list.
      i = find();
      if (i < 0) return send(res, 404, gone);
      setStatus(i, status);
      return send(res, 200, items[i]);
    }
    if (req.method === 'DELETE') {
      const id = items[i].id, forever = url.searchParams.get('forever') === '1';
      changes.say(`Feedback ${id}: deleted${forever ? ' for good' : ''}`, id);
      setItems(items.filter((x) => x.id !== id), id);
      if (forever) { changes.final('Deleted for good: nothing was kept to put back.'); changes.forget('feedback:' + id); }
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: 'not found' });
  }

  // rows: every message and its revision, for the admin search (backend/adminsearch.js) on this server only.
  return { publicRoute, adminRoute, undoDoc, addInternal, counts: () => countItems(items), rows: () => ({ rev, items }) };
}

module.exports = { CATEGORIES, STATUSES, MAX_TEXT, MAX_CONTACT, MAX_BODY, IP_PER_HOUR, IP_PER_DAY, THANKS, CSV_COLUMNS, plain, cleanFeedback, filterItems, countItems, csvCell, toCsv, routes };
