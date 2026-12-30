// The rest of the app in the App structure editor (feat_admin_tree_more, needs feat_granths_regroup): the entries of
// screens that are not tree folders. Dasam Bani's "where some texts begin", every Vaar of Bhai Gurdas Ji and Bhai
// Gurdas Singh Ji, the writer groups of Bhai Nand Lal Ji and of the Rehitnamas, the Rehat Maryada texts, Sakhis, the
// Gurus and Learn. They sit under one more root, "More sections", beside Granths, Gutkas and Pothi Sahib and Recordings.
// The owner can rename, hide and reorder them (some are locked, each says why); they are never moved out of their screen.
// Undo, Restore and History are the tree's own (backend/structurestore.js): the changes are kept in the same file.
// No Gurbani is here. The writer names are BaniDB's; renaming changes only the heading shown above them, never a text.
// Amrit Keertan shabads are read live from BaniDB: only their heading (k:<id>, backend/structure.js) can be renamed or
// hidden; the dashboard lists the shabads read-only on request (keertanShabads below).
// Used by server.js, the app (src/structure/more.ts) and backend/structuremore.test.js, which checks every list here
// against the app's own lists (src/sources/logic.ts, src/sources/strings.ts, src/learn/logic.ts).
'use strict';
const structure = require('./structure');

const MORE = 'more';
const n = (en, pa = '', hi = '') => ({ en, pa, hi });

// ---------- the app's lists, as the screens have them (the test fails if they differ) ----------
// src/sources/logic.ts DASAM_STARTS (the page numbers are Dasam Bani pages BaniDB serves).
const DASAM_STARTS = [
  { key: 'jaap', en: 'Jaap Sahib', pa: 'ਜਾਪੁ ਸਾਹਿਬ', hi: 'जापु साहिब', page: 1 },
  { key: 'akal-ustat', en: 'Akal Ustat', pa: 'ਅਕਾਲ ਉਸਤਤ', hi: 'अकाल उस्तत', page: 11 },
  { key: 'bachittar', en: 'Bachittar Natak', pa: 'ਬਚਿਤ੍ਰ ਨਾਟਕ', hi: 'बचित्र नाटक', page: 39 },
  { key: 'chandi-1', en: 'Chandi Charitar (Ukti Bilas)', pa: 'ਚੰਡੀ ਚਰਿਤ੍ਰ (ਉਕਤਿ ਬਿਲਾਸ)', hi: 'चंडी चरित्र (उक्ति बिलास)', page: 74 },
  { key: 'chandi-2', en: 'Chandi Charitar (second)', pa: 'ਚੰਡੀ ਚਰਿਤ੍ਰ (ਦੂਜਾ)', hi: 'चंडी चरित्र (दूसरा)', page: 100 },
  { key: 'chandi-di-vaar', en: 'Chandi di Vaar', pa: 'ਚੰਡੀ ਦੀ ਵਾਰ', hi: 'चंडी दी वार', page: 119 },
  { key: 'gian-prabodh', en: 'Gian Prabodh', pa: 'ਗਿਆਨ ਪ੍ਰਬੋਧ', hi: 'ज्ञान प्रबोध', page: 127 },
  { key: 'chaubis', en: 'Chaubis Avtar', pa: 'ਚੌਬੀਸ ਅਵਤਾਰ', hi: 'चौबीस अवतार', page: 155 },
  { key: 'brahma', en: 'Brahma Avtar', pa: 'ਬ੍ਰਹਮਾ ਅਵਤਾਰ', hi: 'ब्रह्मा अवतार', page: 611 },
  { key: 'rudra', en: 'Rudra Avtar', pa: 'ਰੁਦ੍ਰ ਅਵਤਾਰ', hi: 'रुद्र अवतार', page: 635 },
  { key: 'shabad', en: 'Shabad Patshahi 10', pa: 'ਸ਼ਬਦ ਪਾਤਿਸ਼ਾਹੀ ੧੦', hi: 'शबद पातशाही 10', page: 709 },
  { key: 'savaiye-33', en: '33 Savaiye', pa: '੩੩ ਸਵੈਯੇ', hi: '33 सवैये', page: 712 },
  { key: 'shastar', en: 'Shastar Naam Mala', pa: 'ਸ਼ਸਤ੍ਰ ਨਾਮ ਮਾਲਾ', hi: 'शस्त्र नाम माला', page: 717 },
  { key: 'charitropakhyan', en: 'Charitropakhyan', pa: 'ਚਰਿਤ੍ਰੋਪਾਖ੍ਯਾਨ', hi: 'चरित्रोपाख्यान', page: 809 },
  { key: 'zafarnama', en: 'Zafarnama', pa: 'ਜ਼ਫ਼ਰਨਾਮਹ', hi: 'ज़फ़रनामह', page: 1389 },
  { key: 'hikayatan', en: 'Hikayatan', pa: 'ਹਿਕਾਇਤਾਂ', hi: 'हिकायतां', page: 1394 },
];
// src/sources/logic.ts PAGES for B and S: one entry per Vaar (B), one per pauri (S, a single Vaar).
const VAARAN = { B: { first: 1, last: 40 }, S: { first: 1, last: 28 } };
// src/sources/logic.ts SHABAD_RUNS: the writer groups, by their first shabad id and BaniDB's writer name.
const RUNS = {
  N: [[30000, 'Bhai Nand Lal Ji']],
  R: [[31020, 'Bhai Nand Lal Ji'], [31040, 'Bhai Daya Singh Ji'], [31070, 'Bhai Jeevan Singh Ji (Bhai Jaita Ji)'], [31080, 'Bhai Prahilad Singh Ji'],
    [31036, 'Bhai Desa Singh'], [31092, 'Giani Gian Singh'], [43000, 'Guru Gobind Singh Ji']],
};
// src/sources/strings.ts: vaarN, pauriN and maryadas.
const VAAR = { en: (k) => `Vaar ${k}`, pa: (k) => `ਵਾਰ ${k}`, hi: (k) => `वार ${k}` };
const PAURI = { en: (k) => `Pauri ${k}`, pa: (k) => `ਪਉੜੀ ${k}`, hi: (k) => `पउड़ी ${k}` };
const MARYADAS = n('Rehat Maryada texts', 'ਰਹਿਤ ਮਰਯਾਦਾ ਪਾਠ', 'रहित मर्यादा पाठ');
// src/learn/logic.ts GAMES (id and English title) and the Learn home tiles of app/learn/index.tsx. The tiles' Punjabi
// and Hindi come from the app's chrome strings, so only the English is kept here.
const GAMES = [['letter-pop', 'Letter Pop'], ['word-builder', 'Word Builder'], ['sentence-bubbles', 'Sentence Bubbles'], ['match-pairs', 'Match Pairs'], ['trace-it', 'Trace It'], ['sign-mixer', 'Sign Mixer']];
const LEARN_TILES = { letters: 'Alphabet and sounds', course: 'Step by step from zero', progress: 'My progress in the games', levels: 'Practice levels' };
const LEVEL_COUNT = 10; // src/learn/logic.ts LEVELS

