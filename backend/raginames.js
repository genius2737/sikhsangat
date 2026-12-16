// Ragi names (dashboard: Move to ragi, Merge ragi names, Check ragi names). Zero dependencies.
// Only the shown ragi/jatha name changes: library.json, kirtan.json, audio, source links and credits are never written.
//
// DATA_DIR/ragi-names.json:
//   { merges: { "<canonical>": ["other name", ...] },          one person under several names
//     moves: { "<entry id>": { to, base } },                   base: the name the move replaced; a later edit of it wins
//     leave: ["<value>|<source page>"],                        "Leave as is" on Check ragi names
//     history: [{ hid, at, kind, undone, changes: [{ id, from, to, before }] }],  newest first
//     seeded: ["<batch>"] }
// Entry ids are the Kirtan library's: "library:<track id>" or "list:<row id>". Every write keeps the version before it in
// ragi-names.json.bak and replaces the file in one rename.

const fs = require('fs');
const path = require('path');
const artists = require('./artists');
const { foldLatin } = require('./namefold');

// The owner's own merge (16 Dec): all of these are one person. Used until the file has its own merges.
const OWNER_CANONICAL = 'Bhai Harjinder Singh (Sri Nagar Wale)';
const DEFAULT_MERGES = { [OWNER_CANONICAL]: ['Harjinder Singh', 'Bhai Harjinder Singh', 'Harjinder Singh Sri Nagar Wale', 'Harjinder Singh Srinagar Wale', 'Harjinder Singh (Srinagar Wale)'] };
const MAX_HISTORY = 200;
const MAX_MERGE = 50;

const s = (v) => (v == null ? '' : String(v)).replace(/\s+/g, ' ').trim();
const fieldError = (field, msg, status = 400) => Object.assign(new Error(msg), { field, status });

// The identity of a name: titles of courtesy (Bhai, Sahib, Ji) and "Wale" are ignored, spaces do not matter
// ("Sri Nagar" is "Srinagar"). Giani X and Bhai X stay apart.
const SKIP = new Set(['bhai', 'sahib', 'saheb', 'ji', 'jee', 'wale', 'wala', 'waale', 'vale', 'vala', 'valeh', 'waley']);
function nameKey(name) {
  return s(name).toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter((w) => w && !SKIP.has(w))
    .map((w) => (/^[a-z0-9]+$/.test(w) ? foldLatin(w === 'shri' ? 'sri' : w) : w)).join('');
}

function checkRagi(v, field = 'name') {
  if (typeof v !== 'string' || !s(v)) throw fieldError(field, 'Type the ragi or jatha name');
  try { return artists.checkName(v, field); } catch (e) { throw fieldError(field, e.message.replace(/^Artist/, 'The name')); }
}

const strings = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x) : []);
function clean(data) {
  const d = data && typeof data === 'object' ? data : {};
  const merges = d.merges && typeof d.merges === 'object' ? d.merges : DEFAULT_MERGES;
  const moves = {};
  for (const [id, m] of Object.entries(d.moves || {})) if (m && typeof m.to === 'string' && typeof m.base === 'string') moves[id] = { to: m.to, base: m.base };
  return {
    merges: Object.fromEntries(Object.entries(merges).map(([k, v]) => [k, strings(v)]).filter(([k]) => s(k))),
    moves,
    leave: strings(d.leave),
    history: (Array.isArray(d.history) ? d.history : []).filter((h) => h && h.hid && Array.isArray(h.changes)),
    seeded: strings(d.seeded),
  };
}

