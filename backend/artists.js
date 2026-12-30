// Who sang or read each Library track (artist) and whose bani it is (author). Zero dependencies; used by library.js
// and server.js. See docs/ARTISTS.md.
//
// The import keeps SikhLive.com's own listing name in track.artist. That name is often an album ("Anand Kaaraj"),
// a category ("Path Sahib") or "Various", so the app is shown a checked artist instead, worked out in this order:
//   1. a name set in the dashboard (DATA_DIR/library-credits.json). An empty name there means "not known".
//   2. the listing name, when it is a person's name (Singh, Kaur, Bhai, Giani, Ragi, Jatha ...).
//   3. a name the recording itself states, only when it is certain:
//        the file name "01 - Harjinder Singh - Title.mp3", when that name is also an artist in the library or a folder in the link;
//        the file name "01 - Title - Bhai Joginder Singh.mp3" in the folder "Joginder Singh Riar";
//        a name after the last dash in the title ("Shabad - Harjinder Singh"), when it is an artist in the library
//          and the listing names nobody ("Various");
//        a "Bhai Sahib ... Singh Ji" prefix in the title;
//        the folder after ".../artist/<letter>/" in the link ("artist/d/daler mehndi/").
//   4. the listing name when it is not a placeholder, as SikhLive.com lists it.
//   5. nothing: the app says "Unknown artist" and still shows the track.
// Every filled value carries a source note. Nothing is guessed: no rule merges two spellings or invents a name.
// Author is set only in the dashboard and must be one of the writers of Guru Granth Sahib below.
const FORMAT = 'sangat-saathi-library-credits';
const UNKNOWN_ID = 'unknown-artist';
const SOURCES = {
  dashboard: 'Set in the dashboard',
  listing: 'SikhLive.com listing',
  file: 'File name on SikhLive.com',
  title: 'Track title',
  link: 'Folder in the SikhLive.com link',
};
const LIMIT = { name: 120, note: 200, entries: 50000, bulkLines: 5000 };

const key = (s) => String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]/g, '');
const squash = (s) => String(s == null ? '' : s).replace(/[\xA0\s]+/g, ' ').trim();
const fieldError = (field, msg) => Object.assign(new Error(msg), { field });
const isTrackId = (v) => /^[0-9a-f]{12}$/.test(String(v));

// Listing names that say nothing about who is singing.
const PLACEHOLDERS = new Set(['', 'various', 'variousartists', 'artist', 'artists', 'unknown', 'unknownartist', 'na', 'none', 'part',
  'pathsahib', 'paathsahib', 'path', 'paath', 'nitnem', 'nitnam', 'gurbani', 'kirtan', 'keertan', 'katha', 'dhadi', 'shabad', 'shabads']);
const isPlaceholder = (name) => PLACEHOLDERS.has(key(name));
// Words that only appear in the name of a person or a jatha.
const PERSON = /\b(singh|kaur|bhai|bibi|giani|gyani|gaini|sant|ragi|raagi|ragis|raagis|rababi|jatha|khalsa|prof|professor|dhadi|kavishr|kavishar|kavishri|kavisher|council|group)\b/i;
const looksLikePerson = (name) => PERSON.test(String(name || ''));

// Writers of Guru Granth Sahib: the six Gurus, the fifteen Bhagats, the eleven Bhatts and the four Gursikhs.
const SGGS_WRITERS = [
  'Guru Nanak Dev Ji', 'Guru Angad Dev Ji', 'Guru Amar Das Ji', 'Guru Ram Das Ji', 'Guru Arjan Dev Ji', 'Guru Tegh Bahadur Ji',
  'Bhagat Kabir Ji', 'Bhagat Namdev Ji', 'Bhagat Ravidas Ji', 'Bhagat Trilochan Ji', 'Baba Sheikh Farid Ji', 'Bhagat Beni Ji', 'Bhagat Dhanna Ji',
  'Bhagat Jaidev Ji', 'Bhagat Bhikhan Ji', 'Bhagat Parmanand Ji', 'Bhagat Pipa Ji', 'Bhagat Ramanand Ji', 'Bhagat Sadhna Ji', 'Bhagat Sain Ji', 'Bhagat Surdas Ji',
  'Bhatt Kalshar', 'Bhatt Jalap', 'Bhatt Kirat', 'Bhatt Bhikha', 'Bhatt Salh', 'Bhatt Bhalh', 'Bhatt Nalh', 'Bhatt Gayand', 'Bhatt Mathura', 'Bhatt Balh', 'Bhatt Harbans',
  'Baba Sundar Ji', 'Bhai Mardana Ji', 'Bhai Satta Ji and Bhai Balwand Ji',
];
const WRITER_BY_KEY = new Map(SGGS_WRITERS.map((w) => [key(w), w]));

