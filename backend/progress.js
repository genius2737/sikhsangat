// Save my progress online (feat_accounts): which learning progress may leave the phone, and how two copies are merged.
// Zero dependencies. Used by the server (backend/accounts.js) and by the app (src/accounts/sync.ts), so both follow
// exactly the same rule.
//
// Only learning progress is synced: Learn Harmonium and Learn Gurmukhi / Punjabi (lessons done, mastery scores, mistakes to
// practise), plus, each behind its own switch, affirmation lists (feat_affirm_edit) and Saved items and Simran counts
// (feat_sync_saved_simran). Settings and choices (sound, drone, age group, slow mode...) stay on each phone, and so does everything
// else in the app. The Family Tree is never synced: personal details about relatives stay on the phone.
//
// Merge rule when the phone and the server differ:
//   * lessons, steps and levels: keep the furthest one reached (a step done on either copy stays done);
//   * each item: keep the best mastery (the copy with the higher box, mastered flag or best score);
//   * mistakes to practise: counted as changes. What this phone practised away since the last sync is taken off the
//     server's list, and what it got wrong is added, so a mistake fixed on one phone does not come back from the other.
//     This needs `base`: the copy this phone received at its last sync (empty on the first sync).

// The phone's storage key for each section. Anything else sent to the server is dropped.
const SECTIONS = {
  harmonium: 'sangat-saathi:harmonium:v1',
  harmonium_misses: 'sangat-saathi:harmonium:misses:v1',
  learn: 'sangat-saathi:learn:v1',
  learn_course: 'sangat-saathi:learn:course:v1',
  learn_adapt: 'sangat-saathi:learn:adapt:v1',
  learn_coach: 'sangat-saathi:learn:coach:v1',
  gurmukhi: 'sangat-saathi:learn:letters:v1', // the section name stays: older apps and saved accounts use it
  affirm_lists: 'sangat-saathi:affirmations:v1', // the person's own affirmation lists (feat_affirm_edit); only lists and gone are read
  // Saved items and Simran counts (feat_sync_saved_simran). These live in the app's main store ('sangat-saathi:v1'),
  // which also holds settings and is never synced, so the phone keeps a copy of just these parts under their own keys
  // (src/accounts/mirror.ts) while the switch is on.
  saved: 'sangat-saathi:sync:saved:v1',
  simran: 'sangat-saathi:sync:simran:v1',
};
const MAX_BYTES = 1_500_000; // one person's progress, as JSON (without Saved and Simran, which have their own limit)
// Saved items and Simran each have their own limit, so a very long saved list can never stop learning progress from
// saving: a copy over it is left out (the account keeps its last one) and the phone is told.
const SECTION_MAX_BYTES = { saved: 1_000_000, simran: 500_000 };
const MAX_KEYS = 5000; // entries in one list of items
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const LEVELS = 10;

// ---------- small cleaners: anything of the wrong shape becomes empty, never throws ----------
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const obj = (v) => (isObj(v) ? v : {});
const int = (v, lo, hi, d = lo) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : d);
const unit = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);
const bit = (v) => (v ? 1 : 0);
const okKey = (k, max = 80) => typeof k === 'string' && k.length > 0 && k.length <= max && k !== '__proto__';
const strList = (v, max, len = 80) => (Array.isArray(v) ? [...new Set(v.filter((x) => okKey(x, len)))].slice(0, max) : []);
const dayList = (v) => (Array.isArray(v) ? [...new Set(v.filter((d) => typeof d === 'string' && DAY.test(d)))].sort().slice(-400) : []);
const day = (v) => (typeof v === 'string' && DAY.test(v) ? v : '');
function map(v, clean, max = MAX_KEYS, len = 80) {
  const out = {};
  for (const [k, x] of Object.entries(obj(v)).slice(0, max)) {
    if (!okKey(k, len)) continue;
    const c = clean(x);
    if (c !== null) out[k] = c;
  }
  return out;
}
const union = (a, b, max) => [...new Set([...a, ...b])].slice(0, max);
const unionDays = (a, b) => [...new Set([...a, ...b])].sort().slice(-400);
// Per key: the better of the two (pick(a, b) returns one of them), or whichever copy has it.
function eachKey(a, b, pick) {
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!(k in a)) out[k] = b[k]; else if (!(k in b)) out[k] = a[k]; else out[k] = pick(a[k], b[k]);
  }
  return out;
}
// Mistake counts: the server's count, plus what changed on this phone since the base. Zero leaves the list.
function counts(remote, local, base, max) {
  const out = {};
  for (const k of new Set([...Object.keys(remote), ...Object.keys(local)])) {
    const n = Math.min(max, Math.max(0, (remote[k] || 0) + (local[k] || 0) - (base[k] || 0)));
    if (n > 0) out[k] = n;
  }
  return out;
}
// Each item of the spaced-review lists: higher box first, then more right, then more seen. A tie keeps the phone's.
function itemState(x) {
  if (!isObj(x) || typeof x.due !== 'string' || !DAY.test(x.due)) return null;
  const seen = int(x.seen, 1, 1e6, 1);
  return { box: int(x.box, 0, 5), due: x.due, seen, right: int(x.right, 0, seen) };
}
const betterItem = (r, l) => (r.box !== l.box ? (r.box > l.box ? r : l) : r.right !== l.right ? (r.right > l.right ? r : l) : r.seen > l.seen ? r : l);

