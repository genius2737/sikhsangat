// Kirtan Pothi (feat_pothi): which Library tracks go with which Shabad, and suggested tracks found from their titles.
// Only text is kept here (DATA_DIR/pothi.json: Shabad ids and track ids). The Gurbani itself comes from BaniDB on the
// phone, and the audio is streamed by the phone from the track's own link, exactly as the Library does. Zero dependencies.
//   { format: 'sangat-saathi-pothi', shabads: { "<BaniDB shabad id>": { label: 'roman first line', tracks: ['<track id>', ...],
//     source, first, ang, suggested, rejected, offered, owner } } }   (the fields are explained at cleanEntry below)
const fs = require('fs');
const path = require('path');

const FORMAT = 'sangat-saathi-pothi';
const MAX_SHABADS = 20000;
const MAX_TRACKS = 20; // attached to one Shabad
const MAX_LINES = 4; // lines the phone may send to look for suggestions (first line, Rahao line, ...)
const SUGGEST_LIMIT = 8;
// A title needs this share of a line's first words, in order, and at least MIN_WORDS of them, to be suggested.
const MIN_SCORE = 0.5;
const MIN_WORDS = 2;
const LINE_WORDS = 6;

const isShabadId = (v) => /^[1-9]\d{0,5}$/.test(String(v));
const isTrackId = (v) => /^[0-9a-f]{12}$/.test(String(v));
const fieldError = (field, msg) => Object.assign(new Error(msg), { field });

// ---------- where a Shabad comes from ----------
// BaniDB source codes. Dasam Bani is its own source and is never shown as Guru Granth Sahib. A Shabad's source is set
// only from what is known: the kirtan sync and the title matching search the Guru Granth Sahib index (G); the owner can
// set any other source in the dashboard. Amrit Keertan (A) is the Amrit Kirtan collection.
const SOURCES = {
  G: 'Sri Guru Granth Sahib', A: 'Amrit Keertan', D: 'Dasam Bani', B: 'Bhai Gurdas Ji Vaaran', S: 'Bhai Gurdas Singh Ji Vaaran',
  N: 'Bhai Nand Lal Ji', R: 'Rehitnamas and Panthic writings',
};
const isSource = (v) => typeof v === 'string' && Object.prototype.hasOwnProperty.call(SOURCES, v);

