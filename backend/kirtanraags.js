// Raag list for the Kirtan library (feat_kirtan_raag_list, off by default): works out the raga of Library kirtan
// tracks that the Kirtan library cannot place yet, as a list for the owner to check, and serves the rows he keeps.
// Zero dependencies. Used by backend/scripts/raag-list.js (on the owner's PC, where the data is) and by server.js.
//
// The raga always comes from the Shabad's place in Sri Guru Granth Sahib: the Ang of the Shabad's first line falls in
// one raga's Ang range (kirtanlibrary.ragaOfAng). Never from the tune, the ragi or a guess. Where the Shabad comes from,
// most certain first:
//   sync        the kirtan line timings (DATA_DIR/wordsync/<id>.json, or the kirtan batch's catalog.csv) aligned the
//               recording to the Shabad's lines. Grade A or B (deployable): high. Grade C: medium.
//   pothi       the owner attached the track to the Shabad in the Kirtan Pothi: high.
//   title-raag  the track's own title names exactly one of the 31 ragas (kirtanlibrary.ragaFromTitle): high.
//   first-line  the title holds the Shabad's first line or Rahao line (all its words in order, at least 4 words): high;
//               4 of 5 or 5 of 6 words in order: medium. Ties between Shabads count only when every tied Shabad is in
//               the same raga.
//   any-line    the title holds another line of the Shabad, all words in order, at least 5 words, and every Shabad
//               with that line is in one raga: medium.
// When two ways disagree on the raga the track is left out (counted as "disagree"). A Shabad outside the 31 raga
// sections (Angs 1-13, 1353 on) gives no raga (counted as "outside the raags"). Nothing else is guessed: the rest stay
// under "Raga not known yet".
//
// The list (CSV) has a Use column: yes for high, no for medium. The owner may change any row; only rows with Use = yes
// reach the app, and only for tracks the Kirtan library has not already placed (owner, Ang or title stay first).
const P = require('./pothi');
const K = require('./kirtanlibrary');

const FORMAT = 'sangat-saathi/kirtan-raags@1';
const LEVELS = ['high', 'medium'];
const FIRST_MIN = 0.8; // 4 of 5, 5 of 6 words in order
const FIRST_SURE_WORDS = 4; // a first or Rahao line of at least this many words, all in the title: high
const ANY_LINE_WORDS = 5; // another line: at least this many words, all in the title
const MAX_TIES = 6; // more Shabads than this sharing the best score: too common a line to tell
const RAHAO = 'ਰਹਾਉ';
const s = (v) => (v == null ? '' : String(v)).trim();
const isTrackId = (v) => /^[0-9a-f]{12}$/.test(s(v));

// The raga of a Shabad's Ang, or null. Ang 1353 holds the last Jaijavanti Shabad and the start of Salok Sehskritee, so
// an Ang alone cannot tell there: no raga (checked against the Shabad OS raag sections: every other Shabad's first Ang
// gives its own raga).
const ragaAt = (ang) => (Number(ang) === 1353 ? null : K.ragaOfAng(ang));

