// Admin search (feat_admin_search, off by default): one search box in the dashboard for all app data at once.
//   GET /api/admin/search?q=&limit=   signed-in dashboard only; 404 while the switch is off.
//
// The matching is the app's own (src/search/logic.ts: fold, phonetic, skeleton, keyOf, distance, matchScore), copied
// here because the server image has no src/ folder. backend/adminsearch.test.js checks the copy gives the same keys and
// scores as the app for the same text, so a change there fails the test until this copy follows. It is case, accent and
// typo tolerant, and Gurmukhi, roman and Hindi (Devanagari) typing all meet: ਚੰਡੀ ਦੀ ਵਾਰ, चंडी दी वार and "chandi di vaar".
//
// Everything runs on this server, over data it already has: nothing is sent anywhere else, and nothing is stored (no
// search history). Each list gives at most `limit` rows and its full count. The Library is searched here and only the
// best rows go to the page; the page never loads the whole Library. Accounts are never searched by name: the dashboard
// only ever sees their counts.
'use strict';
const fs = require('fs');
const path = require('path');

// ---------- the app's text keys (copy of src/search/logic.ts) ----------

// Gurmukhi letters in plain roman. c: consonant, v: vowel letter, m: vowel sign, n: nasal sign, x: no sound.
const GURMUKHI = {
  'ਕ': ['k', 'c'], 'ਖ': ['kh', 'c'], 'ਗ': ['g', 'c'], 'ਘ': ['gh', 'c'], 'ਙ': ['n', 'c'],
  'ਚ': ['ch', 'c'], 'ਛ': ['chh', 'c'], 'ਜ': ['j', 'c'], 'ਝ': ['jh', 'c'], 'ਞ': ['n', 'c'],
  'ਟ': ['t', 'c'], 'ਠ': ['th', 'c'], 'ਡ': ['d', 'c'], 'ਢ': ['dh', 'c'], 'ਣ': ['n', 'c'],
  'ਤ': ['t', 'c'], 'ਥ': ['th', 'c'], 'ਦ': ['d', 'c'], 'ਧ': ['dh', 'c'], 'ਨ': ['n', 'c'],
  'ਪ': ['p', 'c'], 'ਫ': ['ph', 'c'], 'ਬ': ['b', 'c'], 'ਭ': ['bh', 'c'], 'ਮ': ['m', 'c'],
  'ਯ': ['y', 'c'], 'ਰ': ['r', 'c'], 'ਲ': ['l', 'c'], 'ਵ': ['v', 'c'], 'ੜ': ['r', 'c'],
  'ਸ': ['s', 'c'], 'ਹ': ['h', 'c'], 'ਲ਼': ['l', 'c'], 'ਸ਼': ['sh', 'c'], 'ਖ਼': ['kh', 'c'], 'ਗ਼': ['g', 'c'],
  'ਜ਼': ['z', 'c'], 'ਫ਼': ['f', 'c'],
  'ਅ': ['a', 'v'], 'ਆ': ['aa', 'v'], 'ਇ': ['i', 'v'], 'ਈ': ['ee', 'v'], 'ਉ': ['u', 'v'], 'ਊ': ['oo', 'v'],
  'ਏ': ['e', 'v'], 'ਐ': ['ai', 'v'], 'ਓ': ['o', 'v'], 'ਔ': ['au', 'v'], 'ੳ': ['', 'x'], 'ੲ': ['', 'x'],
  'ਾ': ['aa', 'm'], 'ਿ': ['i', 'm'], 'ੀ': ['ee', 'm'], 'ੁ': ['u', 'm'], 'ੂ': ['oo', 'm'],
  'ੇ': ['e', 'm'], 'ੈ': ['ai', 'm'], 'ੋ': ['o', 'm'], 'ੌ': ['au', 'm'],
  'ੰ': ['n', 'n'], 'ਂ': ['n', 'n'], 'ੱ': ['', 'x'], '੍': ['', 'x'], '਼': ['', 'x'], 'ੑ': ['', 'x'], 'ੵ': ['', 'x'],
  'ੴ': ['ik oankar', 'x'],
};
const GURMUKHI_DIGITS = '੦੧੨੩੪੫੬੭੮੯';
const DEVA_EXTRA = {
  'ष': 'ਸ਼', 'ऋ': 'ਰਿ', 'ृ': 'ਿ', 'ऍ': 'ਏ', 'ऑ': 'ਓ', 'ॅ': 'ੇ', 'ॉ': 'ੋ', 'ँ': 'ਂ', 'ः': '', 'ॐ': 'ਓਂ', '।': ' ', '॥': ' ',
  'ऩ': 'ਨ', 'ऱ': 'ਰ', 'ऴ': 'ਲ਼', 'ॠ': 'ਰੀ', 'ॄ': 'ੀ', 'ऎ': 'ਏ', 'ऒ': 'ਓ', 'ॆ': 'ੇ', 'ॊ': 'ੋ', 'ॢ': '', 'ॣ': '',
};
function devanagariToGurmukhi(s) {
  let out = '';
  for (const ch of s) {
    const c = ch.codePointAt(0);
    if (c < 0x0900 || c > 0x097f) { out += ch; continue; }
    if (ch in DEVA_EXTRA) { out += DEVA_EXTRA[ch]; continue; }
    if (c >= 0x0966 && c <= 0x096f) { out += String(c - 0x0966); continue; }
    const g = String.fromCodePoint(c + 0x100);
    out += g in GURMUKHI ? g : '';
  }
  return out;
}
const hasScript = (s, from, to) => { for (const ch of s) { const c = ch.codePointAt(0); if (c >= from && c <= to) return true; } return false; };
const hasGurmukhiText = (s) => hasScript(s, 0x0a00, 0x0a7f);
const hasDevanagari = (s) => hasScript(s, 0x0900, 0x097f);
function gurmukhiToRoman(s) {
  const chars = [...s.normalize('NFC')];
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    let ch = chars[i];
    if (chars[i + 1] === '਼' && (ch + '਼').normalize('NFC') in GURMUKHI) { ch = (ch + '਼').normalize('NFC'); i++; }
    const d = GURMUKHI_DIGITS.indexOf(ch);
    if (d >= 0) { out += String(d); continue; }
    const g = GURMUKHI[ch];
    if (!g) { out += /[਀-੿]/.test(ch) ? '' : ch; continue; }
    out += g[0];
    if (g[1] === 'c') {
      const next = GURMUKHI[chars[i + 1]];
      if (next && next[1] === 'c') out += 'a';
    }
  }
  return out;
}
function fold(s) {
  let x = String(s ?? '');
  if (hasDevanagari(x)) x = devanagariToGurmukhi(x);
  if (hasGurmukhiText(x)) x = gurmukhiToRoman(x);
  return x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/\(n\)/g, 'n').replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
