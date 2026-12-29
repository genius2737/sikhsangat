// The owner's own recordings that are not kirtan (katha, a second Sehaj Paath, simran, banis by Ang, and whole paaths of a bani), as the
// dashboard manages them: Kirtan library > Our own katha, paath and simran. GET lists them, POST .../name changes the names shown.
// Deleting and restoring them is kirtanremoved.js, with the ids local:<id>. Files and kirtan-local.json are never written, so the
// names stay when the list of recordings is made again. Zero dependencies; tests: ownnames.test.js.
//
// DATA_DIR/own-names.json: { "<recording id>": { title?, by?, series? } }
const fs = require('fs');
const path = require('path');
const { writeAtomic } = require('./atomicjson');

const FILE = 'own-names.json';
const ID = /^[0-9a-f]{16}$/;
const FIELDS = { title: 200, by: 160, series: 160 };
const s = (v) => (v == null ? '' : String(v)).replace(/\s+/g, ' ').trim();
const fieldError = (field, msg, status = 400) => Object.assign(new Error(msg), { field, status });

// Names as they are read from the file: anything malformed is left out. Only `by` may be empty (name not known).
function clean(j) {
  const out = new Map();
  for (const [id, v] of Object.entries(j && typeof j === 'object' && !Array.isArray(j) ? j : {})) {
    if (!ID.test(id) || !v || typeof v !== 'object') continue;
    const row = {};
    for (const [k, max] of Object.entries(FIELDS)) if (typeof v[k] === 'string' && (s(v[k]) || k === 'by')) row[k] = s(v[k]).slice(0, max);
    if (Object.keys(row).length) out.set(id, row);
  }
  return out;
}
// The index of kirtanlocal.cleanFile with the owner's names on it. A paath of a bani stands under its bani, so it has no series.
function apply(index, names) {
  if (!names.size) return index;
  const byId = new Map(index.byId);
  const put = (x, y) => { byId.set(x.id, y); return y; };
  const more = index.more.map((x) => { const n = names.get(x.id); return n ? put(x, { ...x, ...n }) : x; });
  const paath = index.paath.map((x) => { const n = names.get(x.id); return n ? put(x, { ...x, title: n.title || x.title, reciter: n.by ?? x.reciter }) : x; });
  return { ...index, more, paath, byId };
}
// Every one of them as one list: kind 'bani' is a whole paath (or part) of a bani, the others are kirtanlocal's kinds.
const rowsOf = (index, baniName = () => '') => [
  ...index.more.map((x) => ({ id: x.id, kind: x.kind, by: x.by, series: x.series, title: x.title, bytes: x.bytes })),
  ...index.paath.map((x) => ({ id: x.id, kind: 'bani', by: x.reciter, series: baniName(x.baniId), title: x.title, bytes: x.bytes })),
];
// For Delete (kirtanremoved.remove): what the Removed list says of them.
const asEntries = (rows) => rows.map((r) => ({ id: `local:${r.id}`, title: r.series && r.kind !== 'bani' ? `${r.series}: ${r.title}` : r.title, ragi: r.by }));

function create(dataDir) {
  const file = path.join(dataDir, FILE);
  let cache = { at: -1, names: new Map(), damaged: false };
  const stamp = () => { try { return fs.statSync(file).mtimeMs; } catch { return 0; } };
  function read() {
    const at = stamp();
    if (at === cache.at) return cache;
    let names = new Map(), damaged = false;
    if (at) {
      try { names = clean(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch (e) {
        damaged = true; console.error(`${FILE} not readable (${e.message}): using the backup`);
        try { names = clean(JSON.parse(fs.readFileSync(`${file}.bak`, 'utf8'))); } catch { /* no backup: the names of the list */ }
      }
    }
    return (cache = { at, names, damaged });
  }
  // The title is this recording's own. Who speaks and the series belong to the whole series, so they change on all of it; under a bani
  // each recording has its own reciter. rows: rowsOf the index as it is shown now. Returns how many recordings changed.
  function rename(rows, b) {
    const row = rows.find((r) => r.id === (b && b.id));
    if (!row) throw fieldError('id', 'This recording is not in the list.', 404);
    const want = {};
    for (const [k, max] of Object.entries(FIELDS)) {
      if (b[k] === undefined || (k === 'series' && row.kind === 'bani')) continue;
      const v = typeof b[k] === 'string' ? s(b[k]) : null;
      if (v === null || v.length > max || (!v && k !== 'by')) throw fieldError(k, `Write a name of 1 to ${max} letters.`);
      if (v !== row[k]) want[k] = v;
    }
    if (read().damaged) throw fieldError('file', 'own-names.json is damaged. Nothing was changed: repair it from own-names.json.bak first.', 500);
    const names = new Map(read().names), changed = new Set();
    const set = (id, k) => { names.set(id, { ...names.get(id), [k]: want[k] }); changed.add(id); };
    if ('title' in want) set(row.id, 'title');
    const same = row.kind === 'bani' ? [row] : rows.filter((r) => r.kind === row.kind && r.by === row.by && r.series === row.series);
    for (const k of ['by', 'series']) if (k in want) for (const r of same) set(r.id, k);
    if (changed.size) {
      if (fs.existsSync(file)) fs.copyFileSync(file, `${file}.bak`);
      writeAtomic(file, JSON.stringify(Object.fromEntries(names), null, 1));
      cache = { at: -1, names, damaged: false };
    }
    return changed.size;
  }
  return { stamp, names: () => read().names, rename };
}

const PAGE = 50, KINDS = ['katha', 'sehaj', 'simran', 'paath', 'bani'];
// One page of the list for the dashboard. rows: those not deleted.
function page(rows, { kind = '', by = '', q = '', offset = 0, limit = PAGE } = {}) {
  const words = s(q).toLowerCase().split(' ').filter(Boolean);
  const ofKind = kind ? rows.filter((r) => r.kind === kind) : rows;
  const people = [...ofKind.reduce((m, r) => m.set(r.by, (m.get(r.by) || 0) + 1), new Map())].map(([name, count]) => ({ name, count })).sort((a, b) => !a.name - !b.name || a.name.localeCompare(b.name));
  const hits = ofKind.filter((r) => (!by || r.by === (by === '-' ? '' : by)) && words.every((w) => `${r.title} ${r.series} ${r.by}`.toLowerCase().includes(w)));
  const from = Math.max(0, parseInt(offset, 10) || 0), n = Math.min(100, Math.max(1, parseInt(limit, 10) || PAGE));
  return { count: rows.length, kinds: KINDS.map((k) => ({ kind: k, count: rows.filter((r) => r.kind === k).length })), people, total: hits.length, offset: from, limit: n, items: hits.slice(from, from + n) };
}

module.exports = { FILE, KINDS, clean, apply, rowsOf, asEntries, create, page };
