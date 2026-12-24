// Broken and missing Library recordings, for the dashboard (docs/KIRTAN-LIBRARY.md, "Broken and missing recordings").
//
// BROKEN: a recording that is listed but does not play. Two sources, and each row says which:
//   - this check: every Library link (SikhLive.com) is asked for its headers with the dashboard's own Check link
//     (backend/linkcheck.js), one recording every STEP_MS, never two at once, so a few thousand take a day or two.
//     Broken: HTTP 404 or 410, or a web page instead of a recording. Any other failure (a time limit, 403, 500) is
//     "unclear" and never counted as broken: the site may only be busy, or our own internet down.
//   - listeners: REPORTS or more failures in the app (backend/listenfail.js), a bad connection of their own not counted,
//     that no later check found working. A reported recording is checked first.
// MISSING: a recording listed as a file of ours whose file is not on the server: our own kirtan copies
//   (kirtan-local.json) and the owner's private library (told to the owner only). Library links are not files of ours,
//   so nothing of theirs can be missing.
// Every number says how far the check has got and when it was last known. What is not known is null, never 0.
//
// Kept in DATA_DIR/library-check.json (never committed): per recording the time, one word and a short reason. No audio
// is downloaded, no recording is hidden or changed. LIBRARY_CHECK=off stops the timer; Check again still works.
// Zero dependencies; tested by libraryhealth.test.js.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const linkcheck = require('./linkcheck');
const { writeAtomic } = require('./atomicjson');

const FILE = 'library-check.json';
const HOUR = 3600 * 1000, DAY = 24 * HOUR;
const STEP_MS = 20 * 1000;
const FIRST_MS = 5 * 60 * 1000; // after a start; no test runs this long
const AGAIN_MS = { ok: 30 * DAY, broken: DAY, unclear: 6 * HOUR };
const REST_MS = HOUR; // the site gave no answer QUIET times in a row: leave it alone for a while
const QUIET = 3;
const SAVE_EVERY = 15;
const REPORTS = 3; // as "Not available now" in the app (backend/listenfail.js)
const LOOK_AGAIN_MS = 10 * 60 * 1000; // the files on the disk are looked at again after this long
const PAGE = 50;

const s = (v) => (v == null ? '' : String(v)).trim();
const tag = (url) => crypto.createHash('sha1').update(s(url)).digest('hex').slice(0, 8);

// linkcheck's answer -> { r: 'ok' | 'broken' | 'unclear', why, quiet }. siteOk: this site gave a real recording lately,
// so a web page in its place is about this recording and not about the whole site.
function judge(c, siteOk) {
  if (c.error && !c.status) return { r: 'unclear', why: linkcheck.describe(c), quiet: !/not checked/.test(c.error) };
  if (c.status === 404 || c.status === 410) return { r: 'broken', why: `HTTP ${c.status}` };
  if (!c.ok || c.error) return { r: 'unclear', why: linkcheck.describe(c) };
  if (/^\s*(text\/html|application\/xhtml)/i.test(c.type)) return siteOk ? { r: 'broken', why: 'a web page instead of the recording' } : { r: 'unclear', why: 'a web page instead of the recording' };
  return { r: 'ok', why: '' };
}

// What listeners reported about one recording, their own bad connection left out.
function reportOf(x) {
  const n = Object.entries((x && x.reasons) || {}).reduce((sum, [why, c]) => sum + (['network', 'offair'].includes(why) ? 0 : Number(c) || 0), 0);
  return { n, at: Date.parse(s(x && x.last)) || 0 };
}

