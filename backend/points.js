// Points and streak formula (feat_points, off by default). Pure and dependency free: the server (backend/pointsapi.js) and
// the app (guest points kept on the phone, src/points) use the same rules. Written out in plain words in
// docs/POINTS-FORMULA.md. Every number is in the config below; the dashboard edits it (never code).
//
// points = x * weight(bani) per paath finished     (up to the daily cap per bani)
//        + z per mala finished                     (up to the daily cap of malas)
//        + y * min(streak days, cap) once on every day that has a paath or a mala
//        and a paath or mala done in the Amritvela window earns extra (a multiplier or a flat bonus).
// Days are the person's own local days (each event carries the time zone it was done in).
// Every number below is PROPOSED until the owner approves it.

const DAY_MS = 86400000;

// [weight, [bani ids]]: the ids are BaniDB bani ids (backend/search-banis.json). Every bani in that list has a weight.
const WEIGHT_TABLE = [
  [1, [1, 7, 14, 15, 16, 18, 22, 24, 40, 41, 42, 43, 44, 45, 47, 50, 51, 52, 53, 81, 82, 83, 84, 85]],
  [2, [8, 9, 11, 17, 23, 25, 26, 28, 38, 46, 48, 49, 79, 80, 94, 96, 97, 100, 101, 103, 104, 106, 107]],
  [3, [3, 5, 6, 27, 30, 36, 39, 88, 89, 91, 92, 93, 95, 98, 99, 102]],
  [4, [10, 21, 33, 35, 78, 86, 87, 90, 105]],
  [5, [2, 13, 32, 34]],
  [6, [4, 19, 77]],
  [7, [31]],
  [8, [12, 29]],
  [10, Array.from({ length: 22 }, (_, i) => 55 + i)], // the raag sections 55 to 76: very long
];
const WEIGHTS = Object.fromEntries(WEIGHT_TABLE.flatMap(([w, ids]) => ids.map((id) => [id, w])));

// Fastest believable recitation, in seconds, for the banis people say daily. Others: weight * minSecondsPerWeight.
// PROPOSED and not verified by ear or against real recordings.
const MIN_SECONDS = { 1: 10, 2: 420, 4: 600, 6: 180, 9: 150, 10: 300, 21: 600, 23: 150, 24: 60, 29: 900, 31: 2700, 32: 1200 };

const DEFAULT_CONFIG = {
  x: 1, // points for one paath, times the bani's weight
  y: 1, // points for one day of streak (times the streak length, up to streak.bonusCapDays)
  z: 2, // points for one finished mala (108)
  defaultWeight: 2, // for a bani that has no weight yet
  weights: WEIGHTS,
  minSeconds: MIN_SECONDS,
  minSecondsPerWeight: 90,
  minMalaSeconds: 120,
  amritvela: { on: true, startMinute: 180, endMinute: 360, mode: 'multiplier', multiplier: 1.5, flat: 2 }, // 3:00 to 6:00 local
  caps: { paathPerBani: 3, malasPerDay: 21 }, // events that count for points per local day
  streak: { bonusCapDays: 10, graceDay: false }, // graceDay: one missed day a month is forgiven
};

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const err = (field, message) => Object.assign(new Error(message), { field });
const num = (v, field, lo, hi, label = field) => {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < lo || v > hi) throw err(field, `${label} must be a number from ${lo} to ${hi}.`);
  return v;
};
const wholeNum = (v, field, lo, hi, label = field) => Math.floor(num(v, field, lo, hi, label));

