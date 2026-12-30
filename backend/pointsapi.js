// Points, streak and leaderboard API (feat_points, off by default). Formula: backend/points.js, words: docs/POINTS-FORMULA.md.
// Points are always worked out here from the events; a points number sent by the app is ignored.
//
// Public API (all 404 while feat_points is off):
//   GET  /api/points/config                      -> { on, config }            (the app uses it for guest points)
//   POST /api/points/events * { events: [...] }  -> { accepted, duplicates, rejected, me }   (up to 100 per call; guests'
//                                                    saved events are sent the same way when they sign in)
//   GET  /api/points/me *                        -> { total, today, week, month, season, streak, profile, rank }
//   PUT  /api/points/profile * { optIn, nickname, country? }   (opt in with a nickname, or leave: entries are hidden at once)
//   GET  /api/points/leaderboard?period=week|month|season|all&country=&limit=   (only people who opted in)
// * = needs the account token (backend/accounts.js).
// Admin API (dashboard sign-in): GET|PUT /api/admin/points/config, GET /api/admin/points/top?period=&limit=,
//   POST /api/admin/points/preview { config, paaths, malas, streakDays, amritvela }, POST /api/admin/points/hide { id, hidden }, DELETE /api/admin/points/board/:id, POST /api/admin/points/season/reset,
//   GET /api/admin/points/export.csv?period=
// Files in DATA_DIR/points (never committed): config.json, state.json (season), users/<account id>.json (events, profile).
const fs = require('fs');
const path = require('path');
const { readStore, removeStore, writeAtomic } = require('./atomicjson');
const P = require('./points');
const httpError = require('./httperror');
const { NO_LOG, diff } = require('./changelog');
// Bani names for the dashboard's weights table.
const banis = (() => { try { return require('./search-banis.json').banis.map(({ id, gurmukhi, en, hi }) => ({ id, gurmukhi, en, hi })); } catch { return []; } })();

const MAX_EVENTS_PER_CALL = 100;
const MAX_EVENTS_PER_USER = 20000;
const MAX_NEW_PER_DAY = 400; // accepted events per person per UTC day
const CALLS_PER_MINUTE = 20;
const PERIODS = ['week', 'month', 'season', 'all'];
const LB_MAX = 100;
const NICK_RE = /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} ._-]{1,18}[\p{L}\p{M}\p{N}]$/u;
const ID_FILE = /^[A-Za-z0-9_-]{1,64}$/;
const err = (field, message, status = 400) => Object.assign(new Error(message), { field, status });

function limiter(max, windowMs) {
  const seen = new Map();
  return { take(k) {
    const now = Date.now();
    if (seen.size > 10000) for (const [x, v] of seen) if (!v.some((t) => now - t < windowMs)) seen.delete(x);
    const a = (seen.get(k) || []).filter((t) => now - t < windowMs);
    if (a.length >= max) { seen.set(k, a); return false; }
    a.push(now); seen.set(k, a); return true;
  } };
}

function cleanProfile(b, takenBy, selfId) {
  if (!b || typeof b !== 'object') throw err('optIn', 'Send optIn and a nickname.');
  const optIn = b.optIn === true;
  if (!optIn) return { optIn: false };
  const nickname = typeof b.nickname === 'string' ? b.nickname.normalize('NFC').trim().replace(/\s+/g, ' ') : '';
  if (!NICK_RE.test(nickname)) throw err('nickname', 'A nickname is 3 to 20 letters, numbers, spaces, dots, dashes or underscores.');
  if (/@|https?:|www\.|\.[a-z]{2,}\b/i.test(nickname)) throw err('nickname', 'A nickname cannot be an email address or a web address. Use a name that is not your real name.');
  const owner = takenBy(nickname.toLowerCase());
  if (owner && owner !== selfId) throw err('nickname', 'That nickname is taken. Try another.', 409);
  let country = '';
  if (b.country != null && b.country !== '') {
    if (typeof b.country !== 'string' || !/^[A-Za-z]{2}$/.test(b.country)) throw err('country', 'Country must be a two letter code, like IN or CA.');
    country = b.country.toUpperCase();
  }
  return { optIn: true, nickname, country };
}

const csvCell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };

