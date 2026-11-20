// Fills the Kirtan Pothi from the Library (npm run seed:pothi, backend/scripts/seed-pothi.js). Text only: Shabad ids
// and track ids. No audio is downloaded, stored or proxied. Zero dependencies; the Gurmukhi helpers are passed in.
//
// Where the Shabad for a track comes from, most certain first:
//   1. kirtan line timings deployed on the server (DATA_DIR/wordsync/<id>.json, kind "kirtan"): the kirtan sync aligned
//      the recording to the Shabad's lines. Graded A or B and deployable: confident, attached. Otherwise: needs review.
//   2. the kirtan batch's catalog on the owner's PC (C:\SGGS_Work\wordsync\kirtan\catalog.csv): the same results for
//      tracks not deployed yet. A or B and deployable yes: confident. C: needs review.
//   3. the track title against the first line and Rahao line of every Shabad in our SGGS line index (sggs-lines.json,
//      built from BaniDB), with the same sound keys and scoring as the dashboard's suggestions, but stricter. Title only:
//      always needs review, never attached on its own.
// The kirtan sync and the index cover Sri Guru Granth Sahib only, so these Shabads are tagged source G. No other source
// (Amrit Keertan, Dasam Bani, ...) is ever guessed; the owner sets it in the dashboard.
const P = require('./pothi');
const { checkKirtanLines, servable } = require('./kirtanlines');

const KIRTAN_HEADING = 'Kirtan and Shabads';
// Title matching for the seed: a best score of at least this (4 of 5, 5 of 6 words in order), on a line of at least
// LINE_MIN words, and at most MAX_TIES Shabads sharing the best score. Anything looser is left to the dashboard search.
const TITLE_MIN = 0.8;
const LINE_MIN = 3;
const MAX_TIES = 2;
const RAHAO = 'ਰਹਾਉ';

const shabadIdsIn = (s) => [...new Set(String(s || '').split(/[^0-9]+/).filter((x) => P.isShabadId(x)).map(Number))];

// "Shabad 3160, Ang 847: ਸਖੀ ਆਉ ... [BaniDB shabad 3160]" -> { ang: 847, first: 'ਸਖੀ ਆਉ ...' }
function parseBaniOrShabad(s) {
  const m = /^Shabad\s+\d+,\s*Ang\s+(\d+):\s*(.*?)\s*(?:\[BaniDB shabad \d+\])?\s*$/.exec(String(s || ''));
  return m ? { ang: Number(m[1]), first: m[2].trim() } : { ang: null, first: '' };
}

// lines: [[lineId, shabadId, ang, line, gurmukhi]] (sggs-lines.json). text: { roman(gur) -> roman words, isHeading(gur) }.
// Returns Map shabadId -> { ang, first, label, keys: [sound keys of the first line, of the Rahao line] }.
function shabadIndex(lines, text) {
  const by = new Map();
  for (const l of Array.isArray(lines) ? lines : []) {
    if (!Array.isArray(l) || !Number.isInteger(l[1]) || typeof l[4] !== 'string') continue;
    if (!by.has(l[1])) by.set(l[1], []);
    by.get(l[1]).push({ ang: l[2], gur: l[4] });
  }
  const out = new Map();
  for (const [id, ls] of by) {
    const sung = ls.filter((l) => !text.isHeading(l.gur));
    const words = (l) => text.roman(l.gur).split(/\s+/).filter(Boolean).length;
    const first = sung.find((l) => words(l) >= LINE_MIN) || sung[0];
    if (!first) continue;
    const rahao = sung.find((l) => l.gur.includes(RAHAO));
    const keys = [first, rahao].filter(Boolean).map((l) => P.romanWords(text.roman(l.gur))).filter((k) => k.length >= LINE_MIN);
    out.set(id, { ang: Number.isInteger(first.ang) ? first.ang : null, first: first.gur.trim(), label: text.roman(first.gur), keys });
  }
  return out;
}

