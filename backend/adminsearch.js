// Admin search (feat_admin_search, off by default): one search box in the dashboard for all app data at once.
//   GET /api/admin/search?q=&limit=   signed-in dashboard only; 404 while the switch is off.
//
// The matching is the app's own (src/search/logic.ts: fold, phonetic, skeleton, keyOf, distance, matchScore), kept
// for the server in backend/searchkey.js because the server image has no src/ folder. backend/adminsearch.test.js checks it gives
// the same keys and scores as the app for the same text, so a change there fails the test until searchkey.js follows. It is case, accent and
// typo tolerant, and Gurmukhi, roman and Hindi (Devanagari) typing all meet: ਚੰਡੀ ਦੀ ਵਾਰ, चंडी दी वार and "chandi di vaar".
//
// Everything runs on this server, over data it already has: nothing is sent anywhere else, and nothing is stored (no
// search history). Each list gives at most `limit` rows and its full count. The Library is searched here and only the
// best rows go to the page; the page never loads the whole Library. Accounts are never searched by name: the dashboard
// only ever sees their counts.
'use strict';
const fs = require('fs');
const path = require('path');

// The app's own matcher (also behind src/search/logic.ts).
const { fold, phonetic, skeleton, keyOf, distance, matchScore, devanagariToGurmukhi, gurmukhiToRoman } = require('./searchkey.js');
const MIN_SCORE = 0.42;