// The admin's config, checked. Anything missing falls back to the default, so every bani always has a weight.
function cleanConfig(input) {
  const v = isObj(input) ? input : {};
  const d = DEFAULT_CONFIG;
  const a = isObj(v.amritvela) ? v.amritvela : {}, ca = isObj(v.caps) ? v.caps : {}, st = isObj(v.streak) ? v.streak : {};
  const weights = { ...d.weights };
  if (v.weights != null) {
    if (!isObj(v.weights)) throw err('weights', 'Weights must be a list of bani id and weight.');
    const keys = Object.keys(v.weights);
    if (keys.length > 500) throw err('weights', 'Too many weights.');
    for (const k of keys) {
      if (!/^\d{1,4}$/.test(k)) throw err('weights', `Bani id "${k}" is not a number.`);
      weights[k] = wholeNum(v.weights[k], 'weights', 0, 100, `The weight of bani ${k}`);
    }
  }
  const minSeconds = { ...d.minSeconds };
  if (v.minSeconds != null) {
    if (!isObj(v.minSeconds)) throw err('minSeconds', 'Minimum times must be a list of bani id and seconds.');
    for (const [k, s] of Object.entries(v.minSeconds).slice(0, 500)) {
      if (!/^\d{1,4}$/.test(k)) throw err('minSeconds', `Bani id "${k}" is not a number.`);
      minSeconds[k] = wholeNum(s, 'minSeconds', 0, 86400, `The minimum time of bani ${k}`);
    }
  }
  const mode = a.mode == null ? d.amritvela.mode : a.mode;
  if (mode !== 'multiplier' && mode !== 'flat') throw err('amritvela', 'Amritvela bonus must be a multiplier or a flat bonus.');
  return {
    x: num(v.x ?? d.x, 'x', 0, 1000, 'x (paath)'),
    y: num(v.y ?? d.y, 'y', 0, 1000, 'y (streak)'),
    z: num(v.z ?? d.z, 'z', 0, 1000, 'z (mala)'),
    defaultWeight: wholeNum(v.defaultWeight ?? d.defaultWeight, 'defaultWeight', 0, 100, 'Default weight'),
    weights,
    minSeconds,
    minSecondsPerWeight: wholeNum(v.minSecondsPerWeight ?? d.minSecondsPerWeight, 'minSecondsPerWeight', 0, 3600, 'Minimum seconds per weight'),
    minMalaSeconds: wholeNum(v.minMalaSeconds ?? d.minMalaSeconds, 'minMalaSeconds', 0, 3600, 'Minimum seconds per mala'),
    amritvela: {
      on: a.on == null ? d.amritvela.on : !!a.on,
      startMinute: wholeNum(a.startMinute ?? d.amritvela.startMinute, 'amritvela', 0, 1439, 'Amritvela start (minutes after midnight)'),
      endMinute: wholeNum(a.endMinute ?? d.amritvela.endMinute, 'amritvela', 1, 1440, 'Amritvela end (minutes after midnight)'),
      mode,
      multiplier: num(a.multiplier ?? d.amritvela.multiplier, 'amritvela', 1, 10, 'Amritvela multiplier'),
      flat: wholeNum(a.flat ?? d.amritvela.flat, 'amritvela', 0, 1000, 'Amritvela flat bonus'),
    },
    caps: {
      paathPerBani: wholeNum(ca.paathPerBani ?? d.caps.paathPerBani, 'caps', 0, 100, 'Daily cap per bani'),
      malasPerDay: wholeNum(ca.malasPerDay ?? d.caps.malasPerDay, 'caps', 0, 1000, 'Daily cap of malas'),
    },
    streak: {
      bonusCapDays: wholeNum(st.bonusCapDays ?? d.streak.bonusCapDays, 'streak', 0, 3650, 'Streak bonus cap (days)'),
      graceDay: st.graceDay == null ? d.streak.graceDay : !!st.graceDay,
    },
  };
}

const weightOf = (cfg, baniId) => (cfg.weights[baniId] != null ? cfg.weights[baniId] : cfg.defaultWeight);
const minSecondsOf = (cfg, e) => (e.type === 'mala' ? cfg.minMalaSeconds
  : cfg.minSeconds[e.baniId] != null ? cfg.minSeconds[e.baniId] : Math.max(30, weightOf(cfg, e.baniId) * cfg.minSecondsPerWeight));