const decode = (p) => { try { return decodeURIComponent(p); } catch { return p; } };
const linkParts = (url) => { try { return new URL(url).pathname.split('/').filter(Boolean).map(decode); } catch { return []; } };
const stripSite = (s) => squash(String(s).replace(/[[(]?\s*(?:www\.)?sikhlive\.com\s*[\])]?/gi, ' ')).replace(/[\s\-_]+$/, '');

// "01 - Harjinder Singh - Dhan Guru - SikhLive.Com.mp3" -> "Harjinder Singh". Only the "number - name - title" shape.
function fileArtist(url) {
  const file = linkParts(url).pop() || '';
  const m = /^\d{1,3}\s*-\s*([^-]+?)\s+-\s+\S/.exec(stripSite(file.replace(/\.[a-z0-9]{2,4}$/i, '')));
  return m ? squash(m[1]) : '';
}
// "Kirtan/Joginder Singh Riar/Gur ka Darshan/01 - Gur Ka Darshan - Bhai Joginder Singh.mp3" -> "Joginder Singh Riar": the name comes
// last in the file, and the folder says the same person's name.
function folderArtist(url) {
  const parts = linkParts(url), file = stripSite((parts.pop() || '').replace(/\.[a-z0-9]{2,4}$/i, ''));
  const m = /^\d{1,3}\s*-\s*\S.*?\s+-\s+([^-]+)$/.exec(file);
  const who = m && /\b(?:singh|kaur)\b/i.test(m[1]) ? key(m[1].replace(/^\s*bhai\s+/i, '')) : '';
  return (who.length > 5 && parts.find((p) => /\b(?:singh|kaur)\b/i.test(p) && key(p).startsWith(who))) || '';
}
// "Dharmik song/artist/d/daler mehndi/Album/01.mp3" -> "daler mehndi".
function linkArtist(url) {
  const parts = linkParts(url);
  for (let i = 1; i + 2 < parts.length; i++) {
    if (key(parts[i - 1]) === 'artist' && /^[A-Za-z]$/.test(parts[i]) && /[A-Za-z]{3}/.test(parts[i + 1])) return squash(parts[i + 1]);
  }
  return '';
}
// A name after the last dash ("Gursikh Jogi - Harnam Singh (Sri Nagar Wale)") or a "Bhai Sahib ... Singh Ji" prefix.
function titleArtist(title) {
  const s = squash(title);
  const bs = /^Bhai Sahib\s+((?:Bhai\s+)?(?:[A-Z][a-z]+\s+){1,3}(?:Singh|Kaur)(?:\s+Ji|\s+Jee)?)\b/.exec(s);
  if (bs) return { name: bs[1], prefix: true };
  const m = /\s-\s([^-]+)$/.exec(s);
  return m ? { name: squash(m[1]), prefix: false } : null;
}

// The names the library already uses for people, by loose key, so a stated name is shown with the library's spelling.
function knownArtists(tracks) {
  const known = new Map();
  for (const t of tracks) if (looksLikePerson(t.artist) && !isPlaceholder(t.artist) && !known.has(key(t.artist))) known.set(key(t.artist), t.artist);
  return known;
}