// Bani names people usually type, and the BaniDB source labels (copies of BANI_NAMES and SOURCE_LABEL in src/search/logic.ts).
const BANI_NAMES = {
  1: ['Gur Mantar'], 2: ['Japji Sahib', 'Japuji'], 3: ['Shabad Hazare'], 4: ['Jaap Sahib'], 5: ['Shabad Hazare Patshahi 10'],
  6: ['Tav Prasad Savaiye', 'Sudha Savaiye', 'Swaiye'], 7: ['Tav Prasad Savaiye (Deenan Ki)'], 8: ['Akal Ustat Chaupai'], 9: ['Chaupai Sahib', 'Benti Chaupai'],
  10: ['Anand Sahib'], 11: ['Laavan', 'Lavan', 'Anand Karaj'], 12: ['Chandi Charitar'], 13: ['Chandi di Vaar', 'Vaar Sri Bhagauti Ji Ki', 'Var Durga Ki'],
  19: ['Shastar Naam Mala'], 21: ['Rehras Sahib', 'Rehraas'], 22: ['Aarti'], 23: ['Kirtan Sohila', 'Sohila'], 24: ['Ardas'],
  25: ['Bhagauti Astotar (Panth Prakash)'], 26: ['Bhagauti Astotar (Sri Hazur Sahib)'], 27: ['Barah Maha Majh', 'Baramaha'], 28: ['Barah Maha Savaiya'],
  29: ['Akal Ustat'], 30: ['Salok Mahalla 9'], 31: ['Sukhmani Sahib'], 32: ['Sukhmana Sahib'], 33: ['Bavan Akhri'], 34: ['Sidh Gosht'],
  35: ['Dakhni Oankar'], 36: ['Dukh Bhanjani Sahib'], 38: ['Raag Mala', 'Ragmala'], 53: ['Ugardanti'], 90: ['Asa di Vaar'],
};
const SOURCE_LABEL = {
  all: { en: 'All', pa: 'ਸਭ', hi: 'सभी' },
  G: { en: 'Sri Guru Granth Sahib Ji', pa: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ', hi: 'श्री गुरु ग्रंथ साहिब जी' },
  D: { en: 'Dasam Bani', pa: 'ਦਸਮ ਬਾਣੀ', hi: 'दसम बाणी' },
  B: { en: 'Bhai Gurdas Ji Vaaran', pa: 'ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ', hi: 'भाई गुरदास जी वारां' },
  S: { en: 'Bhai Gurdas Singh Ji Vaaran', pa: 'ਭਾਈ ਗੁਰਦਾਸ ਸਿੰਘ ਜੀ ਵਾਰਾਂ', hi: 'भाई गुरदास सिंह जी वारां' },
  N: { en: 'Bhai Nand Lal Ji', pa: 'ਭਾਈ ਨੰਦ ਲਾਲ ਜੀ', hi: 'भाई नंद लाल जी' },
  A: { en: 'Amrit Keertan', pa: 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ', hi: 'अमृत कीर्तन' },
  R: { en: 'Rehitnamas and other Panthic writings', pa: 'ਰਹਿਤਨਾਮੇ ਅਤੇ ਹੋਰ ਪੰਥਕ ਲਿਖਤਾਂ', hi: 'रहितनामे और अन्य पंथक लिखतें' },
  mixed: { en: 'More than one source', pa: 'ਇੱਕ ਤੋਂ ਵੱਧ ਸਰੋਤ', hi: 'एक से अधिक स्रोत' },
};
const SOURCE_IDS = ['G', 'D', 'B', 'S', 'N', 'A', 'R'];
const titleCase = (s) => s.replace(/\(n\)/g, 'n').replace(/\b\w/g, (c) => c.toUpperCase());

// ---------- what is searched in each list ----------

// The fields that name a row (searched first, full weight). Every other text field of the row is searched too, at
// a lower weight (a sakhi's story, a name's meaning, a link's address), and the result says which field matched.
const NAMES = {
  sakhis: ['title', 'guru'], gurus: ['name'], radio: ['name'], kirtan: ['title', 'artist'], events: ['title', 'gurmukhi'], names: ['name', 'gurmukhi'],
  learn_words: ['gurmukhi', 'roman', 'english'], learn_sentences: ['gurmukhi', 'roman', 'english'], learn_passages: ['title', 'titleEnglish'], speak_lines: ['gurmukhi', 'roman', 'english'],
  harmonium_lessons: ['title', 'code'], harmonium_exercises: ['title'], harmonium_melodies: ['title'],
  sikh_terms: ['term', 'gurmukhi', 'hindi'], personalities: ['name', 'gurmukhi'], historic_gurdwaras: ['name', 'gurmukhi'], city_gurdwaras: ['name', 'gurmukhi'], guru_facts: ['name'],
  questions: ['question', 'questionPa', 'questionHi'], topics: ['name', 'namePa', 'nameHi'], journeys: ['place', 'placePa', 'placeHi'],
  vyakhya: ['title', 'speaker'], sources: ['name'], tv_lists: ['name'], bani_audio: ['title', 'artist'], granth_audio: ['title', 'artist'], announcements: ['title'],
};
// Sargam notation is letters like S R G M: it would match almost any short word, so it is not searched.
const SKIP_FIELDS = new Set(['notation']);
const MAX_FIELD = 4000; // long stories are searched up to this many characters
const MAX_Q = 100;
const DEFAULT_LIMIT = 5, MAX_LIMIT = 25;
// The order of the groups (the order of the dashboard's lists). Collections not listed here go after, in schema order.
const ORDER = ['sakhis', 'gurus', 'radio', 'kirtan', 'events', 'names', 'learn_words', 'learn_sentences', 'learn_passages', 'speak_lines',
  'harmonium_lessons', 'harmonium_exercises', 'harmonium_melodies', 'vyakhya', 'library', 'pothi', 'feedback', 'accounts',
  'announcements', 'tree', 'banis', 'granths', 'sources', 'bani_audio', 'granth_audio', 'tv_lists'];

const str = (v) => (v == null ? '' : typeof v === 'string' ? v.trim() : typeof v === 'number' || typeof v === 'boolean' ? String(v) : '');
const cut = (s) => (s.length > MAX_FIELD ? s.slice(0, MAX_FIELD) : s);

// A searchable entry: { id, title, detail, names: [[label, text]], extra: [[label, text]], data }.
function prepare(entries) {
  return entries.map((e) => ({
    ...e,
    keys: e.names.filter((n) => n[1]).map((n) => ({ label: n[0], k: keyOf(n[1]) })),
    extraKeys: (e.extra || []).filter((n) => n[1]).map((n) => ({ label: n[0], k: keyOf(cut(n[1])) })),
  }));
}
// The app's scoreItem, plus an exact id (pasted from a link or a log) and the label of the field that matched.
function scoreEntry(q, raw, e) {
  if (raw && e.id && raw === String(e.id)) return { score: 1, field: 'id' };
  let s = 0, field = '';
  for (let i = 0; i < e.keys.length && s < 1; i++) {
    const v = matchScore(q, e.keys[i].k) * (i === 0 ? 1 : 0.97);
    if (v > s) { s = v; field = e.keys[i].label; }
  }
  if (s < 0.6) for (const x of e.extraKeys) { const v = matchScore(q, x.k) * 0.62; if (v > s) { s = v; field = x.label; } }
  return { score: s, field };
}
function searchPrepared(prepared, q, raw, limit) {
  const hits = [];
  for (const e of prepared) {
    const r = scoreEntry(q, raw, e);
    if (r.score >= MIN_SCORE) hits.push({ e, ...r });
  }
  hits.sort((a, b) => b.score - a.score || a.e.title.length - b.e.title.length || a.e.title.localeCompare(b.e.title));
  return { count: hits.length, items: hits.slice(0, limit).map((h) => ({ id: h.e.id, title: h.e.title, detail: h.e.detail || '', field: h.field, score: Math.round(h.score * 1000) / 1000, ...h.e.data })) };
}

// ---------- entries for each kind of data ----------

function collectionEntries(c, def, rows) {
  const nameKeys = (NAMES[c] || [def.fields[0].key]).filter((k) => def.fields.some((f) => f.key === k));
  const label = (k) => { const f = def.fields.find((x) => x.key === k); return f ? f.label : k; };
  const cols = def.columns || def.fields.filter((f) => f.type !== 'textarea').slice(0, 3).map((f) => f.key);
  return rows.filter((r) => r && r.id).map((r) => {
    const title = str(r[nameKeys[0]]) || str(r[def.fields[0].key]) || String(r.id);
    const detail = cols.filter((k) => k !== nameKeys[0]).map((k) => str(r[k])).filter(Boolean).join(' · ');
    return {
      id: String(r.id), title, detail,
      names: nameKeys.map((k) => [label(k), str(r[k])]),
      extra: def.fields.filter((f) => !nameKeys.includes(f.key) && !SKIP_FIELDS.has(f.key)).map((f) => [f.label, str(r[f.key])]),
      data: { row: r },
    };
  });
}
// Library tracks, with what Play and Preview need (backend/adminplay.js, kind 'library').
const trackEntries = (tracks) => tracks.map((t) => ({
  id: t.id, title: t.title || t.id, detail: [t.artist || t.listedAs, t.album, t.heading, t.shown ? '' : 'not shown in the app'].filter(Boolean).join(' · '),
  names: [['Title', t.title]], extra: [['Artist', t.artist], ['Listed as', t.listedAs], ['Album', t.album], ['Author', t.author], ['Heading', t.heading]],
  data: { row: { id: t.id, title: t.title, artist: t.artist, listedAs: t.listedAs, album: t.album, heading: t.heading, url: t.url, page: t.page, credit: t.credit, license: t.license, shown: !!t.shown } },
}));
// Kirtan Pothi: each Shabad with tracks or suggestions, by its label, first letters, Ang and number.
const pothiEntries = (shabads) => Object.entries(shabads || {}).map(([id, v]) => ({
  id: String(id), title: v.label || v.first || `Shabad ${id}`,
  detail: [`Shabad ${id}`, v.ang ? `Ang ${v.ang}` : '', v.source || '', `${(v.tracks || []).length} track${(v.tracks || []).length === 1 ? '' : 's'}`, (v.suggested || []).length ? `${v.suggested.length} waiting for review` : ''].filter(Boolean).join(' · '),
  names: [['Label', v.label], ['First letters', v.first], ['Shabad number', String(id)]], extra: [['Ang', v.ang ? `ang ${v.ang}` : '']],
  data: { shabadId: Number(id) },
}));
// Feedback: the message, the screen and the category. The person's contact is searched too (the inbox shows it already).
const feedbackEntries = (items) => items.filter((x) => x && x.id).map((x) => ({
  id: x.id, title: str(x.text).slice(0, 120) || '(empty)', detail: [x.category, x.status, x.screen ? `screen: ${x.screen}` : '', x.createdAt ? new Date(x.createdAt).toISOString().slice(0, 10) : ''].filter(Boolean).join(' · '),
  names: [['Message', cut(str(x.text))]], extra: [['Screen', x.screen], ['Category', x.category], ['Status', x.status], ['Contact', x.contact], ['Language', x.language]],
  data: {},
}));
// Every bani BaniDB lists (a copy of src/search/banis.json: names only, never the text) with its source.
const baniEntries = (banis) => banis.filter((b) => Number.isInteger(b.id) && b.gurmukhi).map((b) => {
  const known = BANI_NAMES[b.id] || [];
  const source = SOURCE_IDS.includes(b.source) ? b.source : 'mixed';
  const title = known[0] || titleCase(b.en || b.token);
  return {
    id: String(b.id), title, detail: `${b.gurmukhi} · ${SOURCE_LABEL[source].en} · BaniDB bani ${b.id}`,
    names: [...known.map((n) => ['Name', n]), ['Gurmukhi', b.gurmukhi], ['BaniDB transliteration', b.en], ['Hindi', b.hi], ['BaniDB token', b.token]],
    extra: [['Source', SOURCE_LABEL[source].en]],
    data: { baniId: b.id, gurmukhi: b.gurmukhi, source },
  };
});
// The BaniDB sources (Granths and Banis, feat_sources) under their labels in English, Punjabi and Hindi.
const granthEntries = () => SOURCE_IDS.map((id) => ({
  id, title: SOURCE_LABEL[id].en, detail: `${SOURCE_LABEL[id].pa} · source ${id} in BaniDB`,
  names: [['English', SOURCE_LABEL[id].en], ['Punjabi', SOURCE_LABEL[id].pa], ['Hindi', SOURCE_LABEL[id].hi], ['Source letter', id]], extra: [],
  data: { source: id },
}));
// Accounts: only the page itself is found ("accounts", "save my progress"), with its counts. Names are never searched.
const accountEntries = (c) => [{
  id: 'accounts', title: 'Accounts (counts only)',
  detail: `${c.accounts} account${c.accounts === 1 ? '' : 's'} · ${c.withProgress} with saved progress · ${c.newLast30Days} new in 30 days`,
  names: [['Page', 'Accounts'], ['Page', 'Save my progress online'], ['Page', 'Sign in']], extra: [['Page', 'account progress sync users']],
  data: {},
}];
const ACCOUNTS_NOTE = 'Names, passwords and progress are never searched or shown here: only the counts.';

const readBanis = (file) => { try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); return Array.isArray(j.banis) ? j.banis : []; } catch { return []; } };

