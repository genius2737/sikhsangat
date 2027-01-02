// Audio library (SikhLive.com). Text only: title, artist, album and an https link that the app streams.
// No audio is stored here, in the app package or in git. Used by server.js and scripts/import-library.js. Zero dependencies.
const fs = require('fs');
const path = require('path');
const artists = require('./artists');
const adminplay = require('./adminplay');
const { findRows, keyOf, soundScore } = require('./searchkey.js');
const { isRemovedTrack } = require('./removed');
const { mend, inHidden, hiddenByItself, trackId } = require('./librarymended');

const FORMAT = 'sangat-saathi-library';
// The order headings are shown in the app. Unknown headings go after these, sorted.
const HEADINGS = ['Kirtan and Shabads', 'Nitnem and Paths', 'Katha and Vichar', 'Dhadi and Vaaran', 'Sikh Songs'];
// Commercial pop: imported switched off. The owner can switch it on in the dashboard.
const OFF_BY_DEFAULT = ['Sikh Songs'];
// Only links to these hosts are imported. The owner has permission from SikhLive.com for its audio.
const ALLOWED_HOSTS = ['sikhlive.com', 'www.sikhlive.com'];
const ARTISTS_FILE = path.join(__dirname, 'library-artists.json');

// Field definitions for one track, in the same style as SCHEMA in server.js. Every row is checked against them on import and on load.
const LIBRARY_SCHEMA = { label: 'Library tracks', fields: [
  { key: 'id', label: 'Id', type: 'text', required: true, check: (v) => (/^[0-9a-f]{12}$/.test(v) ? '' : 'Id must be 12 hex characters') },
  { key: 'heading', label: 'Heading', type: 'text', required: true },
  { key: 'artist', label: 'Artist', type: 'text', required: true },
  { key: 'album', label: 'Album', type: 'text' },
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'url', label: 'Audio URL (https, streamed, never copied)', type: 'url', required: true },
  { key: 'page', label: 'Source page', type: 'url' },
  { key: 'credit', label: 'Credit', type: 'text' },
  { key: 'license', label: 'Licence note', type: 'text' },
  { key: 'approved', label: 'Shown in the app', type: 'bool' } ] };

const fieldError = (field, msg) => Object.assign(new Error(msg), { field });
function httpsOk(v, hosts) {
  try {
    const u = new URL(v);
    if (u.protocol !== 'https:') return 'must start with https://';
    if (hosts && !hosts.includes(u.hostname.toLowerCase())) return `host ${u.hostname} is not allowed (allowed: ${hosts.join(', ')})`;
    return '';
  } catch { return 'is not a valid link'; }
}

// Returns a clean track or throws with the field named, like clean() in server.js.
function cleanTrack(input, hosts = ALLOWED_HOSTS) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Expected an object');
  const out = {};
  for (const f of LIBRARY_SCHEMA.fields) {
    if (f.type === 'bool') {
      if (typeof input[f.key] !== 'boolean') throw fieldError(f.key, `${f.label} must be true or false`);
      out[f.key] = input[f.key]; continue;
    }
    const v = input[f.key] == null ? '' : String(input[f.key]).trim().slice(0, f.type === 'url' ? 1000 : 300);
    if (f.required && !v) throw fieldError(f.key, `${f.label} is required`);
    if (f.type === 'url' && v) { const msg = httpsOk(v, f.key === 'url' ? hosts : null); if (msg) throw fieldError(f.key, `${f.label} ${msg}`); }
    if (f.check && v) { const msg = f.check(v); if (msg) throw fieldError(f.key, msg); }
    out[f.key] = v;
  }
  return out;
}

// ---------- CSV ----------
// RFC 4180: quoted fields, "" inside quotes, CRLF or LF, optional BOM.
function parseCsv(text) {
  const t = String(text).replace(/^\uFEFF/, '');
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      row.push(f); rows.push(row); row = []; f = '';
    } else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const nonEmpty = rows.filter((r) => r.some((x) => x.trim()));
  if (!nonEmpty.length) return [];
  const head = nonEmpty[0].map((h) => h.trim());
  return nonEmpty.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