// ---------- ids ----------
// A row id that fits the tree's ids is used as it is; any other gets a short fixed hash, the same on the phone and here.
function hash(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }
const rowKey = (id) => (/^[a-z0-9-]{1,24}$/.test(String(id)) && !/^h[0-9a-f]{8}$/.test(String(id)) ? String(id) : `h${hash(id)}`);
const ID = {
  dasam: (key) => `p:d-${key}`, vaar: (src, k) => `p:${src.toLowerCase()}-${k}`, run: (src, from) => `p:${src.toLowerCase()}-${from}`, maryadas: 'p:r-maryadas',
  sakhi: (id) => `r:sk-${rowKey(id)}`, guru: (id) => `r:gu-${rowKey(id)}`, game: (id) => `r:le-g-${id}`,
  letters: 'r:le-letters', course: 'r:le-course', progress: 'r:le-progress', levels: 'r:le-levels',
};

// Which actions an entry refuses, and why (shown in the dashboard and returned by apply).
const WHY = {
  root: 'More sections only gathers the screens below for this editor; the app has no such folder.',
  section: 'This is a whole screen. It is switched on or off in App settings; its entries can be renamed, hidden and reordered.',
  move: 'Entries of More sections stay on their own screen. Rename, hide or reorder them there.',
  rowName: (list) => `Its title is edited in the ${list} list (Manage), where it has every language.`,
  guruOrder: 'The Gurus stay in their order. It is set in the Gurus list.',
  maryadas: 'The Rehat Maryada texts stay below the writers, as on the screen.',
  letters: 'Alphabet and sounds is the first lesson and is always shown: it can be renamed only.',
  levels: 'The practice levels open one after another, so they cannot be renamed, hidden or reordered.',
};
const ALL = ['rename', 'hide', 'reorder'];

