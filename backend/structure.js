// The one tree of Granths, Gurbani and Pothis, Banis and Amrit Keertan (feat_granths_regroup). The app and the
// dashboard both build it from this file, so they cannot drift apart; what the owner changes in the dashboard is kept
// as overrides (DATA_DIR/structure.json, backend/structurestore.js) and laid over it by resolve(). No Gurbani is
// written or changed here: bani and heading names come from BaniDB and overrides never touch them.
// Pure and without imports: used by server.js, the app (src/structure) and the dashboard's tests.
'use strict';

// ---------- which banis go in which folder (BaniDB ids; buildFolders in src/sources/logic.ts uses these) ----------
const NITNEM_IDS = [2, 4, 6, 9, 10, 21, 23];
// The banis whose BaniDB source (baniInfo.source.sourceId of GET /banis/:id, asked with no ?length as the Granths
// screen asks) is D, checked by scripts/banidb/verify.mjs on 2026-12-22.
const DASAM_IDS = [4, 6, 7, 8, 9, 12, 13, 19, 25, 26, 29, 53];
const DASAM_REVIEW_IDS = [5]; // Shabad Hazare Patshahi 10: BaniDB gives it no single source. Shabad Hazare (3) is from Sri Guru Granth Sahib Ji, so not here.
const PRAYER_IDS = [22, 24, 11]; // Aaratee, Aradhaas, Laavaan
const CHANDI = 13;
const RULES = [
  ['vaaran', (id) => [50, 51].includes(id) || (id >= 86 && id <= 107)],
  ['baarahmaha', (id) => id === 27 || id === 28],
  ['saloks', (id) => [30, 77, 78].includes(id)],
  ['savaiye', (id) => id >= 79 && id <= 85],
  ['raags', (id) => id >= 55 && id <= 76],
];
const FIXED_ORDER = ['nitnem', 'sukhmani', 'dasam', 'vaaran', 'baarahmaha'];

// ids in BaniDB's order -> [{ id: folder, ids, review: Set of ids whose placement is ours, not BaniDB's }]
function folderGroups(ids, dasamIds = DASAM_IDS) {
  const map = new Map(), review = new Set();
  const add = (f, id, r) => { if (!map.has(f)) map.set(f, []); map.get(f).push(id); if (r) review.add(id); };
  const have = new Set(ids);
  for (const id of NITNEM_IDS) if (have.has(id)) add('nitnem', id);
  for (const id of ids) {
    if (dasamIds.includes(id)) add('dasam', id);
    else if (DASAM_REVIEW_IDS.includes(id)) add('dasam', id, true);
    else if (id === 31) add('sukhmani', id);
    else if (!NITNEM_IDS.includes(id)) { const rule = RULES.find(([, test]) => test(id)); add(rule ? rule[0] : 'other', id, true); }
  }
  const first = (f) => ids.findIndex((id) => map.get(f).includes(id));
  const rest = [...map.keys()].filter((f) => !FIXED_ORDER.includes(f)).sort((a, b) => first(a) - first(b));
  return [...FIXED_ORDER, ...rest].filter((f) => map.has(f)).map((f) => ({ id: f, ids: map.get(f), review: new Set(map.get(f).filter((id) => review.has(id))) }));
}