// ---------- cleaning ----------
const squash = (s) => String(s == null ? '' : s).replace(/[\xA0\s]+/g, ' ').trim();
const trimPunct = (s) => squash(String(s).replace(/^[\s\-\u2013|_]+|[\s\-\u2013|_]+$/g, ''));
// Strips the site's watermark: "(SikhLive.Com)", "- SikhLive.Com", "[www.sikhlive.com]".
const stripSite = (s) => trimPunct(String(s).replace(/[[(]?\s*(?:www\.)?sikhlive\.com\s*[\])]?/gi, ' '));
// "01 - Title", "02  Title", "04 Title", "9. Title", "17.Title", "03_-_Title", "01Title" -> "Title". "6ve Patshah", "5 Pyare" and "Part 01" are kept.
const stripTrackNo = (s) => trimPunct(s.replace(/^(?:\d{1,3}\s*[-.)_][\s\-.)_]*(?:\d(?=[a-z])(?!st|nd|rd|th|ve|vi))?|\d{2,3}\s+|\d\s{2,}|0\d(?=[A-Za-z])|\d(?=Track)|\d(?=[a-z])(?!st|nd|rd|th|ve|vi))(?=\S)/, ''));
// Dotted or underscored file names ("Salok.Bhagat.Kabir.Ji") read as words; "Raag Bilaval_ Teen Taal" -> "Raag Bilaval, Teen Taal".
const undot = (s) => (!/\s/.test(s) && /[A-Za-z][._][A-Za-z]/.test(s) ? s.replace(/[._]+/g, ' ') : s.replace(/_\s+/g, ', '));
// "Title _2" marks a second upload of the same name on the site; the link already tells them apart.
const stripCopyNo = (s) => s.replace(/\s*_\d{1,2}$/, '');
// Compilations put the performer in the title: "01  Harnam Singh (Sri Nagar Wale)  Gursikh Jogi" -> "Gursikh Jogi - Harnam Singh (Sri Nagar Wale)".
function performerLast(s) {
  const m = /^\d{1,3}\s{2,}(\S.*?\(.*?\))\s{2,}(\S.*)$/.exec(s);
  return m ? `${m[2]} - ${m[1]}` : s;
}
// Capitalises the first letter of each word and keeps the rest ("Amarjit singh taan" -> "Amarjit Singh Taan", "JodhPuri" kept).
const capWords = (s) => s.replace(/(^|[\s(\-&/])([a-z])/g, (_, a, b) => a + b.toUpperCase());
const capFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// An all-lowercase or all-uppercase title gets capitalised; mixed case is the uploader's choice and is kept.
const tidyTitle = (s) => (s === s.toLowerCase() || (s === s.toUpperCase() && /[A-Z]{4}/.test(s)) ? capWords(s.toLowerCase()) : s);
const cleanTitle = (s) => capFirst(tidyTitle(trimPunct(undot(stripTrackNo(stripSite(stripCopyNo(performerLast(String(s || '').trim()))))))));

// Loose key for matching spellings: case, spaces and punctuation ignored.
const looseKey = (s) => squash(s).toLowerCase().replace(/[^a-z0-9]/g, '');

function loadAliases(file = ARTISTS_FILE) {
  try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); return j && typeof j.aliases === 'object' ? j.aliases : {}; } catch { return {}; }
}

// "Harjinder Singh 3" -> "Harjinder Singh", "01 Miss Pooja" -> "Miss Pooja", "Singh(Hazoori ragi)" -> "Singh (Hazoori Ragi)".
function tidyArtist(s) {
  const a = squash(s).replace(/\s*\(\s*/g, ' (').replace(/\s*\)/g, ')').replace(/\)(?=[^\s)])/g, ') ');
  return capWords(stripTrackNo(a).replace(/\s+\d{1,2}$/, '')).trim();
}

// Maps every raw spelling to one name: the mapping file first, then tidying, then the most common spelling of each loose key.
function artistNamer(rawNames, aliases = loadAliases()) {
  const map = new Map(Object.entries(aliases).map(([k, v]) => [looseKey(k), String(v)]));
  const named = (raw) => map.get(looseKey(raw)) ?? tidyArtist(raw);
  const votes = new Map();
  for (const raw of rawNames) {
    const name = named(raw); const k = looseKey(name);
    const m = votes.get(k) || new Map(); m.set(name, (m.get(name) || 0) + 1); votes.set(k, m);
  }
  const pick = new Map([...votes].map(([k, m]) => [k, [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0]]));
  return (raw) => { const name = named(raw); return pick.get(looseKey(name)) || name; };
}

// Some SikhLive folders put a category where the reciter belongs ("Path Sahib"), so 13 recordings of Japji Sahib
// all said "by Path Sahib". The reciter is the folder after the one-letter index folder in the link:
// ".../Paath Sahib/Path sahib/G/Giani Ram Singh Ji/Jap Ji Sahib/01.mp3" -> "Giani Ram Singh Ji" (audit M5).
// Applied on import and again when library.json is loaded, so the current file is fixed without a re-import.
const CATEGORY_ARTISTS = new Set(['pathsahib', 'paathsahib', 'path', 'paath', 'nitnem', 'nitnam', 'gurbani', 'kirtan', 'katha', 'dhadi']);
function reciterFromUrl(url) {
  try {
    const parts = new URL(url).pathname.split('/').map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
    const i = parts.findIndex((p, k) => /^[A-Za-z]$/.test(p) && k + 2 < parts.length && /[A-Za-z]{3}/.test(parts[k + 1]));
    return i >= 0 ? tidyArtist(parts[i + 1]) : '';
  } catch { return ''; }
}
const fixCategoryArtist = (t) => (CATEGORY_ARTISTS.has(looseKey(t.artist)) ? { ...t, artist: reciterFromUrl(t.url) || t.artist } : t);