// The artist the app shows for one stored track, without dashboard edits: { artist, source } (artist '' when not known).
// tidy capitalises a raw folder or file name the way the import does (library.js tidyArtist).
function autoArtist(t, known, tidy = (s) => s) {
  const listed = squash(t.artist);
  if (listed && !isPlaceholder(listed) && looksLikePerson(listed)) return { artist: listed, source: SOURCES.listing };
  const fromFile = fileArtist(t.url);
  if (fromFile && looksLikePerson(fromFile)) {
    const k = key(fromFile);
    if (known.has(k)) return { artist: known.get(k), source: SOURCES.file };
    if (linkParts(t.url).slice(0, -1).some((p) => key(p) === k)) return { artist: tidy(fromFile), source: SOURCES.file };
  }
  const fromFolder = isPlaceholder(listed) ? folderArtist(t.url) : '';
  if (fromFolder) return { artist: known.get(key(fromFolder)) || tidy(squash(fromFolder)), source: SOURCES.file };
  // A name after a dash can be the original singer of a remix ("Khande Di Dhar - Kuldeep Manak" on Lil Sikhsta's
  // album), so it fills only a placeholder listing. The "Bhai Sahib" prefix always names the one singing.
  const fromTitle = titleArtist(t.title);
  if (fromTitle && looksLikePerson(fromTitle.name) && (fromTitle.prefix || isPlaceholder(listed))) {
    const k = key(fromTitle.name);
    if (known.has(k)) return { artist: known.get(k), source: SOURCES.title };
    if (fromTitle.prefix) return { artist: tidy(fromTitle.name), source: SOURCES.title };
  }
  const fromLink = linkArtist(t.url);
  if (fromLink) return { artist: known.get(key(fromLink)) || tidy(fromLink), source: SOURCES.link };
  if (listed && !isPlaceholder(listed)) return { artist: listed, source: SOURCES.listing };
  return { artist: '', source: '' };
}

// ---------- the dashboard's edits: DATA_DIR/library-credits.json ----------
//   { format, tracks: { "<track id>": { artist?, artistGurmukhi?, author?, note? } } }
// A key that is present wins over the automatic value; artist "" marks a track's artist as not known.
const ROMAN = /^[A-Za-z0-9 .,'&()/-]*$/;
const GURMUKHI = /^[਀-੿\s.,()'-]*$/;
function checkName(v, field = 'artist') {
  const s = squash(v);
  if (s.length > LIMIT.name) throw fieldError(field, `Artist must be at most ${LIMIT.name} characters`);
  if (!ROMAN.test(s)) throw fieldError(field, 'Artist must be in plain English letters (put the Gurmukhi spelling in its own field)');
  return s;
}
function checkGurmukhi(v) {
  const s = squash(v);
  if (s.length > LIMIT.name) throw fieldError('artistGurmukhi', `Gurmukhi spelling must be at most ${LIMIT.name} characters`);
  if (s && (!GURMUKHI.test(s) || !/[ਅ-ਹਖ਼-ਫ਼]/.test(s))) throw fieldError('artistGurmukhi', 'Gurmukhi spelling must be in Gurmukhi letters');
  return s;
}
function checkAuthor(v) {
  const s = squash(v);
  if (!s) return '';
  const w = WRITER_BY_KEY.get(key(s));
  if (!w) throw fieldError('author', 'Author must be a writer of Guru Granth Sahib, as BaniDB names them (e.g. Guru Arjan Dev Ji)');
  return w;
}
function checkNote(v) {
  const s = squash(v);
  if (s.length > LIMIT.note) throw fieldError('note', `Note must be at most ${LIMIT.note} characters`);
  return s;
}
const CHECKS = { artist: checkName, artistGurmukhi: checkGurmukhi, author: checkAuthor, note: checkNote };

// strict: throw on the first bad entry (import). Otherwise bad entries are dropped (reading the stored file).
function cleanCredits(input, { strict = false } = {}) {
  const src = input && typeof input === 'object' && input.tracks && typeof input.tracks === 'object' && !Array.isArray(input.tracks) ? input.tracks : {};
  if (strict && input != null && (typeof input !== 'object' || (input.format && input.format !== FORMAT))) throw new Error('Not a Sangat Saathi library credits block');
  const tracks = {};
  for (const [id, v] of Object.entries(src).slice(0, LIMIT.entries)) {
    try {
      if (!isTrackId(id)) throw fieldError('id', `"${String(id).slice(0, 20)}" is not a track id`);
      if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('Expected an object');
      const e = {};
      for (const [k, check] of Object.entries(CHECKS)) if (typeof v[k] === 'string') e[k] = check(v[k]);
      for (const k of ['artistGurmukhi', 'author', 'note']) if (e[k] === '') delete e[k];
      if (Object.keys(e).length) tracks[id] = e;
    } catch (err) {
      if (strict) throw new Error(`Library credits, track ${String(id).slice(0, 20)}: ${err.message}`);
    }
  }
  return { format: FORMAT, tracks };
}

// One dashboard edit. A field left out is unchanged; null removes the edit (back to the automatic value).
// artist "" is kept: it marks the artist as not known.
function setCredit(credits, change = {}) {
  const out = cleanCredits(credits);
  const id = String(change.id || '').trim();
  if (!isTrackId(id)) throw fieldError('id', 'id must be a track id');
  const e = { ...(out.tracks[id] || {}) };
  for (const [k, check] of Object.entries(CHECKS)) {
    if (!(k in change)) continue;
    const v = change[k];
    if (v === null) { delete e[k]; continue; }
    if (typeof v !== 'string') throw fieldError(k, `${k} must be text or null`);
    const s = check(v);
    if (s || k === 'artist') e[k] = s; else delete e[k];
  }
  if (Object.keys(e).length) out.tracks[id] = e; else delete out.tracks[id];
  return out;
}

// Bulk edit, pasted one track per line:  <track id> | Artist name | ਗੁਰਮੁਖੀ (optional)
// A tab works instead of "|", and a comma right after the id. Lines starting with #, blank lines and lines with no
// artist after the id are skipped.
// Every line is checked first; if any line is wrong nothing is changed and every problem is listed.
function parseBulk(text, knownIds) {
  const lines = String(text || '').split(/\r?\n/);
  if (lines.length > LIMIT.bulkLines) throw fieldError('text', `At most ${LIMIT.bulkLines} lines at a time`);
  const changes = [], errors = [], seen = new Set();
  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const m = /^([0-9a-f]{12})\s*[\t|,]\s*(.*)$/i.exec(line);
    if (!m) return errors.push({ line: i + 1, reason: 'Start the line with a 12-character track id, then | and the artist' });
    const id = m[1].toLowerCase();
    if (knownIds && !knownIds.has(id)) return errors.push({ line: i + 1, reason: `No track with id ${id}` });
    if (seen.has(id)) return errors.push({ line: i + 1, reason: `Track ${id} is listed twice` });
    const [artist = '', gurmukhi] = m[2].split(/\t|\|/).map((s) => s.trim());
    // "<id> |" with nothing after it is a gap still to fill (the dashboard's list starts that way): skipped.
    if (!artist) { if (gurmukhi) errors.push({ line: i + 1, reason: 'A Gurmukhi spelling needs the name in English letters before it' }); return; }
    try {
      const c = { id, artist: checkName(artist) };
      if (gurmukhi !== undefined && gurmukhi !== '') c.artistGurmukhi = checkGurmukhi(gurmukhi);
      seen.add(id); changes.push(c);
    } catch (e) { errors.push({ line: i + 1, reason: e.message }); }
  });
  return { changes, errors };
}
function applyBulk(credits, changes) {
  return changes.reduce((acc, c) => setCredit(acc, c), cleanCredits(credits));
}

