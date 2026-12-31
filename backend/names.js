// Baby names: the first Gurmukhi letter (for Naam Karan), duplicate keys, the paged public query and the idempotent seed.
// No dependencies. The app has a copy of akharOf, romanKey and queryNames in src/names/logic.ts (kept in step by
// src/names/logic.test.mjs, which loads both).

const { filterRows, fold: foldScripts } = require('./searchkey.js');

// The 35 letters of the Gurmukhi alphabet in their usual order. A name's "akhar" is one of these.
const AKHAR = ['ੳ', 'ਅ', 'ੲ', 'ਸ', 'ਹ', 'ਕ', 'ਖ', 'ਗ', 'ਘ', 'ਙ', 'ਚ', 'ਛ', 'ਜ', 'ਝ', 'ਞ', 'ਟ', 'ਠ', 'ਡ', 'ਢ', 'ਣ', 'ਤ', 'ਥ', 'ਦ', 'ਧ', 'ਨ', 'ਪ', 'ਫ', 'ਬ', 'ਭ', 'ਮ', 'ਯ', 'ਰ', 'ਲ', 'ਵ', 'ੜ'];
// Vowel letters are written on one of the three vowel carriers; letters with a dot (nukta) count as their plain letter,
// because the Hukamnama (Gurbani) has no dotted letters.
const TO_AKHAR = {
  'ਆ': 'ਅ', 'ਐ': 'ਅ', 'ਔ': 'ਅ', 'ਇ': 'ੲ', 'ਈ': 'ੲ', 'ਏ': 'ੲ', 'ਉ': 'ੳ', 'ਊ': 'ੳ', 'ਓ': 'ੳ',
  'ਸ਼': 'ਸ', 'ਖ਼': 'ਖ', 'ਗ਼': 'ਗ', 'ਜ਼': 'ਜ', 'ਫ਼': 'ਫ', 'ਲ਼': 'ਲ',
};
// The first letter of a Gurmukhi spelling, or '' when it has none.
function akharOf(gurmukhi) {
  const s = String(gurmukhi || '').normalize('NFC').trim();
  for (const ch of s) {
    if (TO_AKHAR[ch]) return TO_AKHAR[ch];
    if (AKHAR.includes(ch)) return ch;
    if (/[਀-੿]/.test(ch)) continue; // a stray sign before the first letter
    return '';
  }
  return '';
}

// Two roman spellings of the same name give the same key: Harjeet / Harjit, Jasvir / Jasweer, Gurnaam / Gurnam.
function romanKey(name) {
  return String(name || '').toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')
    .replace(/w/g, 'v').replace(/ee|ii/g, 'i').replace(/oo|uu/g, 'u').replace(/aa/g, 'a')
    .replace(/(.)\1+/g, '$1');
}
// Gurmukhi spellings compared without spaces, joiners or Unicode form differences.
const gurmukhiKey = (g) => String(g || '').normalize('NFC').replace(/[\s​-‍]/g, '');

const GENDERS = ['M', 'F', 'U'];
const MAX_PAGE = 100;
const PAGE = 50;

// Boys and Girls include unisex names (most Sikh names are given to both); Unisex shows only those.
const genderMatch = (row, g) => !g || g === 'all' || (g === 'U' ? row.gender === 'U' : row.gender === g || row.gender === 'U');
const fold = (s) => String(s || '').toLowerCase().normalize('NFC');

// Where a search found the name (critique M33): 0 the name begins with what was typed, 1 the name holds it, 2 only its
// meaning or origin does. Any script and any roman spelling, as in the search itself.
function nameRank(row, q) {
  const typed = String(q || '').normalize('NFC').trim(), want = foldScripts(typed), key = romanKey(want);
  if (!want) return 0;
  const name = foldScripts(row.name), rk = romanKey(row.name), g = String(row.gurmukhi || '').normalize('NFC');
  if (name.startsWith(want) || g.startsWith(typed) || (key.length >= 3 && rk.startsWith(key))) return 0;
  return g.includes(typed) || want.split(' ').every((w) => name.includes(w) || (romanKey(w).length >= 3 && rk.includes(romanKey(w)))) ? 1 : 2;
}
const byRank = (rows, q) => (String(q || '').trim() ? [0, 1, 2].flatMap((n) => rows.filter((r) => nameRank(r, q) === n)) : rows);

