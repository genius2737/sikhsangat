// In-app play failures (feat_radio): how often a Radio station or Kirtan library row that plays in the app failed to
// play there (blocked, offline, refused, or the official player frame did not load). The dashboard shows the count
// beside each row, so the owner can see which official streams to check. Zero dependencies.
//
// Public API:
//   POST /api/listen/failed { list: 'radio' | 'kirtan', id, reason? }  -> 200 { ok: true }
//        Only while feat_radio is on, only for a shown row that has an https stream or embed player in the app.
//        One count per address and row each 10 minutes, and at most 60 a day per address, so a reload loop can't
//        inflate it. The reason is one word from REASONS (anything else is stored as "other").
//   GET  /api/listen/unavailable -> { radio: { <id>: 'offair' | 'failing' }, kirtan: {}, library: {} }
//        The rows that keep failing, so the app says "Not available now" before the tap (or leaves out a live video
//        station that is off the air). See unavailable() for the rule. No count, date or address is sent.
// The list 'library' is the recordings of the Library and the Kirtan library (one id for both).
// Admin API (dashboard sign-in):
//   GET    /api/admin/listen-failures            -> { radio: { <id>: { count, last, reasons, recent } }, kirtan, library }
//   DELETE /api/admin/listen-failures/:list/:id  -> clears one row's count (after the owner fixed the link)
// File in DATA_DIR (never committed): listen-failures.json. Only counts, a date and a reason word are stored: no
// address, device, account or audio. Audio never passes through this server.
const fs = require('fs');
const path = require('path');

const LISTS = ['radio', 'kirtan', 'library'];
const REASONS = ['timeout', 'network', 'refused', 'notfound', 'format', 'embed', 'offair', 'other'];
const MAX_BODY = 1000;
const TEN_MIN = 10 * 60 * 1000;
const DAY = 24 * 3600 * 1000;
const PER_DAY = 60;
const HOUR = 3600 * 1000;
const KEEP = 10; // the last failures kept per row, with their time and reason

// The app's raw player message, boiled down to one word (same words as src/listen/logic.ts failReason).
function reasonOf(v) {
  const r = String(v == null ? '' : v).trim().toLowerCase();
  return REASONS.includes(r) ? r : 'other';
}

// Does this row play in the app, so a failure can be counted? (A shown row with an https stream or embed player.)
function playsInApp(row, isShown, isHttps) {
  return !!row && isShown(row) && (isHttps(row.stream) || isHttps(row.embed));
}

// Body -> { list, id, reason } or { error }.
function parseBody(b) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return { error: 'Expected an object' };
  const list = String(b.list || ''), id = String(b.id || '');
  if (!LISTS.includes(list)) return { error: 'Unknown list', field: 'list' };
  if (!/^[A-Za-z0-9_-]{1,60}$/.test(id)) return { error: 'Unknown row', field: 'id' };
  return { list, id, reason: reasonOf(b.reason) };
}

// counts: the stored object; returns a new one with the failure added (the input is not changed).
function addFailure(counts, { list, id, reason }, now = Date.now()) {
  const out = { radio: {}, kirtan: {}, library: {}, ...(counts && typeof counts === 'object' ? counts : {}) };
  const cur = out[list][id] || { count: 0, last: '', reasons: {} };
  out[list] = { ...out[list], [id]: { count: cur.count + 1, last: new Date(now).toISOString(), reasons: { ...cur.reasons, [reason]: (cur.reasons[reason] || 0) + 1 }, recent: [...(Array.isArray(cur.recent) ? cur.recent : []), [now, reason]].slice(-KEEP) } };
  return out;
}

