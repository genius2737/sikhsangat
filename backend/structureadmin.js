// The dashboard's side of the tree (feat_granths_regroup): every recording linked to every entry, one search over both
// (matched exactly as Admin search matches, backend/adminsearch.js) and the parity check.
'use strict';
const structure = require('./structure');
const { keyOf, prepare, scoreEntry, MIN_SCORE, BANI_NAMES, MAX_Q } = require('./adminsearch');

const MAX_RESULTS = 500;
const SECTION = { granths: 'Granths', pothi: 'Gutkas and Pothi Sahib', audio: 'Recordings' };

// deps: banis [ids]; forBani(id) -> Library tracks the app plays for it; paathRows() -> the Paath audio list;
// owned() -> attached recordings; sehaj [tracks]; pathTracks() -> the Library's "Nitnem and Paths" tracks.
// Returns { byNode: Map id -> [recording], loose: [recording] }. Every state is kept (pending ones say so).
function recordings({ baniIds, forBani, paathRows, owned, sehaj, pathTracks }) {
  const byNode = new Map(), loose = [], used = new Set();
  const rec = (kind, id, title, artist, note) => ({ kind, id: String(id), title: String(title || id), artist: String(artist || ''), note });
  const add = (node, r) => { if (!byNode.has(node)) byNode.set(node, []); const l = byNode.get(node); if (!l.some((x) => x.kind === r.kind && x.id === r.id)) l.push(r); };
  const known = new Set(baniIds);
  for (const id of baniIds) for (const t of forBani(id)) { used.add(t.id); add(`bani:${id}`, rec('track', t.id, t.title, t.artist, 'Library recording, plays in the app')); }
  const attach = (baniId, r) => (known.has(Number(baniId)) ? add(`bani:${Number(baniId)}`, r) : loose.push(r));
  for (const p of paathRows()) attach(p.baniId, rec('paath', p.id, p.title, p.artist, p.permission === 'approved' ? 'Paath audio link, shown in the app' : 'Paath audio link, pending (not shown)'));
  for (const o of owned()) if (!used.has(o.id)) attach(o.baniId, rec('owned', o.id, o.title, o.artist, o.approved ? 'Attached recording, shown in the app' : 'Attached recording, not approved (not shown)'));
  for (const s of sehaj) add('x:sggs', rec('sehaj', `mehnga-${String(s.no).padStart(3, '0')}`, s.title || s.file, s.artist || 'Giani Mehnga Singh', 'Sehaj Paath'));
  if (byNode.has('x:sggs')) byNode.set('x:sehaj', byNode.get('x:sggs'));
  for (const t of pathTracks()) if (!used.has(t.id)) loose.push(rec('track', t.id, t.title, t.artist, t.shown ? 'Library, Nitnem and Paths (not tied to one bani)' : 'Library, Nitnem and Paths (not shown in the app)'));
  return { byNode, loose };
}

// First letters of each word, in Gurmukhi and in English letters: "ਜਸ" and "js" both find Japji Sahib.
const initials = (s) => String(s || '').replace(/\(n\)/gi, 'n').replace(/[॥।|0-9੦-੯()]/g, ' ').split(/\s+/).map((w) => [...w.replace(/^ਿ/, '')][0] || '').join('').toLowerCase();

const titleOf = (tree, node) => (node.kind === 'bani' ? node.renamed?.en || BANI_NAMES[node.baniId]?.[0] || structure.nameOf(node, 'en') : structure.nameOf(node, 'en'));

// Where each entry is: [[folder names from the section down]], one list per place.
const places = (tree, id) => structure.pathsOf(tree, id).map((p) => p.map((x) => (SECTION[x] && !tree.nodes[x].renamed?.en ? SECTION[x] : titleOf(tree, tree.nodes[x]))));

