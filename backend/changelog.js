// Changes (H38, M57): who changed what in the dashboard, and when; with Undo for the lists, the settings, points, Kirat,
// news, feedback, the welcome texts and imports. Zero dependencies; tested by helpers.test.js and undoareas.test.js.
//
// DATA_DIR/admin-log.jsonl, one line per change, the newest last:
//   { id, at, by: { id: 'owner' | <helper id>, name }, area, item?, what: 'Changed Sakhis: ...', undo?: [...], held?: {...},
//     final?: 'why it cannot be taken back', warn?: 'what Undo would bring back', undoes?: <id> }
// held: what was there before is a person's own words, or large: it is kept apart, for a short time (backend/undostore.js).
// Never in it: a password, a token, a person's message, phone number or the words of a Kirat post. The words come from
// describe() below, or from the area itself (say), which name an area, an item and the names of fields, and the title only
// of what the dashboard itself publishes (a list, news); a person's own words are never copied.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { AsyncLocalStorage } = require('async_hooks');
const { writeAtomic } = require('./atomicjson');
const undoStore = require('./undostore');

const KEEP = 1500, TRIM_AT = 2000; // changes kept
const MAX_UNDO_BYTES = 200_000; // a bigger change (an import) keeps what was there in a file of its own (backend/undostore.js)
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
// The same steps for some rows of a list only (keep: which), when the rest of the list is not this change's.
function rowSteps(p, before, after, keep = () => true) {
  const was = new Map(before.map((r, i) => [r.id, i])), now = new Map(after.map((r, i) => [r.id, i])), out = [];
  before.forEach((r, i) => { if (!keep(r)) return; if (!now.has(r.id)) out.push({ p, id: r.id, b: r, i }); else if (!same(r, after[now.get(r.id)])) out.push({ p, id: r.id, b: r, a: after[now.get(r.id)], i }); });
  after.forEach((r, i) => { if (keep(r) && !was.has(r.id)) out.push({ p, id: r.id, a: r, i }); });
  return out;
}
// The steps in the order they are taken back: the last one first, but the deleted rows of one list go in from the top down,
// so that each finds its place (with two rows gone from the top, the second would otherwise land below the third).
function backwards(steps) {
  const out = [], list = (s) => ('id' in s ? JSON.stringify(s.p) : '');
  for (const s of [...steps].reverse()) {
    const g = out.at(-1), key = list(s);
    if (key && g && g.key === key) g.steps.push(s); else out.push({ key, steps: [s] });
  }
  const back = (s) => 'b' in s && !('a' in s);
  return out.flatMap((g) => (g.key ? [...g.steps.filter((s) => !back(s)), ...g.steps.filter(back).sort((x, y) => x.i - y.i)] : g.steps));
}
// The document with the steps taken back, or null when something they touch was changed again since.
function revert(doc, steps) {
  const next = JSON.parse(JSON.stringify(doc));
  for (const s of backwards(steps)) {
    let at = next, parent = null, key = null;
    for (const k of s.p) { if (!isMap(at)) return null; parent = at; key = k; at = Object.hasOwn(at, k) ? at[k] : undefined; }
    if ('o' in s) {
      if (!isRows(at) || !same(at.map((r) => r.id), s.oa)) return null;
      // The rows that stood there before, in their order; a row that was deleted comes back in its place after this, and
      // one that was added (at the end for now) goes.
      const by = new Map(at.map((r) => [r.id, r])), old = new Set(s.o);
      at.splice(0, at.length, ...s.o.filter((id) => by.has(id)).map((id) => by.get(id)), ...at.filter((r) => !old.has(r.id)));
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
  const held = undoStore.create(dataDir, { now, list: () => list });
  const canUndo = (x) => !!x.undo || held.has(x);
  // stop: (line) => a sentence when the change cannot be taken back any more although it could before (an alert that went out).
  const view = (x, gone, stop) => {
    const off = gone.has(x.id) ? '' : (stop && stop(x)) || (canUndo(x) ? '' : x.final || (x.held ? (held.ended(x) ? ENDED : GONE) : ''));
    return { id: x.id, at: x.at, by: x.by.name, owner: x.by.id === 'owner', what: x.what, area: areaOf(x), ...(x.item ? { item: x.item } : {}), canUndo: !off && !gone.has(x.id) && canUndo(x), undone: gone.has(x.id),
      ...(off ? { why: off } : {}), ...(x.warn ? { warn: x.warn } : {}), ...(x.held && x.held.until && !off && !gone.has(x.id) ? { until: new Date(x.held.until).toISOString() } : {}) };
  };
  const ctx = () => work.getStore();
  return {
    run: (c, fn) => work.run({ steps: [], ...c }, fn),
    // Called by every save of a list or of the settings: remembers what this request changed.
    //   opts.keep   { until?, subject? }: a person's words: kept apart, until then, and gone when that person deletes it
    //   opts.extra  what Undo needs besides the steps (photos); kept with them
    note(doc, before, after, opts) { if (ctx()) this.noteSteps(doc, diff(before, after), opts); },
    noteSteps(doc, steps, opts = {}) { const c = ctx(); if (c && steps.length) c.steps.push({ doc, steps, ...(opts.extra ? { extra: opts.extra } : {}), ...(opts.keep ? { keep: opts.keep } : {}) }); },
    // The words for the line (never a person's own words), the item it is about, why it is final, what Undo would bring back.
    say(what, item) { const c = ctx(); if (c) { c.what = what; if (item) c.item = item; } },
    final(why) { const c = ctx(); if (c) c.final = why; },
    warn(text) { const c = ctx(); if (c) c.warn = text; },
    said: () => { const c = ctx() || {}; return { what: c.what, item: c.item, final: c.final, warn: c.warn }; },
    steps: () => { const c = ctx(); return c ? c.steps : []; },
    forget: (subject) => held.forget(subject), copies: (subject) => held.copies(subject), tidy: () => held.tidy(),
    add({ by, what, undo, undoes, area, item, final, warn }) {
      const x = { id: crypto.randomBytes(6).toString('hex'), at: new Date(now()).toISOString(), by: { id: by.id, name: by.name }, ...(area ? { area } : {}), ...(item ? { item: String(item).slice(0, 60) } : {}), what: String(what).replace(/\s+/g, ' ').slice(0, 400) };
      if (final) x.final = final;
      else if (undo && undo.length) {
        const bare = undo.map(({ keep, ...u }) => u), own = undo.map((u) => u.keep).filter(Boolean);
        if (!own.length && Buffer.byteLength(JSON.stringify(bare)) <= MAX_UNDO_BYTES) x.undo = bare;
        else {
          const until = Math.min(...own.map((k) => k.until || now() + undoStore.KEEP_MS)), subject = (own.find((k) => k.subject) || {}).subject;
          try { if (held.keep(x.id, bare)) x.held = { ...(own.length ? { until } : {}), ...(subject ? { subject: held.subjectCode(subject) } : {}) }; else x.final = TOO_BIG; } catch (e) { console.error('What was there before could not be kept for Undo:', e.code || e.message); x.final = NOT_KEPT; }
        }
        if (warn && !x.final) x.warn = warn;
      }
      if (undoes) { x.undoes = undoes; held.drop(undoes); } // taken back: its copy is not needed any more
      list.push(x);
      if (list.length > TRIM_AT) { list = list.slice(-KEEP); writeAtomic(file, list.map((y) => JSON.stringify(y)).join('\n') + '\n', { mode: 0o600 }); } else fs.appendFileSync(file, JSON.stringify(x) + '\n', { mode: 0o600 });
      if (x.held) held.tidy();
      return x;
    },
    canUndo,
    page({ q = '', who = '', area = '', item = '', offset = 0, limit = 50, stop } = {}) {
      const gone = undone(), words = q.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = list.filter((x) => (!who || x.by.id === who) && (!area || areaOf(x) === area || (area === 'import' && areaOf(x) === 'paste')) && (!item || x.item === item) && words.every((w) => `${x.what} ${x.by.name}`.toLowerCase().includes(w))).reverse();
      return { total: hits.length, offset, limit, items: hits.slice(offset, offset + limit).map((x) => view(x, gone, stop)), people: [...new Map(list.map((x) => [x.by.id, { id: x.by.id, name: x.by.name }])).values()], areas: HISTORY };
    },
    // The last change that set one value of a document: { by, at }, or null.
    last(doc, key) { const x = [...list].reverse().find((y) => (y.undo || []).some((u) => u.doc === doc && u.steps.some((s) => s.p[0] === key))); return x ? { by: x.by.name, at: x.at } : null; },
    // One change with the steps that take it back, or why there are none.
    get(id) {
      const x = list.find((y) => y.id === id); if (!x) return null;
      const copy = x.held ? held.read(x) : { undo: x.undo };
      return { ...x, area: areaOf(x), undo: copy.undo, why: copy.undo ? '' : x.final || { ended: ENDED, missing: GONE, damaged: DAMAGED }[copy.gone] || 'This kind of change cannot be undone here.', undone: undone().has(x.id) };
    },
  };
}

// ---------- the words ----------
const ENDED = 'What was there before was kept for 24 hours, and that time is over.';
const GONE = 'What was there before is not kept any more: the person changed or deleted it themselves, it was deleted for good, or newer copies needed the room.';
const DAMAGED = 'The copy kept for Undo is damaged, so nothing was undone.';
const TOO_BIG = 'This change is too big to keep what was there before. A backup is the way back.';
const NOT_KEPT = 'What was there before could not be kept on the server, so there is no Undo.';
const NOTHING = 'Nothing was different, so there is nothing to put back.';
// The parts of the dashboard with a History of their own, as the Changes page lists them.
<<<<<<< HEAD
const HISTORY = [{ id: 'points', label: 'Seva points' }, { id: 'kirat', label: 'Kirat' }, { id: 'professionals', label: 'Professionals' }, { id: 'news', label: 'News and alerts' }, { id: 'feedback', label: 'Feedback' }, { id: 'onboarding', label: 'Welcome texts' }, { id: 'import', label: 'Imports and pasted lists' }, { id: 'config', label: 'App settings' }];
=======
const HISTORY = [{ id: 'points', label: 'Seva points' }, { id: 'kirat', label: 'Kirat' }, { id: 'news', label: 'News and alerts' }, { id: 'feedback', label: 'Feedback' }, { id: 'onboarding', label: 'Welcome texts' }, { id: 'words', label: 'App words' }, { id: 'import', label: 'Imports and pasted lists' }, { id: 'config', label: 'App settings' }];
>>>>>>> duet26/words
// The part and the item a request is about, from its address only.
// 'paste': a pasted list of artists; a helper may do that, but not an import.
const areaFor = (parts) => (parts[2] === 'library' && parts[3] === 'credits' && parts[4] === 'bulk' ? 'paste' : parts[2] || '');
function itemFor(parts) {
  const v = parts[2] === 'professionals' ? (parts[3] === 'professions' ? '' : parts[3]) : parts[2] === 'kirat' ? (parts[3] === 'saved' ? '' : parts[3]) : parts[2] === 'feedback' ? parts[3] : parts[2] === 'news' && ['own', 'hide', 'gallery', 'alerts', 'sources'].includes(parts[3]) ? parts[4] : '';
  return /^[A-Za-z0-9_-]{1,40}$/.test(v || '') ? v : '';
}
// A line from before areas were written down says it with its first words.
const OLD_AREAS = [['points', 'Seva points'], ['kirat', 'Kirat'], ['professionals', 'Professionals'], ['news', 'News and alerts'], ['feedback', 'Feedback'], ['onboarding', 'Welcome texts'], ['config', 'Settings']];
const areaOf = (x) => { if (x.area) return x.area; const w = String(x.what || '').replace(/^(Undid: )+/, ''); const m = OLD_AREAS.find(([, l]) => new RegExp(`^${l}(:| [A-Za-z0-9_-]+:)`).test(w)); return m ? m[0] : ''; };
// Requests that change nothing although they are not GET.
const NO_CHANGE = [/^probe$/, /^check-links$/, /^radio-check$/, /^library-health\/check$/, /^ask\/preview$/, /^points\/preview$/, /^login$/, /^changes\//];
const isChange = (method, parts) => method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS' && !NO_CHANGE.some((r) => r.test(parts.slice(2).join('/')));
const AREAS = { feedback: 'Feedback', kirat: 'Kirat', professionals: 'Professionals', points: 'Seva points', onboarding: 'Welcome texts', 'gurmukhi-sound': 'Gurmukhi sounds', 'harmonium-shabads': 'Harmonium shabads', 'listen-failures': 'Failure counts', 'radio-check': 'Station check', hukamnama: 'Daily Hukamnama', news: 'News and alerts',
  'kirtan-removed': 'Kirtan library', 'kirtan-ragis': 'Ragi names', library: 'Library', structure: 'Structure editor', 'bani-audio': 'Bani audio', hidden: 'Hidden rows', titles: 'Titles', words: 'App words', pothi: 'Kirtan Pothi tracks', 'review-queue': 'Review queue', 'amritvela-local': 'Amritvela (local files)', 'tv-codes': 'TV codes', helpers: 'Helpers', ask: 'Ask Sangat Saathi' };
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

module.exports = { create, diff, rowSteps, revert, describe, isChange, areaFor, itemFor, MAX_UNDO_BYTES, NOTHING, NO_LOG: { noteSteps() {}, note() {}, say() {}, final() {}, warn() {}, forget() {}, copies: () => [] } };