// Shown values for every stored track, in the same order: { artist, artistGurmukhi, artistSource, author, edited }.
function resolveAll(tracks, credits, { tidy } = {}) {
  const known = knownArtists(tracks);
  const edits = cleanCredits(credits).tracks;
  return tracks.map((t) => {
    const e = edits[t.id] || {};
    const auto = autoArtist(t, known, tidy);
    const set = typeof e.artist === 'string';
    const artist = set ? e.artist : auto.artist;
    return {
      artist,
      artistGurmukhi: artist ? e.artistGurmukhi || '' : '',
      artistSource: set ? (e.artist ? (e.note ? `${SOURCES.dashboard}: ${e.note}` : SOURCES.dashboard) : '') : auto.source,
      author: e.author || '',
      edited: !!Object.keys(e).length,
    };
  });
}

// Counts for the dashboard and the PR: with and without an artist, and by where the artist came from.
function summary(rows) {
  const bySource = {};
  let withArtist = 0, authors = 0;
  for (const r of rows) {
    if (r.artist) { withArtist++; const s = r.artistSource.startsWith(SOURCES.dashboard) ? SOURCES.dashboard : r.artistSource; bySource[s] = (bySource[s] || 0) + 1; }
    if (r.author) authors++;
  }
  return { total: rows.length, withArtist, withoutArtist: rows.length - withArtist, bySource, authors };
}

module.exports = {
  FORMAT, UNKNOWN_ID, SOURCES, SGGS_WRITERS, LIMIT,
  isPlaceholder, looksLikePerson, fileArtist, folderArtist, linkArtist, titleArtist, knownArtists, autoArtist,
  cleanCredits, setCredit, parseBulk, applyBulk, resolveAll, summary, checkName,
};
