// Amritvela Trust: local recordings (feat_amritvela_local, default off). Plays only files the owner has put in one
// folder (AMRITVELA_LOCAL_DIR) AND approved by hand in the admin screen. Nothing is downloaded and nothing from an
// outside site is used. The folder holds amritvela-index.csv (the owner's index, see audio-library rules) and the files.
// A row is shown or played only when Status is Approved AND LicenceNote AND ProofKept are filled AND the file name is
// a plain name inside the folder. There is no bulk approve: one file at a time. Zero dependencies; amritvelalocal.test.js.
const fs = require('fs');
const path = require('path');

const INDEX = 'amritvela-index.csv';
const HEADER = ['Title', 'Artist', 'RecordingDate', 'DurationSec', 'Bytes', 'SHA256', 'SourcePage', 'DownloadLink', 'File', 'Status', 'LicenceNote', 'ProofKept'];
const APPROVED = 'Approved';
const NOT_APPROVED = 'Not approved';
const EXT = { '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg' };
const MIN_TEXT = 3, MAX_TEXT = 400, MAX_ROWS = 2000;
const CREDIT = 'Recording by Amritvela Trust, shared with their permission.';

// RFC 4180 style: quoted fields may hold commas, quotes ("") and line breaks.
function parseCsv(text) {
  const rows = []; let row = [], field = '', q = false;
  const s = String(text || '').replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { field += '"'; i++; } else q = false; } else field += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(field); field = ''; if (row.some((x) => x !== '')) rows.push(row); row = []; }
    else field += c;
  }
  if (field !== '' || row.length) { row.push(field); if (row.some((x) => x !== '')) rows.push(row); }
  return rows;
}
const cell = (v) => (/[",\r\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const toCsv = (header, objs) => [header, ...objs.map((o) => header.map((h) => o[h] ?? ''))].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';

// A plain file name of an allowed type: no folders, no "..", no drive letters.
const safeName = (f) => typeof f === 'string' && f.length > 0 && f.length <= 200 && f === path.basename(f) && !/[\\/:\0]/.test(f) && f !== '.' && f !== '..' && !!EXT[path.extname(f).toLowerCase()];
const clean = (v) => String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim();
const isFile = (f) => { try { return fs.statSync(f).isFile(); } catch { return false; } };

// All index rows, as objects (header names as keys). A missing or unreadable index is an empty list.
function readRows(dir) {
  let text = '';
  try { text = fs.readFileSync(path.join(dir, INDEX), 'utf8'); } catch { return { header: HEADER, rows: [] }; }
  const all = parseCsv(text);
  if (!all.length) return { header: HEADER, rows: [] };
  const header = all[0].map((h) => h.trim());
  const rows = all.slice(1, MAX_ROWS + 1).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
  return { header, rows };
}

// The one rule for showing or playing a row.
const isApproved = (r) => clean(r.Status) === APPROVED && clean(r.LicenceNote) !== '' && clean(r.ProofKept) !== '' && safeName(clean(r.File));

// For the app: approved rows only, whose file is on the server. No licence note or proof is sent to the app.
function publicTracks(dir) {
  return readRows(dir).rows.filter(isApproved).filter((r) => isFile(path.join(dir, clean(r.File)))).map((r) => ({
    id: clean(r.File), title: clean(r.Title) || clean(r.File), artist: clean(r.Artist), date: clean(r.RecordingDate),
    durationSec: Number(r.DurationSec) > 0 ? Math.round(Number(r.DurationSec)) : 0, file: clean(r.File),
  }));
}
// The names the audio route may serve: the approved rows, read fresh each time so an un-approve takes effect at once.
const allowedNames = (dir) => new Set(readRows(dir).rows.filter(isApproved).map((r) => clean(r.File)));

// For the owner's admin screen: every row with its status. Licence note and proof are shown to the owner only.
function adminRows(dir) {
  return readRows(dir).rows.map((r) => {
    const file = clean(r.File);
    return {
      file, title: clean(r.Title) || file, artist: clean(r.Artist), date: clean(r.RecordingDate),
      status: isApproved(r) ? APPROVED : NOT_APPROVED, licenceNote: clean(r.LicenceNote), proof: clean(r.ProofKept),
      fileOnServer: safeName(file) && isFile(path.join(dir, file)),
    };
  });
}

// Approve or un-approve ONE row by file name. Approve needs the licence note and the proof, typed by the owner.
// The first change keeps a copy of the owner's original index; every change is logged; the write is atomic.
function setApproval(dir, file, action, licenceNote, proof) {
  if (typeof file !== 'string' || !safeName(file)) return { ok: false, code: 400, error: 'Give one file name', field: 'file' };
  if (action !== 'approve' && action !== 'unapprove') return { ok: false, code: 400, error: 'Unknown action', field: 'action' };
  const { header, rows } = readRows(dir);
  const row = rows.find((r) => clean(r.File) === file);
  if (!row) return { ok: false, code: 404, error: 'That file is not in the index', field: 'file' };
  const cols = Array.from(new Set([...header, ...HEADER]));
  if (action === 'approve') {
    const note = clean(licenceNote), pr = clean(proof);
    if (note.length < MIN_TEXT || note.length > MAX_TEXT) return { ok: false, code: 400, error: `Type the licence note (${MIN_TEXT} to ${MAX_TEXT} characters)`, field: 'licenceNote' };
    if (pr.length < MIN_TEXT || pr.length > MAX_TEXT) return { ok: false, code: 400, error: `Type where the proof is kept (${MIN_TEXT} to ${MAX_TEXT} characters)`, field: 'proof' };
    row.Status = APPROVED; row.LicenceNote = note; row.ProofKept = pr;
  } else row.Status = NOT_APPROVED;
  try {
    const orig = path.join(dir, 'amritvela-index.original.csv');
    if (!isFile(orig)) fs.copyFileSync(path.join(dir, INDEX), orig);
    const tmp = path.join(dir, `${INDEX}.tmp`);
    fs.writeFileSync(tmp, toCsv(cols, rows));
    fs.renameSync(tmp, path.join(dir, INDEX));
    fs.appendFileSync(path.join(dir, 'amritvela-approvals.log'), `${new Date().toISOString()}\t${action}\t${file}\n`);
  } catch { return { ok: false, code: 500, error: 'Could not save the index' }; }
  return { ok: true };
}

module.exports = { CREDIT, EXT, INDEX, parseCsv, toCsv, safeName, isApproved, readRows, publicTracks, allowedNames, adminRows, setApproval };
