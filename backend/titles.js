// Title mapping (feat_titles_i18n, off by default): the English, Punjabi and Hindi title of a track, album, folder, ragi,
// raag or category, keyed by kind and id. Zero dependencies. Used by server.js (store, admin) and by the app
// (src/titles) through backend/titles.d.ts, so both read a title the same way.
//
// Rules:
//  - A title typed by the owner (admin dashboard) is always shown as written and is never replaced.
//  - When the owner has not typed one, the Roman title is turned into Gurmukhi or Devanagari by the keyboard's phonetic
//    rules. That is a "machine suggestion": it is flagged everywhere it can be seen and listed for a native reader. The
//    public app does not show it (publicMap's `machine`): only the preview build does, flagged, so it can be checked.
//  - BaniDB text is never a title here and is never changed. Only names that the app or the owner supplies are mapped.
//  - Search matches the English, Punjabi and Hindi spellings (the owner's, and the machine suggestions) at once.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    const T = factory(require('./keyboard.js'));
    module.exports = T;
    module.exports.KINDS = T.KINDS; module.exports.LANGS = T.LANGS; module.exports.LIMIT = T.LIMIT; module.exports.entryKey = T.entryKey;
    module.exports.cleanMap = T.cleanMap; module.exports.setTitle = T.setTitle; module.exports.suggest = T.suggest; module.exports.pick = T.pick;
    module.exports.matches = T.matches; module.exports.publicMap = T.publicMap; module.exports.parseKey = T.parseKey; module.exports.spellings = T.spellings;
    module.exports.showsMachine = T.showsMachine; module.exports.SHOWN_KINDS = T.SHOWN_KINDS; module.exports.ownerChange = T.ownerChange;
  } else root.SSTitles = factory(root.SSKeyboard);
}(typeof self !== 'undefined' ? self : this, function (K) {
  'use strict';

  const FORMAT = 'sangat-saathi-title-map';
  const KINDS = ['track', 'album', 'folder', 'ragi', 'raag', 'category'];
  // The kinds the app shows a title for (track rows, the players, the ragi list and page, the album rows and page). The
  // dashboard offers only these, and saving another kind is refused, so the owner never types a title nobody sees.
  // A title kept for another kind (from before) stays in the file and is not shown.
  const SHOWN_KINDS = ['track', 'album', 'ragi'];
  const LANGS = ['en', 'pa', 'hi'];
  const LIMIT = { title: 160, id: 160, entries: 60000 };
  const GURMUKHI = /[਀-੿]/;
  const DEVANAGARI = /[ऀ-ॿ]/;
  const SCRIPT = { pa: GURMUKHI, hi: DEVANAGARI };

  const nfc = (s) => String(s == null ? '' : s).normalize('NFC');
  const squash = (s) => nfc(s).replace(/[ \s]+/g, ' ').trim();
  const fieldError = (field, msg) => Object.assign(new Error(msg), { field });
  const entryKey = (kind, id) => `${kind}:${squash(id)}`;
  function parseKey(k) {
    const i = String(k).indexOf(':');
    return i < 0 ? null : { kind: k.slice(0, i), id: k.slice(i + 1) };
  }

  // One typed title. '' or null clears it. Punjabi must hold a Gurmukhi letter and Hindi a Devanagari letter, so a
  // Roman word cannot be saved as Punjabi by mistake.
  function cleanTitle(lang, value, strict) {
    if (value == null) return '';
    const t = squash(value);
    if (!t) return '';
    if (t.length > LIMIT.title) { if (strict) throw fieldError(lang, `A title is at most ${LIMIT.title} letters`); return ''; }
    if (SCRIPT[lang] && !SCRIPT[lang].test(t)) {
      if (strict) throw fieldError(lang, lang === 'pa' ? 'Punjabi titles are written in Gurmukhi' : 'Hindi titles are written in Devanagari');
      return '';
    }
    return t;
  }

  function cleanEntry(raw, strict) {
    const out = {};
    for (const l of LANGS) { const v = cleanTitle(l, raw && raw[l], strict); if (v) out[l] = v; }
    return out;
  }

  // The stored file: { format, entries: { "track:abc": { en, pa, hi } } }. Bad rows are dropped on read, refused on write.
  function cleanMap(raw, opts) {
    const strict = !!(opts && opts.strict);
    const entries = {};
    const src = raw && typeof raw === 'object' && raw.entries && typeof raw.entries === 'object' ? raw.entries : {};
    for (const k of Object.keys(src)) {
      const p = parseKey(k);
      if (!p || !KINDS.includes(p.kind) || !p.id || p.id.length > LIMIT.id) { if (strict) throw fieldError('id', 'Unknown kind or id'); continue; }
      const e = cleanEntry(src[k], strict);
      if (Object.keys(e).length) entries[k] = e;
      if (Object.keys(entries).length >= LIMIT.entries) break;
    }
    return { format: FORMAT, entries };
  }

  // change: { kind, id, en?, pa?, hi? }. A language left out is kept; null or '' goes back to automatic.
  function setTitle(map, change) {
    const kind = String(change && change.kind || '');
    const id = squash(change && change.id);
    if (!KINDS.includes(kind)) throw fieldError('kind', `kind is one of ${KINDS.join(', ')}`);
    if (!id || id.length > LIMIT.id) throw fieldError('id', 'An id is needed');
    const k = entryKey(kind, id);
    const next = { ...(map.entries[k] || {}) };
    for (const l of LANGS) {
      if (!Object.prototype.hasOwnProperty.call(change, l)) continue;
      const v = cleanTitle(l, change[l], true);
      if (v) next[l] = v; else delete next[l];
    }
    const entries = { ...map.entries };
    if (Object.keys(next).length) entries[k] = next; else delete entries[k];
    if (Object.keys(entries).length > LIMIT.entries) throw fieldError('id', 'Too many titles');
    return { format: FORMAT, entries };
  }

  // A change typed in the dashboard: like setTitle, but a new title for a kind the app does not show (SHOWN_KINDS) is
  // refused, so it cannot sit unseen. Clearing an old title of such a kind is still allowed.
  function ownerChange(map, change) {
    const kind = String(change && change.kind || '');
    const typed = LANGS.some((l) => change && Object.prototype.hasOwnProperty.call(change, l) && squash(change[l]));
    if (KINDS.includes(kind) && !SHOWN_KINDS.includes(kind) && typed) throw fieldError('kind', 'The app shows titles only for a track, an album or a ragi; this kind is not shown yet');
    return setTitle(map, change);
  }

  // Machine suggestion for a Roman title. Always flagged; never saved as an owner title.
  function suggest(roman, lang) {
    const r = squash(roman);
    if (!r || (lang !== 'pa' && lang !== 'hi') || !/[A-Za-z]/.test(r)) return '';
    return nfc(r.split(' ').map((w) => (/[A-Za-z]/.test(w) ? K.transliterate(w.toLowerCase(), lang) : w)).join(' '));
  }

  // What to show: { text, state } with state 'owner' (typed by the owner), 'machine' (suggestion, needs a native check)
  // or 'english' (the Roman title as it came). `english` is the title the app already has.
  function pick(entry, english, lang) {
    const en = squash(english);
    const e = entry || {};
    if (lang === 'en' || (lang !== 'pa' && lang !== 'hi')) return { text: e.en || en, state: e.en ? 'owner' : 'english' };
    if (e[lang]) return { text: e[lang], state: 'owner' };
    const s = suggest(e.en || en, lang);
    return s ? { text: s, state: 'machine' } : { text: e.en || en, state: 'english' };
  }

  // Every spelling a person may type to find this item.
  function spellings(entry, english) {
    const en = squash(english);
    const e = entry || {};
    const all = [en, e.en, e.pa, e.hi];
    for (const l of ['pa', 'hi']) if (!e[l]) all.push(suggest(e.en || en, l));
    return all.filter(Boolean);
  }

  // Every typed word must be in one of the spellings (case and accents folded for Roman letters).
  function matches(query, entry, english) {
    const words = nfc(query).toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return true;
    const hay = spellings(entry, english).join(' \n ').toLowerCase();
    return words.every((w) => hay.includes(w));
  }

  // What the app may fetch: only entries that have a Punjabi or Hindi title. `machine: true` (only from the preview
  // server, REVIEW_BUILD=1) lets the app show machine suggestions, flagged, so they can be read on a phone; the public
  // app never shows one, because the phonetic rules misspell many names (Sahib, Bhai).
  function publicMap(map, opts) {
    const entries = {};
    for (const k of Object.keys(map.entries)) {
      const e = map.entries[k];
      if (e.pa || e.hi) entries[k] = e;
    }
    return opts && opts.machine ? { format: FORMAT, entries, machine: true } : { format: FORMAT, entries };
  }
  // The app's side of the same rule: may this answer's machine suggestions be shown?
  const showsMachine = (raw) => !!(raw && typeof raw === 'object' && raw.machine === true);

  return { FORMAT, KINDS, SHOWN_KINDS, LANGS, LIMIT, entryKey, parseKey, cleanMap, setTitle, ownerChange, suggest, pick, spellings, matches, publicMap, showsMachine };
}));