// The formula's numbers in the change log, in plain words.
const NUMBER_NAMES = { x: 'points for a paath', y: 'points for a day of streak', z: 'points for a mala', defaultWeight: 'default weight', minSecondsPerWeight: 'seconds for each weight', minMalaSeconds: 'shortest mala', amritvela: 'Amritvela', on: 'on', startMinute: 'from (minutes after midnight)', endMinute: 'to (minutes after midnight)', mode: 'kind of bonus', multiplier: 'multiply by', flat: 'fixed bonus', caps: 'daily limit', paathPerBani: 'of one bani', malasPerDay: 'of malas', streak: 'streak', bonusCapDays: 'most days counted', graceDay: 'grace day', weights: 'weight of', minSeconds: 'shortest time of' };
const numberName = (p) => p.map((k) => NUMBER_NAMES[k] || (banis.find((b) => String(b.id) === k) || { en: `bani ${k}` }).en).join(' ');

// changes: the dashboard's change log (backend/changelog.js), for Undo and History.
function routes({ dataDir, send, body, config, who, clientIp, changes = NO_LOG }) {
  const dir = path.join(dataDir, 'points');
  const usersDir = path.join(dir, 'users');
  const readJson = (f, d) => { try { return readStore(f); } catch { return d; } };
  const writeJson = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true, mode: 0o700 }); writeAtomic(f, JSON.stringify(v), { mode: 0o600 }); };
  const on = () => config().feat_points === 'on';

  let cfg = P.cleanConfig(readJson(path.join(dir, 'config.json'), {}));
  let state = { seasonStart: 0, seasonNo: 1, ...readJson(path.join(dir, 'state.json'), {}) };
  const saveState = () => writeJson(path.join(dir, 'state.json'), state);
  // Every person's file, kept in memory (zero-dependency JSON store, like accounts).
  const users = new Map();
  try { for (const f of fs.readdirSync(usersDir)) if (f.endsWith('.json')) { const id = f.slice(0, -5); const u = readJson(path.join(usersDir, f), null); if (u && Array.isArray(u.events)) users.set(id, u); } } catch { /* no points yet */ }
  const cache = new Map(); // id -> { v, result }
  let version = 1; // goes up when the config changes, so every cached result is worked out again
  let boardCache = new Map();
  const saveUser = (id) => { const u = users.get(id); cache.delete(id); boardCache = new Map(); writeJson(path.join(usersDir, id + '.json'), u); };
  const userOf = (id) => { if (!ID_FILE.test(id)) throw err('token', 'Sign in first.', 401); let u = users.get(id); if (!u) { u = { events: [], profile: { optIn: false }, hidden: false }; users.set(id, u); } return u; };
  const calc = (id) => {
    // "Today" and the streak turn at midnight where the person is (always on a quarter of an hour), so a result is kept no longer.
    const u = users.get(id), c = cache.get(id), quarter = Math.floor(Date.now() / 900000);
    if (c && c.v === version && c.quarter === quarter) return c.result;
    const result = P.compute(u ? u.events : [], cfg);
    cache.set(id, { v: version, quarter, result });
    return result;
  };
  const sums = (id, now = Date.now()) => {
    const { ledger, total, streak, today } = calc(id);
    return { total, today, week: P.pointsBetween(ledger, P.weekStart(now), Infinity), month: P.pointsBetween(ledger, P.monthStart(now), Infinity),
      season: P.pointsBetween(ledger, state.seasonStart, Infinity), streak };
  };
  const pointsFor = (id, period, now) => { const s = sums(id, now); return period === 'all' ? s.total : s[period]; };
  const takenBy = (nick) => { for (const [id, u] of users) if (u.profile && u.profile.optIn && u.profile.nickname && u.profile.nickname.toLowerCase() === nick) return id; return null; };

  // Everyone who is on the board (opted in, not hidden by the dashboard), best first. Equal points share a rank.
  function board(period, country = '', now = Date.now()) {
    const key = `${period}|${country}|${Math.floor(now / 30000)}`;
    if (boardCache.has(key)) return boardCache.get(key);
    const rows = [];
    for (const [id, u] of users) {
      if (!u.profile || !u.profile.optIn || u.hidden) continue;
      if (country && u.profile.country !== country) continue;
      const pts = pointsFor(id, period, now);
      if (pts > 0) rows.push({ id, nickname: u.profile.nickname, country: u.profile.country || '', points: pts, streak: calc(id).streak.current });
    }
    rows.sort((a, b) => b.points - a.points || a.nickname.localeCompare(b.nickname));
    let rank = 0, prev = null;
    rows.forEach((r, i) => { if (r.points !== prev) { rank = i + 1; prev = r.points; } r.rank = rank; });
    if (boardCache.size > 50) boardCache = new Map();
    boardCache.set(key, rows);
    return rows;
  }
  const rankOf = (id, period) => { const r = board(period).find((x) => x.id === id); return r ? r.rank : null; };
  const meView = (id) => {
    const u = userOf(id), s = sums(id);
    return { ...s, overview: P.overview(calc(id)), profile: u.profile.optIn ? { optIn: true, nickname: u.profile.nickname, country: u.profile.country || '' } : { optIn: false }, hiddenByAdmin: !!u.hidden,
      rank: u.profile.optIn && !u.hidden ? { week: rankOf(id, 'week'), month: rankOf(id, 'month'), season: rankOf(id, 'season'), all: rankOf(id, 'all') } : null };
  };

  // ---------- Undo (backend/server.js undoDoc) ----------
  // 'points:config' the formula, 'points:season' the season; 'points:people' one person's place on the board. A person's
  // steps hold their account id and nickname, so they are kept apart for a short time and never stand in the log, and go
  // with the account, or when the person changes their own profile (the board only).
  function saveConfig(next) { const before = cfg; cfg = next; writeJson(path.join(dir, 'config.json'), cfg); version++; boardCache = new Map(); changes.note('points:config', before, cfg); return before; }
  function saveSeason(next) { const before = state; state = next; saveState(); boardCache = new Map(); changes.note('points:season', before, state); }
  const personOf = (u) => ({ hidden: !!u.hidden, profile: u.profile });
  function savePerson(id, next, subject) {
    const u = users.get(id), before = personOf(u);
    Object.assign(u, { hidden: !!next.hidden, profile: next.profile }); saveUser(id);
    const after = personOf(u), steps = ['hidden', 'profile'].filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k])).map((k) => ({ p: [id, k], b: before[k], a: after[k] }));
    changes.noteSteps('points:people', steps, { keep: { subject } });
    if (before.profile.optIn && !u.profile.optIn) changes.warn('The person is on the leaderboard again, with their nickname.');
  }
  const undoDoc = (doc) => ({
    'points:config': { read: () => cfg, save: (v) => saveConfig(P.cleanConfig(v)) },
    'points:season': { read: () => state, save: saveSeason },
    'points:people': {
      read: () => Object.fromEntries([...users].map(([id, u]) => [id, personOf(u)])),
      check: (v, steps) => { const id = steps[0].p[0], p = v[id] && v[id].profile, owner = p && p.optIn && takenBy(p.nickname.toLowerCase()); return owner && owner !== id ? 'Somebody else uses that nickname now, so nothing was undone.' : ''; },
      save: (v, steps) => { const id = steps[0].p[0]; savePerson(id, v[id], steps.some((s) => s.p[1] === 'profile') ? 'points-board:' + id : 'points:' + id); },
    },
  }[doc] || null);

  const calls = limiter(CALLS_PER_MINUTE, 60000);
  const ipCalls = limiter(120, 60000);

  // Add events: checked one by one, duplicates ignored, every start must come after the person's earlier finish
  // (nobody does two banis at once). Returns what was kept.
  function addEvents(id, list, now = Date.now()) {
    const u = userOf(id);
    const out = { accepted: 0, duplicates: 0, rejected: [] };
    const have = new Set(u.events.map((e) => e.id));
    const dayStart = now - (now % P.DAY_MS);
    let today = u.events.filter((e) => e.at >= dayStart).length;
    for (const raw of list) {
      const e = P.cleanEvent(raw, cfg, now);
      if (e.reject) { out.rejected.push({ id: typeof e.id === 'string' ? e.id : null, reason: e.reject }); continue; }
      if (have.has(e.id)) { out.duplicates++; continue; }
      if (u.events.length >= MAX_EVENTS_PER_USER) { out.rejected.push({ id: e.id, reason: 'too many events' }); continue; }
      if (today >= MAX_NEW_PER_DAY) { out.rejected.push({ id: e.id, reason: 'too many today' }); continue; }
      const start = e.ts - e.durationSec * 1000;
      if (u.events.some((o) => o.ts > start + 5000 && o.ts - o.durationSec * 1000 < e.ts - 5000)) { out.rejected.push({ id: e.id, reason: 'overlaps another' }); continue; }
      u.events.push({ ...e, at: now }); have.add(e.id); today++; out.accepted++;
    }
    if (out.accepted) saveUser(id);
    return out;
  }

  async function publicRoute(req, res, parts, url) {
    const reply = (code, obj) => send(res, code, obj, { 'Cache-Control': 'no-store' });
    try {
      if (!on()) return reply(404, { error: 'Points are turned off', off: true });
      if (!ipCalls.take(clientIp(req))) throw err('rate', 'Too many requests. Please try again in a minute.', 429);
      const what = parts[2] || '';
      if (req.method === 'GET' && what === 'config') return reply(200, { on: true, config: cfg });
      if (req.method === 'GET' && what === 'leaderboard') {
        const period = String(url.searchParams.get('period') || 'week');
        if (!PERIODS.includes(period)) throw err('period', 'Period must be week, month, season or all.');
        const country = String(url.searchParams.get('country') || '').toUpperCase();
        if (country && !/^[A-Z]{2}$/.test(country)) throw err('country', 'Country must be a two letter code.');
        const limit = Math.max(1, Math.min(LB_MAX, parseInt(url.searchParams.get('limit'), 10) || 50));
        const rows = board(period, country);
        let me = null;
        if (req.headers.authorization) { const { user } = who(req); me = rows.find((r) => r.id === user.id); me = me ? { rank: me.rank, points: me.points } : null; }
        return reply(200, { period, country, season: state.seasonNo, total: rows.length, entries: rows.slice(0, limit).map(({ rank, nickname, country: c, points, streak }) => ({ rank, nickname, country: c, points, streak })), me });
      }
      const { user } = who(req);
      if (req.method === 'GET' && what === 'me') return reply(200, meView(user.id));
      if (req.method === 'POST' && what === 'events') {
        if (!calls.take(user.id)) throw err('rate', 'Too many requests. Please try again in a minute.', 429);
        const b = await body(req, 120_000);
        // Signed in still? An account deleted while the body was arriving must not get a points file back.
        if (who(req).user.id !== user.id) throw err('token', 'Sign in first.', 401);
        if (!b || !Array.isArray(b.events) || b.events.length > MAX_EVENTS_PER_CALL) throw err('events', `Send a list of at most ${MAX_EVENTS_PER_CALL} events.`);
        return reply(200, { ...addEvents(user.id, b.events), me: meView(user.id) });
      }
      if (req.method === 'PUT' && what === 'profile') {
        const input = await body(req, 2000);
        if (who(req).user.id !== user.id) throw err('token', 'Sign in first.', 401);
        const u = userOf(user.id);
        u.profile = cleanProfile(input, takenBy, user.id);
        changes.forget('points-board:' + user.id); // their own choice now: a helper's Undo never puts them back on the board
        saveUser(user.id);
        return reply(200, meView(user.id));
      }
      return reply(404, { error: 'not found' });
    } catch (e) {
      const x = httpError.describe(e); // engine and file errors: a plain 500, details to the log only
      if (x.internal) console.error(`${req.method} /api/points failed:`, e && e.stack ? e.stack : e);
      return reply(x.status, x.body);
    }
  }

  const topFor = (period, limit) => board(period).slice(0, limit);
  const adminRows = (period) => {
    const rows = [];
    for (const [id, u] of users) { const pts = pointsFor(id, period); if (pts > 0 || u.profile.optIn) rows.push({ id, nickname: u.profile.optIn ? u.profile.nickname : '', country: u.profile.country || '', onBoard: !!u.profile.optIn && !u.hidden, hidden: !!u.hidden, points: pts, streak: calc(id).streak.current }); }
    return rows.sort((a, b) => b.points - a.points);
  };

  async function adminRoute(req, res, parts, url) {
    try {
      const what = parts[3] || '';
      const period = String(url.searchParams.get('period') || 'week');
      if (!PERIODS.includes(period)) throw err('period', 'Period must be week, month, season or all.');
      if (req.method === 'GET' && what === 'config') return send(res, 200, { on: on(), config: cfg, defaults: P.DEFAULT_CONFIG, season: { no: state.seasonNo, start: state.seasonStart }, banis }, { 'Cache-Control': 'no-store' });
      if (req.method === 'PUT' && what === 'config') {
        // _was: the numbers the page was opened with. Somebody else's newer formula is not written over without a word.
        const b = await body(req, 200_000), next = P.cleanConfig(b), same = (x) => !diff(x, cfg).length;
        if (b._was && !same(P.cleanConfig(b._was)) && !same(next)) throw Object.assign(new Error('Somebody else changed the points formula after you opened this page. Nothing was saved. Open the page again to see it as it is now.'), { status: 409 });
        const before = saveConfig(next);
        const said = diff(before, cfg).map((s) => `${numberName(s.p)}: ${s.b ?? 'empty'} → ${s.a ?? 'empty'}`);
        changes.say(`Seva points formula: ${said.length ? said.slice(0, 5).join('; ') + (said.length > 5 ? ` and ${said.length - 5} more` : '') : 'saved, nothing was different'}`);
        return send(res, 200, { on: on(), config: cfg });
      }
      if (req.method === 'GET' && what === 'top') {
        const limit = Math.max(1, Math.min(500, parseInt(url.searchParams.get('limit'), 10) || 50));
        const words = String(url.searchParams.get('q') || '').slice(0, 60).toLowerCase().split(/\s+/).filter(Boolean);
        const found = adminRows(period).map((r, i) => ({ ...r, place: i + 1 }))
          .filter((r) => words.every((w) => `${r.nickname} ${r.country} ${r.id}`.toLowerCase().includes(w)));
        return send(res, 200, { period, people: users.size, matches: found.length, entries: found.slice(0, limit) }, { 'Cache-Control': 'no-store' });
      }
      if (req.method === 'POST' && what === 'preview') {
        // The unsaved form is scored as it stands, so the owner sees a change before saving it.
        const b = await body(req, 200_000);
        return send(res, 200, P.preview(P.cleanConfig(b && b.config), b || {}), { 'Cache-Control': 'no-store' });
      }
      if (req.method === 'POST' && what === 'hide') {
        const b = await body(req, 1000);
        if (typeof b.id !== 'string' || !users.has(b.id)) throw err('id', 'That person is not there.', 404);
        savePerson(b.id, { ...personOf(users.get(b.id)), hidden: b.hidden !== false }, 'points:' + b.id);
        return send(res, 200, { ok: true, hidden: users.get(b.id).hidden });
      }
      if (req.method === 'DELETE' && what === 'board' && parts[4]) {
        const u = users.get(parts[4]);
        if (!u) throw err('id', 'That person is not there.', 404);
        savePerson(parts[4], { profile: { optIn: false }, hidden: false }, 'points-board:' + parts[4]); // off the board; their own points stay theirs
        changes.say('Seva points: a person taken off the leaderboard');
        return send(res, 200, { ok: true });
      }
      if (req.method === 'POST' && what === 'season' && parts[4] === 'reset') {
        // Archives nothing and deletes nothing: the season board starts again from now; all-time points stay.
        const old = state.seasonNo;
        saveSeason({ seasonStart: Date.now(), seasonNo: old + 1 });
        changes.say(`Seva points: season ${state.seasonNo} started`);
        return send(res, 200, { ok: true, season: state.seasonNo, start: state.seasonStart, previous: old });
      }
      if (req.method === 'GET' && what === 'export.csv') {
        const lines = [['rank', 'nickname', 'country', 'points', 'streak', 'on_board', 'hidden_by_admin', 'id'].join(',')];
        adminRows(period).forEach((r, i) => lines.push([i + 1, r.nickname, r.country, r.points, r.streak, r.onBoard, r.hidden, r.id].map(csvCell).join(',')));
        res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="sangat-saathi-points-${period}-${new Date().toISOString().slice(0, 10)}.csv"`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
        return res.end(lines.join('\n') + '\n');
      }
      return send(res, 404, { error: 'not found' });
    } catch (e) {
      const x = httpError.describe(e);
      if (x.internal) console.error(`${req.method} /api/admin/points failed:`, e && e.stack ? e.stack : e);
      return send(res, x.status, x.body);
    }
  }

  // Download my data and Delete account (backend/accounts.js calls these).
  const exportFor = (id) => { const u = users.get(id); return u ? { profile: u.profile, hiddenByAdmin: !!u.hidden, events: u.events.map(({ at, ...e }) => e), points: sums(id) } : null; };
  const deleteFor = (id) => { if (!ID_FILE.test(id)) return; for (const s of ['points:', 'points-board:']) changes.forget(s + id); users.delete(id); cache.delete(id); boardCache = new Map(); removeStore(path.join(usersDir, id + '.json')); };
  const counts = () => ({ on: on(), people: users.size, onBoard: [...users.values()].filter((u) => u.profile.optIn && !u.hidden).length, season: state.seasonNo });

  return { publicRoute, adminRoute, undoDoc, exportFor, deleteFor, counts, addEvents, board, topFor, meView, getConfig: () => cfg };
}

module.exports = { routes, cleanProfile, PERIODS, NICK_RE };