// ---------- the default tree ----------
// Labels only, in the words the screens already use (src/sources/strings.ts and src/gutkas/strings.ts; the test
// backend/structure.test.js fails if they differ). Punjabi and Hindi are drafts until a native speaker reads them.
const n = (en, pa, hi) => ({ en, pa, hi });
const NAMES = {
  granths: n('Granths', 'ਗ੍ਰੰਥ', 'ग्रंथ'),
  pothi: n('Gutkas and Pothi Sahib', 'ਗੁਟਕੇ ਅਤੇ ਪੋਥੀ ਸਾਹਿਬ', 'गुटके और पोथी साहिब'),
  audio: n('Recordings', 'ਰਿਕਾਰਡਿੰਗਾਂ', 'रिकॉर्डिंग'),
  'f:nitnem': n('Nitnem', 'ਨਿਤਨੇਮ', 'नितनेम'),
  'f:prayers': n('Aarti, Ardas and Laavan', 'ਆਰਤੀ, ਅਰਦਾਸ ਅਤੇ ਲਾਵਾਂ', 'आरती, अरदास और लावां'),
  'f:sukhmani': n('Sukhmani Sahib', 'ਸੁਖਮਨੀ ਸਾਹਿਬ', 'सुखमनी साहिब'),
  'f:banis': n('Banis', 'ਬਾਣੀਆਂ', 'बाणियाँ'),
  'f:keertan': n('Amrit Keertan', 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ', 'अमृत कीर्तन'),
  'f:pothis': n('Other pothis and gutkas', 'ਹੋਰ ਪੋਥੀਆਂ ਅਤੇ ਗੁਟਕੇ', 'अन्य पोथियाँ और गुटके'),
};
const BANI_FOLDER_NAMES = {
  nitnem: n('Nitnem', 'ਨਿਤਨੇਮ', 'नितनेम'), sukhmani: n('Sukhmani Sahib', 'ਸੁਖਮਨੀ ਸਾਹਿਬ', 'सुखमनी साहिब'),
  dasam: n('Dasam Bani', 'ਦਸਮ ਬਾਣੀ', 'दसम बाणी'), vaaran: n('Vaaran', 'ਵਾਰਾਂ', 'वारां'),
  baarahmaha: n('Baarah Maha', 'ਬਾਰਹ ਮਾਹਾ', 'बारह माहा'), other: n('Other banis', 'ਹੋਰ ਬਾਣੀਆਂ', 'अन्य बाणियाँ'),
  saloks: n('Saloks', 'ਸਲੋਕ', 'सलोक'), raags: n('Banis by raag', 'ਰਾਗ ਅਨੁਸਾਰ ਬਾਣੀਆਂ', 'राग के अनुसार बाणियाँ'), savaiye: n('Savaiye', 'ਸਵਈਏ', 'सवैये'),
};
const src = (s) => ({ pathname: '/granths/source', params: { src: s } });
// id, names, where it opens. These are the entries that are not a bani or an Amrit Keertan heading.
const LINKS = [
  ['x:sggs', n('Sri Guru Granth Sahib Ji', 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ', 'श्री गुरु ग्रंथ साहिब जी'), { pathname: '/sggs' }],
  ['x:dasam', n('Dasam Bani', 'ਦਸਮ ਬਾਣੀ', 'दसम बाणी'), src('D')],
  ['x:sidhgosht', n('Sidh Gosht', 'ਸਿਧ ਗੋਸਟਿ', 'सिध गोसटि'), { pathname: '/granths/sidhgosht' }],
  ['x:vaar-b', n('Bhai Gurdas Ji Vaaran', 'ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ', 'भाई गुरदास जी वारां'), src('B')],
  ['x:vaar-s', n('Bhai Gurdas Singh Ji Vaaran', 'ਭਾਈ ਗੁਰਦਾਸ ਸਿੰਘ ਜੀ ਵਾਰਾਂ', 'भाई गुरदास सिंह जी वारां'), src('S')],
  ['x:nandlal', n('Bhai Nand Lal Ji', 'ਭਾਈ ਨੰਦ ਲਾਲ ਜੀ', 'भाई नंद लाल जी'), src('N')],
  ['x:rehit', n('Rehitnamas and other Panthic writings', 'ਰਹਿਤਨਾਮੇ ਅਤੇ ਹੋਰ ਪੰਥਕ ਲਿਖਤਾਂ', 'रहितनामे और अन्य पंथक लिखतें'), src('R')],
  ['x:kirtanpothi', n('Kirtan Pothi', 'ਕੀਰਤਨ ਪੋਥੀ', 'कीर्तन पोथी'), { pathname: '/pothi' }],
  ['x:mygutka', n('My Gutka', 'ਮੇਰਾ ਗੁਟਕਾ', 'मेरा गुटका'), { pathname: '/pothi/gutka' }],
  ['x:favorites', n('Saved', 'ਸੰਭਾਲੇ ਹੋਏ', 'सहेजे गए'), { pathname: '/favorites' }],
  ['x:paath', n('Paath audio', 'ਪਾਠ ਆਡੀਓ', 'पाठ ऑडियो'), { pathname: '/paath' }],
  ['x:sehaj', n('Sehaj Paath', 'ਸਹਿਜ ਪਾਠ', 'सहज पाठ'), { pathname: '/sehaj-paath' }],
  ['x:kirtanlib', n('Kirtan library', 'ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ', 'कीर्तन लाइब्रेरी'), { pathname: '/kirtan-library' }],
];
const ROOTS = ['granths', 'pothi', 'audio'];
const bani = (id) => `bani:${id}`;

// banis: [{ id, gurmukhi, translit, hindi }] in BaniDB's order; headings: [{ id, gurmukhi, translit }].
function defaultTree(banis = [], headings = []) {
  const nodes = {};
  const folder = (id, names, children) => { nodes[id] = { id, kind: 'folder', names, children }; };
  for (const [id, names, link] of LINKS) nodes[id] = { id, kind: 'link', names, link };
  const byId = new Map(banis.map((b) => [b.id, b]));
  const ids = [...byId.keys()];
  for (const b of byId.values()) nodes[bani(b.id)] = { id: bani(b.id), kind: 'bani', baniId: b.id, names: n('', '', ''), gurmukhi: b.gurmukhi, translit: b.translit, hindi: b.hindi || '' };
  if (nodes[bani(CHANDI)]) nodes[bani(CHANDI)].names = n('Chandi di Vaar', 'ਚੰਡੀ ਦੀ ਵਾਰ', 'चंडी दी वार');
  for (const h of headings) nodes[`k:${h.id}`] = { id: `k:${h.id}`, kind: 'keertan', heading: h.id, names: n('', '', ''), gurmukhi: h.gurmukhi, translit: h.translit, hindi: '' };
  const pick = (list) => list.filter((id) => byId.has(id)).map(bani);
  const groups = folderGroups(ids);
  for (const g of groups) folder(`b:${g.id}`, BANI_FOLDER_NAMES[g.id], g.ids.map(bani));
  folder('granths', NAMES.granths, ['x:sggs', 'x:dasam', ...pick([CHANDI]), 'x:sidhgosht', 'x:vaar-b', 'x:vaar-s', 'x:nandlal', 'x:rehit']);
  folder('pothi', NAMES.pothi, ['f:nitnem', 'f:prayers', 'f:sukhmani', 'f:banis', 'f:keertan', 'f:pothis']);
  folder('audio', NAMES.audio, ['x:paath', 'x:sehaj', 'x:kirtanlib']);
  folder('f:nitnem', NAMES['f:nitnem'], pick(NITNEM_IDS));
  folder('f:prayers', NAMES['f:prayers'], pick(PRAYER_IDS));
  folder('f:sukhmani', NAMES['f:sukhmani'], pick([31]));
  folder('f:banis', NAMES['f:banis'], groups.map((g) => `b:${g.id}`));
  folder('f:keertan', NAMES['f:keertan'], headings.map((h) => `k:${h.id}`));
  folder('f:pothis', NAMES['f:pothis'], ['x:kirtanpothi', 'x:mygutka', 'x:sggs', 'x:dasam', 'x:vaar-b', 'x:rehit', 'x:favorites']);
  return { roots: ROOTS, nodes };
}

// ---------- the owner's changes ----------
const MAX = { added: 200, name: 120, list: 600, ids: 200 };
// p:, r: and s: are the entries and screens of More sections (backend/structuremore.js, feat_admin_tree_more).
const ID = /^(?:[fbxkuprs]:[a-z0-9-]{1,30}|bani:\d{1,4}|granths|pothi|audio|more)$/;
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && ID.test(x)))].slice(0, MAX.list) : []);
const text = (v) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX.name) : '');
const cleanNames = (v) => { const out = {}; if (isObj(v)) for (const k of ['en', 'pa', 'hi']) if (text(v[k])) out[k] = text(v[k]); return out; };