// GET /api/names. Every word of q must appear in the name, meaning (English, Punjabi or Hindi), Gurmukhi or origin; the roman spelling also matches
// by its key, so "harjit" finds Harjeet. letters counts names per first letter for the current search and gender, so
// the app can grey out letters with none. ids (comma separated, at most 100) returns just those names, for the shortlist.
function queryNames(rows, opts = {}) {
  const list = (Array.isArray(rows) ? rows : []).filter((r) => r && r.id && r.name);
  const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }) || String(a.id).localeCompare(String(b.id)));
  if (opts.ids) {
    const want = new Set(String(opts.ids).split(',').map((x) => x.trim()).filter(Boolean).slice(0, MAX_PAGE));
    const names = sorted.filter((r) => want.has(String(r.id))).map(withLetter);
    return { total: names.length, offset: 0, limit: names.length, names, letters: {} };
  }
  const words = fold(opts.q).split(/\s+/).filter(Boolean);
  const keys = words.map(romanKey);
  const hit = (r) => {
    if (!words.length) return true;
    const hay = fold([r.name, r.meaning, r.gurmukhi, r.origin, r.meaningPa, r.meaningHi].join(' '));
    const rk = romanKey(r.name);
    return words.every((w, i) => hay.includes(w) || (keys[i].length >= 3 && rk.includes(keys[i])));
  };
  // feat_search_scopes: across scripts (searchkey.js), so Hindi and Gurmukhi spellings find a roman name.
  const inSearch = opts.scoped && words.length
    ? filterRows(sorted.filter((r) => genderMatch(r, opts.gender)), opts.q, (r) => [r.name, r.gurmukhi, r.meaning, r.origin].filter(Boolean).join(' '),
      (r) => [r.meaningPa, r.meaningHi].filter(Boolean).join(' ')) // the meanings only as they are written: by sound, short words match everywhere
    : sorted.filter((r) => genderMatch(r, opts.gender) && hit(r));
  const letters = {};
  for (const r of inSearch) { const l = r.letter || akharOf(r.gurmukhi); if (l) letters[l] = (letters[l] || 0) + 1; }
  const shown = byRank(opts.letter ? inSearch.filter((r) => (r.letter || akharOf(r.gurmukhi)) === opts.letter) : inSearch, opts.q);
  const offset = Math.max(0, Number(opts.offset) || 0);
  const limit = Math.min(MAX_PAGE, Math.max(1, Number(opts.limit) || PAGE));
  return { total: shown.length, offset, limit, names: shown.slice(offset, offset + limit).map(withLetter), letters };
}
const withLetter = (r) => (r.letter || !r.gurmukhi ? r : { ...r, letter: akharOf(r.gurmukhi) });

// Checks the query string of GET /api/names. Returns { opts } or { error, field }.
function parseQuery(params) {
  const p = (k) => String(params.get(k) || '').trim();
  const num = (k, d) => (p(k) === '' ? d : Number(p(k)));
  const opts = { q: p('q').slice(0, 100), gender: p('gender') || 'all', letter: p('letter'), offset: num('offset', 0), limit: num('limit', PAGE), ids: p('ids').slice(0, 4000) };
  if (!['all', ...GENDERS].includes(opts.gender)) return { error: 'gender must be all, M, F or U', field: 'gender' };
  if (opts.letter && !AKHAR.includes(opts.letter)) return { error: 'letter must be one Gurmukhi letter', field: 'letter' };
  if (!Number.isInteger(opts.offset) || opts.offset < 0) return { error: 'offset must be 0 or more', field: 'offset' };
  if (!Number.isInteger(opts.limit) || opts.limit < 1) return { error: `limit must be 1 to ${MAX_PAGE}`, field: 'limit' };
  return { opts };
}