function create(dataDir, { log = (m) => console.log(m), onChange = () => {} } = {}) {
  const file = path.join(dataDir, 'ragi-names.json');
  let cache = null, rev = 0;
  const mtime = () => { try { return fs.statSync(file).mtimeMs; } catch { return 0; } };
  const parse = (f) => clean(JSON.parse(fs.readFileSync(f, 'utf8')));

  function read() {
    const m = mtime();
    if (cache && cache.m === m) return cache;
    let data = clean(null), damaged = false;
    if (m) {
      try { data = parse(file); } catch (e) {
        damaged = true;
        log(`ragi-names.json not readable (${e.message}): using the backup`);
        try { data = parse(file + '.bak'); } catch { /* no backup: the owner's default merge only */ }
      }
    }
    const alias = new Map();
    for (const [canonical, others] of Object.entries(data.merges)) for (const n of [canonical, ...others]) { const k = nameKey(n); if (k) alias.set(k, canonical); }
    cache = { m, rev: ++rev, data, damaged, alias };
    return cache;
  }

  function write(change, what) {
    const { data, damaged } = read();
    if (damaged) throw fieldError('file', 'ragi-names.json is damaged. Nothing was changed: repair it from ragi-names.json.bak first.', 500);
    const next = { ...data, ...change };
    if (fs.existsSync(file)) fs.copyFileSync(file, file + '.bak');
    fs.writeFileSync(file + '.tmp', JSON.stringify(next, null, 1));
    fs.renameSync(file + '.tmp', file);
    cache = null;
    log(`${new Date().toISOString()} ragi names ${what}`);
    onChange();
  }

  const canon = (name) => read().alias.get(nameKey(name)) || name;
  // The name to show for one entry whose stored (or credit) name is `base`.
  function nameOf(id, base) {
    const m = read().data.moves[id];
    return canon(m && m.base === base ? m.to : base);
  }

  // items: [{ ids, name }] -> one history entry. bases: Map of entry id -> stored name; ids not in it are ignored.
  function move(items, bases, kind = 'move') {
    const { data } = read();
    const moves = { ...data.moves }, changes = new Map();
    for (const item of items) {
      const to = canon(checkRagi(item.name));
      for (const id of item.ids) {
        if (!bases.has(id)) continue;
        const base = bases.get(id), from = nameOf(id, base);
        if (from === to) continue;
        changes.set(id, { id, from, to, before: data.moves[id] || null });
        moves[id] = { to, base };
      }
    }
    if (!changes.size) return { done: 0 };
    const at = new Date().toISOString();
    const entry = { hid: `${at}-${data.history.length}`, at, kind, changes: [...changes.values()] };
    write({ moves, history: [entry, ...data.history].slice(0, MAX_HISTORY) }, `move: ${changes.size}`);
    return { done: changes.size, hid: entry.hid };
  }

  // Puts back what one move replaced (the last one when hid is left out). Entries moved again since are left alone.
  function undo(hid) {
    const { data } = read();
    const entry = hid ? data.history.find((h) => h.hid === hid) : data.history.find((h) => !h.undone);
    if (!entry || entry.undone) throw fieldError('hid', 'There is no move to undo', 404);
    const moves = { ...data.moves };
    let done = 0;
    for (const c of entry.changes) {
      if (!moves[c.id] || moves[c.id].to !== c.to) continue;
      if (c.before) moves[c.id] = c.before; else delete moves[c.id];
      done++;
    }
    write({ moves, history: data.history.map((h) => (h === entry ? { ...h, undone: true } : h)) }, `undo: ${done}`);
    return { done, skipped: entry.changes.length - done };
  }

  // Two or more names become one person. Any of them that already had other names brings them along.
  function merge(names, canonical) {
    if (!Array.isArray(names) || names.length < 2 || names.length > MAX_MERGE) throw fieldError('names', `Pick 2 to ${MAX_MERGE} names`);
    const to = checkRagi(canonical, 'canonical');
    const all = [...new Set([...names.map((n) => checkRagi(n, 'names')), to])];
    const keys = new Set(all.map(nameKey));
    const merges = {}, others = new Set(all);
    for (const [c, list] of Object.entries(read().data.merges)) {
      if ([c, ...list].some((n) => keys.has(nameKey(n)))) for (const n of [c, ...list]) others.add(n);
      else merges[c] = list;
    }
    others.delete(to);
    merges[to] = [...others];
    write({ merges }, `merge: ${others.size} into one`);
  }

  // Takes one other name (every spelling of it) out of a merge, or the whole merge when alias is left out.
  function unmerge(canonical, alias) {
    const { data } = read();
    if (!Object.prototype.hasOwnProperty.call(data.merges, canonical)) throw fieldError('canonical', 'No such merge', 404);
    const merges = { ...data.merges };
    const left = alias ? merges[canonical].filter((n) => nameKey(n) !== nameKey(alias)) : [];
    if (left.length) merges[canonical] = left; else delete merges[canonical];
    write({ merges }, 'unmerge');
  }

  function leave(key) {
    const { data } = read();
    if (typeof key !== 'string' || !key || key.length > 600) throw fieldError('key', 'Nothing to leave');
    if (!data.leave.includes(key)) write({ leave: [...data.leave, key].slice(-5000) }, 'leave as is');
  }

  // Fixes shipped with the app (ragi-page-credits.json: from the source's own page), applied once per batch and listed
  // in the history so they can be undone. An entry the owner already moved, or whose name changed since, is left alone.
  function seed(batch, items, bases) {
    const { data, damaged } = read();
    if (damaged || data.seeded.includes(batch)) return 0;
    const todo = items.filter((x) => bases.get(x.id) === x.base && !data.moves[x.id]);
    if (!todo.length) return 0;
    const { done } = move(todo.map((x) => ({ ids: [x.id], name: x.name })), bases, 'source');
    write({ seeded: [...read().data.seeded, batch] }, `seed ${batch}`);
    return done;
  }

  return { stamp: () => read().rev, canon, nameOf, move, undo, merge, unmerge, leave, seed, data: () => read().data };
}