// Every folder and item of the tree (except the three sections) as Admin search entries.
function entries(tree, recs) {
  return Object.values(tree.nodes).filter((n) => !tree.roots.includes(n.id)).map((n) => {
    const title = titleOf(tree, n);
    const paths = places(tree, n.id);
    const list = recs.byNode.get(n.id) ?? [];
    const words = [title, n.gurmukhi, n.translit, n.names.pa].filter(Boolean);
    return {
      id: n.id, title, detail: [n.gurmukhi, paths.map((p) => p.join(' > ')).join(' | '), `${list.length} recording${list.length === 1 ? '' : 's'}`].filter(Boolean).join(' · '),
      names: [['Name', title], ['Punjabi', n.names.pa], ['Hindi', n.names.hi || n.hindi], ['Gurmukhi', n.gurmukhi], ['BaniDB transliteration', n.translit],
        ...(BANI_NAMES[n.baniId] || []).map((x) => ['Name', x]), ...words.map((w) => ['First letters', initials(w)]).filter((x) => x[1].length > 1), ['English name', n.names.en]],
      extra: list.flatMap((r) => [['Recording', r.title], ['Reciter', r.artist]]),
      data: { nodeKind: n.kind, gurmukhi: n.gurmukhi || '', paths, section: paths[0]?.[0] || 'Not in any section', hidden: !!n.hidden, added: !!n.added, recordingCount: list.length, no: [...(n.more ? ['move'] : []), ...(n.lock || [])] },
    };
  });
}

// Every match, never only the best few: entries of the tree, then recordings tied to no bani.
function search(tree, recs, query) {
  const raw = String(query ?? '').trim().slice(0, MAX_Q);
  const q = keyOf(raw);
  if (!q.key) return { q: raw, total: 0, results: [], loose: [] };
  const hit = (list) => prepare(list).map((e) => ({ e, s: scoreEntry(q, raw, e).score })).filter((x) => x.s >= MIN_SCORE).sort((a, b) => b.s - a.s || a.e.title.localeCompare(b.e.title));
  const found = hit(entries(tree, recs));
  const loose = hit(recs.loose.map((r) => ({ id: r.id, title: r.title, names: [['Title', r.title], ['Reciter', r.artist]], data: { rec: r } })));
  return {
    q: raw, total: found.length,
    results: found.slice(0, MAX_RESULTS).map(({ e }) => ({ id: e.id, title: e.title, ...e.data, recordings: recs.byNode.get(e.id) ?? [] })),
    looseTotal: loose.length, loose: loose.slice(0, MAX_RESULTS).map(({ e }) => e.data.rec),
  };
}

// Differences between the tree and what it should hold. live: BaniDB's /banis ids now, when the owner asks for that.
function parity(base, tree, baniIds, recs, live) {
  const out = [];
  const add = (problem, id) => out.push({ problem, id, title: tree.nodes[id] ? titleOf(tree, tree.nodes[id]) : id });
  const reach = new Set();
  const walk = (id) => { if (reach.has(id)) return; reach.add(id); for (const c of tree.nodes[id]?.children ?? []) walk(c); };
  tree.roots.forEach(walk);
  for (const id of baniIds) if (!reach.has(`bani:${id}`)) add('This bani is in no folder', `bani:${id}`);
  for (const id of Object.keys(base.nodes)) if (!reach.has(id)) add('In the app before your changes, in no folder now', id);
  for (const id of Object.keys(tree.nodes)) {
    const node = tree.nodes[id];
    if (node.hidden) add('Hidden: not shown in the app', id);
    if (node.kind === 'folder' && !tree.roots.includes(id) && !structure.childrenOf(tree, id).length) add('Folder with nothing to show', id);
  }
  for (const id of recs.byNode.keys()) if (!tree.nodes[id]) add('Has recordings but is not in the tree', id);
  if (live) {
    for (const id of live) if (!baniIds.includes(id)) out.push({ problem: 'BaniDB lists this bani; the dashboard list does not have it', id: `bani:${id}`, title: `BaniDB bani ${id}` });
    for (const id of baniIds) if (!live.includes(id)) out.push({ problem: 'BaniDB no longer lists this bani', id: `bani:${id}`, title: `BaniDB bani ${id}` });
  }
  return out;
}

// The bani ids BaniDB lists now (names only are read), for the parity page's "Compare with BaniDB now".
async function liveBaniIds() {
  try {
    const r = await fetch('https://api.banidb.com/v2/banis', { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error(`BaniDB answered ${r.status}`);
    return { live: (await r.json()).map((b) => b.ID).filter(Number.isInteger), liveError: '' };
  } catch (e) { return { live: null, liveError: `Could not ask BaniDB: ${e.message}` }; }
}

module.exports = { liveBaniIds, recordings, initials, entries, search, parity, places, titleOf, MAX_RESULTS };