// ---------- the sections ----------
// inputs: { sakhis: [{ id, title }], gurus: [{ id, name }] } as the app gets them (server.js: the public rows).
function moreNodes({ sakhis = [], gurus = [] } = {}) {
  const nodes = {};
  const put = (id, kind, names, extra = {}) => { nodes[id] = { id, kind, names, more: true, ...extra }; return id; };
  const section = (id, en, href, children, extra = {}) => put(id, 'folder', n(en), { children, href, lock: ALL, why: { rename: WHY.section, hide: WHY.section, reorder: WHY.section }, ...extra });
  const page = (src, k) => `/granths/read?kind=page&src=${src}&n=${k}`;

  const dasam = DASAM_STARTS.map((s) => put(ID.dasam(s.key), 'entry', n(s.en, s.pa, s.hi), { href: page('D', s.page), detail: `Dasam Bani page ${s.page}` }));
  const vaaran = (src) => {
    const out = [], w = src === 'S' ? PAURI : VAAR;
    for (let k = VAARAN[src].first; k <= VAARAN[src].last; k++) out.push(put(ID.vaar(src, k), 'entry', n(w.en(k), w.pa(k), w.hi(k)), { href: page(src, k), detail: `BaniDB source ${src}, page ${k}` }));
    return out;
  };
  const runs = (src) => RUNS[src].map(([from, writer]) => put(ID.run(src, from), 'entry', n(writer), { detail: `Shabads from ${from}, read live from BaniDB (heading only)` }));
  const maryadas = put(ID.maryadas, 'entry', { ...MARYADAS }, { href: '/granths/source?src=R', detail: 'The list is read live from BaniDB (heading only)', lock: ['reorder'], why: { reorder: WHY.maryadas } });
  const rows = (list, key, label, extraLock, why) => list.filter((r) => r && typeof r.id === 'string' && r.id).map((r) => put(key(r.id), 'entry', n(String(r.title || r.name || r.id)), { row: r.id, href: label === 'Sakhis' ? `/sakhi/${encodeURIComponent(r.id)}` : `/guru/${encodeURIComponent(r.id)}`, lock: ['rename', ...extraLock], why: { rename: WHY.rowName(label), ...why } }));
  const games = GAMES.map(([id, title]) => put(ID.game(id), 'entry', n(title), { href: `/learn/play?game=${id}` }));

  section('s:dasam', 'Dasam Bani page: where some texts begin', '/granths/source?src=D', dasam);
  section('s:vaar-b', 'Bhai Gurdas Ji Vaaran: the Vaaran', '/granths/source?src=B', vaaran('B'));
  section('s:vaar-s', 'Bhai Gurdas Singh Ji Vaaran: the pauris', '/granths/source?src=S', vaaran('S'));
  section('s:nandlal', 'Bhai Nand Lal Ji: writer groups', '/granths/source?src=N', runs('N'));
  section('s:rehit', 'Rehitnamas: writer groups and Rehat Maryada texts', '/granths/source?src=R', [...runs('R'), maryadas]);
  section('s:sakhis', 'Sakhis', '/sakhis', rows(sakhis, ID.sakhi, 'Sakhis', [], {}));
  section('s:gurus', 'Gurus', '/gurus', rows(gurus, ID.guru, 'Gurus', ['reorder'], { reorder: WHY.guruOrder }));
  put(ID.letters, 'entry', n(LEARN_TILES.letters), { href: '/learn/letters', lock: ['hide', 'reorder'], why: { hide: WHY.letters, reorder: WHY.letters } });
  put(ID.course, 'entry', n(LEARN_TILES.course), { href: '/learn/course', lock: ['reorder'], why: { reorder: 'It stays beside Alphabet and sounds.' } });
  put(ID.levels, 'entry', n(LEARN_TILES.levels), { href: '/learn', detail: `Levels 1 to ${LEVEL_COUNT}`, lock: ALL, why: { rename: WHY.levels, hide: WHY.levels, reorder: WHY.levels } });
  put(ID.progress, 'entry', n(LEARN_TILES.progress), { href: '/learn/progress' });
  section('s:learn-start', 'Learn: the first tiles', '/learn', [ID.letters, ID.course]);
  section('s:learn-games', 'Learn: games', '/learn', [...games, ID.progress]);
  section('s:learn', 'Learn Gurmukhi / Punjabi', '/learn', ['s:learn-start', ID.levels, 's:learn-games']);
  nodes[MORE] = { id: MORE, kind: 'folder', more: true, lock: ALL, why: { rename: WHY.root, hide: WHY.root, reorder: WHY.root }, names: n('More sections'), children: ['s:dasam', 's:vaar-b', 's:vaar-s', 's:nandlal', 's:rehit', 's:sakhis', 's:gurus', 's:learn'] };
  return nodes;
}