// lines: [[lineId, shabadId, ang, line, gurmukhi]] (the kirtan sync's sggs-lines.json, from BaniDB).
// text: { roman(gurmukhi) -> roman words, isHeading(gurmukhi) } (the kirtan sync's helpers).
// Returns { shabads: Map id -> { ang, first, raga, keys: [{ k, first }] }, words: Map soundKey -> Set of key refs }.
function buildIndex(lines, text) {
  const by = new Map();
  for (const l of Array.isArray(lines) ? lines : []) {
    if (!Array.isArray(l) || !Number.isInteger(l[1]) || typeof l[4] !== 'string') continue;
    if (!by.has(l[1])) by.set(l[1], []);
    by.get(l[1]).push({ ang: l[2], gur: l[4] });
  }
  const shabads = new Map();
  const refs = []; // { id, k, first }
  for (const [id, ls] of by) {
    const sung = ls.filter((l) => !text.isHeading(l.gur));
    const roman = sung.map((l) => ({ ...l, k: P.romanWords(text.roman(l.gur)) }));
    // The first sung line: not the Mool Mantar (ੴ), at least 3 words. A raga heading the helpers do not catch ("ਗਉੜੀ
    // ਗੁਆਰੇਰੀ ਸ੍ਰੀ ਕਬੀਰ ਜੀਉ ਕੇ ਚਉਪਦੇ") can come first, so the next line counts as a first line too.
    const body = roman.filter((l) => !l.gur.includes('ੴ'));
    const firsts = body.filter((l) => l.k.length >= 3).slice(0, 2);
    const first = firsts[0] || body[0] || roman[0];
    if (!first) continue;
    const ang = Number.isInteger(first.ang) ? first.ang : null;
    const raga = ang ? ragaAt(ang) : null;
    // The Rahao line, and the half before it when the Rahao pankti is split over two lines ("ਅਬ ਮੋਹਿ ਜਲਤ ਰਾਮ ਜਲੁ ਪਾਇਆ ॥"
    // then "ਰਾਮ ਉਦਕਿ ਤਨੁ ਜਲਤ ਬੁਝਾਇਆ ॥੧॥ ਰਹਾਉ ॥").
    const ri = roman.findIndex((l) => l.gur.includes(RAHAO));
    const lead = new Set(firsts.length ? firsts : [first]);
    if (ri >= 0) { lead.add(roman[ri]); if (ri > 0 && !/॥\s*[੦-੯]+\s*॥/.test(roman[ri - 1].gur)) lead.add(roman[ri - 1]); }
    const keys = roman.filter((l) => l.k.length >= 2).map((l) => ({ k: l.k, first: lead.has(l) }));
    shabads.set(id, { ang, first: first.gur.trim(), raga: raga ? raga.id : '' });
    for (const x of keys) refs.push({ id, k: x.k, first: x.first });
  }
  // Inverted index on each line's first two sound keys, so a title is scored only against lines it could match.
  const words = new Map();
  refs.forEach((r, i) => { for (const w of new Set(r.k.slice(0, 2))) { if (!words.has(w)) words.set(w, []); words.get(w).push(i); } });
  return { shabads, refs, words };
}

// The line match for one title: { raga, how, level, shabads: [ids], score } or a reason it gives none.
function titleLine(title, index) {
  const tk = P.romanWords(title);
  if (tk.length < 3) return null;
  const cand = new Set();
  for (const w of new Set(tk)) for (const i of index.words.get(w) || []) cand.add(i);
  let best = { first: 0, any: 0 }; const hits = { first: new Map(), any: new Map() };
  for (const i of cand) {
    const r = index.refs[i];
    const kind = r.first ? 'first' : 'any';
    let sc = P.titleScore(r.k, tk);
    // A title that is the start of a long first or Rahao line ("Sabh Jot Teri Jagjivana"): every title word (4 or
    // more) in order among the line's first 6. Counts as 4 of 5 (medium at most).
    if (r.first && sc < FIRST_MIN && tk.length >= 4 && inOrderShare(tk, r.k.slice(0, 6)) === 1) sc = FIRST_MIN;
    if (!sc) continue;
    // The matched words must sit together in the title (at most one stray word between them), or a title that only
    // shares common words ("Ab Mohey Jalat Ram Jal Paeya" and "Ab Mohi Ram Bharosau Paae") would count.
    if (strayWords(r.k.slice(0, r.first ? 6 : r.k.length), tk) > 1) continue;
    // Words of the whole line in order (titleScore looks at the first 6 only).
    const full = r.k.length <= 6 ? sc : inOrderShare(r.k, tk);
    // A first or Rahao line scores 1 (high) only when the title holds the whole line, not just its first 6 words.
    const key = kind === 'first' ? (sc === 1 && full < 1 ? 0.99 : sc) : full === 1 && r.k.length >= ANY_LINE_WORDS ? 1 : 0;
    if (!key) continue;
    if (key > best[kind]) { best[kind] = key; hits[kind] = new Map([[r.id, r.k.length]]); }
    else if (key === best[kind]) hits[kind].set(r.id, Math.max(hits[kind].get(r.id) || 0, r.k.length));
  }
  const pick = (kind, min) => {
    if (best[kind] < min || !hits[kind].size) return null;
    const ids = [...hits[kind].keys()];
    if (ids.length > MAX_TIES) return { reason: 'common' };
    const sh = ids.map((id) => index.shabads.get(id));
    const ragas = new Set(sh.map((x) => x.raga));
    if (ragas.size !== 1) return { reason: ragas.has('') ? 'outside' : 'ties' };
    const raga = [...ragas][0];
    if (!raga) return { reason: 'outside' };
    const longest = Math.max(...hits[kind].values());
    const level = kind === 'first' && best.first === 1 && longest >= FIRST_SURE_WORDS ? 'high' : 'medium';
    return { raga, how: kind === 'first' ? 'first-line' : 'any-line', level, shabads: ids.sort((a, b) => a - b), score: Math.round(best[kind] * 100) / 100 };
  };
  return pick('first', FIRST_MIN) || pick('any', 1);
}
// Title words skipped between the first and last line word found in order (greedy, left to right).
function strayWords(line, title) {
  let pos = -1, stray = 0, started = false;
  for (const w of line) {
    const at = title.indexOf(w, pos + 1);
    if (at < 0) continue;
    if (started) stray += at - pos - 1;
    started = true; pos = at;
  }
  return stray;
}
function inOrderShare(line, title) {
  const row = new Array(title.length + 1).fill(0);
  for (let i = 1; i <= line.length; i++) {
    let prev = 0;
    for (let j = 1; j <= title.length; j++) { const keep = row[j]; row[j] = line[i - 1] === title[j - 1] ? prev + 1 : Math.max(row[j], row[j - 1]); prev = keep; }
  }
  return row[title.length] / line.length;
}