// Whatever is on disk or comes from the server, only the known shape is kept.
function clean(raw) {
  const o = { names: {}, hidden: [], added: [], children: {} };
  if (!isObj(raw)) return o;
  if (isObj(raw.names)) for (const [id, v] of Object.entries(raw.names)) { const names = cleanNames(v); if (ID.test(id) && Object.keys(names).length) o.names[id] = names; }
  o.hidden = list(raw.hidden);
  o.added = list(raw.added).filter((id) => id.startsWith('u:')).slice(0, MAX.added);
  if (isObj(raw.children)) for (const [id, v] of Object.entries(raw.children)) {
    if (!ID.test(id) || !isObj(v)) continue;
    const c = { add: list(v.add), remove: list(v.remove), order: list(v.order) };
    if (c.add.length || c.remove.length || c.order.length) o.children[id] = c;
  }
  return o;
}

// The tree the app and the dashboard show: the default with the owner's changes. An id that no longer exists is skipped.
function resolve(base, overrides) {
  const o = clean(overrides);
  const nodes = {};
  for (const [id, node] of Object.entries(base.nodes)) nodes[id] = { ...node, names: { ...node.names }, ...(node.children ? { children: [...node.children] } : {}) };
  for (const id of o.added) nodes[id] = { id, kind: 'folder', added: true, names: { en: '', pa: '', hi: '' }, children: [] };
  for (const [id, c] of Object.entries(o.children)) {
    const f = nodes[id];
    if (!f || f.kind !== 'folder') continue;
    const kept = f.children.filter((x) => !c.remove.includes(x));
    const all = [...kept, ...c.add.filter((x) => !kept.includes(x))].filter((x) => nodes[x]);
    f.children = [...c.order.filter((x) => all.includes(x)), ...all.filter((x) => !c.order.includes(x))];
  }
  for (const [id, names] of Object.entries(o.names)) if (nodes[id]) { Object.assign(nodes[id].names, names); nodes[id].renamed = names; }
  for (const id of o.hidden) if (nodes[id]) nodes[id].hidden = true;
  return { roots: base.roots, nodes };
}

