// Changes (H38, M57): who changed what in the dashboard, and when; with Undo for the lists and settings, where what was
// there before is known. Zero dependencies; tested by helpers.test.js.
//
// DATA_DIR/admin-log.jsonl, one line per change, the newest last:
//   { id, at, by: { id: 'owner' | <helper id>, name }, what: 'Changed Sakhis: ...', undo?: [...], undoes?: <id> }
// Never in it: a password, a token, a person's message, phone number or the words of a Kirat post. The words come from
// describe() below, which names an area and an item; the body of a request is never copied.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { AsyncLocalStorage } = require('async_hooks');
const { writeAtomic } = require('./atomicjson');

const KEEP = 1500, TRIM_AT = 2000; // changes kept
const MAX_UNDO_BYTES = 200_000; // a bigger change (an import) is written down without Undo: a backup is the way back
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isRows = (v) => Array.isArray(v) && v.every((r) => r && typeof r === 'object' && typeof r.id === 'string');
const isMap = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

// What changed between two states of one document, as steps that can be taken back:
//   { p: [path], b, a }          a value (b: before, a: after; left out when it was not there)
//   { p: [path], id, b, a, i }   a row of a list, by its id; i: where it stood (or stands)
//   { p: [path], o, oa }         the order of a list whose rows are the same
function diff(before, after, p = [], out = []) {
  if (same(before, after)) return out;
  if (isRows(before) && isRows(after)) {
    const was = new Map(before.map((r, i) => [r.id, i])), now = new Map(after.map((r, i) => [r.id, i]));
    before.forEach((r, i) => { if (!now.has(r.id)) out.push({ p, id: r.id, b: r, i }); else if (!same(r, after[now.get(r.id)])) out.push({ p, id: r.id, b: r, a: after[now.get(r.id)], i }); });
    after.forEach((r, i) => { if (!was.has(r.id)) out.push({ p, id: r.id, a: r, i }); });
    const o = before.filter((r) => now.has(r.id)).map((r) => r.id), oa = after.filter((r) => was.has(r.id)).map((r) => r.id);
    if (!same(o, oa)) out.push({ p, o: before.map((r) => r.id), oa: after.map((r) => r.id) });
  } else if (isMap(before) && isMap(after) && p.length < 3) {
    for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) if (!same(before[k], after[k])) diff(before[k], after[k], [...p, k], out);
  } else out.push({ p, ...(before === undefined ? {} : { b: before }), ...(after === undefined ? {} : { a: after }) });
  return out;
}
// The document with the steps taken back, or null when something they touch was changed again since.
function revert(doc, steps) {
  const next = JSON.parse(JSON.stringify(doc));
  for (const s of [...steps].reverse()) {
    let at = next, parent = null, key = null;
    for (const k of s.p) { if (!isMap(at)) return null; parent = at; key = k; at = Object.hasOwn(at, k) ? at[k] : undefined; }
    if ('o' in s) {
      if (!isRows(at) || !same(at.map((r) => r.id), s.oa)) return null;
      const by = new Map(at.map((r) => [r.id, r])); if (!s.o.every((id) => by.has(id))) return null;
      at.splice(0, at.length, ...s.o.map((id) => by.get(id)));
    } else if ('id' in s) {
      if (!isRows(at)) return null;
      const i = at.findIndex((r) => r.id === s.id);
      if (!same(i < 0 ? undefined : at[i], s.a)) return null;
      if (!('b' in s)) at.splice(i, 1); else if (i < 0) at.splice(Math.min(s.i, at.length), 0, s.b); else at[i] = s.b;
    } else {
      if (!parent || !same(at, s.a)) return null;
      if ('b' in s) parent[key] = s.b; else delete parent[key];
    }
  }
  return next;
}