// ---------- which ragi values are not a person (Check ragi names) ----------
const NOT_NAME = /\b(shabad|ang|raag|gurbani|kirtan|live|dharna|album|vol|volume|part)\b/i;
const squashKey = (v) => s(v).toLowerCase().replace(/[^a-z0-9]/g, '');
// Good enough to suggest: a person's name, not a page title or a name the source cut off ("-Morning", "(Dj,").
const goodName = (v) => !!v && /^\p{L}/u.test(v) && !/[-,;:]/.test(v) && v.split('(').length === v.split(')').length
  && artists.looksLikePerson(v) && !artists.isPlaceholder(v) && !NOT_NAME.test(v);
// The source itself names this value: its page credit, or its ".../artist/<letter>/<name>/" folder.
const sourceNames = (value, page, credit) => [credit, artists.linkArtist(page)].some((x) => x && squashKey(x) === squashKey(value));

// entries: [{ id, title, ragi (shown), page, album }]. pageCredits: { "<source page>": "name the page gives" }.
// One row per (value, source page). A suggestion comes only from that page's own credit (high), or from the other tracks
// of the same page when they all share one person (medium); otherwise there is none. No name is ever made up.
function scan(entries, { pageCredits = {}, leave = [], canon = (x) => x } = {}) {
  const titles = [...new Set(entries.map((e) => squashKey(e.title)))];
  const count = new Map(), byPage = new Map();
  for (const e of entries) {
    if (e.ragi) count.set(e.ragi, (count.get(e.ragi) || 0) + 1);
    if (e.page) byPage.set(e.page, [...(byPage.get(e.page) || []), e]);
  }
  const reasons = new Map();
  for (const [value, n] of count) {
    const why = [];
    if (NOT_NAME.test(value)) why.push('has a word like Shabad, Raag, Kirtan, Live, Album or Part');
    if (!artists.looksLikePerson(value)) {
      const k = squashKey(value);
      if (k.length >= 6 && titles.some((t) => t.includes(k))) why.push('is a track title or part of one');
      if (/\s/.test(value) && value === value.toUpperCase() && /[A-Z]/.test(value)) why.push('is written like a title, all capitals');
      if (n <= 4) why.push('is used by very few tracks');
    }
    if (why.length) reasons.set(value, why);
  }
  const rows = new Map();
  for (const e of entries) {
    if (!reasons.has(e.ragi)) continue;
    const key = `${e.ragi}|${e.page || ''}`;
    if (leave.includes(key) || sourceNames(e.ragi, e.page, pageCredits[e.page])) continue;
    let row = rows.get(key);
    if (!row) rows.set(key, row = { key, value: e.ragi, page: e.page || '', ids: [], titles: [], count: 0, why: reasons.get(e.ragi), suggested: '', confidence: '' });
    row.ids.push(e.id); row.count++;
    if (row.titles.length < 3) row.titles.push(e.title);
  }
  for (const row of rows.values()) {
    const credit = pageCredits[row.page];
    if (goodName(credit)) { row.suggested = canon(credit); row.confidence = 'high'; }
    else {
      // Every other track of the page (at least two) has one and the same person.
      const rest = (byPage.get(row.page) || []).filter((e) => e.ragi !== row.value), names = new Set(rest.map((e) => e.ragi));
      if (rest.length >= 2 && names.size === 1 && !reasons.has(rest[0].ragi) && goodName(rest[0].ragi)) { row.suggested = rest[0].ragi; row.confidence = 'medium'; }
    }
    if (row.suggested === row.value) { row.suggested = ''; row.confidence = ''; }
  }
  const rank = { high: 0, medium: 1, '': 2 };
  return [...rows.values()].sort((a, b) => rank[a.confidence] - rank[b.confidence] || b.count - a.count || a.value.localeCompare(b.value));
}

module.exports = { create, scan, nameKey, checkRagi, DEFAULT_MERGES, OWNER_CANONICAL };