// What a screen lists: the folder's entries that are not hidden.
const childrenOf = (tree, id) => (tree.nodes[id]?.children ?? []).map((x) => tree.nodes[x]).filter((x) => x && !x.hidden);

// The name in the app's language: the owner's or our own label; for a bani, BaniDB's transliteration.
function nameOf(node, lang = 'en') {
  const own = node.renamed?.[lang] || node.renamed?.en;
  if (own) return own;
  const roman = String(node.translit || '').replace(/\(n\)/gi, 'n');
  if (lang === 'hi') return node.names.hi || node.hindi || node.names.en || roman;
  if (lang === 'pa') return node.names.pa || node.gurmukhi || node.names.en || roman;
  return node.names.en || roman || node.gurmukhi || node.id;
}

// Every folder path a node is found under, as lists of folder ids from a root.
function pathsOf(tree, id) {
  const parents = new Map();
  for (const node of Object.values(tree.nodes)) for (const c of node.children ?? []) parents.set(c, [...(parents.get(c) ?? []), node.id]);
  const walk = (x, seen) => {
    const ups = (parents.get(x) ?? []).filter((p) => !seen.has(p));
    if (!ups.length) return tree.roots.includes(x) ? [[]] : [];
    return ups.flatMap((p) => walk(p, new Set([...seen, x])).map((path) => [...path, p]));
  };
  return walk(id, new Set());
}

function inside(tree, folder, id) { // is `id` the folder itself or somewhere under it
  const seen = new Set(), stack = [folder];
  while (stack.length) {
    const x = stack.pop();
    if (x === id) return true;
    if (!seen.has(x)) { seen.add(x); stack.push(...(tree.nodes[x]?.children ?? [])); }
  }
  return false;
}