// ---------- each section: pick (progress fields only, cleaned) and merge(remote, local, base) ----------
const harmonium = {
  pick: (v) => {
    const o = obj(v);
    return {
      reached: int(o.reached, 1, LEVELS, 1),
      passed: strList(o.passed, LEVELS, 4),
      pieces: map(o.pieces, (x) => (isObj(x) ? { passed: x.passed === true, tries: int(x.tries, 0, 1e6), best: unit(x.best) } : null), 2000, 60),
      steps: strList(o.steps, 500, 60),
      days: dayList(o.days),
    };
  },
  merge: (r, l) => ({
    reached: Math.max(r.reached, l.reached),
    passed: union(l.passed, r.passed, LEVELS),
    pieces: eachKey(r.pieces, l.pieces, (a, b) => ({ passed: a.passed || b.passed, tries: Math.max(a.tries, b.tries), best: Math.max(a.best, b.best) })),
    steps: union(l.steps, r.steps, 500),
    days: unionDays(l.days, r.days),
  }),
};
const missCounts = (v) => map(v, (x) => (Number.isInteger(x) && x > 0 ? Math.min(99, x) : null), 60, 40);
const harmoniumMisses = {
  pick: (v) => { const o = obj(v); return { notes: missCounts(o.notes), steps: missCounts(o.steps) }; },
  merge: (r, l, b) => ({ notes: counts(r.notes, l.notes, b.notes, 99), steps: counts(r.steps, l.steps, b.steps, 99) }),
};
// Learn Gurmukhi / Punjabi levels: answers per level (1 right, 0 not yet). The list with more right answers is kept.
const rightShare = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const betterAnswers = (r, l) => { const d = rightShare(r) - rightShare(l); return d > 0 ? r : d < 0 ? l : r.length > l.length ? r : l; };
const learn = {
  pick: (v) => {
    const o = obj(v);
    const answers = {};
    for (const [k, a] of Object.entries(obj(o.answers))) if (/^(10|[1-9])$/.test(k) && Array.isArray(a)) answers[k] = a.filter((x) => x === 0 || x === 1).slice(-20);
    return { reached: int(o.reached, 1, LEVELS, 1), placed: o.placed == null ? null : int(o.placed, 1, LEVELS, 1), answers, items: map(o.items, itemState), days: dayList(o.days) };
  },
  merge: (r, l) => ({
    reached: Math.max(r.reached, l.reached),
    placed: r.placed == null ? l.placed : l.placed == null ? r.placed : Math.max(r.placed, l.placed),
    answers: eachKey(r.answers, l.answers, betterAnswers),
    items: eachKey(r.items, l.items, betterItem),
    days: unionDays(l.days, r.days),
  }),
};
const learnCourse = {
  pick: (v) => {
    const o = obj(v);
    return { passed: strList(o.passed, 500, 60), page: map(o.page, (x) => (Number.isInteger(x) && x >= 0 ? Math.min(x, 1000) : null), 500, 60), items: map(o.items, itemState), best: map(o.best, (x) => (typeof x === 'number' ? unit(x) : null), 500, 60) };
  },
  merge: (r, l) => ({
    passed: union(l.passed, r.passed, 500),
    page: eachKey(r.page, l.page, Math.max),
    items: eachKey(r.items, l.items, betterItem),
    best: eachKey(r.best, l.best, Math.max),
  }),
};
// Adaptive games. An item: its last answers [right, at the first try, tier] and whether it is mastered.
const tryOf = (t) => (Array.isArray(t) && t.length === 3 ? [bit(t[0]), bit(t[1]), int(t[2], 0, 4)] : null);
const tries = (v, n) => (Array.isArray(v) ? v.map(tryOf).filter(Boolean).slice(-n) : []);
const adaptScore = (rec) => (rec.r.length ? rec.r.reduce((s, t) => s + (t[0] ? 0.5 + t[2] / 8 : 0), 0) / rec.r.length : 0);
const betterRec = (r, l) => (r.m !== l.m ? (r.m ? r : l) : adaptScore(r) !== adaptScore(l) ? (adaptScore(r) > adaptScore(l) ? r : l) : r.r.length > l.r.length ? r : l);
const track = (x) => (isObj(x) ? {
  tier: int(x.tier, 0, 4, 1), run: tries(x.run, 8), best: int(x.best, 0, 4, 1), rights: int(x.rights, 0, 1e7), intro: int(x.intro, 0, 1e5),
  movedAt: int(x.movedAt, 0, 1e7), askAt: int(x.askAt, 0, 1e7), choice: x.choice === 'go' || x.choice === 'stay' ? x.choice : null,
} : null);
// The track that got furthest (highest tier reached, then current tier, then right answers), with the most items open.
const betterTrack = (r, l) => {
  const w = r.best !== l.best ? (r.best > l.best ? r : l) : r.tier !== l.tier ? (r.tier > l.tier ? r : l) : r.rights > l.rights ? r : l;
  return { ...w, rights: Math.max(r.rights, l.rights), intro: Math.max(r.intro, l.intro) };
};
const learnAdapt = {
  pick: (v) => { const o = obj(v); return { items: map(o.items, (x) => { if (!isObj(x)) return null; const r = tries(x.r, 20); return r.length ? { r, m: !!x.m } : null; }), tracks: map(o.tracks, track, 200, 60) }; },
  merge: (r, l) => ({ items: eachKey(r.items, l.items, betterRec), tracks: eachKey(r.tracks, l.tracks, betterTrack) }),
};
// The Punjabi coach's missed list: misses still to practise away (1 to 5) and the day of the last one.
const learnCoach = {
  pick: (v) => ({ miss: map(obj(v).miss, (x) => (isObj(x) && Number.isInteger(x.n) && x.n > 0 ? { n: Math.min(5, x.n), last: day(x.last) } : null), 2000) }),
  merge: (r, l, b) => {
    const n = (m) => Object.fromEntries(Object.entries(m).map(([k, x]) => [k, x.n]));
    const left = counts(n(r.miss), n(l.miss), n(b.miss), 5);
    const last = (k) => [r.miss[k], l.miss[k]].map((x) => (x ? x.last : '')).sort().pop();
    return { miss: Object.fromEntries(Object.entries(left).map(([k, c]) => [k, { n: c, last: last(k) }])) };
  },
};
const gurmukhi = {
  pick: (v) => { const o = obj(v); return { learned: strList(o.learned, 200, 8), best: int(o.best, 0, 1e6), rounds: int(o.rounds, 0, 1e7) }; },
  merge: (r, l) => ({ learned: union(l.learned, r.learned, 200), best: Math.max(r.best, l.best), rounds: Math.max(r.rounds, l.rounds) }),
};
// The person's own affirmation lists (feat_affirm_edit): the lists and their lines only. Recordings, voice and look
// choices stay on the phone. A list is replaced as a whole by the newer copy (at); a deleted list is remembered in
// gone (id -> when) so it does not come back from the other copy.
const AFFIRM_ID = /^[A-Za-z0-9_-]{1,40}$/;
const THEMES = ['calm', 'confidence', 'gratitude', 'health', 'focus', 'sleep', 'courage'];
const stamp = (v) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
function affirmList(x) {
  if (!isObj(x) || !AFFIRM_ID.test(x.id || '')) return null;
  const name = text(x.name, 40);
  if (!name) return null;
  const seen = new Set();
  const items = (Array.isArray(x.items) ? x.items : []).map((i) => (isObj(i) && AFFIRM_ID.test(i.id || '') ? { id: i.id, text: text(i.text, 140), off: i.off === true, own: i.own === true } : null))
    .filter((i) => i && i.text && !seen.has(i.id) && (seen.add(i.id), true)).slice(0, 100)
    .map((i) => ({ id: i.id, text: i.text, ...(i.off ? { off: true } : {}), ...(i.own ? { own: true } : {}) })); // own: src/affirmations/logic.ts MyItem
  const out = { id: x.id, name, items, at: stamp(x.at) };
  if (['en', 'pa', 'hi'].includes(x.lang)) out.lang = x.lang;
  if (THEMES.includes(x.base)) out.base = x.base;
  return out;
}
const affirmLists = {
  pick: (v) => {
    const o = obj(v), seen = new Set();
    const lists = (Array.isArray(o.lists) ? o.lists : []).map(affirmList).filter((l) => l && !seen.has(l.id) && (seen.add(l.id), true)).slice(0, 30);
    const gone = map(o.gone, (t) => stamp(t) || null, 200, 40);
    return { lists, gone };
  },
  merge: (r, l) => {
    const byId = new Map();
    for (const x of [...r.lists, ...l.lists]) { const o = byId.get(x.id); if (!o || x.at >= o.at) byId.set(x.id, x); }
    const gone = eachKey(r.gone, l.gone, (a, b) => Math.max(a, b));
    const lists = [...byId.values()].filter((x) => !(gone[x.id] >= x.at && gone[x.id] > 0)).slice(0, 30);
    return { lists, gone: Object.fromEntries(Object.entries(gone).filter(([id]) => !lists.some((x) => x.id === id))) };
  },
};
// ---------- Saved items and Simran (feat_sync_saved_simran) ----------
// A three-way list merge: what this phone took off since its last sync goes, what either copy added stays.
// keep x if both copies have it, or one copy added it since the base. With no base (first sync) this is a union, so
// nothing is ever lost the first time; a removal can only count once there is a base to compare with.
function set3(r, l, b) {
  const R = new Set(r), L = new Set(l), B = new Set(b);
  return [...new Set([...r, ...l])].filter((x) => (L.has(x) && R.has(x)) || (L.has(x) && !B.has(x)) || (R.has(x) && !B.has(x)));
}
const FAV_KEY = 220, FAV_ITEMS = 5000;
// The two example folders every phone starts with (src/favourites/logic.ts SEED_FOLDERS). A phone's first sync with an
// account that already has saved items takes them as its base, so example folders deleted or renamed on another phone
// are not brought back by a phone that never touched them.
const SAVED_SEED = [{ id: 'f-nitnem', name: 'Nitnem', keys: [] }, { id: 'f-kirtan', name: 'Kirtan', keys: [] }];
// More folders or items than one phone can hold: the server keeps the account's copy instead of cutting the list.
const savedOverLimit = (v) => !!v && ((Array.isArray(v.favorites) && v.favorites.length > FAV_ITEMS) || (Array.isArray(v.folders) && v.folders.length > 50));
const isSeedOnly = (v) => { const c = saved.pick(v); return !c.favorites.length && JSON.stringify(c.folders) === JSON.stringify(SAVED_SEED); };
// A folder name as the app keeps it (src/favourites/logic.ts): NFC, trimmed, at most 40 letters (not cut inside one).
const folderName = (v) => (typeof v === 'string' ? [...v.normalize('NFC').trim()].slice(0, 40).join('').trim() : '');
const favFolder = (x) => {
  if (!isObj(x) || !okKey(x.id, 40)) return null;
  const name = folderName(x.name);
  return name ? { id: x.id, name, keys: strList(x.keys, 2000, FAV_KEY) } : null;
};
// How a saved recording plays again: the same rule as cleanPlay in src/favourites/logic.ts. Web addresses and our own server's
// only, and never one with a sign-in in it.
const address = (v) => { const a = text(v, 2000); return (/^https?:\/\/[^\s]+$/i.test(a) || /^\/api\/[^\s\\]+$/.test(a)) && !/[?&]token=/i.test(a) ? a : ''; };
function playOf(raw) {
  if (!isObj(raw)) return null;
  const out = {}, url = address(raw.url), page = address(raw.page), home = text(raw.home, 2000);
  if (url) out.url = url;
  for (const k of ['key', 'id', 'kind', 'credit']) { const v = text(raw[k], k === 'kind' ? 20 : k === 'credit' ? 200 : 2000); if (v) out[k] = v; }
  if (page) out.page = page;
  if (/^\/(?![/\\])\S*$/.test(home)) out.home = home;
  return Object.keys(out).length ? out : null;
}
// Saved items: the keys saved ("bani:2", "track:..."), the folders holding them and the titles the phone cannot look up.
// Only titles are kept, never Gurbani text. A folder's name: this phone's if it renamed it since the base, else the server's.
const saved = {
  pick: (v) => {
    const o = obj(v), seen = new Set();
    const folders = (Array.isArray(o.folders) ? o.folders : []).map(favFolder).filter((f) => f && !seen.has(f.id) && (seen.add(f.id), true)).slice(0, 50);
    const meta = map(o.meta, (x) => { if (!isObj(x)) return null; const title = text(x.title, 200); if (!title) return null; const sub = text(x.sub, 200), play = playOf(x.play); return { title, ...(sub ? { sub } : {}), ...(play ? { play } : {}) }; }, FAV_ITEMS, FAV_KEY);
    return { favorites: strList(o.favorites, FAV_ITEMS, FAV_KEY), folders, meta };
  },
  merge: (r, l, b) => {
    const favorites = set3(r.favorites, l.favorites, b.favorites);
    const have = new Set(favorites);
    const byId = (list) => new Map(list.map((f) => [f.id, f]));
    const R = byId(r.folders), L = byId(l.folders), B = byId(b.folders);
    // A folder stays if both copies have it, if one copy made it, or if one copy changed it (name or keys) since the
    // base: a folder deleted on one phone while the other was adding to it is kept, so nothing put there is lost.
    const same = (x, y) => x.name === y.name && x.keys.length === y.keys.length && x.keys.every((k) => y.keys.includes(k));
    const ids = [...new Set([...r.folders.map((f) => f.id), ...l.folders.map((f) => f.id)])].filter((id) => {
      const fr = R.get(id), fl = L.get(id), fb = B.get(id);
      return (fr && fl) || (fl && (!fb || !same(fl, fb))) || (fr && (!fb || !same(fr, fb)));
    });
    const folders = ids.map((id) => {
      const fr = R.get(id), fl = L.get(id), fb = B.get(id);
      const name = fl && (!fr || !fb || fl.name !== fb.name) ? fl.name : (fr || fl).name;
      const keys = set3(fr ? fr.keys : [], fl ? fl.keys : [], fb ? fb.keys : []).filter((k) => have.has(k));
      return { id, name, keys };
    });
    // Two phones that each made a folder of the same name: one folder (the first one's id) holding both sets of keys.
    const byName = new Map();
    for (const f of folders) {
      const k = f.name.normalize('NFC').toLowerCase(), o = byName.get(k);
      if (o) o.keys = [...new Set([...o.keys, ...f.keys])].slice(0, 2000); else byName.set(k, f);
    }
    const merged = [...byName.values()]; // not cut here: a joined list over the limits is refused whole (savedOverLimit)
    const meta = {};
    for (const k of favorites) { const m = l.meta[k] || r.meta[k]; if (m) meta[k] = m; }
    return { favorites, folders: merged, meta };
  },
};
// Simran: each phone's own count for each day, kept apart (a counter per phone). Goals stay on each phone.
//   devices.<id> = { at, days: { <day>: taps made on that phone }, clear: { <day>: { <phone id>: count } } }
// A phone only ever sends its own counts, as totals rather than changes, so sending the same copy twice (an answer lost
// on a bad connection) never counts anything twice, and a phone never changes another phone's counts. `at` grows each
// time a phone's entry changes, so an older copy of it never wins over a newer one.
// Reset today: the phone notes, for each phone it knows of, how many of that phone's taps it clears (`clear`). A phone's
// taps that count are those above the highest such note from any phone, so two phones resetting the same day never
// take off more than was there, and taps made after a reset (even on a phone that had not heard of it yet) still count.
const SIMRAN_MAX = 10_000_000, DEVICES = 50;
const sortedDays = (v) => Object.entries(obj(v)).filter(([k]) => DAY.test(k)).sort((a, c) => (a[0] < c[0] ? -1 : 1)).slice(-1000);
const dayCounts = (v) => {
  const out = {};
  for (const [k, x] of sortedDays(v)) if (typeof x === 'number' && Number.isFinite(x) && x >= 1) out[k] = int(x, 0, SIMRAN_MAX);
  return out;
};
const clears = (v) => {
  const out = {};
  for (const [k, x] of sortedDays(v)) { const m = map(x, (n) => (typeof n === 'number' && Number.isFinite(n) && n >= 1 ? int(n, 0, SIMRAN_MAX) : null), DEVICES, 40); if (Object.keys(m).length) out[k] = m; }
  return out;
};
const newest = (devices) => Object.fromEntries(Object.entries(devices).sort((a, c) => c[1].at - a[1].at).slice(0, DEVICES));
const simran = {
  pick: (v) => {
    const devices = map(obj(v).devices, (x) => (isObj(x) ? { at: stamp(x.at), days: dayCounts(x.days), clear: clears(x.clear) } : null), 100, 40);
    return { devices: newest(devices) };
  },
  merge: (r, l) => ({ devices: newest(eachKey(r.devices, l.devices, (a, c) => (c.at >= a.at ? c : a))) }),
};
// The highest count of a phone's taps that any phone has cleared on a day.
function clearedOf(devices, day, id) {
  let n = 0;
  for (const x of Object.values(devices)) { const c = x.clear && x.clear[day] && x.clear[day][id]; if (c > n) n = c; }
  return n;
}
// Each phone's taps that count, per day (above what was cleared). devices: as picked.
function simranCounts(devices) {
  const out = {};
  for (const [id, x] of Object.entries(devices)) {
    const days = {};
    for (const [d, n] of Object.entries(x.days)) { const c = n - clearedOf(devices, d, id); if (c > 0) days[d] = c; }
    out[id] = days;
  }
  return out;
}
// The count for each day: the sum over phones. Days with no count are left out.
function simranTotals(section) {
  const p = section && isObj(section.devices) ? simran.pick(section) : { devices: {} };
  const out = {};
  for (const days of Object.values(simranCounts(p.devices))) for (const [d, n] of Object.entries(days)) out[d] = (out[d] || 0) + n;
  return out;
}
const RULES = { harmonium, harmonium_misses: harmoniumMisses, learn, learn_course: learnCourse, learn_adapt: learnAdapt, learn_coach: learnCoach, gurmukhi, affirm_lists: affirmLists, saved, simran };