// ---------- the stored links ----------
// One Shabad: { label, source, first, ang, tracks, suggested, rejected, offered, owner }
//   tracks     attached tracks, in the order the app offers them. Only these are ever given to the app.
//   suggested  [{ id, by: 'sync' | 'title', score, grade, how }] found by the seed (npm run seed:pothi), waiting for the
//              owner to accept or reject in the dashboard. Never shown in the app.
//   rejected   track ids the owner rejected for this Shabad: never suggested again (also not by title in the app).
//   offered    every track id the seed ever put here, so a run never brings back one the owner removed.
//   owner      true once the owner saved, accepted or rejected anything for this Shabad. The seed then only adds
//              suggestions: it never attaches, relabels or retags. Rows from before the seed existed were all made in
//              the dashboard, so a row without the field counts as the owner's.
//   first, ang the Gurmukhi first line and its Ang, for the app's list (from the kirtan sync's BaniDB lines).
const MAX_SUGGESTED = 20;
const MAX_OFFERED = 200;
const ids = (v, max) => [...new Set((Array.isArray(v) ? v : []).filter(isTrackId))].slice(0, max);
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
function cleanSuggestion(s) {
  if (!s || typeof s !== 'object' || !isTrackId(s.id)) return null;
  const out = { id: s.id, by: s.by === 'sync' ? 'sync' : 'title' };
  if (typeof s.score === 'number' && Number.isFinite(s.score)) out.score = Math.max(0, Math.min(1, Math.round(s.score * 100) / 100));
  if (['A', 'B', 'C'].includes(s.grade)) out.grade = s.grade;
  const how = text(s.how, 40); if (how) out.how = how;
  return out;
}
function cleanEntry(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const tracks = ids(v.tracks, MAX_TRACKS);
  const rejected = ids(v.rejected, MAX_OFFERED).filter((t) => !tracks.includes(t));
  const seen = new Set([...tracks, ...rejected]);
  const suggested = [];
  for (const s of Array.isArray(v.suggested) ? v.suggested : []) {
    const c = cleanSuggestion(s);
    if (c && !seen.has(c.id) && suggested.length < MAX_SUGGESTED) { seen.add(c.id); suggested.push(c); }
  }
  const offered = ids(v.offered, MAX_OFFERED);
  // A Shabad with nothing attached or waiting is kept only to remember what the seed offered (so it is not offered again).
  if (!tracks.length && !suggested.length && !rejected.length && !offered.length) return null;
  const out = { label: text(v.label, 300), source: isSource(v.source) ? v.source : '', first: text(v.first, 500), ang: Number.isInteger(v.ang) && v.ang > 0 && v.ang < 10000 ? v.ang : null,
    tracks, suggested, rejected, offered, owner: v.owner === undefined ? true : v.owner === true };
  return out;
}
function cleanLinks(input) {
  const src = input && typeof input === 'object' && input.shabads && typeof input.shabads === 'object' && !Array.isArray(input.shabads) ? input.shabads : {};
  const shabads = {};
  for (const [id, v] of Object.entries(src).slice(0, MAX_SHABADS)) {
    if (!isShabadId(id)) continue;
    const e = cleanEntry(v);
    if (e) shabads[id] = e;
  }
  return { format: FORMAT, shabads };
}
const blank = () => ({ label: '', source: '', first: '', ang: null, tracks: [], suggested: [], rejected: [], offered: [], owner: false });
// A Shabad worth listing: something attached or waiting for review.
const listed = (e) => e.tracks.length > 0 || e.suggested.length > 0;
function putEntry(out, id, e) { const c = cleanEntry(e); if (c) out.shabads[id] = c; else delete out.shabads[id]; return out; }
const checkId = (shabadId) => {
  const id = String(shabadId ?? '').trim();
  if (!isShabadId(id)) throw fieldError('shabadId', 'Shabad id must be a BaniDB shabad number, e.g. 1233');
  return id;
};

// One dashboard change: the tracks for one Shabad, in the order the phone offers them. An empty list removes the
// attached tracks (suggestions still waiting stay). source: a BaniDB source code, or '' for not set; left out, it is kept.
function setLink(links, { shabadId, label = '', tracks, source } = {}) {
  const out = cleanLinks(links);
  const id = checkId(shabadId);
  if (!Array.isArray(tracks)) throw fieldError('tracks', 'tracks must be a list of track ids');
  if (tracks.length > MAX_TRACKS) throw fieldError('tracks', `At most ${MAX_TRACKS} tracks per Shabad`);
  const bad = tracks.find((t) => !isTrackId(t));
  if (bad !== undefined) throw fieldError('tracks', `"${String(bad).slice(0, 40)}" is not a track id`);
  if (typeof label !== 'string' || label.length > 300) throw fieldError('label', 'Label must be text up to 300 characters');
  if (source !== undefined && source !== '' && !isSource(source)) throw fieldError('source', `Source must be one of ${Object.keys(SOURCES).join(', ')}`);
  const list = [...new Set(tracks)];
  const e = out.shabads[id] || blank();
  return putEntry(out, id, { ...e, label: label.trim(), source: source === undefined ? e.source : source, tracks: list,
    suggested: e.suggested.filter((s) => !list.includes(s.id)), rejected: e.rejected.filter((t) => !list.includes(t)), owner: true });
}