// ---------- one change from the dashboard ----------
// { op: rename, id, names } | { op: hide, ids, hidden } | { op: move|copy, items: [{ id, from }], to } |
// { op: remove, items: [{ id, from }] } | { op: reorder, folder, id, dir: -1|1 } | { op: addFolder, parent, names } |
// { op: deleteFolder, id }.  Returns { overrides, what } or throws an Error saying what is wrong.
function apply(base, overrides, op) {
  const o = clean(overrides);
  const tree = resolve(base, o);
  const bad = (m) => { throw new Error(m); };
  const node = (id) => (typeof id === 'string' && Object.hasOwn(tree.nodes, id) ? tree.nodes[id] : bad('No such item'));
  const folder = (id) => (node(id).kind === 'folder' ? tree.nodes[id] : bad('Choose a folder'));
  const label = (id) => nameOf(tree.nodes[id], 'en');
  const change = (id) => (o.children[id] ??= { add: [], remove: [], order: [] });
  const put = (to, id) => { const c = change(to); c.remove = c.remove.filter((x) => x !== id); if (!base.nodes[to]?.children.includes(id) && !c.add.includes(id)) c.add.push(id); };
  const take = (from, id) => { const c = change(from); c.add = c.add.filter((x) => x !== id); c.order = c.order.filter((x) => x !== id); if (base.nodes[from]?.children.includes(id) && !c.remove.includes(id)) c.remove.push(id); };
  const items = () => {
    if (!Array.isArray(op.items) || !op.items.length) bad('Nothing is selected');
    if (op.items.length > MAX.ids) bad(`At most ${MAX.ids} at a time`);
    return op.items.map((x) => { if (tree.roots.includes(x?.id)) bad('A main section cannot be moved'); node(x?.id); return x; });
  };
  const count = (xs) => (xs.length === 1 ? label(xs[0].id) : `${xs.length} items`);
  const held = (from, id) => (folder(from).children.includes(id) ? from : bad(`${label(id)} is not in ${label(from)}`));
  let what = '';
  if (op.op === 'rename') {
    node(op.id);
    const names = cleanNames(op.names);
    if (Object.keys(names).length) o.names[op.id] = names; else delete o.names[op.id];
    if (op.id.startsWith('u:') && !names.en) bad('A folder you added needs an English name');
    what = `Renamed ${label(op.id)}${names.en ? ` to ${names.en}` : ''}`;
  } else if (op.op === 'hide') {
    if (!Array.isArray(op.ids) || !op.ids.length || op.ids.length > MAX.ids) bad('Nothing is selected');
    for (const id of op.ids) { node(id); if (tree.roots.includes(id)) bad('A main section cannot be hidden'); }
    o.hidden = op.hidden ? [...new Set([...o.hidden, ...op.ids])] : o.hidden.filter((id) => !op.ids.includes(id));
    what = `${op.hidden ? 'Hid' : 'Showed'} ${count(op.ids.map((id) => ({ id })))}`;
  } else if (op.op === 'move' || op.op === 'copy') {
    const xs = items(); folder(op.to);
    for (const { id, from } of xs) {
      if (inside(tree, id, op.to)) bad(`${label(id)} cannot go inside itself`);
      if (op.op === 'move') { held(from, id); if (from !== op.to) take(from, id); }
      put(op.to, id);
    }
    what = `${op.op === 'move' ? 'Moved' : 'Copied'} ${count(xs)} to ${label(op.to)}`;
  } else if (op.op === 'remove') { // take one copy away; the item must still be somewhere else
    const xs = items();
    for (const { id, from } of xs) {
      held(from, id);
      take(from, id);
      if (!pathsOf(resolve(base, o), id).length) bad(`${label(id)} is only here: move it or hide it instead`);
    }
    what = `Removed ${count(xs)} from ${label(xs[0].from)}`;
  } else if (op.op === 'reorder') {
    const order = [...folder(op.folder).children];
    const i = order.indexOf(op.id), j = i + (op.dir < 0 ? -1 : 1);
    if (i < 0 || j < 0 || j >= order.length) bad('It cannot move further');
    [order[i], order[j]] = [order[j], order[i]];
    change(op.folder).order = order;
    what = `Reordered ${label(op.folder)}`;
  } else if (op.op === 'addFolder') {
    folder(op.parent);
    const names = cleanNames(op.names);
    if (!names.en) bad('Give the folder an English name');
    if (o.added.length >= MAX.added) bad(`At most ${MAX.added} folders can be added`);
    let k = 1; while (o.added.includes(`u:${k}`)) k++;
    const id = `u:${k}`;
    o.added.push(id); o.names[id] = names; put(op.parent, id);
    what = `Added the folder ${names.en}`;
  } else if (op.op === 'deleteFolder') {
    const f = folder(op.id);
    if (!f.added) bad('Only a folder you added can be deleted; hide this one instead');
    if (f.children.length) bad('Move its contents out first');
    what = `Deleted the folder ${label(op.id)}`;
    o.added = o.added.filter((x) => x !== op.id); delete o.names[op.id]; delete o.children[op.id];
    o.hidden = o.hidden.filter((x) => x !== op.id);
    for (const c of Object.values(o.children)) for (const k of ['add', 'remove', 'order']) c[k] = c[k].filter((x) => x !== op.id);
  } else bad('Unknown change');
  return { overrides: clean(o), what };
}

module.exports = {
  NITNEM_IDS, DASAM_IDS, DASAM_REVIEW_IDS, PRAYER_IDS, BANI_FOLDER_NAMES, NAMES, LINKS, ROOTS,
  folderGroups, defaultTree, clean, resolve, childrenOf, nameOf, pathsOf, apply,
};