function create(dataDir, { now = Date.now } = {}) {
  const file = path.join(dataDir, 'admin-log.jsonl');
  const work = new AsyncLocalStorage(); // the request being answered: { by, steps: [{ doc, steps }] }
  let list = [];
  try { list = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter((x) => x && x.id && x.by); } catch { /* none yet */ }
  const undone = () => new Set(list.filter((x) => x.undoes).map((x) => x.undoes));
  const view = (x, gone) => ({ id: x.id, at: x.at, by: x.by.name, owner: x.by.id === 'owner', what: x.what, canUndo: !!x.undo && !gone.has(x.id), undone: gone.has(x.id) });
  return {
    run: (ctx, fn) => work.run({ steps: [], ...ctx }, fn),
    // Called by every save of a list or of the settings: remembers what this request changed.
    note(doc, before, after) { const c = work.getStore(); if (c) { const steps = diff(before, after); if (steps.length) c.steps.push({ doc, steps }); } },
    steps: () => { const c = work.getStore(); return c ? c.steps : []; },
    add({ by, what, undo, undoes }) {
      const keep = undo && undo.length && Buffer.byteLength(JSON.stringify(undo)) <= MAX_UNDO_BYTES;
      const x = { id: crypto.randomBytes(6).toString('hex'), at: new Date(now()).toISOString(), by: { id: by.id, name: by.name }, what: String(what).replace(/\s+/g, ' ').slice(0, 400), ...(keep ? { undo } : {}), ...(undoes ? { undoes } : {}) };
      list.push(x);
      if (list.length > TRIM_AT) { list = list.slice(-KEEP); writeAtomic(file, list.map((y) => JSON.stringify(y)).join('\n') + '\n', { mode: 0o600 }); } else fs.appendFileSync(file, JSON.stringify(x) + '\n', { mode: 0o600 });
      return x;
    },
    page({ q = '', who = '', offset = 0, limit = 50 } = {}) {
      const gone = undone(), words = q.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = list.filter((x) => (!who || x.by.id === who) && words.every((w) => `${x.what} ${x.by.name}`.toLowerCase().includes(w))).reverse();
      return { total: hits.length, offset, limit, items: hits.slice(offset, offset + limit).map((x) => view(x, gone)), people: [...new Map(list.map((x) => [x.by.id, { id: x.by.id, name: x.by.name }])).values()] };
    },
    // The last change that set one value of a document: { by, at }, or null.
    last(doc, key) { const x = [...list].reverse().find((y) => (y.undo || []).some((u) => u.doc === doc && u.steps.some((s) => s.p[0] === key))); return x ? { by: x.by.name, at: x.at } : null; },
    get(id) { const x = list.find((y) => y.id === id); return x ? { ...x, undone: undone().has(x.id) } : null; },
  };
}