// Track ids come from the link, so saved tracks and settings survive a re-import.

// Title from the file name when the CSV has none: ".../01 - Artist - Title - SikhLive.Com.mp3" -> "Title".
function titleFromUrl(url) {
  try {
    const name = decodeURIComponent(new URL(url).pathname.split('/').pop() || '').replace(/\.[a-z0-9]{2,4}$/i, '');
    const parts = stripSite(name).split(/\s+-\s+/).filter((p) => /[A-Za-z0-9]/.test(p));
    const last = parts[parts.length - 1] || '';
    return /[A-Za-z]/.test(last) ? cleanTitle(last) : /^\d+$/.test(last) ? `Track ${last}` : '';
  } catch { return ''; }
}

// Whole albums of SikhLive's files end in the ragi's name ("01 - Holi Kini Sant Sev - Bhai Jasbir Singh - SikhLive.Com.mp3"), and
// the import took that name as the title: 34 recordings in a row all said "Bhai Jasbir Singh". Where the title is only the name of
// the person whose folder it lies in, the file's own other part is the title. Another site's mark at the end of a title goes too.
const OTHER_SITE = /\s+-\s+(?:www\.)?[a-z0-9]+\.com\s*$/i;
const personKey = (s) => looseKey(String(s).replace(/\([^)]*\)?/g, ' ').replace(/^\s*(?:bhai|giani|sant|baba|bibi|dr|prof)\b\.?(?:\s+sahib\b)?/i, ' ').replace(/\s+(?:jee|ji)\b/gi, ' '));
function titleShown(t) {
  const title = String(t.title || '').replace(OTHER_SITE, '');
  if (!/\b(?:singh|kaur)\b/i.test(title)) return title || t.title;
  try {
    const parts = new URL(t.url).pathname.split('/').map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
    const file = stripSite(parts.pop().replace(/\.[a-z0-9]{2,4}$/i, '')).replace(OTHER_SITE, '').split(/\s+-\s+/).map(trimPunct).filter((p) => /[A-Za-z]{2}/.test(p));
    const who = personKey(title);
    const theirs = who.length > 5 && parts.some((p) => /\b(?:singh|kaur)\b/i.test(p) && personKey(p).startsWith(who));
    if (!theirs || file.length < 2 || looseKey(file[file.length - 1]) !== looseKey(title)) return title;
    const sung = file.slice(0, -1).filter((p) => personKey(p) !== who).map(cleanTitle).filter((p) => /[A-Za-z]{2}/.test(p));
    // Never another person's name: "01 - Amarjeet Singh Taan - Gobind Singh Aayo Hai" keeps its title.
    return sung.length === 1 && !/\b(?:singh|kaur)\b/i.test(sung[0]) ? sung[0] : title;
  } catch { return title; }
}

// CSV rows (Heading, Artist, Album, Title, AudioUrl, SourcePage, Credit, LicenceNote, Approved) -> clean, sorted tracks.
// approved is true for every heading except OFF_BY_DEFAULT. Returns { tracks, skipped: [{ row, reason }], merged: [[from, to]] }.
function cleanRows(rows, { hosts = ALLOWED_HOSTS, aliases } = {}) {
  const name = artistNamer(rows.map((r) => r.Artist || ''), aliases);
  const tracks = []; const skipped = []; const seen = new Set(); const merged = new Map();
  rows.forEach((r, i) => {
    const row = i + 2; // line in the CSV, header is line 1
    const url = squash(r.AudioUrl);
    const rawArtist = squash(r.Artist);
    const artist = rawArtist ? name(rawArtist) : 'Various';
    if (rawArtist && artist !== rawArtist) merged.set(rawArtist, artist);
    const named = cleanTitle(r.Title);
    const title = (/[A-Za-z0-9]{2}/.test(named) ? named : '') || titleFromUrl(url) || squash(r.Album);
    const heading = squash(r.Heading) || 'Other';
    let t;
    try {
      t = cleanTrack({
        id: url ? trackId(url) : '', heading, artist, album: tidyTitle(undot(stripSite(r.Album || ''))), title, url,
        page: squash(r.SourcePage), credit: squash(r.Credit) || 'Source: SikhLive.com', license: squash(r.LicenceNote).replace(/:\s*$/, ''),
        approved: !OFF_BY_DEFAULT.includes(heading),
      }, hosts);
    } catch (e) { skipped.push({ row, reason: e.message }); return; }
    t = fixCategoryArtist(t);
    // Recordings the owner removed are never imported again (backend/removed.js).
    if (isRemovedTrack(t.id)) { skipped.push({ row, reason: 'removed by the owner' }); return; }
    if (seen.has(t.id)) { skipped.push({ row, reason: 'duplicate link' }); return; }
    seen.add(t.id); tracks.push({ ...t, order: i });
  });
  const hi = (h) => { const n = HEADINGS.indexOf(h); return n < 0 ? HEADINGS.length : n; };
  tracks.sort((a, b) => hi(a.heading) - hi(b.heading) || a.heading.localeCompare(b.heading) || a.artist.localeCompare(b.artist) || a.album.localeCompare(b.album) || a.order - b.order);
  return { tracks: tracks.map(({ order, ...t }) => t), skipped, merged: [...merged] };
}