// One click in the dashboard: accept a waiting suggestion (it is attached at the end) or reject it (never offered again).
function review(links, { shabadId, trackId, action } = {}) {
  const out = cleanLinks(links);
  const id = checkId(shabadId);
  if (!isTrackId(trackId)) throw fieldError('trackId', 'trackId must be a track id');
  if (action !== 'accept' && action !== 'reject') throw fieldError('action', 'action must be accept or reject');
  const e = out.shabads[id];
  if (!e || !e.suggested.some((s) => s.id === trackId)) throw fieldError('trackId', 'That track is not waiting for review on this Shabad');
  if (action === 'accept' && e.tracks.length >= MAX_TRACKS) throw fieldError('trackId', `At most ${MAX_TRACKS} tracks per Shabad: remove one first`);
  const suggested = e.suggested.filter((s) => s.id !== trackId);
  return putEntry(out, id, { ...e, suggested, owner: true,
    tracks: action === 'accept' ? [...e.tracks, trackId] : e.tracks,
    rejected: action === 'reject' ? [...e.rejected, trackId] : e.rejected });
}

// The seed (backend/pothiseed.js, npm run seed:pothi). proposals: [{ shabadId, trackId, confident, by, score, grade, how,
// label, first, ang, source }]. Safe to run again and again:
//   - a track the seed offered here before, or that is attached, waiting or rejected, is skipped;
//   - confident proposals are attached only to Shabads the owner has not touched (owner false) and only while there is
//     room; every other proposal waits for review;
//   - label, first line, Ang and source are filled only where empty, and never on the owner's Shabads (except the
//     first line and Ang, which are BaniDB facts the app list needs);
//   - nothing is ever removed.
// Returns { links, attached, suggested, skipped }.
function mergeSeed(links, proposals) {
  const out = cleanLinks(links);
  let attached = 0, suggested = 0, skipped = 0;
  for (const p of Array.isArray(proposals) ? proposals : []) {
    if (!p || !isShabadId(p.shabadId) || !isTrackId(p.trackId)) { skipped++; continue; }
    const id = String(p.shabadId);
    const e = out.shabads[id] ? { ...out.shabads[id] } : blank();
    const t = p.trackId;
    if (e.offered.includes(t) || e.tracks.includes(t) || e.rejected.includes(t) || e.suggested.some((s) => s.id === t) || e.offered.length >= MAX_OFFERED) { skipped++; continue; }
    if (p.confident === true && !e.owner && e.tracks.length < MAX_TRACKS) { e.tracks = [...e.tracks, t]; attached++; }
    else if (e.suggested.length < MAX_SUGGESTED) { e.suggested = [...e.suggested, { id: t, by: p.by, score: p.score, grade: p.grade, how: p.how }]; suggested++; }
    else { skipped++; continue; }
    e.offered = [...e.offered, t];
    if (!e.owner) {
      if (!e.label && typeof p.label === 'string') e.label = p.label;
      if (!e.source && isSource(p.source)) e.source = p.source;
    }
    if (!e.first && typeof p.first === 'string') e.first = p.first;
    if (!e.ang && Number.isInteger(p.ang)) e.ang = p.ang;
    putEntry(out, id, e);
  }
  return { links: out, attached, suggested, skipped };
}

function store(dataDir) {
  const file = path.join(dataDir, 'pothi.json');
  let cache = { m: -1, data: cleanLinks({}) };
  // The size is part of the key: a hand edit within the same timestamp tick as our own write still changes the size.
  const mtime = () => { try { const s = fs.statSync(file); return `${s.mtimeMs}:${s.size}`; } catch { return 0; } };
  return {
    read() {
      const m = mtime();
      if (m === cache.m) return cache.data;
      let data = cleanLinks({});
      if (m) { try { data = cleanLinks(JSON.parse(fs.readFileSync(file, 'utf8'))); } catch (e) { console.error('pothi.json not loaded:', e.message); } }
      cache = { m, data };
      return data;
    },
    write(data) {
      fs.writeFileSync(file + '.tmp', JSON.stringify(data, null, 2));
      fs.renameSync(file + '.tmp', file);
      cache = { m: -1, data };
    },
  };
}

