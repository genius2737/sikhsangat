// Kirtan Pothi (feat_pothi): which Library tracks go with which Shabad, and suggested tracks found from their titles.
// Only text is kept here (DATA_DIR/pothi.json: Shabad ids and track ids). The Gurbani itself comes from BaniDB on the
// phone, and the audio is streamed by the phone from the track's own link, exactly as the Library does. Zero dependencies.
//   { format: 'sangat-saathi-pothi', shabads: { "<BaniDB shabad id>": { label: 'roman first line', tracks: ['<track id>', ...] } } }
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

// ---------- the stored links ----------
function cleanLinks(input) {
  const src = input && typeof input === 'object' && input.shabads && typeof input.shabads === 'object' && !Array.isArray(input.shabads) ? input.shabads : {};
  const shabads = {};
  for (const [id, v] of Object.entries(src).slice(0, MAX_SHABADS)) {
    if (!isShabadId(id) || !v || typeof v !== 'object') continue;
    const tracks = [...new Set((Array.isArray(v.tracks) ? v.tracks : []).filter(isTrackId))].slice(0, MAX_TRACKS);
    if (!tracks.length) continue;
    shabads[id] = { label: typeof v.label === 'string' ? v.label.trim().slice(0, 300) : '', tracks };
  }
  return { format: FORMAT, shabads };
}

// One dashboard change: the tracks for one Shabad, in the order the phone offers them. An empty list removes the Shabad.
function setLink(links, { shabadId, label = '', tracks } = {}) {
  const out = cleanLinks(links);
  const id = String(shabadId ?? '').trim();
  if (!isShabadId(id)) throw fieldError('shabadId', 'Shabad id must be a BaniDB shabad number, e.g. 1233');
  if (!Array.isArray(tracks)) throw fieldError('tracks', 'tracks must be a list of track ids');
  if (tracks.length > MAX_TRACKS) throw fieldError('tracks', `At most ${MAX_TRACKS} tracks per Shabad`);
  const bad = tracks.find((t) => !isTrackId(t));
  if (bad !== undefined) throw fieldError('tracks', `"${String(bad).slice(0, 40)}" is not a track id`);
  if (typeof label !== 'string' || label.length > 300) throw fieldError('label', 'Label must be text up to 300 characters');
  const list = [...new Set(tracks)];
  if (list.length) out.shabads[id] = { label: label.trim(), tracks: list }; else delete out.shabads[id];
  return out;
}

function store(dataDir) {
  const file = path.join(dataDir, 'pothi.json');
  let cache = { m: -1, data: cleanLinks({}) };
  const mtime = () => { try { return fs.statSync(file).mtimeMs; } catch { return 0; } };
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
    if (parts.length !== 5 || parts[2] !== 'shabad' || parts[4] !== 'tracks') return deps.send(res, 404, { error: 'not found' });
    if (!isShabadId(parts[3])) return deps.send(res, 400, { error: 'Shabad id must be a BaniDB shabad number', field: 'shabadId' });
    const lib = cfg.feat_library === 'off' ? null : deps.library();
    if (!lib) return deps.sendCached(req, res, { attached: [], suggested: [] });
    const ids = (links.read().shabads[parts[3]] || { tracks: [] }).tracks;
    const attached = ids.map((id) => lib.track(id)).filter(Boolean);
    const suggested = suggest(shown(lib), linesParam(url), { exclude: ids });
    return deps.sendCached(req, res, { attached: attached.map(forApp), suggested: suggested.map((t) => ({ ...forApp(t), score: t.score })) });
  }

  // GET /api/admin/pothi                       every Shabad with its tracks
  // PUT /api/admin/pothi { shabadId, label, tracks: [ids] }   set one Shabad's tracks ([] removes it)
  // GET /api/admin/pothi/suggest?lines=&q=     suggested tracks for the lines, and a title search for q
  async function adminRoute(req, res, parts, url) {
    const lib = deps.library();
    if (parts[3] === 'suggest' && req.method === 'GET') {
      const all = lib ? shown(lib) : [];
      const lines = linesParam(url);
      const q = String(url.searchParams.get('q') || '').trim().toLowerCase().slice(0, 100);
      const words = q.split(/\s+/).filter(Boolean);
      const found = words.length && q.length >= 2 ? all.filter((t) => words.every((w) => `${t.title} ${t.artist} ${t.album}`.toLowerCase().includes(w))).slice(0, 30) : [];
      const brief = (t) => ({ id: t.id, title: t.title, artist: t.artist, album: t.album, words: !!deps.hasWords(t.id), ...(t.score != null ? { score: t.score } : {}) });
      return deps.send(res, 200, { suggested: suggest(all, lines).map(brief), found: found.map(brief) });
    }
    if (parts.length !== 3) return deps.send(res, 404, { error: 'not found' });
    if (req.method === 'PUT') links.write(setLink(links.read(), await deps.body(req)));
    else if (req.method !== 'GET') return deps.send(res, 404, { error: 'not found' });
    const byId = new Map(((lib && lib.tracks) || []).map((t) => [t.id, t]));
    const list = Object.entries(links.read().shabads).map(([shabadId, v]) => ({
      shabadId: Number(shabadId), label: v.label,
      tracks: v.tracks.map((id) => {
        const t = byId.get(id);
        return t ? { id, title: t.title, artist: t.artist, shown: !!lib.track(id), words: !!deps.hasWords(id) } : { id, title: '', artist: '', shown: false, missing: true, words: false };
      }),
    })).sort((a, b) => a.shabadId - b.shabadId);
    return deps.send(res, 200, { shabads: list, libraryCount: lib ? shown(lib).length : 0, featureOn: deps.config().feat_pothi === 'on' });
  }

  return { publicRoute, adminRoute };
}

module.exports = { FORMAT, MAX_TRACKS, MIN_SCORE, cleanLinks, setLink, soundKey, romanWords, titleScore, suggest, routes, isShabadId };
