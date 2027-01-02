// Daily Hukamnama of Sri Harmandir Sahib (feat_daily_hukamnama, off by default). Zero dependencies.
//
// Every morning at 05:30 IST (retries at 06:00, 06:30, 07:00 and 08:00 while the day is not complete) the server makes ONE
// polite request to the SGPC page (https://hs.sgpc.net/index.php) and reads only four facts from it, by parsing:
// the date, the Ang, and the links labelled "Hukamnama Audio" and "Katha Audio". File names are never guessed (the
// page used DDMMYY names when this was written: a date-built name would be wrong). The text of the Hukamnama is NOT
// taken from SGPC: Gurmukhi, transliteration, English, Punjabi and Hindi come from BaniDB's daily hukamnama for the
// same date (GET https://api.banidb.com/v2/hukamnamas/YYYY/MM/DD). One record per date is kept in
// DATA_DIR/hukamnama/<date>.json: that is the archive.
//
// Audio is NEVER downloaded, stored or proxied here. The app plays the SGPC link itself, with credit, and shows the
// text alone when it fails. Line timings for karaoke are made on the owner's PC (scripts/daily-hukamnama) and land
// in DATA_DIR/hukamnama/timings/<date>.json, in the kirtan line timings format (backend/kirtanlines.js) with the id
// "hukamnama-<date>"; the app gets them only when graded A or B and deployable. See docs/DAILY-HUKAMNAMA.md.
const fs = require('fs');
const path = require('path');
const { writeAtomic } = require('./atomicjson');
const { checkKirtanLines, servable } = require('./kirtanlines');

const SGPC_PAGE = 'https://hs.sgpc.net/index.php';
const BANIDB = 'https://api.banidb.com/v2';
// Hours and minutes in IST (UTC+5:30, no daylight saving). The first is the daily run; the others are retries that
// only run while the day is not complete (text from BaniDB and the Hukamnama Audio link from SGPC). The first is before
// 06:00, when the app's own reminder rings. While SGPC still shows yesterday nothing of it is used, and the next one asks again.
const SLOTS = ['05:30', '06:00', '06:30', '07:00', '08:00'];
const IST_MIN = 330;
const USER_AGENT = 'SangatSaathi-daily-hukamnama/1.0 (one request a day; until the day is there, at most five)';
const TIMEOUT_MS = 20000;
// The dashboard's Refetch asks SGPC again at most once a minute; within a minute it refetches the BaniDB text only.
const SGPC_GAP_MS = 60 * 1000;
// A catch-up run when the server starts after 05:30 with today missing, at most once an hour.
const CATCH_UP_GAP_MS = 60 * 60 * 1000;
const LOG_KEEP = 200;
const LIMITS = { lines: 300, text: 4000, url: 500 };
const CREDIT = {
  text: 'Gurbani, transliteration and translations: BaniDB (api.banidb.com)',
  audio: 'Audio: SGPC, Sachkhand Sri Harmandir Sahib, Sri Amritsar (hs.sgpc.net)',
  page: SGPC_PAGE,
};
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIMINGS_ID = (date) => `hukamnama-${date}`;