// Which rows are not available now, from the failures of the last day:
//   'offair'  two listeners' players in the last hour said the live video is not live (after an hour it is offered again,
//             so the link is checked again each hour by whoever opens it);
//   'failing' three or more failures in the last 24 hours, the last within 6 hours. "network" is not counted: that is
//             usually the listener's own connection. With no new failure for 6 hours the row is plain again.
function unavailable(counts, now = Date.now()) {
  const out = {};
  for (const list of LISTS) {
    out[list] = {};
    for (const [id, c] of Object.entries((counts && counts[list]) || {})) {
      const times = (Array.isArray(c && c.recent) ? c.recent : []).filter((x) => Array.isArray(x) && Number.isFinite(x[0]) && now - x[0] < DAY);
      if (times.filter(([t, why]) => why === 'offair' && now - t < HOUR).length >= 2) { out[list][id] = 'offair'; continue; }
      const real = times.filter(([, why]) => why !== 'offair' && why !== 'network');
      if (real.length >= 3 && now - real[real.length - 1][0] < 6 * HOUR) out[list][id] = 'failing';
    }
  }
  return out;
}

// The per-address daily lists are forgotten once all their times are a day old, so the map cannot grow without end.
function pruneDaily(daily, now = Date.now(), max = 20000) {
  if (daily.size <= max) return;
  for (const [ip, times] of daily) if (!times.some((t) => now - t < DAY)) daily.delete(ip);
}

function routes({ dataDir, send, body, clientIp, config, rows, isShown, isHttps, knowsTrack = () => false, sendCached = null }) {
  const f = path.join(dataDir, 'listen-failures.json');
  const read = () => { try { const v = JSON.parse(fs.readFileSync(f, 'utf8')); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } };
  let counts = addFailure(read(), { list: 'radio', id: '_', reason: 'other' }); delete counts.radio._; // normalised shape
  const save = () => { fs.writeFileSync(f + '.tmp', JSON.stringify(counts, null, 1), { mode: 0o600 }); fs.renameSync(f + '.tmp', f); };
  const recent = new Map(); // `${ip}|${list}|${id}` -> time of the last counted failure
  const daily = new Map(); // ip -> [times]

  async function publicRoute(req, res, parts) {
    if (parts[2] === 'unavailable' && !parts[3] && req.method === 'GET') {
      const now = unavailable(counts);
      return sendCached ? sendCached(req, res, now) : send(res, 200, now);
    }
    if (parts[2] !== 'failed' || parts[3] || req.method !== 'POST') return send(res, 404, { error: 'not found' });
    const p = parseBody(await body(req, MAX_BODY));
    if (p.error) return send(res, 400, { error: p.error, field: p.field });
    const library = p.list === 'library';
    if (!library && config().feat_radio !== 'on') return send(res, 404, { error: 'Radio is turned off' });
    if (library ? !knowsTrack(p.id) : !playsInApp(rows(p.list).find((r) => r && r.id === p.id), isShown, isHttps)) return send(res, 404, { error: 'This row does not play in the app' });
    const ip = clientIp(req), now = Date.now(), key = `${ip}|${p.list}|${p.id}`;
    const day = (daily.get(ip) || []).filter((t) => now - t < DAY);
    // Already counted for this address lately, or too many today: accepted, not counted again.
    if (now - (recent.get(key) || 0) < TEN_MIN || day.length >= PER_DAY) return send(res, 200, { ok: true });
    recent.set(key, now); day.push(now); daily.set(ip, day);
    if (recent.size > 20000) { for (const [k, t] of recent) if (now - t >= TEN_MIN) recent.delete(k); }
    pruneDaily(daily, now);
    counts = addFailure(counts, p, now);
    save();
    return send(res, 200, { ok: true });
  }

  async function adminRoute(req, res, parts) {
    if (req.method === 'GET' && !parts[3]) return send(res, 200, counts);
    if (req.method === 'DELETE' && LISTS.includes(parts[3]) && parts[4] && !parts[5]) {
      const next = { ...counts[parts[3]] };
      delete next[parts[4]];
      counts = { ...counts, [parts[3]]: next };
      save();
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: 'not found' });
  }

  return { publicRoute, adminRoute, counts: () => counts };
}

module.exports = { LISTS, REASONS, reasonOf, playsInApp, parseBody, addFailure, unavailable, pruneDaily, routes };