// ---------- suggestions from track titles ----------
// Roman spellings of the same word differ a lot ("mere" / "mayray", "darshan" / "dharasan", "naam" / "nam"), so each
// word is boiled down to a rough sound key: no n before a consonant (tippi and bindi), no doubled letters, no h after a consonant, one i-sound, one u-sound, and
// no a after the first letter. BaniDB's marks ("a(n)mirat", "||1||", "rahaau") are dropped first.
const STOP = new Set(['rahau', 'rahaau', 'rahao', 'ji', 'jee', 'bhai', 'singh', 'kaur', 'shabad', 'kirtan', 'keertan', 'live', 'by', 'and', 'the', 'of', 'mp3']);
function soundKey(w) {
  let s = w.replace(/n(?=[^aeiouy])/g, '').replace(/ay|ai|ei/g, 'e').replace(/au|ou/g, 'o').replace(/w/g, 'v').replace(/ph/g, 'f').replace(/z/g, 'j');
  s = s.replace(/([^aeiou])h/g, '$1').replace(/(.)\1+/g, '$1');
  s = s.replace(/[eiy]/g, 'i').replace(/[ou]/g, 'u');
  s = s.charAt(0) + s.slice(1).replace(/a/g, '');
  s = s.replace(/(.)\1+/g, '$1');
  return s.length > 2 ? s.replace(/[iu]$/, '') : s;
}
function romanWords(text) {
  return String(text || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/\((n)\)/g, '$1').replace(/\|\|[^|]*\|\|/g, ' ')
    .replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w)).map(soundKey).filter(Boolean);
}
// How many words of a appear in b in the same order (longest common subsequence).
function inOrder(a, b) {
  const row = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let prev = 0;
    for (let j = 1; j <= b.length; j++) {
      const keep = row[j];
      row[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(row[j], row[j - 1]);
      prev = keep;
    }
  }
  return row[b.length];
}
// 0 to 1: the share of the line's first words found in the title, in order. Lines too short to tell are 0.
function titleScore(lineKeys, titleKeys) {
  const head = lineKeys.slice(0, LINE_WORDS);
  if (head.length < MIN_WORDS || !titleKeys.length) return 0;
  const n = inOrder(head, titleKeys);
  return n < MIN_WORDS ? 0 : n / head.length;
}
// The best-matching tracks for a Shabad's lines (each line in roman letters), best first; ties keep the library order.
function suggest(tracks, lines, { exclude = [], limit = SUGGEST_LIMIT } = {}) {
  const keys = lines.slice(0, MAX_LINES).map(romanWords).filter((k) => k.length >= MIN_WORDS);
  if (!keys.length) return [];
  const skip = new Set(exclude);
  return tracks.map((t, i) => {
    if (skip.has(t.id)) return null;
    const tk = romanWords(t.title);
    const score = Math.max(...keys.map((k) => titleScore(k, tk)));
    return score >= MIN_SCORE ? { t, score: Math.round(score * 100) / 100, i } : null;
  }).filter(Boolean).sort((a, b) => b.score - a.score || a.i - b.i).slice(0, limit).map(({ t, score }) => ({ ...t, score }));
}

// Lines from ?lines=a|b|c, trimmed and capped.
const linesParam = (url) => String(url.searchParams.get('lines') || '').slice(0, 1200).split('|').map((s) => s.trim()).filter(Boolean).slice(0, MAX_LINES);