// ---------- IST dates and the schedule ----------
const pad = (n) => String(n).padStart(2, '0');
function istDate(now = new Date()) {
  const d = new Date(now.getTime() + IST_MIN * 60000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}
function isDate(s) {
  if (typeof s !== 'string' || !DATE_RE.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d && y >= 2000 && y <= 2100;
}
// The moment (a Date) of slot "HH:MM" on the IST date `date`.
function slotAt(date, hhmm) {
  const [y, m, d] = date.split('-').map(Number), [h, mi] = hhmm.split(':').map(Number);
  return new Date(Date.UTC(y, m - 1, d, h, mi) - IST_MIN * 60000);
}
function addDays(date, n) {
  const [y, m, d] = date.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}
// The next slot strictly after `now`: { at: Date, date, slot, first: true for 05:30 }.
function nextSlot(now = new Date()) {
  const today = istDate(now);
  for (const date of [today, addDays(today, 1)]) {
    for (const slot of SLOTS) {
      const at = slotAt(date, slot);
      if (at > now) return { at, date, slot, first: slot === SLOTS[0] };
    }
  }
  /* istanbul ignore next */ return null;
}

// ---------- the SGPC page: date, Ang and the two audio links, nothing else ----------
const GURMUKHI_DIGITS = '੦੧੨੩੪੫੬੭੮੯';
const fromGurmukhiDigits = (s) => Number(String(s).replace(/[੦-੯]/g, (c) => GURMUKHI_DIGITS.indexOf(c)));
const unescapeHtml = (s) => String(s).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0*39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const validAng = (n) => Number.isInteger(n) && n >= 1 && n <= 1430;
const AUDIO_FILE = /\.(mp3|m4a|aac|ogg|opus|wav)(\?[^\s"'<>]*)?$/i;

// An audio link may be used only when it is https and on SGPC's own site (permission for it is the owner's job).
function audioHostOk(url, extraHosts = []) {
  let u; try { u = new URL(url); } catch { return false; }
  if (u.protocol !== 'https:' || url.length > LIMITS.url) return false;
  const h = u.hostname.toLowerCase();
  return h === 'sgpc.net' || h.endsWith('.sgpc.net') || extraHosts.includes(h);
}

// The first audio address after a label, before the next label: an <audio src>, a <source src> or a link to a file.
function audioAfter(html, label, allLabels) {
  const m = label.exec(html);
  if (!m) return { url: null, found: false };
  let end = html.length;
  for (const other of allLabels) {
    other.lastIndex = 0;
    const rest = html.slice(m.index + m[0].length);
    const o = other.exec(rest);
    if (o) end = Math.min(end, m.index + m[0].length + o.index);
  }
  const win = html.slice(m.index + m[0].length, Math.min(end, m.index + m[0].length + 3000));
  const tag = /<(audio|source)\b[^>]*?\bsrc\s*=\s*["']([^"']+)["']/i.exec(win) || /<a\b[^>]*?\bhref\s*=\s*["']([^"']+)["']/i.exec(win);
  if (!tag) return { url: null, found: true };
  const url = unescapeHtml(tag[2] || tag[1]).trim();
  if (tag[0].toLowerCase().startsWith('<a') && !AUDIO_FILE.test(url)) return { url: null, found: true };
  return { url, found: true };
}

const HUKAM_LABEL = /Hukamnama\s+Audio|ਹੁਕਮਨਾਮਾ\s+ਆਡੀਓ/i;
const KATHA_LABEL = /Katha\s+Audio|ਕਥਾ\s+ਆਡੀਓ/i;

// html -> { date, ang, time, audio: { hukamnama, katha }, problems: [] }. Only these facts are read; the Gurmukhi,
// Punjabi and English text on the page is never kept. Anything missing or doubtful is a problem, never a guess.
function parseSgpcPage(html, { extraHosts = [] } = {}) {
  const problems = [];
  const src = String(html || '');
  let date = null, ang = null, time = null;
  // 1. The page's own data block (used by its PDF button): read date, ang and time only.
  const block = /<script\b[^>]*\bid\s*=\s*["']hukamnamaPdfData["'][^>]*>([\s\S]*?)<\/script>/i.exec(src);
  if (block) {
    let j = null; try { j = JSON.parse(block[1]); } catch { problems.push('The page data block is not readable JSON'); }
    if (j && typeof j === 'object') {
      if (isDate(j.date)) date = j.date;
      const a = Number(String(j.ang ?? '').trim());
      if (validAng(a)) ang = a;
      if (typeof j.hukamnama_time === 'string' && /^\d{2}:\d{2}(:\d{2})?$/.test(j.hukamnama_time)) time = j.hukamnama_time.slice(0, 5);
    }
  }
  // Scripts, styles and comments are left out of the rest, so no text in them is mistaken for the page.
  const page = src.replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  // 2. The date line under the title: "25-11-2026  05:30 AM" (day first).
  const shown = /customDate[^>]*>(?:\s*<[^>]+>)*\s*(\d{2})-(\d{2})-(\d{4})(?:\s+(\d{1,2}):(\d{2})\s*([AP]M))?/i.exec(page);
  if (shown) {
    const d = `${shown[3]}-${shown[2]}-${shown[1]}`;
    if (!isDate(d)) problems.push(`The date on the page (${shown[1]}-${shown[2]}-${shown[3]}) is not a real date`);
    else if (date && d !== date) { problems.push(`The page shows two dates (${d} and ${date}); none is used`); date = null; }
    else date = d;
    if (!time && shown[4]) time = `${pad((Number(shown[4]) % 12) + (/p/i.test(shown[6]) ? 12 : 0))}:${shown[5]}`;
  }
  // 3. The Ang: "(Ang: 504)" or "(ਅੰਗ: ੫੦੪)".
  const en = /\(\s*Ang\s*:?\s*(\d{1,4})\s*\)/i.exec(page), pa = /\(\s*ਅੰਗ\s*:?\s*([੦-੯]{1,4})\s*\)/.exec(page);
  const shownAng = en ? Number(en[1]) : pa ? fromGurmukhiDigits(pa[1]) : null;
  if (shownAng != null && validAng(shownAng)) {
    if (ang && shownAng !== ang) { problems.push(`The page shows two Angs (${ang} and ${shownAng}); none is used`); ang = null; }
    else ang = shownAng;
  }
  if (!date) problems.push('No date found on the page');
  if (!ang) problems.push('No Ang found on the page');
  // 4. The two audio links, each by its label.
  const labels = [new RegExp(HUKAM_LABEL.source, 'gi'), new RegExp(KATHA_LABEL.source, 'gi')];
  const audio = { hukamnama: null, katha: null };
  for (const [key, label, name] of [['hukamnama', HUKAM_LABEL, 'Hukamnama Audio'], ['katha', KATHA_LABEL, 'Katha Audio']]) {
    const r = audioAfter(page, label, labels.filter((l) => l.source !== label.source));
    if (!r.found) { problems.push(`No "${name}" label on the page`); continue; }
    if (!r.url) { problems.push(`"${name}" has no audio link`); continue; }
    if (!audioHostOk(r.url, extraHosts)) { problems.push(`"${name}" links to ${r.url.slice(0, 120)}, which is not an https address on sgpc.net; not used`); continue; }
    audio[key] = r.url;
  }
  if (audio.hukamnama && audio.hukamnama === audio.katha) { problems.push('Hukamnama Audio and Katha Audio are the same link; neither is used'); audio.hukamnama = audio.katha = null; }
  return { date, ang, time, audio, problems };
}

// ---------- BaniDB: the text ----------
const str = (v, max = LIMITS.text) => (typeof v === 'string' ? v.normalize('NFC').trim().slice(0, max) : '');
const pick = (...v) => v.map((x) => str(x)).find(Boolean) || '';
const uni = (x) => (x && typeof x === 'object' ? x.unicode : x);
function banidbDate(j) {
  const g = j && j.date && j.date.gregorian;
  if (!g || !g.year || !g.month || !g.date) return null;
  const d = `${g.year}-${pad(g.month)}-${pad(g.date)}`;
  return isDate(d) ? d : null;
}
// BaniDB /hukamnamas/YYYY/MM/DD -> { date, ang, shabadIds, lines }. Each line keeps BaniDB's ids, so the PC aligner and
// the app agree on which line is which.
function fromBaniDB(j) {
  const shabads = Array.isArray(j && j.shabads) ? j.shabads : [];
  const lines = [];
  for (const s of shabads) {
    for (const v of Array.isArray(s && s.verses) ? s.verses : []) {
      const gurmukhi = str(v && v.verse && v.verse.unicode, 1000);
      if (!gurmukhi || !Number.isInteger(v.verseId)) continue;
      const tr = v.translation || {}, tl = v.transliteration || {}, en = tr.en || {}, pu = tr.pu || {}, hi = tr.hi || {};
      const translitHi = pick(tl.hi, tl.hindi);
      lines.push({
        id: v.verseId, shabad: Number.isInteger(v.shabadId) ? v.shabadId : null,
        ang: Number.isInteger(v.pageNo) ? v.pageNo : null, line: Number.isInteger(v.lineNo) ? v.lineNo : null,
        // BaniDB's mark of a Gurbani line: Prof. Sahib Singh's meaning. A heading has none (src/dailyhukamnama/logic.ts headingFrom).
        meant: !!str(uni(pu.ss)), gurmukhi, translit: pick(tl.en, tl.english), translitHi: /[ऀ-ॿ]/.test(translitHi) ? translitHi : '',
        english: pick(en.bdb, en.ssk, en.ms), punjabi: pick(uni(pu.ss), uni(pu.ft), uni(pu.bdb), uni(pu.ms)), hindi: pick(hi.ss, hi.sts),
      });
      if (lines.length >= LIMITS.lines) break;
    }
  }
  const first = shabads[0] && shabads[0].shabadInfo;
  const ang = first && validAng(first.pageNo) ? first.pageNo : lines[0] && validAng(lines[0].ang) ? lines[0].ang : null;
  const shabadIds = (Array.isArray(j && j.shabadIds) ? j.shabadIds : shabads.map((s) => s && s.shabadInfo && s.shabadInfo.shabadId)).filter(Number.isInteger);
  return { date: banidbDate(j), ang, shabadIds, lines };
}

// ---------- records ----------
// A day is complete when it has the text and the Hukamnama Audio link (Katha is not always there).
const complete = (rec) => !!(rec && Array.isArray(rec.lines) && rec.lines.length && rec.audio && rec.audio.hukamnama);
function angCheck(rec) {
  if (!rec.sgpc || !rec.sgpc.ang || !rec.ang) return 'unknown';
  return rec.sgpc.ang === rec.ang ? 'same' : 'differs';
}

// What the app gets: no errors or attempt details, timings only when they may be shown.
function publicRecord(rec, timings) {
  if (!rec) return null;
  const audio = {};
  if (rec.audio && rec.audio.hukamnama) audio.hukamnama = rec.audio.hukamnama;
  if (rec.audio && rec.audio.katha) audio.katha = rec.audio.katha;
  return {
    date: rec.date, ang: rec.ang, shabadIds: rec.shabadIds || [], time: (rec.sgpc && rec.sgpc.time) || null,
    lines: rec.lines || [], audio, credit: CREDIT, timings: timings && servable(timings) ? timings : null, fetchedAt: rec.fetchedAt || null,
  };
}
const archiveItem = (rec, timings) => ({
  date: rec.date, ang: rec.ang, lines: (rec.lines || []).length,
  audio: !!(rec.audio && rec.audio.hukamnama), katha: !!(rec.audio && rec.audio.katha),
  karaoke: timings && servable(timings) ? timings.grade : '',
});

// Line timings for a date, checked like the kirtan files. null when missing; { error } when the file is refused.
function readTimingsFile(file, date) {
  let raw;
  try { raw = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return e.code === 'ENOENT' ? null : { error: 'not readable JSON' }; }
  try { return checkKirtanLines(raw, TIMINGS_ID(date)); } catch (e) { return { error: e.message }; }
}

// ---------- the service: fetching, storage, schedule and routes ----------
function create({
  dataDir, config, send, body, textWanted = () => false, fetchImpl = (...a) => fetch(...a), now = () => new Date(), log = () => {},
  sgpcUrl = process.env.HUKAMNAMA_SGPC_URL || SGPC_PAGE, banidbBase = (process.env.HUKAMNAMA_BANIDB_URL || BANIDB).replace(/\/$/, ''),
  extraHosts = String(process.env.HUKAMNAMA_AUDIO_HOSTS || '').split(',').map((h) => h.trim().toLowerCase()).filter(Boolean),
}) {
  const dir = path.join(dataDir, 'hukamnama'), tdir = path.join(dir, 'timings'), logFile = path.join(dir, 'log.json');
  fs.mkdirSync(tdir, { recursive: true });
  const file = (date) => path.join(dir, date + '.json');
  const read = (date) => { try { return JSON.parse(fs.readFileSync(file(date), 'utf8')); } catch { return null; } };
  const write = (rec) => { writeAtomic(file(rec.date), JSON.stringify(rec, null, 1)); };
  const dates = () => { try { return fs.readdirSync(dir).filter((n) => /^\d{4}-\d{2}-\d{2}\.json$/.test(n)).map((n) => n.slice(0, 10)).filter(isDate).sort().reverse(); } catch { return []; } };
  const timings = (date) => { const t = readTimingsFile(path.join(tdir, date + '.json'), date); return t && !t.error ? t : null; };
  const timingsState = (date) => readTimingsFile(path.join(tdir, date + '.json'), date);
  const readLog = () => { try { const l = JSON.parse(fs.readFileSync(logFile, 'utf8')); return Array.isArray(l) ? l : []; } catch { return []; } };
  const addLog = (entry) => {
    const l = [entry, ...readLog()].slice(0, LOG_KEEP);
    writeAtomic(logFile, JSON.stringify(l, null, 1));
  };
  let lastSgpcAt = 0, running = null;

  async function get(url, accept) {
    const r = await fetchImpl(url, { headers: { 'User-Agent': USER_AGENT, Accept: accept }, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const text = await r.text();
    if (text.length > 2_000_000) throw new Error('answer too large');
    return text;
  }

  // Fetch (or refetch) one date. The SGPC page shows only the current Hukamnama, so it is asked only for today's date
  // (IST) and its facts are used only when the page itself says that date. Good earlier values are never replaced by a
  // failed attempt. Returns the saved record.
  async function fetchDay(date, reason = 'manual', { askSgpc = true } = {}) {
    if (!isDate(date)) throw Object.assign(new Error('date must look like 2026-11-25'), { field: 'date' });
    const at = now();
    const old = read(date) || { date };
    const rec = { ...old, date, audio: { ...(old.audio || {}) } };
    const entry = { at: at.toISOString(), date, reason, banidb: '', sgpc: '' };
    // The text, from BaniDB.
    try {
      const [y, m, d] = date.split('-');
      const j = JSON.parse(await get(`${banidbBase}/hukamnamas/${y}/${m}/${d}`, 'application/json'));
      const b = fromBaniDB(j);
      if (b.date !== date) throw new Error(`BaniDB answered for ${b.date || 'no date'}, not ${date}`);
      if (!b.lines.length) throw new Error('BaniDB returned no lines');
      Object.assign(rec, { ang: b.ang, shabadIds: b.shabadIds, lines: b.lines, banidbAt: at.toISOString(), banidbError: '' });
      entry.banidb = `ok, ${b.lines.length} lines, Ang ${b.ang}`;
    } catch (e) {
      rec.banidbError = e.message || String(e);
      entry.banidb = 'failed: ' + rec.banidbError;
    }
    // The audio links, from SGPC: one request, today only, at most once a minute.
    const today = istDate(at);
    if (!askSgpc) entry.sgpc = 'not asked';
    else if (date !== today) entry.sgpc = `not asked: the SGPC page shows only today's Hukamnama (${today})`;
    else if (at.getTime() - lastSgpcAt < SGPC_GAP_MS) entry.sgpc = 'not asked: asked less than a minute ago';
    else {
      lastSgpcAt = at.getTime();
      try {
        const p = parseSgpcPage(await get(sgpcUrl, 'text/html'), { extraHosts });
        if (p.date && p.date !== date) {
          rec.sgpcError = `The SGPC page shows the Hukamnama of ${p.date}, not ${date} (not updated yet); its links are not used`;
        } else if (!p.date) {
          rec.sgpcError = 'The SGPC page has no readable date; its links are not used. ' + p.problems.join('; ');
        } else {
          if (p.audio.hukamnama) rec.audio.hukamnama = p.audio.hukamnama;
          if (p.audio.katha) rec.audio.katha = p.audio.katha;
          rec.sgpc = { date: p.date, ang: p.ang, time: p.time, problems: p.problems };
          rec.sgpcAt = at.toISOString();
          rec.sgpcError = p.audio.hukamnama ? '' : p.problems.join('; ') || 'No Hukamnama Audio link';
        }
      } catch (e) {
        rec.sgpcError = 'The SGPC page could not be read: ' + (e.message || String(e));
      }
      entry.sgpc = rec.sgpcError ? 'failed: ' + rec.sgpcError : `ok${rec.audio.katha ? ', with Katha' : ', no Katha link'}`;
    }
    rec.angCheck = angCheck(rec);
    if (rec.angCheck === 'differs') entry.note = `Ang differs: BaniDB ${rec.ang}, SGPC ${rec.sgpc.ang}`;
    rec.fetchedAt = at.toISOString();
    rec.complete = complete(rec);
    entry.complete = rec.complete;
    if (rec.lines || rec.audio.hukamnama || old.lines) write(rec);
    addLog(entry);
    log(`daily hukamnama ${date} (${reason}): BaniDB ${entry.banidb}; SGPC ${entry.sgpc}`);
    return rec;
  }
  // One run at a time (a slot and a dashboard Refetch never overlap).
  const once = (fn) => { if (running) return running; running = fn().finally(() => { running = null; }); return running; };

  // ---------- schedule ----------
  let timer = null;
  const on = () => (config() || {}).feat_daily_hukamnama === 'on';
  // textWanted: somebody asked to be told when the Hukamnama comes (backend/alerts.js). Then the day's text is fetched from
  // BaniDB with this switch off too; SGPC is not asked, since only its audio links would be wanted from there.
  const wanted = () => on() || textWanted();
  const hasDay = (rec) => (on() ? complete(rec) : !!(rec && Array.isArray(rec.lines) && rec.lines.length));
  // What a slot does: nothing while nothing is wanted or the day is complete.
  async function runSlot(slot) {
    const date = istDate(now());
    if (!wanted()) return { ran: false, why: 'switched off' };
    if (hasDay(read(date))) return { ran: false, why: 'already complete' };
    return { ran: true, record: await once(() => fetchDay(date, `scheduled ${slot} IST`, { askSgpc: on() })) };
  }
  // Server started after 05:30 IST with today missing: one try, at most once an hour.
  async function catchUp() {
    const at = now(), date = istDate(at);
    if (!wanted() || at < slotAt(date, SLOTS[0]) || hasDay(read(date))) return { ran: false };
    const last = readLog().find((e) => e.date === date);
    if (last && at.getTime() - Date.parse(last.at) < CATCH_UP_GAP_MS) return { ran: false };
    return { ran: true, record: await once(() => fetchDay(date, 'catch-up after a server start', { askSgpc: on() })) };
  }
  function schedule() {
    const n = nextSlot(now());
    timer = setTimeout(() => { runSlot(n.slot).catch((e) => log('daily hukamnama slot failed: ' + e.message)).finally(schedule); }, Math.max(1000, n.at - now()));
    if (timer.unref) timer.unref();
    return n;
  }
  function start() {
    schedule();
    const c = setTimeout(() => catchUp().catch((e) => log('daily hukamnama catch-up failed: ' + e.message)), 15000);
    if (c.unref) c.unref();
  }
  const stop = () => { if (timer) clearTimeout(timer); timer = null; };
  // Today's date (IST) once its text is saved, else ''.
  const ready = () => { const date = istDate(now()), rec = read(date); return rec && Array.isArray(rec.lines) && rec.lines.length ? date : ''; };

  // ---------- routes ----------
  const nocache = { 'Cache-Control': 'no-store' };
  //   GET /api/hukamnama/today            today's record (IST), else the latest earlier one; { today, isToday } say which
  //   GET /api/hukamnama/YYYY-MM-DD       one day
  //   GET /api/hukamnama/archive?offset=&limit=   newest first: { total, offset, limit, items: [{ date, ang, audio, katha, karaoke }] }
  // All 404 while feat_daily_hukamnama is off.
  function publicRoute(req, res, parts, url) {
    if (req.method !== 'GET') return send(res, 405, { error: 'GET only' });
    if (!on()) return send(res, 404, { error: 'The daily Hukamnama is turned off' });
    const p = parts[2] || '';
    if (p === 'archive' && !parts[3]) {
      const num = (k, d) => { const v = url.searchParams.get(k); return v == null || v === '' ? d : Number(v); };
      const offset = num('offset', 0), limit = num('limit', 60);
      if (!Number.isInteger(offset) || offset < 0) return send(res, 400, { error: 'offset must be 0 or more', field: 'offset' });
      if (!Number.isInteger(limit) || limit < 1 || limit > 366) return send(res, 400, { error: 'limit must be 1 to 366', field: 'limit' });
      const all = dates().map((d) => read(d)).filter((r) => r && Array.isArray(r.lines) && r.lines.length);
      return send(res, 200, { total: all.length, offset, limit, items: all.slice(offset, offset + limit).map((r) => archiveItem(r, timings(r.date))) }, { 'Cache-Control': 'public, max-age=300' });
    }
    if (parts[3]) return send(res, 404, { error: 'not found' });
    let date = p;
    const today = istDate(now());
    if (p === 'today') {
      // The latest recorded day on or before today, so its audio and Katha can still play before the day's record is
      // saved. The answer says which day it is: `date` is the record's own day, `today` the server's day (IST) and
      // `isToday` false when it is an earlier one. The app never shows an earlier day as today's (isStale, pickCurrent).
      date = dates().find((d) => d <= today && (read(d) || {}).lines) || '';
      if (!date) return send(res, 404, { error: "Today's Hukamnama is not here yet" });
    } else if (!isDate(p)) return send(res, 400, { error: 'Use /api/hukamnama/today or /api/hukamnama/YYYY-MM-DD', field: 'date' });
    const rec = read(date);
    if (!rec || !Array.isArray(rec.lines) || !rec.lines.length) return send(res, 404, { error: `No Hukamnama saved for ${date}` });
    // An earlier day is cached briefly, so the day's own record shows soon after it is saved.
    const isToday = date === today;
    return send(res, 200, { ...publicRecord(rec, timings(date)), today, isToday }, { 'Cache-Control': p === 'today' && !isToday ? 'public, max-age=60' : 'public, max-age=300' });
  }
  //   GET  /api/admin/hukamnama            switch, schedule, every saved day with its state, the last attempts
  //   GET  /api/admin/hukamnama/YYYY-MM-DD one saved record in full (errors and SGPC facts too)
  //   POST /api/admin/hukamnama/refetch    { date }: fetch that day again now (SGPC only for today's date)
  async function adminRoute(req, res, parts) {
    if (parts[3] === 'refetch' && !parts[4] && req.method === 'POST') {
      const { date = '' } = await body(req);
      const rec = await once(() => fetchDay(String(date).trim(), 'refetch from the dashboard'));
      return send(res, 200, { ok: true, record: rec, timings: timingsState(rec.date) }, nocache);
    }
    if (parts[3] && isDate(parts[3]) && !parts[4] && req.method === 'GET') {
      const rec = read(parts[3]);
      return rec ? send(res, 200, { record: rec, timings: timingsState(parts[3]) }, nocache) : send(res, 404, { error: `No record for ${parts[3]}` });
    }
    if (parts[3] || req.method !== 'GET') return send(res, 404, { error: 'not found' });
    const n = nextSlot(now());
    const days = dates().map((d) => {
      const r = read(d) || { date: d }, t = timingsState(d);
      return {
        date: d, ang: r.ang || null, lines: (r.lines || []).length, complete: complete(r), audio: (r.audio && r.audio.hukamnama) || '', katha: (r.audio && r.audio.katha) || '',
        sgpcError: r.sgpcError || '', banidbError: r.banidbError || '', angCheck: r.angCheck || 'unknown', fetchedAt: r.fetchedAt || '',
        timings: !t ? null : t.error ? { error: t.error } : { grade: t.grade, deployable: t.deployable, occurrences: t.sequence.length, served: servable(t) },
      };
    });
    return send(res, 200, {
      featureOn: on(), today: istDate(now()), slots: SLOTS, timezone: 'IST (UTC+5:30)', nextRun: { at: n.at.toISOString(), date: n.date, slot: n.slot },
      sgpcPage: sgpcUrl === SGPC_PAGE ? SGPC_PAGE : sgpcUrl, credit: CREDIT, days, log: readLog().slice(0, 40),
    }, nocache);
  }

  return { fetchDay, runSlot, catchUp, ready, start, stop, schedule, publicRoute, adminRoute, read, dates, timings, dir, timingsDir: tdir };
}

module.exports = {
  SGPC_PAGE, BANIDB, SLOTS, USER_AGENT, CREDIT, TIMINGS_ID,
  istDate, isDate, slotAt, nextSlot, addDays, parseSgpcPage, audioHostOk, fromBaniDB, complete, publicRecord, archiveItem, readTimingsFile, create,
};