// The Shabad ids in a timing file's text ("Shabad 3160, Ang 847: ... [BaniDB shabad 3160]": only the bracketed ids)
// or a catalog cell ("3160", "3160+3161", "3160|3161").
function shabadIdsIn(v) {
  const t = s(v);
  const tagged = [...t.matchAll(/\[BaniDB shabad (\d+)\]/g)].map((m) => m[1]);
  const parts = tagged.length ? tagged : /^[\d\s+|,;]+$/.test(t) ? t.split(/[^0-9]+/) : [];
  return [...new Set(parts.filter((x) => P.isShabadId(x)).map(Number))];
}

// tracks: library.json tracks. kirtanFiles: [{ id, shabads: [ids], grade, servable }] (from DATA_DIR/wordsync).
// catalog: catalog.csv rows ({ id, shabad, grade, deployable, status }). pothiLinks: pothi.json. lines/text: see
// buildIndex (optional; without them there is no title matching).
// Returns { rows, counts }: one row per Kirtan and Shabads track, with raga '' where none was found.
function buildList({ tracks = [], kirtanFiles = [], catalog = [], pothiLinks = null, lines = null, text = null } = {}) {
  const index = lines && text ? buildIndex(lines, text) : null;
  const angOf = (id) => (index && index.shabads.get(id) ? index.shabads.get(id).ang : null);
  // Only tracks the Kirtan library lists (a link to play or open); others never reach the app.
  const kirtan = tracks.filter((t) => t && t.heading === K.KIRTAN_HEADING && isTrackId(t.id) && s(t.url));
  const known = new Set(kirtan.map((t) => t.id));
  const ev = new Map(kirtan.map((t) => [t.id, []]));
  const fromShabads = (id, shabads, how, level, angHint) => {
    const angs = shabads.map((sh) => angOf(sh)).filter(Boolean);
    if (!angs.length && angHint) angs.push(angHint);
    if (!angs.length) return;
    const ragas = new Set(angs.map((a) => (ragaAt(a) || {}).id || ''));
    if (ragas.size !== 1) { ev.get(id).push({ raga: '', how, level, reason: ragas.has('') ? 'outside' : 'ties', shabads }); return; }
    const raga = [...ragas][0];
    ev.get(id).push({ raga, how, level, shabads, ang: Math.min(...angs), reason: raga ? '' : 'outside' });
  };

  // 1. Kirtan timings deployed on the server.
  const synced = new Set();
  for (const f of kirtanFiles) {
    if (!f || !known.has(f.id) || !Array.isArray(f.shabads) || !f.shabads.length) continue;
    synced.add(f.id);
    fromShabads(f.id, f.shabads, `sync ${f.grade || ''}`.trim(), f.servable ? 'high' : 'medium', f.ang);
  }
  // 2. The kirtan batch's catalog (tracks not deployed yet).
  for (const r of Array.isArray(catalog) ? catalog : []) {
    const id = s(r.id);
    if (!known.has(id) || synced.has(id) || s(r.status) !== 'done') continue;
    const ids = shabadIdsIn(r.shabad);
    if (!ids.length) continue;
    const grade = ['A', 'B', 'C'].includes(s(r.grade)) ? s(r.grade) : '';
    fromShabads(id, ids, `sync ${grade}`.trim(), (grade === 'A' || grade === 'B') && s(r.deployable) === 'yes' ? 'high' : 'medium');
  }
  // 3. The Kirtan Pothi: tracks the owner attached to a Shabad (Sri Guru Granth Sahib only).
  const sh = pothiLinks && pothiLinks.shabads && typeof pothiLinks.shabads === 'object' ? pothiLinks.shabads : {};
  for (const [sid, e] of Object.entries(sh)) {
    if (!e || e.source !== 'G' || !Number.isInteger(e.ang) || !Array.isArray(e.tracks)) continue;
    for (const t of e.tracks) if (known.has(t)) fromShabads(t, [Number(sid)], 'pothi', 'high', e.ang);
  }
  // 4 and 5. The title.
  for (const t of kirtan) {
    const byName = K.ragaFromTitle(t.title) || (/raa?g/i.test(s(t.title)) ? null : K.ragaFromTitle(t.album));
    if (byName) ev.get(t.id).push({ raga: byName.id, how: 'title-raag', level: 'high', shabads: [] });
    const m = index ? titleLine(t.title, index) : null;
    if (m && m.raga) ev.get(t.id).push({ raga: m.raga, how: m.how, level: m.level, shabads: m.shabads, score: m.score, ang: angOf(m.shabads[0]) });
    else if (m && m.reason) ev.get(t.id).push({ raga: '', how: 'title', level: 'medium', reason: m.reason, shabads: [] });
  }

  const placedNow = new Map(K.buildEntries({ tracks: kirtan, pothiLinks }).filter((e) => e.raga).map((e) => [e.trackId, e.via]));
  const counts = { tracks: kirtan.length, high: 0, medium: 0, disagree: 0, outside: 0, common: 0, none: 0, already: 0, newHigh: 0, newMedium: 0, by: {} };
  const rows = kirtan.map((t) => {
    const list = ev.get(t.id);
    const withRaga = list.filter((e) => e.raga);
    const ragas = new Set(withRaga.map((e) => e.raga));
    const already = placedNow.get(t.id) || '';
    // A non-title way that found Shabads in two raags, or outside the raags, while another way names a raga: disagree.
    const doubt = withRaga.length && list.some((e) => !e.raga && e.how !== 'title' && (e.reason === 'ties' || e.reason === 'outside'));
    const base = { trackId: t.id, title: s(t.title), artist: s(t.artist), album: s(t.album), already: already || '' };
    if (ragas.size > 1 || doubt) {
      counts.disagree++;
      return { ...base, raga: '', level: '', how: withRaga.map((e) => `${e.how}:${e.raga}`).join(' '), shabads: shabadList(withRaga), ang: '', use: 'no', note: 'ways disagree' };
    }
    if (!ragas.size) {
      const why = list.find((e) => e.reason);
      if (why && why.reason === 'outside') counts.outside++; else if (why && why.reason === 'common') counts.common++; else counts.none++;
      return { ...base, raga: '', level: '', how: why ? why.how : '', shabads: shabadList(list), ang: '', use: 'no', note: why ? NOTES[why.reason] || '' : 'no match' };
    }
    const raga = [...ragas][0];
    const lvl = withRaga.some((e) => e.level === 'high') ? 'high' : 'medium';
    counts[lvl]++;
    if (already) counts.already++; else counts[lvl === 'high' ? 'newHigh' : 'newMedium']++;
    for (const e of withRaga) counts.by[e.how] = (counts.by[e.how] || 0) + 1;
    const r = K.RAGAS.find((x) => x.id === raga);
    const angs = withRaga.map((e) => e.ang).filter(Boolean);
    return { ...base, raga, ragaName: r.en, level: lvl, how: [...new Set(withRaga.map((e) => e.how))].join(' + '), shabads: shabadList(withRaga),
      ang: angs.length ? Math.min(...angs) : '', use: lvl === 'high' ? 'yes' : 'no', note: withRaga.length > 1 ? `${withRaga.length} ways agree` : '' };
  });
  return { rows, counts };
}
const NOTES = { outside: 'Shabad is outside the 31 raag sections', ties: 'matching Shabads are in different raags', common: 'line too common to tell' };
const shabadList = (list) => [...new Set(list.flatMap((e) => e.shabads || []))].slice(0, 8).join('|');