// ---------- routes ----------
// deps: { dataDir, send, sendCached, body, config, library, hasWords }
//   library() -> { tracks: [all tracks in library order], track(id) -> public track or null (switched off) } or null
//   hasWords(id) -> true when the track has word timings the app may show
function routes(deps) {
  const links = store(deps.dataDir);
  const shown = (lib) => lib.tracks.map((t) => lib.track(t.id)).filter(Boolean);
  const forApp = (t) => ({ id: t.id, title: t.title, artist: t.artist, audioUrl: t.url, page: t.page, credit: t.credit, license: t.license, words: !!deps.hasWords(t.id) });

  // GET /api/pothi/shabad/:id/tracks?lines=<roman line>|<roman line>
  //   { attached: [track], suggested: [track + score] }, attached in the dashboard's order. Both empty when the Library
  //   is off (the tracks are Library tracks).
  function publicRoute(req, res, parts, url) {
    const cfg = deps.config();
    if (cfg.feat_pothi === 'off') return deps.send(res, 404, { error: 'Kirtan Pothi is turned off' });
    const lib = cfg.feat_library === 'off' ? null : deps.library();
    if (parts.length === 3 && parts[2] === 'shabads') return deps.sendCached(req, res, appList(lib, url.searchParams.get('source')));
    if (parts.length !== 5 || parts[2] !== 'shabad' || parts[4] !== 'tracks') return deps.send(res, 404, { error: 'not found' });
    if (!isShabadId(parts[3])) return deps.send(res, 400, { error: 'Shabad id must be a BaniDB shabad number', field: 'shabadId' });
    if (!lib) return deps.sendCached(req, res, { attached: [], suggested: [] });
    const e = links.read().shabads[parts[3]] || blank();
    const attached = e.tracks.map((id) => lib.track(id)).filter(Boolean);
    // Suggestions waiting for review are never sent; tracks the owner rejected are not suggested by title either.
    const suggested = suggest(shown(lib), linesParam(url), { exclude: [...e.tracks, ...e.rejected] });
    return deps.sendCached(req, res, { attached: attached.map(forApp), suggested: suggested.map((t) => ({ ...forApp(t), score: t.score })) });
  }

  // GET /api/pothi/shabads?source=G
  //   { sources: [{ code, label, count }], shabads: [{ id, first, roman, ang, source, sourceLabel, tracks }] }: the
  //   Shabads with at least one attached track the app can play, for the Pothi screen's "Shabads with kirtan" list.
  //   Only attached (reviewed) links count. source narrows the list; the source counts are always for the whole list.
  function appList(lib, sourceParam) {
    if (!lib) return { sources: [], shabads: [] };
    const all = Object.entries(links.read().shabads).map(([id, e]) => ({ id: Number(id), e, n: e.tracks.filter((t) => lib.track(t)).length }))
      .filter((x) => x.n > 0)
      .map(({ id, e, n }) => ({ id, first: e.first, roman: e.label, ang: e.ang, source: e.source, sourceLabel: SOURCES[e.source] || '', tracks: n }))
      .sort((a, b) => (a.ang || 1e9) - (b.ang || 1e9) || a.id - b.id);
    const count = new Map();
    for (const s of all) count.set(s.source, (count.get(s.source) || 0) + 1);
    const order = Object.keys(SOURCES);
    const sources = [...count].filter(([c]) => c).map(([code, n]) => ({ code, label: SOURCES[code], count: n })).sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code));
    const want = isSource(sourceParam) ? sourceParam : '';
    return { sources, shabads: want ? all.filter((s) => s.source === want) : all };
  }

  // GET /api/admin/pothi                       every Shabad with its tracks and the suggestions waiting for review
  // PUT /api/admin/pothi { shabadId, label, source, tracks: [ids] }   set one Shabad's tracks ([] removes them)
  // POST /api/admin/pothi/review { shabadId, trackId, action: 'accept' | 'reject' }   one click on a waiting suggestion
  // GET /api/admin/pothi/suggest?lines=&q=     suggested tracks for the lines, and a title search for q
  // What the dashboard's Play and Preview need for a track (backend/adminplay.js, kind 'library'): its own link, its
  // SikhLive page, the credit, and the kirtan line timings grade (so the player shows grade A or B lines). Links only:
  // the browser streams from the source; nothing is downloaded, stored or proxied here.
  const playFields = (t) => ({ url: t.url || '', page: t.page || '', credit: t.credit || '', license: t.license || '', heading: t.heading || '',
    lines: (typeof deps.lineGrade === 'function' && deps.lineGrade(t.id)) || '' });
  async function adminRoute(req, res, parts, url) {
    const lib = deps.library();
    if (parts[3] === 'suggest' && req.method === 'GET') {
      const all = lib ? shown(lib) : [];
      const lines = linesParam(url);
      const q = String(url.searchParams.get('q') || '').trim().toLowerCase().slice(0, 100);
      const words = q.split(/\s+/).filter(Boolean);
      const found = words.length && q.length >= 2 ? all.filter((t) => words.every((w) => `${t.title} ${t.artist} ${t.album}`.toLowerCase().includes(w))).slice(0, 30) : [];
      const brief = (t) => ({ id: t.id, title: t.title, artist: t.artist, album: t.album, words: !!deps.hasWords(t.id), ...playFields(t), ...(t.score != null ? { score: t.score } : {}) });
      return deps.send(res, 200, { suggested: suggest(all, lines).map(brief), found: found.map(brief) });
    }
    // The body first, then the links as they are now (the arguments of review(links.read(), await ...) would read the
    // file before the body arrives, so a change saved meanwhile was written over).
    if (parts[3] === 'review' && parts.length === 4 && req.method === 'POST') { const b = await deps.body(req); links.write(review(links.read(), b)); }
    else if (parts.length !== 3) return deps.send(res, 404, { error: 'not found' });
    else if (req.method === 'PUT') { const b = await deps.body(req); links.write(setLink(links.read(), b)); }
    else if (req.method !== 'GET') return deps.send(res, 404, { error: 'not found' });
    const byId = new Map(((lib && lib.tracks) || []).map((t) => [t.id, t]));
    const info = (id) => {
      const t = byId.get(id);
      return t ? { id, title: t.title, artist: t.artist, album: t.album, shown: !!lib.track(id), words: !!deps.hasWords(id), ...playFields(t) } : { id, title: '', artist: '', album: '', shown: false, missing: true, words: false };
    };
    const list = Object.entries(links.read().shabads).filter(([, v]) => listed(v)).map(([shabadId, v]) => ({
      shabadId: Number(shabadId), label: v.label, source: v.source, first: v.first, ang: v.ang, owner: v.owner, rejected: v.rejected.length,
      tracks: v.tracks.map(info),
      suggested: v.suggested.map((s) => ({ ...info(s.id), by: s.by, ...(s.score != null ? { score: s.score } : {}), ...(s.grade ? { grade: s.grade } : {}), ...(s.how ? { how: s.how } : {}) })),
    })).sort((a, b) => a.shabadId - b.shabadId);
    return deps.send(res, 200, {
      shabads: list, linked: list.filter((s) => s.tracks.length).length, waiting: list.reduce((n, s) => n + s.suggested.length, 0),
      sources: Object.entries(SOURCES).map(([code, label]) => ({ code, label })),
      libraryCount: lib ? shown(lib).length : 0, featureOn: deps.config().feat_pothi === 'on',
    });
  }

  // The Shabads the dashboard lists (with tracks or suggestions), for the admin search (backend/adminsearch.js).
  // ver is the stored data itself: it is a new object whenever pothi.json changes.
  function listedShabads() {
    const data = links.read();
    return { ver: data, shabads: Object.fromEntries(Object.entries(data.shabads).filter(([, v]) => listed(v))) };
  }

  return { publicRoute, adminRoute, listedShabads };
}

module.exports = { FORMAT, MAX_TRACKS, MAX_SUGGESTED, MIN_SCORE, SOURCES, isSource, cleanLinks, setLink, review, mergeSeed, soundKey, romanWords, titleScore, suggest, routes, isShabadId, isTrackId };