// The More sections alone, as the app resolves them for one screen.
const moreTree = (inputs) => ({ roots: [MORE], nodes: moreNodes(inputs) });
// The regroup's tree with More sections as a fourth root, for the dashboard.
const extend = (base, inputs) => ({ roots: [...base.roots, MORE], nodes: { ...base.nodes, ...moreNodes(inputs) } });

// ---------- one change ----------
// The tree's own apply (backend/structure.js), after the checks of More sections: what an entry refuses, and no move,
// copy or remove into, out of or within More sections.
function apply(base, overrides, op) {
  const tree = structure.resolve(base, overrides);
  const bad = (m) => { throw new Error(m); };
  const at = (id) => (typeof id === 'string' && Object.hasOwn(tree.nodes, id) ? tree.nodes[id] : null);
  const isMore = (id) => !!at(id)?.more;
  const refuse = (id, act) => { const x = at(id); if (x?.more && (x.lock || []).includes(act)) bad(x.why?.[act] || 'This cannot be changed here'); };
  const o = op || {};
  if (o.op === 'rename') refuse(o.id, 'rename');
  else if (o.op === 'hide' && Array.isArray(o.ids)) o.ids.forEach((id) => refuse(id, 'hide'));
  else if (o.op === 'reorder' && isMore(o.folder)) {
    const kids = at(o.folder).children || [];
    const i = kids.indexOf(o.id), j = i + (o.dir < 0 ? -1 : 1);
    refuse(o.id, 'reorder');
    if (i >= 0 && j >= 0 && j < kids.length) refuse(kids[j], 'reorder');
  } else if (['move', 'copy', 'remove'].includes(o.op)) {
    const items = Array.isArray(o.items) ? o.items : [];
    if (isMore(o.to) || items.some((x) => isMore(x?.id) || isMore(x?.from))) bad(WHY.move);
  } else if (o.op === 'addFolder' && isMore(o.parent)) bad('A folder cannot be added to More sections: each one is a screen of the app.');
  return structure.apply(base, overrides, op);
}

// ---------- what the app shows ----------
// The items of one section in the owner's order, without the hidden ones. Items the tree does not know (a row added
// since) keep their place at the end, so nothing the app has is ever lost.
function arrange(tree, folder, items, idOf) {
  if (!tree || !tree.nodes[folder]) return items;
  const byId = new Map(items.map((x) => [idOf(x), x]));
  const listed = new Set(tree.nodes[folder].children || []);
  return [...structure.childrenOf(tree, folder).map((nd) => byId.get(nd.id)).filter(Boolean), ...items.filter((x) => !listed.has(idOf(x)))];
}
// The owner's name for an entry in the app's language, or undefined to keep the screen's own words.
const renamedAs = (tree, id, lang = 'en') => { const nd = tree?.nodes[id]; return nd && nd.renamed ? structure.nameOf(nd, lang) : undefined; };
const isHidden = (tree, id) => !!tree?.nodes[id]?.hidden;