// ---------- the stored files ----------
function makeLibrary(tracks, source = 'SikhLive.com') {
  return { format: FORMAT, importedAt: new Date().toISOString(), source, count: tracks.length, tracks };
}

// Checks a library.json; every track is validated again so a hand-edited file can't put a bad link in the app.
function checkLibrary(lib) {
  if (!lib || lib.format !== FORMAT || !Array.isArray(lib.tracks)) throw new Error('Not a Sangat Saathi library file');
  const ids = new Set();
  // An older library.json may still list recordings the owner removed: they are left out, never served.
  const tracks = lib.tracks.filter((r) => !isRemovedTrack(r?.id)).map((r, i) => {
    let t; try { t = mend(fixCategoryArtist(cleanTrack(r))); } catch (e) { throw new Error(`Track #${i + 1}: ${e.message}`); }
    if (ids.has(t.id)) throw new Error(`Track #${i + 1}: duplicate id "${t.id}"`);
    ids.add(t.id); return t;
  });
  return { ...lib, count: tracks.length, tracks };
}

// ---------- word timings ----------
// DATA_DIR/wordsync/<id>.json, written by the alignment job (not in git): the text as sung, from BaniDB, with a time per word.
//   { id, bani_or_shabad, method, avg_conf, sequence: [{ ang, line, words: [{ w, start, end, conf, sung }] }] }
// sung=false words are shown but never highlighted. Checked on every read, so a hand-edited file can't break the app.
const WORDS_LIMITS = { lines: 5000, wordsPerLine: 200, words: 50000, text: 300 };
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
function checkWords(raw, id) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Not a word timings file');
  if (raw.id !== id) throw new Error(`id must be "${id}"`);
  const text = (k) => { if (typeof raw[k] !== 'string' || !raw[k].trim()) throw fieldError(k, `${k} is required`); return raw[k].trim().slice(0, WORDS_LIMITS.text); };
  if (!isNum(raw.avg_conf)) throw fieldError('avg_conf', 'avg_conf must be a number');
  if (!Array.isArray(raw.sequence) || !raw.sequence.length || raw.sequence.length > WORDS_LIMITS.lines) throw fieldError('sequence', `sequence must have 1 to ${WORDS_LIMITS.lines} lines`);
  let total = 0, last = 0;
  const sequence = raw.sequence.map((l, i) => {
    const where = `Line ${i + 1}`;
    if (!l || typeof l !== 'object' || !Array.isArray(l.words) || l.words.length > WORDS_LIMITS.wordsPerLine) throw fieldError('sequence', `${where}: words must be a list of up to ${WORDS_LIMITS.wordsPerLine}`);
    total += l.words.length;
    if (total > WORDS_LIMITS.words) throw fieldError('sequence', `More than ${WORDS_LIMITS.words} words`);
    const words = l.words.map((x, j) => {
      const at = `${where}, word ${j + 1}`;
      if (!x || typeof x.w !== 'string' || !x.w.trim() || x.w.length > 100) throw fieldError('sequence', `${at}: w must be the word`);
      if (!isNum(x.start) || !isNum(x.end) || x.start < 0 || x.end < x.start) throw fieldError('sequence', `${at}: start and end must be seconds, end not before start`);
      if (!isNum(x.conf)) throw fieldError('sequence', `${at}: conf must be a number`);
      if (typeof x.sung !== 'boolean') throw fieldError('sequence', `${at}: sung must be true or false`);
      // Highlighted words must follow the recording forwards (a small overlap from rounding is allowed).
      if (x.sung) { if (x.start < last - 0.05) throw fieldError('sequence', `${at}: starts before the word sung before it`); last = x.end; }
      return { w: x.w, start: x.start, end: x.end, conf: x.conf, sung: x.sung };
    });
    return { ang: Number.isInteger(l.ang) ? l.ang : null, line: Number.isInteger(l.line) ? l.line : null, words };
  });
  const out = { id, bani_or_shabad: text('bani_or_shabad'), method: text('method'), avg_conf: raw.avg_conf, sequence };
  if (isNum(raw.threshold)) out.threshold = raw.threshold;
  // What the automatic checks of scripts/timing found; a file without it was never checked that way.
  if (raw.tier === 'verified-word' || raw.tier === 'line-level') out.tier = raw.tier;
  return out;
}
// One line for the dashboard.
function wordsSummary(w) {
  const all = w.sequence.flatMap((l) => l.words);
  return { id: w.id, tier: w.tier || 'unverified', text: w.bani_or_shabad, method: w.method, avgConf: w.avg_conf, words: all.length, notSung: all.filter((x) => !x.sung).length, lines: w.sequence.length };
}