function phonetic(word) {
  let w = word;
  w = w.replace(/ch/g, 'C').replace(/sh/g, 's').replace(/ph/g, 'f').replace(/([bdgjkt])h/g, '$1').replace(/rh/g, 'r');
  w = w.replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/C/g, 'c');
  w = w.replace(/w/g, 'v').replace(/z/g, 'j').replace(/q/g, 'k').replace(/x/g, 'ks');
  w = w.replace(/aa/g, 'a').replace(/ee|ii|ey$/g, 'i').replace(/oo|uu/g, 'u').replace(/ai/g, 'e').replace(/au|ou/g, 'o');
  w = w.replace(/([^aeiou])y$/, '$1i');
  return w.replace(/(.)\1+/g, '$1');
}
const skeleton = (key) => (key ? (key[0] + key.slice(1).replace(/[aeiouh]/g, '')).replace(/(.)\1+/g, '$1') : '');
function keyOf(s) {
  const tokens = fold(s).split(' ').filter(Boolean).map(phonetic).filter(Boolean);
  const skels = tokens.map(skeleton);
  return { key: tokens.join(' '), tokens, skels, skel: skels.join('') };
}
function distance(a, b, max = 2) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2 = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < best) best = v;
    }
    if (best > max) return max + 1;
    prev2 = prev; prev = cur;
  }
  return prev[b.length];
}
const allowed = (n) => (n >= 7 ? 2 : n >= 4 ? 1 : 0);
function wordScore(q, qs, w, ws, last) {
  if (q === w) return 1;
  if (w.startsWith(q) && (q.length >= 2 || last)) return 0.86;
  if (qs.length >= 2 && qs === ws) return 0.8;
  const a = allowed(q.length);
  if (a) {
    const d = distance(q, w, a);
    if (d <= a) return 0.74 - 0.08 * d;
    if (last && w.length > q.length) { const p = distance(q, w.slice(0, q.length), a); if (p <= a) return 0.62 - 0.06 * p; }
  }
  if (last && qs.length >= 3 && ws.startsWith(qs)) return 0.6;
  return 0;
}
function matchScore(q, f) {
  if (!q.key || !f.key) return 0;
  if (q.key === f.key) return 1;
  let best = 0;
  if (f.key.startsWith(q.key)) best = 0.9 + 0.05 * (q.key.length / f.key.length);
  else if (q.skel.length >= 3 && q.skel === f.skel) best = 0.88;
  if (best >= 0.88) return best;
  let sum = 0, at = -1, inOrder = true;
  for (let i = 0; i < q.tokens.length; i++) {
    let s = 0, where = -1;
    for (let j = 0; j < f.tokens.length; j++) {
      const v = wordScore(q.tokens[i], q.skels[i], f.tokens[j], f.skels[j], i === q.tokens.length - 1);
      if (v > s) { s = v; where = j; }
    }
    if (!s) { sum = 0; break; }
    if (where < at) inOrder = false;
    at = where; sum += s;
  }
  if (sum) best = Math.max(best, (sum / q.tokens.length) * (inOrder ? 0.85 : 0.78) * (q.tokens.length >= f.tokens.length ? 1 : 0.97));
  if (!best && q.key.length >= 3 && f.key.includes(q.key)) best = 0.55;
  return best;
}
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
  R: { en: 'Rehitnamas and Panthic writings', pa: 'ਰਹਿਤਨਾਮੇ ਅਤੇ ਪੰਥਕ ਲਿਖਤਾਂ', hi: 'रहितनामे और पंथक लिखतें' },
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
  vyakhya: ['title', 'speaker'], sources: ['name'], tv_lists: ['title'], bani_audio: ['title', 'artist'], granth_audio: ['title', 'artist'], announcements: ['title'],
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