// ---------- the person's local day and minute ----------
const formatters = new Map();
function zoneOk(tz) {
  if (typeof tz !== 'string' || !/^[A-Za-z0-9_+\-/]{1,64}$/.test(tz)) return false;
  try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch { return false; }
}
function formatter(tz) {
  let f = formatters.get(tz);
  if (!f) {
    if (formatters.size > 60) formatters.clear();
    f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    formatters.set(tz, f);
  }
  return f;
}
const pad = (n) => String(n).padStart(2, '0');
// { day: 'YYYY-MM-DD', minute: 0..1439 } for a moment, in the time zone name (falls back to the offset, minutes east of UTC).
function localParts(ts, tz, offsetMin = 0) {
  if (zoneOk(tz)) {
    const p = Object.fromEntries(formatter(tz).formatToParts(new Date(ts)).map((x) => [x.type, x.value]));
    return { day: `${p.year}-${p.month}-${p.day}`, minute: Number(p.hour) * 60 + Number(p.minute) };
  }
  const d = new Date(ts + (Number.isFinite(offsetMin) ? offsetMin : 0) * 60000);
  return { day: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`, minute: d.getUTCHours() * 60 + d.getUTCMinutes() };
}
const dayNumber = (day) => Math.floor(Date.parse(day + 'T00:00:00Z') / DAY_MS);
const inAmritvela = (cfg, minute) => {
  const { on, startMinute: s, endMinute: e } = cfg.amritvela;
  return !!on && (s < e ? minute >= s && minute < e : minute >= s || minute < e);
};

// ---------- one event as sent by the app ----------
const ID_RE = /^[A-Za-z0-9_-]{8,64}$/;
const MAX_AGE_MS = 14 * DAY_MS; // an offline phone may send late, not forever late
const MAX_AHEAD_MS = 5 * 60000; // clock error allowed
// Returns the cleaned event or { reject: 'reason' }. Never trusts a points number: any such field is dropped.
function cleanEvent(raw, cfg, now = Date.now()) {
  if (!isObj(raw)) return { reject: 'not an event' };
  const id = raw.id, type = raw.type;
  if (typeof id !== 'string' || !ID_RE.test(id)) return { reject: 'bad id' };
  if (type !== 'paath' && type !== 'mala') return { id, reject: 'unknown type' };
  const ts = raw.ts;
  if (!Number.isSafeInteger(ts) || ts <= 0) return { id, reject: 'bad time' };
  if (ts > now + MAX_AHEAD_MS) return { id, reject: 'in the future' };
  if (ts < now - MAX_AGE_MS) return { id, reject: 'too old' };
  const duration = raw.durationSec;
  if (!Number.isFinite(duration) || duration < 0 || duration > 86400) return { id, reject: 'bad duration' };
  let baniId = 0;
  if (type === 'paath') {
    baniId = raw.baniId;
    if (!Number.isSafeInteger(baniId) || baniId < 1 || baniId > 9999) return { id, reject: 'bad bani' };
  }
  const off = Number.isFinite(raw.tzOffsetMin) ? Math.max(-840, Math.min(840, Math.round(raw.tzOffsetMin))) : 0;
  const e = { id, type, ...(type === 'paath' ? { baniId } : {}), ts, durationSec: Math.round(duration), tz: zoneOk(raw.tz) ? raw.tz : '', tzOffsetMin: off };
  if (e.durationSec < minSecondsOf(cfg, e)) return { id, reject: 'too fast' };
  return e;
}

// ---------- points and streak, from the events ----------
// Ledger entries { ts, day, kind: 'paath' | 'mala' | 'streak', points, amritvela?, bonus? } and the streak. `bonus` is the
// part of `points` that came from Amritvela. `done` counts what was finished on each local day (the calendar).
function compute(events, cfg, { now = Date.now(), tz = '', tzOffsetMin = 0 } = {}) {
  const list = events.slice().sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1));
  const ledger = [];
  const paathDone = new Map(); // day|bani -> count
  const malaDone = new Map();
  const firstOfDay = new Map(); // day -> ts of its first event
  const finished = {}; // day -> { paath, mala }, capped ones too
  let last = null;
  for (const e of list) {
    const { day, minute } = localParts(e.ts, e.tz, e.tzOffsetMin);
    last = e;
    if (!firstOfDay.has(day)) firstOfDay.set(day, e.ts);
    (finished[day] ||= { paath: 0, mala: 0 })[e.type]++;
    const key = e.type === 'paath' ? `${day}|${e.baniId}` : day;
    const done = e.type === 'paath' ? paathDone : malaDone;
    const n = done.get(key) || 0;
    done.set(key, n + 1);
    const cap = e.type === 'paath' ? cfg.caps.paathPerBani : cfg.caps.malasPerDay;
    if (n >= cap) continue; // still counts for the streak, earns nothing
    const base = e.type === 'paath' ? cfg.x * weightOf(cfg, e.baniId) : cfg.z;
    const bonus = inAmritvela(cfg, minute);
    const points = bonus ? (cfg.amritvela.mode === 'multiplier' ? Math.round(base * cfg.amritvela.multiplier) : Math.round(base) + cfg.amritvela.flat) : Math.round(base);
    if (points > 0) ledger.push({ ts: e.ts, day, kind: e.type, points, ...(bonus ? { amritvela: true, bonus: points - Math.round(base) } : {}) });
  }
  // Streak: walk the active days in order. A gap of one missed day is forgiven once a month when graceDay is on.
  const days = [...firstOfDay.keys()].sort();
  const graced = new Set(); // months (YYYY-MM) whose grace day is used
  let run = 0, longest = 0, prev = null, lastRun = 0;
  const missedMonth = (d) => new Date((dayNumber(d) - 1) * DAY_MS).toISOString().slice(0, 7); // the day before d
  for (const d of days) {
    if (prev == null) run = 1;
    else {
      const gap = dayNumber(d) - dayNumber(prev);
      const missed = new Date((dayNumber(d) - 1) * DAY_MS).toISOString().slice(0, 7);
      if (gap === 1) run += 1;
      else if (gap === 2 && cfg.streak.graceDay && !graced.has(missed)) { graced.add(missed); run += 1; }
      else run = 1;
    }
    lastRun = run; longest = Math.max(longest, run); prev = d;
    const sp = Math.round(cfg.y * Math.min(run, cfg.streak.bonusCapDays));
    if (sp > 0) ledger.push({ ts: firstOfDay.get(d), day: d, kind: 'streak', points: sp });
  }
  // Still alive? Last active day is today or yesterday (or the day before, when its missed day can still be forgiven).
  let current = 0;
  if (prev != null) {
    const nowTz = tz || (last && last.tz) || '', nowOff = tzOffsetMin || (last ? last.tzOffsetMin : 0);
    const gap = dayNumber(localParts(now, nowTz, nowOff).day) - dayNumber(prev);
    const gapMonth = missedMonth(localParts(now, nowTz, nowOff).day);
    if (gap <= 1) current = lastRun;
    else if (gap === 2 && cfg.streak.graceDay && !graced.has(gapMonth)) current = lastRun;
  }
  const total = ledger.reduce((s, x) => s + x.points, 0);
  const day = localParts(now, tz || (last && last.tz) || '', tzOffsetMin || (last ? last.tzOffsetMin : 0)).day;
  return { ledger, total, streak: { current, longest, activeDays: days.length, lastDay: prev }, today: todayTotals(ledger, day), day, done: finished };
}
const todayTotals = (ledger, day) => ledger.filter((x) => x.day === day).reduce((s, x) => s + x.points, 0);

// Points earned in [from, to) by ledger time.
const pointsBetween = (ledger, from, to) => ledger.reduce((s, x) => (x.ts >= from && x.ts < to ? s + x.points : s), 0);

// Points in [from, now] split the way the person reads them: paaths, simran malas, streak and the Amritvela bonus.
function breakdown(ledger, from = 0) {
  const out = { paath: 0, mala: 0, streak: 0, amritvela: 0, total: 0 };
  for (const x of ledger) {
    if (x.ts < from) continue;
    out[x.kind] += x.points - (x.bonus || 0);
    out.amritvela += x.bonus || 0;
    out.total += x.points;
  }
  return out;
}

// What the Seva screen shows. The server sends it for an account; the phone works it out for a guest.
// "This week" and "this month" are the person's own: they turn at midnight where the person is. (The leaderboard keeps one
// window for everybody, in UTC, so nobody's place turns on where they live.)
function overview(result) {
  const { ledger, streak, day, done } = result;
  const monday = new Date((dayNumber(day) - ((dayNumber(day) + 3) % 7)) * DAY_MS).toISOString().slice(0, 10); // day 0 was a Thursday
  const since = (from) => breakdown(ledger.filter((x) => x.day >= from));
  return {
    day, streak,
    today: { points: result.today, ...(done[day] || { paath: 0, mala: 0 }) },
    breakdown: { week: since(monday), month: since(day.slice(0, 7)), all: breakdown(ledger) },
    days: Object.keys(done).sort().slice(-400),
  };
}

// Figures kept from an earlier day (the server's last answer, while the phone is offline or a page stays open past
// midnight): nothing of that day is "today" any more. A streak not carried on by yesterday has ended.
function onDay(o, day) {
  if (!o || day <= o.day) return o;
  const last = o.streak.lastDay, alive = last && dayNumber(day) - dayNumber(last) <= 1;
  return { ...o, day, today: { points: 0, paath: 0, mala: 0 }, streak: alive ? o.streak : { ...o.streak, current: 0 } };
}

// The dashboard's "what would this person score": one day, through the same formula as everyone's points.
// `streakDays` counts today. `paaths` is [{ baniId, count }].
function preview(cfg, { paaths = [], malas = 0, streakDays = 1, amritvela = false } = {}) {
  const whole = (v, hi) => Math.max(0, Math.min(hi, Math.floor(Number(v) || 0)));
  const inWindow = cfg.amritvela.startMinute, a = cfg.amritvela;
  let outside = 720;
  for (const m of [720, 0, 1080, 360, 900, 180, a.endMinute % 1440]) if (!inAmritvela(cfg, m)) { outside = m; break; }
  const minute = amritvela ? inWindow : outside;
  const today = 20000 * DAY_MS + minute * 60000; // a fixed day, read in UTC
  const make = (type, baniId, ts, i) => ({ id: `preview-${i}`, type, baniId, ts, durationSec: 0, tz: '', tzOffsetMin: 0 });
  const events = [];
  for (const p of (Array.isArray(paaths) ? paaths : []).slice(0, 50)) {
    for (let i = whole(p && p.count, 100); i > 0; i--) events.push(make('paath', whole(p.baniId, 9999), today, events.length));
  }
  for (let i = whole(malas, 1000); i > 0; i--) events.push(make('mala', 0, today, events.length));
  if (!events.length) return breakdown([]);
  const before = whole(streakDays, 3650) - 1;
  for (let d = 1; d <= before; d++) events.push(make('mala', 0, today - d * DAY_MS, events.length));
  return breakdown(compute(events, cfg, { now: today }).ledger, today - (today % DAY_MS));
}

// Window starts, in UTC: this week (Monday 00:00) and this month (the 1st).
function weekStart(now) { const d = new Date(now); d.setUTCHours(0, 0, 0, 0); return d.getTime() - ((d.getUTCDay() + 6) % 7) * DAY_MS; }
function monthStart(now) { const d = new Date(now); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1); }

module.exports = { DEFAULT_CONFIG, WEIGHTS, MIN_SECONDS, DAY_MS, MAX_AGE_MS, MAX_AHEAD_MS, cleanConfig, weightOf, minSecondsOf, zoneOk, localParts, inAmritvela, cleanEvent, compute, pointsBetween, breakdown, overview, onDay, preview, weekStart, monthStart };