// The BaniDB bani a timings file follows, for the reader's audio bar. The alignment job names it like
// "ਜਪੁਜੀ ਸਾਹਿਬ (japujee saahib) [BaniDB bani 2]"; files without the tag fall back to this list of BaniDB's own names
// (gurmukhiUni from GET /v2/banis), Dasam Granth banis included. Both Tav Prasad Savaiye sets carry their variant in
// brackets, so the name is compared whole (or followed by " (transliteration)"), never cut at the first bracket.
// A shabad ("[BaniDB shabad 1]") or an unknown name is no bani: null.
const BANI_NAMES = {
  'ਜਪੁਜੀ ਸਾਹਿਬ': 2, 'ਜਾਪੁ ਸਾਹਿਬ': 4, 'ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ (ਸ੍ਰਾਵਗ ਸੁੱਧ)': 6, 'ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ (ਦੀਨਨ ਕੀ)': 7,
  'ਬੇਨਤੀ ਚੌਪਈ ਸਾਹਿਬ': 9, 'ਚੌਪਈ ਸਾਹਿਬ': 9, 'ਅਨੰਦੁ ਸਾਹਿਬ': 10, 'ਰਹਰਾਸਿ ਸਾਹਿਬ': 21,
};
const BANI_BY_LENGTH = Object.keys(BANI_NAMES).sort((a, b) => b.length - a.length);
function baniIdOf(text) {
  const s = String(text || '').normalize('NFC').trim();
  const m = /\[BaniDB bani (\d{1,4})\]/i.exec(s);
  if (m) return Number(m[1]);
  if (/\[BaniDB /i.test(s)) return null;
  const name = BANI_BY_LENGTH.find((n) => s === n || s.startsWith(n + ' ('));
  return name ? BANI_NAMES[name] : null;
}

// Dashboard choices, kept in their own file (DATA_DIR/library-settings.json) so a re-import never loses them:
//   headings: { "Sikh Songs": true }      switch a whole heading on or off
//   artists:  { "Some Artist": false }    switch one artist on or off (wins over the heading)
//   licences: { "Source: SikhLive.com": "Written permission, 2026-10" }   licence note per source (the Credit value)
//   words:    { "<track id>": false }     hide one track's word timings (the track itself still plays); also one of our own
//                                         kirtan copies (an id of 16 letters, backend/kirtanlocal.js)
//   tracks:   { "<track id>": false }     hide one track from the app (feat_admin_parity); true: show one that is hidden
//                                         by itself (backend/librarymended.js)
const TIMED_ID = /^([0-9a-f]{12}|[0-9a-f]{16})$/;
const EMPTY_SETTINGS = { headings: {}, artists: {}, licences: {}, words: {}, tracks: {} };
function cleanSettings(input) {
  const s = input && typeof input === 'object' ? input : {};
  const map = (v, ok) => Object.fromEntries(Object.entries(v && typeof v === 'object' && !Array.isArray(v) ? v : {})
    .filter(([k, x]) => k.trim() && k.length <= 300 && ok(x)).slice(0, 5000));
  return {
    headings: map(s.headings, (x) => typeof x === 'boolean'),
    artists: map(s.artists, (x) => typeof x === 'boolean'),
    licences: Object.fromEntries(Object.entries(map(s.licences, (x) => typeof x === 'string')).map(([k, v]) => [k, v.trim().slice(0, 300)]).filter(([, v]) => v)),
    words: Object.fromEntries(Object.entries(map(s.words, (x) => x === false)).filter(([k]) => TIMED_ID.test(k))),
    tracks: Object.fromEntries(Object.entries(map(s.tracks, (x) => typeof x === 'boolean')).filter(([k, x]) => /^[0-9a-f]{12}$/.test(k) && (!x || inHidden(k)))),
  };
}
// One dashboard change. kind: heading | artist | licence | words. value: true/false/null (null = back to the import
// default) or a note ('' clears it). For words and track, name is the track id and false hides its timings or the track
// itself (true or null shows them).
function applySetting(settings, { kind, name, value } = {}) {
  const s = cleanSettings(settings);
  const n = typeof name === 'string' ? name.trim() : '';
  if (!n || n.length > 300) throw fieldError('name', 'Name is required');
  if (kind === 'heading' || kind === 'artist') {
    if (value !== true && value !== false && value !== null) throw fieldError('value', 'Value must be true, false or null');
    const m = s[kind === 'heading' ? 'headings' : 'artists'];
    if (value === null) delete m[n]; else m[n] = value;
    return s;
  }
  if (kind === 'licence') {
    if (typeof value !== 'string' || value.length > 300) throw fieldError('value', 'Licence note must be text up to 300 characters');
    if (value.trim()) s.licences[n] = value.trim(); else delete s.licences[n];
    return s;
  }
  if (kind === 'words' || kind === 'track') {
    if (!(kind === 'words' ? TIMED_ID : /^[0-9a-f]{12}$/).test(n)) throw fieldError('name', 'Name must be a track id');
    if (value !== true && value !== false && value !== null) throw fieldError('value', 'Value must be true, false or null');
    const m = s[kind === 'words' ? 'words' : 'tracks'];
    if (value === false) m[n] = false; else if (kind === 'track' && inHidden(n)) m[n] = true; else delete m[n];
    return s;
  }
  throw fieldError('kind', 'Kind must be heading, artist, licence, words or track');
}

// ---------- the views ----------
const slug = (s) => squash(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'artist';
const MAX_PAGE = 50;

// A track may be published only with a licence or permission note (owner v5, part 2.4): its own from the import, or
// the one the dashboard records for its source. "owner to ask", "unknown" and the like are not a note.
const NO_LICENCE = /^\s*(owner to ask|unknown|none|tbc|todo|-)?\s*$/i;
const hasLicence = (s) => !NO_LICENCE.test(String(s || ''));

// Built once per (library, settings, credits) set. Public views only ever see approved tracks with a licence note.
// artist is the checked name from artists.js ('' when not known: the app shows "Unknown artist"); listedAs keeps the
// SikhLive.com listing name, which search still matches and older artist switches still use.
// rename (backend/raginames.js): the dashboard's ragi moves and merges, { nameOf(entryId, name), moved(entryId, name), canon }.
const NO_RENAME = { nameOf: (id, name) => name, moved: () => false, canon: (name) => name };
function buildIndex(lib, settings = EMPTY_SETTINGS, credits = {}, rename = NO_RENAME) {
  const st = cleanSettings(settings);
  const hidden = (t) => (st.tracks[t.id] ?? !hiddenByItself(t)) === false; // hidden one by one
  const ids = new Map(); const used = new Set([artists.UNKNOWN_ID]);
  const artistId = (name) => {
    if (!name) return artists.UNKNOWN_ID;
    if (!ids.has(name)) { let id = slug(name); for (let n = 2; used.has(id); n++) id = `${slug(name)}-${n}`; used.add(id); ids.set(name, id); }
    return ids.get(name);
  };
  const resolved = artists.resolveAll(lib.tracks, credits, { tidy: tidyArtist });
  const all = lib.tracks.map((t, i) => {
    const c = resolved[i];
    const license = st.licences[t.credit] || t.license;
    const id = `library:${t.id}`, artist = rename.nameOf(id, c.artist);
    const on = !!((artist ? st.artists[artist] : undefined) ?? (c.artist ? st.artists[c.artist] : undefined) ?? st.artists[t.artist] ?? st.headings[t.heading] ?? t.approved) && hasLicence(license) && !hidden(t);
    const title = titleShown(t);
    return { ...t, title, listedAs: t.artist, base: c.artist, artist, artistGurmukhi: rename.moved(id, c.artist) ? '' : c.artistGurmukhi, artistSource: c.artistSource, author: c.author, edited: c.edited,
      artistId: artistId(artist), license, noLicence: !hasLicence(license), on, hay: `${title} ${artist} ${c.artist} ${t.artist} ${t.album} ${c.author}`.toLowerCase() };
  });
  const shown = all.filter((t) => t.on);
  const byId = new Map(shown.map((t) => [t.id, t]));
  const nameOf = new Map([...ids].map(([n, id]) => [id, n]));
  const hi = (h) => { const n = HEADINGS.indexOf(h); return n < 0 ? HEADINGS.length : n; };
  const count = (list, key) => { const m = new Map(); for (const t of list) m.set(key(t), (m.get(key(t)) || 0) + 1); return m; };
  const pub = (t) => ({ id: t.id, title: t.title, artist: t.artist, artistGurmukhi: t.artistGurmukhi, artistSource: t.artistSource, author: t.author, artistId: t.artistId,
    album: t.album, heading: t.heading, url: t.url, page: t.page, credit: t.credit, license: t.license });
  // artist accepts the id from /artists or the exact name.
  const matchArtist = (a) => (t) => t.artistId === a || (!!t.artist && (t.artist === a || t.artist === rename.canon(a)));
  // Unknown artist goes last; the rest by name.
  const byName = (a, b) => (!a.name) - (!b.name) || a.name.localeCompare(b.name);
  let playCount = null; // playable / not playable over the whole library, counted once per index

  return {
    version: lib.importedAt || '',
    count: shown.length,
    headings() {
      return [...count(shown, (t) => t.heading)].map(([name, n]) => ({ name, count: n })).sort((a, b) => hi(a.name) - hi(b.name) || a.name.localeCompare(b.name));
    },
    // name '' (id "unknown-artist") holds the tracks with no known artist.
    artists({ heading = '' } = {}) {
      const list = shown.filter((t) => !heading || t.heading === heading);
      const albums = new Map(); const gurmukhi = new Map();
      for (const t of list) {
        const s = albums.get(t.artist) || new Set(); s.add(t.album); albums.set(t.artist, s);
        if (t.artistGurmukhi && !gurmukhi.has(t.artist)) gurmukhi.set(t.artist, t.artistGurmukhi);
      }
      return [...count(list, (t) => t.artist)].map(([name, n]) => ({ id: artistId(name), name, gurmukhi: gurmukhi.get(name) || '', count: n, albums: albums.get(name).size }))
        .sort(byName);
    },
    albums({ artist = '', heading = '' } = {}) {
      const list = shown.filter((t) => matchArtist(artist)(t) && (!heading || t.heading === heading));
      return { artist: list[0] ? list[0].artist : nameOf.get(artist) || '', gurmukhi: (list.find((t) => t.artistGurmukhi) || {}).artistGurmukhi || '', albums: [...count(list, (t) => t.album)].map(([name, n]) => ({ name, count: n })) };
    },
    // Every word of q must appear in the title, artist or album. With q, best first: the whole phrase in the title, then
    // words that start a word in the title ("jap ji" finds "Jap Ji Sahib" before "Japatman"); ties keep the library order.
    tracks({ heading = '', artist = '', album = null, q = '', offset = 0, limit = MAX_PAGE, scoped = false } = {}) {
      const phrase = squash(q).toLowerCase(); const words = phrase ? phrase.split(' ') : [];
      let hits = shown.filter((t) => (!heading || t.heading === heading) && (!artist || matchArtist(artist)(t)) && (album == null || t.album === album) && (scoped || words.every((w) => t.hay.includes(w))));
      // scoped: across scripts, so a Gurmukhi or Hindi query finds a roman title and the other way round.
      let near = false; // as in kirtanlibrary.js
      if (scoped && words.length) ({ rows: hits, near } = findRows(hits, q, (t) => `${t.hay} ${t.artistGurmukhi || ''}`));
      if (words.length) {
        const starts = words.map((w) => new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
        const score = (title) => (title.includes(phrase) ? words.length + 1 : 0) + starts.filter((re) => re.test(title)).length;
        // Then by the title's sound, so "ਮਿਤ੍ਰ ਪਿਆਰੇ" and "mitar pyare" put "Mitter Pyare Nu" first too (critique H14).
        const key = keyOf(q);
        const sound = (title) => { const v = scoped ? soundScore(key, title) : 0; return v >= 0.6 ? v : 0; };
        hits = hits.map((t, i) => ({ t, s: score(t.title.toLowerCase()) + sound(t.title), i })).sort((a, b) => b.s - a.s || a.i - b.i).map((x) => x.t);
      }
      const lim = Math.max(1, Math.min(MAX_PAGE, limit | 0 || MAX_PAGE)); const off = Math.max(0, offset | 0);
      return { total: hits.length, offset: off, limit: lim, tracks: hits.slice(off, off + lim).map(pub), ...(near ? { near } : {}) };
    },
    track(id) { const t = byId.get(id); return t ? pub(t) : null; },
    // Every track, shown or not: its name before and after the dashboard's ragi moves and merges.
    ragiNames() { return all.map((t) => ({ id: t.id, base: t.base, artist: t.artist })); },
    // Every track shown in the app (the Kirtan library by raga and ragi reads its kirtan tracks from here).
    all() { return shown.map(pub); },
    // Tracks the owner hid one by one: the Kirtan library page lists them so they can be shown again.
    hiddenByTrack() { return all.filter(hidden).map(pub); },
    // Admin search (backend/adminsearch.js): every track, shown or not, for the server to search. Never sent whole.
    everyTrack() { return all.map((t) => ({ ...pub(t), listedAs: t.listedAs, shown: !!t.on })); },
    // Everything the dashboard shows: every heading and artist with total and shown counts, the switches and the licence notes.
    admin() {
      const group = (key) => {
        const m = new Map();
        for (const t of all) { const g = m.get(key(t)) || { total: 0, shown: 0, headings: new Set() }; g.total++; if (t.on) g.shown++; g.headings.add(t.heading); m.set(key(t), g); }
        return m;
      };
      const sources = new Map();
      for (const t of lib.tracks) { const s = sources.get(t.credit) || { count: 0, imported: t.license }; s.count++; sources.set(t.credit, s); }
      return {
        count: all.length, shown: shown.length, importedAt: lib.importedAt || '', settings: st,
        headings: [...group((t) => t.heading)].map(([name, g]) => ({ name, total: g.total, shown: g.shown, defaultOn: !OFF_BY_DEFAULT.includes(name), override: st.headings[name] ?? null }))
          .sort((a, b) => hi(a.name) - hi(b.name) || a.name.localeCompare(b.name)),
        artists: [...group((t) => t.artist)].filter(([name]) => name).map(([name, g]) => ({ name, headings: [...g.headings], total: g.total, shown: g.shown, override: st.artists[name] ?? null }))
          .sort((a, b) => a.name.localeCompare(b.name)),
        sources: [...sources].map(([credit, s]) => ({ credit, count: s.count, imported: s.imported, note: st.licences[credit] || '' })),
        unknownArtist: all.filter((t) => !t.artist).length,
      };
    },
    // Dashboard, Library tracks card (Play / Preview): every track, shown or not, a page at a time, with how it plays.
    // q: every word must appear (title, artist, listing name, album, id); noAudio: only tracks with nothing to play.
    // grades: Map of track id -> kirtan line timings grade (A, B or C), from the timings files.
    // secure: the dashboard is on https, where plain http audio cannot play (counted as not playable, as the browser sees it).
    // shown: 'yes' only tracks the app shows, 'no' only switched-off ones, 'hidden' only those hidden one by one, anything
    // else every track. Each row says if it is hidden one by one (Show brings it back) and if that was done by itself.
    // noLicence: the "No licence note" filter (owner v5, part 2.4): tracks that cannot be shown until a note is recorded.
    adminTracks({ q = '', heading = '', noAudio = false, noLicence = false, secure = false, shown: only = '', offset = 0, limit = MAX_PAGE, grades = new Map() } = {}) {
      // Where Play goes: 'bar' (plays here), 'official' (opens the source, e.g. http on https) or 'none' (no link).
      const where = (t) => adminplay.playWhere(adminplay.playInfo('library', t, { secure }));
      if (!playCount) playCount = {};
      const key = secure ? 'https' : 'http';
      if (!playCount[key]) {
        const c = { playable: 0, official: 0, none: 0 };
        for (const t of all) { const w = where(t); c[w === 'bar' ? 'playable' : w]++; }
        playCount[key] = { ...c, notPlayable: c.official + c.none };
      }
      const words = squash(q).toLowerCase().split(' ').filter(Boolean);
      // noAudio: the "No audio link" filter, only tracks with no usable link at all.
      const hits = all.filter((t) => (!heading || t.heading === heading) && (!noAudio || where(t) === 'none') && (!noLicence || t.noLicence)
        && (only !== 'yes' || t.on) && (only !== 'no' || !t.on) && (only !== 'hidden' || hidden(t))
        && words.every((w) => t.hay.includes(w) || t.id === w));
      const lim = Math.max(1, Math.min(MAX_PAGE, limit | 0 || MAX_PAGE)); const off = Math.max(0, offset | 0);
      return { total: all.length, shown: shown.length, hiddenOne: all.filter(hidden).length, noLicence: all.filter((t) => t.noLicence).length, ...playCount[key], matches: hits.length, offset: off, limit: lim, headings: [...new Set(all.map((t) => t.heading))].sort((a, b) => hi(a) - hi(b) || a.localeCompare(b)),
        tracks: hits.slice(off, off + lim).map((t) => ({ id: t.id, title: t.title, artist: t.artist, listedAs: t.listedAs, album: t.album, heading: t.heading,
          url: t.url, page: t.page, credit: t.credit, license: t.license, noLicence: t.noLicence, shown: t.on, hidden: hidden(t), badLink: hiddenByItself(t), lines: grades.get(t.id) || '' })) };
    },
    // Dashboard, Artists card: every track with the artist the app shows, where it came from and the listing name.
    credits() {
      const tracks = all.map((t) => ({ id: t.id, title: t.title, heading: t.heading, album: t.album, listedAs: t.listedAs, artist: t.artist,
        artistGurmukhi: t.artistGurmukhi, artistSource: t.artistSource, author: t.author, edited: t.edited, shown: t.on }));
      return { ...artists.summary(tracks), shownWithoutArtist: tracks.filter((t) => t.shown && !t.artist).length, writers: artists.SGGS_WRITERS, tracks };
    },
  };
}

module.exports = {
  FORMAT, HEADINGS, OFF_BY_DEFAULT, ALLOWED_HOSTS, LIBRARY_SCHEMA, MAX_PAGE, EMPTY_SETTINGS,
  parseCsv, cleanTrack, cleanRows, loadAliases, makeLibrary, checkLibrary, cleanSettings, applySetting, buildIndex, trackId, looseKey,
  checkWords, wordsSummary, baniIdOf, reciterFromUrl, titleShown,
};