// tracks(): the listed Library tracks [{ id, url, title, artist, shown }], or null when there is no library.
// reports(): { <id>: { count, last, reasons } } from listeners. copies(), own(): { state: 'on' | 'off' | 'none', items: [{ id, title, artist, file, disk }] }.
function create({ dataDir, tracks, reports = () => ({}), copies = () => ({ state: 'none', items: [] }), own = () => ({ state: 'none', items: [] }), isOn = () => true, send, body,
  now = Date.now, log = console.error, check = (url) => linkcheck.checkLink(url), stepMs = STEP_MS }) {
  const file = path.join(dataDir, FILE);
  let seen = new Map(), siteOk = 0, unsaved = 0, quiet = 0, restUntil = 0, busy = false, timer = null;
  const born = now();
  if (fs.existsSync(file)) {
    try {
      const j = JSON.parse(fs.readFileSync(file, 'utf8'));
      for (const [id, x] of Object.entries((j && j.tracks) || {})) if (Array.isArray(x) && Number.isFinite(x[0]) && AGAIN_MS[x[1]] && typeof x[3] === 'string') seen.set(id, { at: x[0], r: x[1], why: s(x[2]).slice(0, 120), tag: x[3], tried: Number.isFinite(x[4]) ? x[4] : x[0] });
      siteOk = Number.isFinite(j && j.siteOk) ? j.siteOk : 0;
    } catch (e) { log(`${FILE} not readable (${e.message}): the Library check starts again from nothing`); seen = new Map(); }
  }
  const store = () => { unsaved = 0; try { writeAtomic(file, JSON.stringify({ siteOk, tracks: Object.fromEntries([...seen].map(([id, x]) => [id, [x.at, x.r, x.why, x.tag, x.tried]])) }), { mode: 0o600 }); } catch (e) { log(`${FILE} could not be written: ${e.message}`); } };
  // The last result of a track, unless its link was changed since.
  const last = (t) => { const x = seen.get(t.id); return x && x.tag === tag(t.url) ? x : null; };

  // Which one next: reported by listeners since it was last looked at, then never looked at (shown ones first), then the one waiting longest.
  function pick(list) {
    const rep = reports(), at = now(); let best = null, score = 0;
    for (const t of list) {
      const x = last(t), r = rep[t.id] ? reportOf(rep[t.id]) : null;
      let p = 0;
      if (r && r.n && (!x || r.at > x.tried)) p = 4e15; else if (!x) p = t.shown === false ? 2e15 : 3e15; else if (at - x.tried >= AGAIN_MS[x.tried > x.at ? 'unclear' : x.r]) p = at - x.tried;
      if (p > score) { best = t; score = p; }
    }
    return best;
  }
  async function look(t) {
    const v = judge(await check(t.url), now() - siteOk < DAY);
    if (v.r === 'ok') siteOk = now();
    quiet = v.quiet ? quiet + 1 : 0;
    if (quiet >= QUIET) { restUntil = now() + REST_MS; quiet = 0; }
    // An unclear answer takes back nothing that was known: a 404 of yesterday is still the last word on it.
    const x = last(t);
    seen.set(t.id, v.r === 'unclear' && x && x.r !== 'unclear' ? { ...x, tried: now() } : { at: now(), r: v.r, why: v.why, tag: tag(t.url), tried: now() });
    if (++unsaved >= SAVE_EVERY) store();
    return v;
  }
  async function tick() {
    if (busy || !isOn() || now() < born + FIRST_MS || now() < restUntil) return null;
    const list = tracks(); if (!list || !list.length) return null;
    const t = pick(list); if (!t) { if (unsaved) store(); return null; }
    busy = true;
    try { return { id: t.id, ...(await look(t)) }; } catch (e) { log('library check failed: ' + e.message); return null; } finally { busy = false; }
  }

  function broken(list) {
    const rep = reports(), out = [];
    for (const t of list) {
      const x = last(t), r = rep[t.id] ? reportOf(rep[t.id]) : { n: 0, at: 0 };
      const byCheck = !!x && x.r === 'broken', byListeners = r.n >= REPORTS && !(x && x.r === 'ok' && x.at > r.at);
      if (byCheck || byListeners) out.push({ id: t.id, title: t.title, artist: t.artist, shown: t.shown !== false, byCheck, byListeners, reports: r.n, why: byCheck ? x.why : '', at: byCheck ? x.at : r.at });
    }
    return out;
  }

  // ---------- files of ours: is each listed file on the disk? ----------
  const looked = new Map(); // which -> { key, at, gone }
  async function gone(which, set, key) {
    const hit = looked.get(which);
    if (hit && hit.key === key && now() - hit.at < LOOK_AGAIN_MS) return hit;
    const out = []; let next = 0;
    const worker = async () => { while (next < set.items.length) { const it = set.items[next++]; let there = false; try { there = !!it.disk && (await fs.promises.stat(it.disk)).isFile(); } catch { /* not there */ } if (!there) out.push(it.id); } };
    await Promise.all(Array.from({ length: 16 }, worker));
    const v = { key, at: now(), gone: new Set(out) }; looked.set(which, v); return v;
  }
  async function files(which, get, fresh = false) {
    const set = get(); if (fresh) looked.delete(which);
    if (set.state !== 'on') return { state: set.state, of: 0, missing: null, at: 0, list: [] };
    const v = await gone(which, set, set.key ?? set.items.length);
    return { state: 'on', of: set.items.length, missing: v.gone.size, at: v.at, list: set.items.filter((it) => v.gone.has(it.id)).map((it) => ({ id: it.id, title: it.title, artist: it.artist, file: it.file || '' })) };
  }

  async function view(owner, fresh = false) {
    const list = tracks(), n = (r) => list.filter((t) => { const x = last(t); return !!x && x.r === r; }).length;
    let library = null;
    if (list) {
      const ok = n('ok'), bad = n('broken'), unclear = n('unclear'), rows = broken(list), rep = reports();
      const at = list.reduce((m, t) => { const x = last(t); return x && x.at > m ? x.at : m; }, 0);
      library = { of: list.length, checked: ok + bad, unclear, waiting: list.length - ok - bad - unclear, broken: ok + bad + rows.length ? rows.length : null, byCheck: rows.filter((x) => x.byCheck).length, byListeners: rows.filter((x) => x.byListeners).length,
        reportedLess: list.filter((t) => { const r = rep[t.id] ? reportOf(rep[t.id]).n : 0; return r > 0 && r < REPORTS; }).length, at, running: !!timer && isOn(), resting: now() < restUntil ? restUntil : 0, perDay: Math.round(DAY / stepMs) };
    }
    const { list: a, ...own1 } = await files('copies', copies, fresh); void a;
    const out = { library, copies: own1 };
    if (owner) { const { list: b, ...p } = await files('own', own, fresh); void b; out.own = p; }
    return out;
  }

  // GET  /api/admin/library-health                                   the counts (fresh=1: look at the disk again now)
  // GET  /api/admin/library-health/list?of=broken|copies|own&offset=  the recordings behind a count, 50 at a time
  // POST /api/admin/library-health/check { id }                      one Library recording, now
  async function adminRoute(req, res, parts, url, by) {
    const head = { 'Cache-Control': 'no-store' };
    if (req.method === 'GET' && !parts[3]) return send(res, 200, await view(by.owner, url.searchParams.get('fresh') === '1'), head);
    if (req.method === 'GET' && parts[3] === 'list' && !parts[4]) {
      const of = url.searchParams.get('of'), offset = Math.max(0, Math.floor(Number(url.searchParams.get('offset')) || 0));
      if (!['broken', 'copies', 'own'].includes(of) || (of === 'own' && !by.owner)) return send(res, 404, { error: 'No such list' }, head);
      const rows = of === 'broken' ? broken(tracks() || []) : (await files(of, of === 'own' ? own : copies)).list;
      // The private library's file names stay where they are (docs/LOCAL-LIBRARY.md).
      return send(res, 200, { of, total: rows.length, offset, limit: PAGE, items: rows.slice(offset, offset + PAGE).map((x) => (of === 'own' ? { id: x.id, title: x.title, artist: x.artist } : x)) }, head);
    }
    if (req.method === 'POST' && parts[3] === 'check' && !parts[4]) {
      const b = await body(req, 1000), t = (tracks() || []).find((x) => x.id === b.id);
      if (!t) return send(res, 404, { error: 'That recording is not in the Library' }, head);
      const v = await look(t); store();
      return send(res, 200, { id: t.id, result: v.r, why: v.why }, head);
    }
    return send(res, 404, { error: 'not found' }, head);
  }

  function start() { stop(); timer = setInterval(tick, stepMs); if (timer.unref) timer.unref(); }
  function stop() { clearInterval(timer); timer = null; if (unsaved) store(); }
  return { start, stop, tick, view, adminRoute };
}

module.exports = { FILE, STEP_MS, FIRST_MS, REPORTS, REST_MS, QUIET, judge, reportOf, create };