// The Shabads whose first or Rahao line the title matches best, if the match is good and not ambiguous.
function titleMatches(title, index) {
  const tk = P.romanWords(title);
  if (tk.length < 2) return [];
  const have = new Set(tk);
  let best = 0, hits = [];
  for (const [id, s] of index) {
    let sc = 0;
    for (const k of s.keys) if (k.slice(0, 6).some((w) => have.has(w))) sc = Math.max(sc, P.titleScore(k, tk));
    if (sc < TITLE_MIN) continue;
    if (sc > best) { best = sc; hits = [id]; } else if (sc === best) hits.push(id);
  }
  return hits.length && hits.length <= MAX_TIES ? hits.map((id) => ({ id, score: best })) : [];
}

// tracks: library.json tracks. kirtanFiles: [{ id, raw }] from DATA_DIR/wordsync. catalog: catalog.csv rows.
// lines/text: the SGGS line index and the Gurmukhi helpers (both optional: without them there is no title matching).
// Returns { proposals (for pothi.mergeSeed), counts }.
function buildProposals({ tracks = [], kirtanFiles = [], catalog = [], lines = null, text = null } = {}) {
  const known = new Map(tracks.map((t) => [t.id, t]));
  const index = lines && text ? shabadIndex(lines, text) : new Map();
  const counts = { kirtanFiles: 0, catalog: 0, title: 0, confident: 0, review: 0, badFiles: 0 };
  const proposals = [];
  const sure = new Set(); // tracks with a confident sync result: no title guesses for them
  const done = new Set(); // tracks a deployed file already covered
  const add = ({ first, ang, ...p }) => {
    const info = index.get(p.shabadId) || {};
    proposals.push({ ...p, source: 'G', label: info.label || (text && first ? text.roman(first) : ''), first: info.first || first || '', ang: info.ang || ang || null });
    if (p.confident) counts.confident++; else counts.review++;
  };

  for (const f of kirtanFiles) {
    if (!known.has(f.id)) continue;
    let k; try { k = checkKirtanLines(f.raw, f.id); } catch { counts.badFiles++; continue; }
    const shabads = [...new Set(k.lines.map((l) => l.shabad).filter((x) => P.isShabadId(x)))];
    const ids = shabads.length ? shabads : shabadIdsIn(/\[BaniDB shabad (\d+)\]/.exec(k.bani_or_shabad)?.[1]);
    if (!ids.length) continue;
    const ok = servable(k);
    const meta = parseBaniOrShabad(k.bani_or_shabad);
    done.add(f.id); counts.kirtanFiles++;
    if (ok) sure.add(f.id);
    for (const id of ids) add({ shabadId: id, trackId: f.id, confident: ok, by: 'sync', grade: k.grade, how: 'kirtan sync', ...(id === ids[0] ? meta : {}) });
  }

  for (const r of catalog) {
    const id = String(r.id || '').trim();
    if (!known.has(id) || done.has(id) || r.status !== 'done') continue;
    const ids = shabadIdsIn(r.shabad);
    if (!ids.length) continue;
    const grade = ['A', 'B', 'C'].includes(r.grade) ? r.grade : undefined;
    const ok = (grade === 'A' || grade === 'B') && r.deployable === 'yes';
    counts.catalog++;
    if (ok) sure.add(id);
    for (const sh of ids) add({ shabadId: sh, trackId: id, confident: ok, by: 'sync', grade, how: String(r.found_by || 'kirtan sync').slice(0, 40) });
  }

  if (index.size) {
    for (const t of tracks) {
      if (t.heading !== KIRTAN_HEADING || sure.has(t.id)) continue;
      const hits = titleMatches(t.title, index);
      if (hits.length) counts.title++;
      for (const h of hits) add({ shabadId: h.id, trackId: t.id, confident: false, by: 'title', score: h.score, how: 'title' });
    }
  }
  return { proposals, counts };
}

module.exports = { KIRTAN_HEADING, TITLE_MIN, LINE_MIN, MAX_TIES, shabadIdsIn, parseBaniOrShabad, shabadIndex, titleMatches, buildProposals };