// A whole progress object: { harmonium: {...}, learn: {...}, ... }. Unknown sections (a family tree, say) are dropped.
function clean(progress) {
  const p = obj(progress), out = {};
  for (const s of Object.keys(SECTIONS)) if (isObj(p[s])) out[s] = RULES[s].pick(p[s]);
  return out;
}
// remote: the server's copy. local: this phone's. base: what this phone got at its last sync ({} the first time).
// Each section is the merge of the copies that have it. The result holds progress fields only.
function merge(remote, local, base) {
  const r = clean(remote), l = clean(local), b = clean(base), out = {};
  for (const s of Object.keys(SECTIONS)) {
    if (!r[s] && !l[s]) continue;
    const empty = RULES[s].pick({});
    const base = b[s] || (s === 'saved' && r[s] && l[s] ? saved.pick({ folders: SAVED_SEED }) : empty); // see SAVED_SEED
    out[s] = RULES[s].merge(r[s] || empty, l[s] || empty, base);
  }
  return out;
}
// What a phone can tell a person about a copy: how many lessons, steps and items it holds (for "Last saved..." text).
function summary(progress) {
  const p = clean(progress), n = (o) => Object.keys(o || {}).length;
  return {
    harmoniumLessons: p.harmonium ? p.harmonium.passed.length : 0,
    harmoniumSteps: p.harmonium ? p.harmonium.steps.length : 0,
    punjabiLevel: p.learn ? p.learn.reached : 0,
    punjabiSteps: p.learn_course ? p.learn_course.passed.length : 0,
    items: n(p.learn && p.learn.items) + n(p.learn_course && p.learn_course.items) + n(p.learn_adapt && p.learn_adapt.items),
  };
}

module.exports = { SECTIONS, MAX_BYTES, SECTION_MAX_BYTES, SAVED_SEED, isSeedOnly, savedOverLimit, clean, merge, summary, simranTotals, simranCounts, clearedOf };