// ---------- the words ----------
// Requests that change nothing although they are not GET.
const NO_CHANGE = [/^probe$/, /^check-links$/, /^radio-check$/, /^library-health\/check$/, /^ask\/preview$/, /^points\/preview$/, /^login$/, /^changes\//];
const isChange = (method, parts) => method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS' && !NO_CHANGE.some((r) => r.test(parts.slice(2).join('/')));
const AREAS = { feedback: 'Feedback', kirat: 'Kirat', points: 'Seva points', onboarding: 'Welcome texts', 'gurmukhi-sound': 'Gurmukhi sounds', 'harmonium-shabads': 'Harmonium shabads', 'listen-failures': 'Failure counts', 'radio-check': 'Station check', hukamnama: 'Daily Hukamnama', news: 'News and alerts',
  'kirtan-removed': 'Kirtan library', 'kirtan-ragis': 'Ragi names', library: 'Library', structure: 'Structure editor', 'bani-audio': 'Bani audio', hidden: 'Hidden rows', titles: 'Titles', pothi: 'Kirtan Pothi tracks', 'review-queue': 'Review queue', 'amritvela-local': 'Amritvela (local files)', 'tv-codes': 'TV codes', helpers: 'Helpers', ask: 'Ask Sangat Saathi' };
const DID = { POST: 'added or did', PUT: 'changed', DELETE: 'deleted' };
const ACTIONS = { approve: 'approved', reject: 'rejected', 'clear-reports': 'reports cleared', hide: 'hidden', delete: 'removed', restore: 'restored', forever: 'deleted for ever', move: 'tracks moved to a ragi', undo: 'a move undone', merge: 'names merged', unmerge: 'names taken apart', leave: 'left as it is', send: 'sent', refetch: 'fetched again', fetch: 'fetched', settings: 'settings saved', config: 'the points formula saved', season: 'a new season started', board: 'taken off the leaderboard', make: 'notes made', review: 'reviewed', bulk: 'many artists changed', credits: 'an artist changed', wait: 'put back to waiting', undohide: 'shown again' };
const nameOf = (r) => String((r && (r.title || r.name || r.term || r.heading || r.gurmukhi || r.line || r.english || r.code || r.id)) || '').replace(/\s+/g, ' ').slice(0, 60);
const some = (names) => { const n = names.filter(Boolean); return n.slice(0, 3).map((x) => `"${x}"`).join(', ') + (n.length > 3 ? ` and ${n.length - 3} more` : ''); };
const short = (v) => { const s = v === undefined || v === '' ? 'empty' : typeof v === 'string' ? v : JSON.stringify(v); return s.length > 40 ? s.slice(0, 39) + '…' : s; };

// labels: { rows: (collection) => label, setting: (key) => label, field: (collection, key) => label }
function describe({ method, parts, body, steps, labels }) {
  const said = [];
  for (const { doc, steps: st } of steps) {
    if (doc === 'config') { const s = st.map((x) => `${labels.setting(x.p[0])}: ${short(x.b)} → ${short(x.a)}`); said.push(`Settings: ${s.slice(0, 5).join('; ')}${s.length > 5 ? ` and ${s.length - 5} more` : ''}`); continue; }
    if (doc.startsWith('list:')) {
      const c = doc.slice(5), L = labels.rows(c), rows = st.filter((x) => 'id' in x);
      const added = rows.filter((x) => !('b' in x)), gone = rows.filter((x) => !('a' in x)), changed = rows.filter((x) => 'a' in x && 'b' in x);
      if (added.length) said.push(`Added to ${L}: ${some(added.map((x) => nameOf(x.a)))}`);
      if (gone.length) said.push(`Deleted from ${L}: ${some(gone.map((x) => nameOf(x.b)))}`);
      if (changed.length) {
        const keys = [...new Set(changed.flatMap((x) => [...new Set([...Object.keys(x.a), ...Object.keys(x.b)])].filter((k) => !same(x.a[k] ?? '', x.b[k] ?? ''))))];
        const review = keys.length === 1 && (keys[0] === 'review' || keys[0] === 'status') ? changed[0].a[keys[0]] : '';
        said.push(`${L}: ${some(changed.map((x) => nameOf(x.a)))} ${review ? `set to "${review}"` : `changed (${keys.slice(0, 5).map((k) => labels.field(c, k)).join(', ')}${keys.length > 5 ? '…' : ''})`}`);
      }
      if (!rows.length && st.some((x) => 'o' in x)) said.push(`${L}: order changed`);
    }
  }
  if (said.length) return said.join(' · ');
  // Everything else is named by its address and, where it is a plain word, the action.
  const [area = '', x = '', y = ''] = parts.slice(2), A = AREAS[area] || (area === 'config' ? 'Settings' : area === 'logout-all' ? 'Sign out everywhere' : area === 'import' ? 'Import' : labels.rows(area));
  const b = isMap(body) ? body : {}, word = (v) => (typeof v === 'string' && /^[a-z][a-z-]{0,20}$/i.test(v) ? v : '');
  if (area === 'config') return 'Settings saved, nothing was different';
  if (area === 'logout-all') return 'Everybody was signed out';
  if (area === 'helpers') return `Helpers: ${b.labelForLog || 'changed'}`;
  if (area === 'library' && !x && word(b.kind)) return `Library: ${word(b.kind)} ${b.kind === 'track' || b.kind === 'words' ? short(b.name) : `"${short(b.name)}"`} ${b.kind === 'licence' ? 'note changed' : b.value === false ? 'hidden' : b.value === true ? 'shown' : 'back to its usual setting'}`;
  if (area === 'hidden') return `${labels.rows(String(b.collection || ''))}: a row ${b.hidden === true ? 'hidden' : 'shown again'}`;
  const act = word(y) || (ACTIONS[x] ? x : '') || word(b.action) || word(b.op), n = Array.isArray(b.ids) ? b.ids.length : 0;
  const id = x && !ACTIONS[x] && /^[A-Za-z0-9_-]{1,40}$/.test(x) ? ` ${x}` : '';
  const didIt = act ? (area === 'points' && act === 'hide' ? (b.hidden === false ? 'a name shown again on the leaderboard' : 'a name hidden from the leaderboard') : ACTIONS[act] || act.replace(/-/g, ' ')) : DID[method] || 'changed';
  return `${A}${id}: ${n ? `${n} item${n === 1 ? '' : 's'} ` : ''}${didIt}`;
}

module.exports = { create, diff, revert, describe, isChange, MAX_UNDO_BYTES };