// Dashboard field checks.
function checkLetter(v, row) {
  if (!AKHAR.includes(v)) return 'First letter must be one Gurmukhi letter, e.g. ਹ';
  const g = akharOf(row && row.gurmukhi);
  if (g && g !== v) return `The Gurmukhi spelling starts with ${g}, not ${v}`;
  return '';
}
const checkGurmukhi = (v) => (/[਀-੿]/.test(v) && !/[A-Za-z]/.test(v) ? '' : 'The Gurmukhi spelling must be written in Gurmukhi (no English letters)');
// Fills the first letter from the Gurmukhi spelling when the dashboard left it blank.
function fill(row) {
  if (!row.letter && row.gurmukhi) row.letter = akharOf(row.gurmukhi);
  return row;
}

// The seed: adds starter names that the stored list does not have yet, and nothing else.
//   - A name already stored (same id, same Gurmukhi spelling or same roman spelling) is skipped, so names the owner
//     edited in the dashboard are never changed and running the seed twice adds nothing twice.
//   - A name this seed added once is never added again, even if the owner deleted it since (applied keeps those ids).
//   - Stored rows keep their order; new names go at the end.
// Returns { rows, added, skipped, applied }; rows and applied are new arrays, the inputs are not changed.
function mergeSeed(stored, seed, applied = []) {
  const rows = Array.isArray(stored) ? stored.slice() : [];
  const done = new Set(Array.isArray(applied) ? applied : []);
  const ids = new Set(rows.map((r) => String(r.id)));
  const gk = new Set(rows.map((r) => gurmukhiKey(r.gurmukhi)).filter(Boolean));
  const rk = new Set(rows.map((r) => romanKey(r.name)).filter(Boolean));
  let added = 0, skipped = 0;
  for (const s of Array.isArray(seed) ? seed : []) {
    if (!s || !s.id || !s.name) { skipped++; continue; }
    const g = gurmukhiKey(s.gurmukhi), r = romanKey(s.name);
    if (done.has(s.id) || ids.has(s.id) || (g && gk.has(g)) || rk.has(r)) { skipped++; done.add(s.id); continue; }
    rows.push({ ...s });
    ids.add(s.id); if (g) gk.add(g); rk.add(r); done.add(s.id);
    added++;
  }
  return { rows, added, skipped, applied: [...done] };
}

// Problems in a list of names (used by the tests and the seed script): duplicates by Gurmukhi or roman spelling,
// a first letter that does not match the spelling, a missing field.
function problems(rows, { strict = false } = {}) {
  const out = [];
  const seenG = new Map(), seenR = new Map(), seenId = new Set();
  for (const r of rows) {
    const who = `${r.id} ${r.name}`;
    if (seenId.has(r.id)) out.push(`${who}: duplicate id`);
    seenId.add(r.id);
    const g = gurmukhiKey(r.gurmukhi), k = romanKey(r.name);
    if (g && seenG.has(g)) out.push(`${who}: same Gurmukhi as ${seenG.get(g)}`);
    if (k && seenR.has(k)) out.push(`${who}: same roman spelling as ${seenR.get(k)}`);
    if (g) seenG.set(g, who);
    seenR.set(k, who);
    if (!GENDERS.includes(r.gender)) out.push(`${who}: gender must be M, F or U`);
    if (r.gurmukhi && checkGurmukhi(r.gurmukhi)) out.push(`${who}: Gurmukhi spelling has English letters`);
    if (r.letter && checkLetter(r.letter, r)) out.push(`${who}: ${checkLetter(r.letter, r)}`);
    if (strict) {
      for (const f of ['name', 'meaning', 'gurmukhi', 'letter', 'origin', 'pronunciation']) if (!r[f]) out.push(`${who}: no ${f}`);
      if (r.review !== 'needs review') out.push(`${who}: new names must be marked needs review`);
    }
  }
  return out;
}

module.exports = { AKHAR, MAX_PAGE, PAGE, akharOf, romanKey, gurmukhiKey, nameRank, queryNames, parseQuery, checkLetter, checkGurmukhi, fill, mergeSeed, problems };
