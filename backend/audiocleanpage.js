// Audio clean (feat_audio_clean, off by default): the pure pieces of the dashboard's Audio clean page.
// The cleaning itself is a PC tool (scripts/audio-clean/audio-clean.cjs), never part of this server. The page opens
// the two folders on the owner's PC in the browser (the originals and the cleaned copies with their report), plays
// A (before) and B (after) from those local files, and keeps each Approve or Reject in this browser until it is
// downloaded as a decisions file for the tool's apply step. No audio or file name is uploaded, served or stored here.
// Zero dependencies. Inlined into admin.html by sendAdmin (browser: window.AudioCleanPage); tested by backend/audioclean.test.js.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AudioCleanPage = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  // The tool's report columns (a copy; the test checks it against scripts/audio-clean/audio-clean.cjs).
  const REPORT_NAME = 'audio-clean-report.csv';
  const REPORT_COLUMNS = ['file', 'status', 'reason', 'duration_before_s', 'duration_after_s', 'duration_change_pct',
    'loudness_before_lufs', 'loudness_after_lufs', 'noise_floor_before_db', 'noise_floor_after_db',
    'voice_band_before_db', 'voice_band_after_db', 'voice_share_change_db', 'noise_gap_change_db', 'clean_copy'];
  const DECISION_COLUMNS = ['file', 'decision', 'decided_at'];
  const STORE_KEY = 'ss-audio-clean-decisions';

  // A small CSV reader (quotes, doubled quotes, CRLF), the same as the tool's.
  function parseCsv(text) {
    const rows = []; let row = [], cell = '', q = false;
    const s = String(text || '').replace(/^﻿/, '');
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (q) { if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
      if (ch === '"') q = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    const [head, ...body] = rows.filter((r) => r.some((c) => c.trim() !== ''));
    if (!head) return [];
    const keys = head.map((h) => h.trim().toLowerCase());
    return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] || '').trim()])));
  }
  const csvCell = (v) => { const s = v == null ? '' : String(v); return /[",\r\n]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  // A report is the tool's when it has every column the page reads.
  function readReport(text) {
    const rows = parseCsv(text);
    const missing = rows.length ? ['file', 'status', 'clean_copy'].filter((k) => !(k in rows[0])) : [];
    if (missing.length) throw new Error(`This is not the Audio clean report (missing ${missing.join(', ')}).`);
    return rows.map((r) => ({ ...r, file: normal(r.file), clean_copy: normal(r.clean_copy) })).filter((r) => r.file);
  }
  // Paths as the tool writes them: forward slashes, no leading ./ or /, and never a step up (..).
  function normal(p) {
    const parts = String(p || '').replace(/\\/g, '/').split('/').filter((x) => x && x !== '.');
    return parts.includes('..') ? '' : parts.join('/');
  }
  // A file picked with a folder picker: its path inside the chosen folder (webkitRelativePath without the folder's name).
  function relPath(file) {
    const p = normal(file && (file.webkitRelativePath || file.name));
    const i = p.indexOf('/');
    return file && file.webkitRelativePath && i >= 0 ? p.slice(i + 1) : p;
  }
  const byPath = (files) => { const m = new Map(); for (const f of files || []) { const k = relPath(f); if (k && !m.has(k)) m.set(k, f); } return m; };
  // The report's rows with the local files for A (original) and B (cleaned copy). The tool's own rejected/ folder
  // inside the cleaned folder is not the cleaned copy.
  function pair(rows, originals, cleaned) {
    const a = byPath(originals), b = byPath([...(cleaned || [])].filter((f) => !/^rejected\//.test(relPath(f))));
    return rows.map((r) => ({ row: r, a: a.get(r.file) || null, b: r.clean_copy ? b.get(r.clean_copy) || null : null, reviewable: r.status === 'cleaned' && !!r.clean_copy }));
  }
  const findReport = (cleaned) => [...(cleaned || [])].find((f) => relPath(f) === REPORT_NAME) || null;

  // Decisions: { [file]: { decision: 'approve' | 'reject', at: ISO time } }, kept in this browser only.
  function setDecision(map, file, decision, at = new Date().toISOString()) {
    const next = { ...(map || {}) };
    if (decision === 'approve' || decision === 'reject') next[file] = { decision, at };
    else delete next[file];
    return next;
  }
  function decisionsCsv(map, rows) {
    const known = rows ? new Set(rows.filter((r) => r.status === 'cleaned').map((r) => r.file)) : null;
    const lines = Object.keys(map || {}).sort().filter((f) => !known || known.has(f)).map((f) => [f, map[f].decision, map[f].at].map(csvCell).join(','));
    return [DECISION_COLUMNS.join(','), ...lines].join('\r\n') + '\r\n';
  }
  function cleanDecisions(raw) {
    const out = {};
    if (raw && typeof raw === 'object') for (const [f, d] of Object.entries(raw)) { const k = normal(f); if (k && d && (d.decision === 'approve' || d.decision === 'reject')) out[k] = { decision: d.decision, at: String(d.at || '') }; }
    return out;
  }
  function summary(rows, map) {
    const c = { cleaned: 0, rejected: 0, failed: 0, skipped: 0, approved: 0, refused: 0, waiting: 0 };
    for (const r of rows) {
      if (c[r.status] != null) c[r.status]++;
      if (r.status !== 'cleaned') continue;
      const d = map && map[r.file] && map[r.file].decision;
      if (d === 'approve') c.approved++; else if (d === 'reject') c.refused++; else c.waiting++;
    }
    return c;
  }
  // A number from the report for the table: '' stays '—'.
  const num = (v, unit = '') => (v === '' || v == null || !Number.isFinite(Number(v)) ? '—' : `${Number(v)}${unit}`);
  const signed = (v, unit = '') => (v === '' || v == null || !Number.isFinite(Number(v)) ? '—' : `${Number(v) > 0 ? '+' : ''}${Number(v)}${unit}`);

  return { REPORT_NAME, REPORT_COLUMNS, DECISION_COLUMNS, STORE_KEY, parseCsv, readReport, normal, relPath, pair, findReport, setDecision, decisionsCsv, cleanDecisions, summary, num, signed };
}));