// ---------- parity ----------
// What the dashboard tree and the app differ on, for More sections. inputs as moreNodes; overrides as stored;
// off: { sakhis, gurus, sources, learn } true when that screen is switched off in App settings.
function parity(tree, inputs, overrides, off = {}) {
  const out = [];
  const add = (problem, id, title) => out.push({ problem, id, title: title || (tree.nodes[id] ? structure.nameOf(tree.nodes[id], 'en') : id) });
  const want = moreNodes(inputs);
  const under = new Map();
  for (const nd of Object.values(tree.nodes)) for (const c of nd.children || []) if (nd.more) under.set(c, nd.id);
  for (const nd of Object.values(want)) {
    if (nd.id === MORE) { if (!tree.roots.includes(MORE)) add('More sections is not in the tree', MORE, 'More sections'); continue; }
    const home = Object.values(want).find((p) => (p.children || []).includes(nd.id));
    if (!tree.nodes[nd.id]) add('In the app, not in the tree', nd.id, nd.names.en);
    else if (home && under.get(nd.id) !== home.id) add(`In the app, not in ${home.names.en} in the tree`, nd.id);
  }
  // Two rows with the same id in the tree (only a hash clash could do it).
  for (const [list, key] of [[inputs.sakhis || [], ID.sakhi], [inputs.gurus || [], ID.guru]]) {
    const seen = new Map();
    for (const r of list) { const k = key(r.id); if (seen.has(k) && seen.get(k) !== r.id) add('Two rows share one tree id', k); seen.set(k, r.id); }
  }
  // A change kept for an entry the app no longer has (a Sakhi or Guru deleted since).
  const o = structure.clean(overrides);
  const kept = new Set([...Object.keys(o.names), ...o.hidden, ...Object.values(o.children).flatMap((c) => c.order)]);
  for (const id of kept) if (/^[prs]:/.test(id) && !tree.nodes[id]) add('A change you made is for an entry the app no longer has', id, id);
  const offNote = 'Its screen is switched off in App settings: the app does not show it';
  if (off.sources) ['s:dasam', 's:vaar-b', 's:vaar-s', 's:nandlal', 's:rehit'].forEach((id) => add(offNote, id));
  if (off.sakhis) add(offNote, 's:sakhis');
  if (off.gurus) add(offNote, 's:gurus');
  if (off.learn) add(offNote, 's:learn');
  return out;
}

// ---------- Amrit Keertan, read-only ----------
// The shabads BaniDB lists under one heading, asked only when the owner presses the button. Their first line is shown
// as BaniDB sends it; nothing of it is kept or changed. GET /v2/amritkeertan/index/:id -> { index: [{ ShabadID, GurmukhiUni, PageNo }] }
async function keertanShabads(heading, fetcher = fetch) {
  if (!Number.isInteger(heading) || heading < 1 || heading > 9999) throw new Error('Choose an Amrit Keertan heading');
  const r = await fetcher(`https://api.banidb.com/v2/amritkeertan/index/${heading}`, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(`BaniDB answered ${r.status}`);
  const j = await r.json();
  return (Array.isArray(j?.index) ? j.index : []).filter((x) => Number.isInteger(x?.ShabadID))
    .map((x) => ({ shabadId: x.ShabadID, gurmukhi: typeof x.GurmukhiUni === 'string' ? x.GurmukhiUni.trim() : '', page: Number.isInteger(x.PageNo) ? x.PageNo : null }));
}
// The Amrit Keertan headings BaniDB lists now, for "Compare with BaniDB now". GET /v2/amritkeertan -> { headers: [{ HeaderID }] }
async function liveHeadingIds(fetcher = fetch) {
  try {
    const r = await fetcher('https://api.banidb.com/v2/amritkeertan', { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error(`BaniDB answered ${r.status}`);
    const j = await r.json();
    return { liveHeadings: (Array.isArray(j?.headers) ? j.headers : []).map((h) => h?.HeaderID).filter(Number.isInteger), headingError: '' };
  } catch (e) { return { liveHeadings: null, headingError: `Could not ask BaniDB for the Amrit Keertan headings: ${e.message}` }; }
}
function headingParity(tree, live) {
  const have = Object.values(tree.nodes).filter((x) => x.kind === 'keertan').map((x) => x.heading);
  return [
    ...live.filter((h) => !have.includes(h)).map((h) => ({ problem: 'BaniDB lists this Amrit Keertan heading; the tree does not have it', id: `k:${h}`, title: `Amrit Keertan heading ${h}` })),
    ...have.filter((h) => !live.includes(h)).map((h) => ({ problem: 'BaniDB no longer lists this Amrit Keertan heading', id: `k:${h}`, title: structure.nameOf(tree.nodes[`k:${h}`], 'en') })),
  ];
}

module.exports = {
  MORE, DASAM_STARTS, VAARAN, RUNS, VAAR, PAURI, MARYADAS, GAMES, LEARN_TILES, LEVEL_COUNT, ID, WHY, rowKey,
  moreNodes, moreTree, extend, apply, arrange, renamedAs, isHidden, parity, keertanShabads, liveHeadingIds, headingParity,
};