// ---------- the list as CSV, and the file the server reads ----------
const COLUMNS = ['use', 'trackId', 'raga', 'ragaName', 'level', 'how', 'shabads', 'ang', 'title', 'artist', 'album', 'already', 'note'];
const csvCell = (v) => { const x = s(v); return /[",\n\r]/.test(x) || /^[=+\-@]/.test(x) ? `"${(/^[=+\-@]/.test(x) ? "'" : '') + x.replace(/"/g, '""')}"` : x; };
// Track ids go out as "t-<id>" so a spreadsheet keeps them as text (Excel turns "004512873390" into a number).
const ID_MARK = 't-';
const toCsv = (rows) => '\ufeff' + [COLUMNS.join(','), ...rows.map((r) => COLUMNS.map((c) => csvCell(c === 'trackId' && r[c] ? ID_MARK + r[c] : r[c])).join(','))].join('\r\n') + '\r\n';

// The file the server reads (DATA_DIR/kirtan-raags.json): only rows with Use = yes and one of the 31 ragas.
// rows: list rows, or rows read back from the owner's edited CSV (any case, extra columns ignored).
// rejected: rows with Use = yes that could not be used (a damaged track id, a raga outside the 31).
function toFile(rows, { madeOn = new Date().toISOString() } = {}) {
  const tracks = {};
  let rejected = 0;
  for (const raw of Array.isArray(rows) ? rows : []) {
    const r = Object.fromEntries(Object.entries(raw || {}).map(([k, v]) => [s(k).toLowerCase(), v]));
    const use = s(r.use).toLowerCase();
    if (use !== 'yes') continue;
    const id = s(r.trackid).replace(/^'/, '').replace(new RegExp(`^${ID_MARK}`), '').toLowerCase();
    const raga = K.ragaByName(s(r.raga));
    if (!isTrackId(id) || !raga) { rejected++; continue; }
    const level = LEVELS.includes(s(r.level).toLowerCase()) ? s(r.level).toLowerCase() : 'medium';
    tracks[id] = { raga: raga.id, level, how: s(r.how).slice(0, 60) };
  }
  return { format: FORMAT, madeOn, count: Object.keys(tracks).length, rejected, tracks };
}

// The server side: read DATA_DIR/kirtan-raags.json, keep only well-formed rows. Returns Map trackId -> { raga, level, how }.
function cleanFile(j) {
  const out = new Map();
  if (!j || j.format !== FORMAT || !j.tracks || typeof j.tracks !== 'object') return out;
  for (const [id, r] of Object.entries(j.tracks)) {
    const raga = r && K.ragaByName(r.raga);
    if (isTrackId(id) && raga) out.set(id, { raga: raga.id, level: LEVELS.includes(r.level) ? r.level : 'medium', how: s(r.how).slice(0, 60) });
  }
  return out;
}

// Gives the list's raga to Library entries the Kirtan library has not placed (via ''). Entries placed by the owner, an
// Ang or the title keep theirs. via 'list' marks the rest. Returns new entries.
function applyList(entries, list) {
  if (!(list instanceof Map) || !list.size) return entries;
  return (entries || []).map((e) => {
    if (e.from !== 'library' || e.raga || !e.trackId) return e;
    const r = list.get(e.trackId);
    return r ? { ...e, raga: r.raga, via: 'list' } : e;
  });
}

// A recording whose own line timings are served (graded A or B, backend/kirtanlines.js) names the lines of Sri Guru Granth
// Sahib it sings, each with its Ang: the data itself links it to its Ang, so its raga is known (critique H15). Every sung
// line must fall in one raga; two Shabads from two ragas, or a line outside the ragas, give none.
function angOfLines(kirtan) {
  const sung = (kirtan && Array.isArray(kirtan.sequence) ? kirtan.sequence : []).map((o) => o && o.ang);
  if (!sung.length || sung.some((a) => !Number.isInteger(a))) return null;
  const ragas = new Set(sung.map((a) => { const r = ragaAt(a); return r ? r.id : ''; }));
  if (ragas.size !== 1 || ragas.has('')) return null;
  const shabads = new Set((kirtan.lines || []).map((l) => l && l.shabad).filter((x) => Number.isInteger(x)));
  return { raga: [...ragas][0], ang: Math.min(...sung), shabadId: shabads.size === 1 ? [...shabads][0] : null };
}
// linesOf(id): the served timings of a Library track or of one of our own copies, or null. Only entries with no raga yet are filled; an owner's choice, the Kirtan
// Pothi and the title stay first. Marked via "ang", like the Pothi's.
function applyTimings(entries, linesOf) {
  return (entries || []).map((e) => {
    const id = e.from === 'library' ? e.trackId : e.from === 'local' ? e.local : '';
    if (e.raga || !id) return e;
    const a = angOfLines(linesOf(id));
    return a ? { ...e, raga: a.raga, via: 'ang', ang: e.ang || a.ang, shabadId: e.shabadId || a.shabadId } : e;
  });
}

module.exports = { angOfLines, applyTimings, FORMAT, COLUMNS, FIRST_MIN, ANY_LINE_WORDS, MAX_TIES, buildIndex, titleLine, buildList, shabadIdsIn, toCsv, toFile, cleanFile, applyList };