// ---------- the search ----------

// deps: { schema, load(c), version(c), library() -> { key, tracks() } | null, pothi() -> { ver, shabads } | null,
//         feedback() -> { rev, items } , accounts() -> counts, banisFile }
// Prepared keys are kept per list until that list changes (its version), so typing stays quick on big lists.
function createSearch(deps) {
  const cache = new Map();
  const banis = readBanis(deps.banisFile || path.join(__dirname, 'search-banis.json'));
  const cached = (name, ver, build) => {
    const hit = cache.get(name);
    if (hit && hit.ver === ver) return hit.prepared;
    const prepared = prepare(build());
    cache.set(name, { ver, prepared });
    return prepared;
  };
  const sources = () => {
    const out = [];
    for (const [c, def] of Object.entries(deps.schema)) {
      out.push({ id: c, label: def.label, kind: 'list', prepared: () => cached(c, deps.version(c), () => collectionEntries(c, def, deps.load(c))) });
    }
    out.push({ id: 'library', label: 'Library tracks', kind: 'library', prepared: () => { const l = deps.library(); return l ? cached('library', l.key, () => trackEntries(l.tracks())) : []; } });
    out.push({ id: 'pothi', label: 'Kirtan Pothi', kind: 'pothi', prepared: () => { const p = deps.pothi(); return p ? cached('pothi', p.ver, () => pothiEntries(p.shabads)) : []; } });
    out.push({ id: 'feedback', label: 'Feedback', kind: 'feedback', prepared: () => { const f = deps.feedback(); return cached('feedback', f.rev, () => feedbackEntries(f.items)); } });
    out.push({ id: 'accounts', label: 'Accounts', kind: 'accounts', note: ACCOUNTS_NOTE, prepared: () => prepare(accountEntries(deps.accounts())) });
    out.push({ id: 'banis', label: 'Banis (BaniDB)', kind: 'banis', prepared: () => cached('banis', 'fixed', () => baniEntries(banis)) });
    // The app's own folders and banis with their recordings (feat_granths_regroup; backend/structureadmin.js).
    const app = deps.tree && deps.tree();
    if (app) out.push({ id: 'tree', label: 'App folders and banis', kind: 'tree', prepared: () => prepare(app) });
    out.push({ id: 'granths', label: 'Granths and sources (BaniDB)', kind: 'granths', prepared: () => cached('granths', 'fixed', granthEntries) });
    const rank = (id) => { const i = ORDER.indexOf(id); return i < 0 ? ORDER.length : i; };
    return out.sort((a, b) => rank(a.id) - rank(b.id));
  };
  return function search(query, { limit } = {}) {
    const raw = String(query ?? '').trim().slice(0, MAX_Q);
    const lim = Math.max(1, Math.min(MAX_LIMIT, Number.isInteger(limit) ? limit : DEFAULT_LIMIT));
    const q = keyOf(raw);
    const groups = sources().map((s) => {
      const r = q.key ? searchPrepared(s.prepared(), q, raw, lim) : { count: 0, items: [] };
      return { id: s.id, label: s.label, kind: s.kind, count: r.count, items: r.items, ...(s.note ? { note: s.note } : {}) };
    });
    return { q: raw, limit: lim, total: groups.reduce((n, g) => n + g.count, 0), groups };
  };
}
// ?limit= from the address: a whole number 1 to 25, else the default.
function parseLimit(v) {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 ? Math.min(MAX_LIMIT, n) : DEFAULT_LIMIT;
}

module.exports = {
  fold, phonetic, skeleton, keyOf, distance, matchScore, devanagariToGurmukhi, gurmukhiToRoman, MIN_SCORE, BANI_NAMES, SOURCE_LABEL,
  NAMES, ORDER, DEFAULT_LIMIT, MAX_LIMIT, MAX_Q, ACCOUNTS_NOTE, prepare, scoreEntry, collectionEntries, trackEntries, pothiEntries, feedbackEntries,
  baniEntries, granthEntries, createSearch, parseLimit,
};
