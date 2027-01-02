// Our own kirtan copies in the Kirtan library (feat_kirtan_local, docs/KIRTAN-LIBRARY.md, "Our own copies").
// The owner downloaded kirtan MP3s of many ragis. npm run kirtan:sort (backend/scripts/kirtan-sort.js) files them by the
// library's ragi names on his PC and writes DATA_DIR/kirtan-local.json. This module reads that file, plays the files
// from the folder it names, and changes the Kirtan library so:
//   - a Library track we hold an exact copy of (the same recording) plays our copy, with its raga and karaoke kept,
//     and its outside link is gone (swap);
//   - a list row or Library track of the same Shabad by the same ragi as one of our copies leaves the list, and our copy
//     takes its place with its raga and Ang (replaces);
//   - every other copy is a new entry under its ragi.
// The file may also name whole paaths of a bani and their parts (paath: [{ id, file, baniId, title, reciter }]): those play on the
// bani's own page and in Paath audio, by reciter, never as a Shabad of the Kirtan library.
// Other kinds have their own list (more: [{ id, file, kind, by, series, title }], kind: katha, sehaj, paath or simran): GET
// /api/own-recordings/<kind>, shown by src/ownrecordings on Katha, Sehaj Paath, Paath audio and Simran.
// What the owner deleted never comes back through one of our copies (blocked, from kirtan-removed.json).
// Every other link stays as it is. Files are only read, never changed or moved. Zero dependencies; kirtanlocal.test.js.
const fs = require('fs');
const path = require('path');
const { nameKey } = require('./raginames');
const { foldLatin } = require('./namefold');
const { rangeOf } = require('./sehaj');

const FORMAT = 'sangat-saathi/kirtan-local@1';
const FILE = 'kirtan-local.json';
const SOURCE = 'Our library';
const CREDIT = 'Our own copy of this recording.';
const ROUTE = '/api/kirtan-local/';
const TYPES = { '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.wav': 'audio/wav' };
const ITEM_ID = /^[0-9a-f]{16}$/;
const ENTRY_ID = /^(library|list):[^\s"\\]{1,100}$/;
const MAX_ITEMS = 50000;
const BANI_ID = /^[1-9]\d{0,2}$/;
const KINDS = ['katha', 'sehaj', 'paath', 'simran'];

const s = (v) => (v == null ? '' : String(v)).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();

// A path inside the folder: relative, no "..", no drive letter, an audio type we play.
function safeRel(file) {
  const f = String(file || '').replace(/\\/g, '/');
  if (!f || f.length > 400 || f.startsWith('/') || /^[a-z]:/i.test(f) || f.includes('\0')) return '';
  const parts = f.split('/');
  if (parts.some((p) => !p || p === '.' || p === '..')) return '';
  return TYPES[path.extname(f).toLowerCase()] ? parts.join('/') : '';
}
// Is this file inside this folder? A whole drive (L:\\) or / already ends with its slash, and must not get a second one.
const inside = (base, full) => full.startsWith(base.endsWith(path.sep) ? base : base + path.sep);
// The file on disk, only when it resolves inside the folder.
function fileOf(root, rel) {
  const r = safeRel(rel);
  if (!r || !root) return '';
  const base = path.resolve(root);
  const full = path.resolve(base, ...r.split('/'));
  return inside(base, full) ? full : '';
}

// The index as the server keeps it: { root, items, byId }. Anything malformed is left out; a bad file gives no items.
function cleanFile(j) {
  const out = { root: '', items: [], paath: [], more: [], byId: new Map() };
  if (!j || typeof j !== 'object' || j.format !== FORMAT || typeof j.root !== 'string' || !path.isAbsolute(j.root)) return out;
  out.root = j.root;
  const taken = new Set();
  for (const x of Array.isArray(j.items) ? j.items.slice(0, MAX_ITEMS) : []) {
    if (!x || typeof x !== 'object' || !ITEM_ID.test(String(x.id)) || out.byId.has(x.id)) continue;
    const file = safeRel(x.file), ragi = s(x.ragi).slice(0, 160), title = s(x.title).slice(0, 300);
    if (!file || !ragi || !title) continue;
    const swap = typeof x.swap === 'string' && /^library:[0-9a-f]{12}$/.test(x.swap) && !taken.has(x.swap) ? x.swap : '';
    const replaces = (Array.isArray(x.replaces) ? x.replaces : []).filter((id) => typeof id === 'string' && ENTRY_ID.test(id) && !taken.has(id)).slice(0, 20);
    if (swap) taken.add(swap);
    for (const id of replaces) taken.add(id);
    const item = { id: x.id, file, ragi, title, swap, replaces, bytes: Number(x.bytes) > 0 ? Math.round(Number(x.bytes)) : 0 };
    out.items.push(item); out.byId.set(item.id, item);
  }
  for (const x of Array.isArray(j.paath) ? j.paath.slice(0, MAX_ITEMS) : []) {
    if (!x || typeof x !== 'object' || !ITEM_ID.test(String(x.id)) || out.byId.has(x.id) || !BANI_ID.test(String(x.baniId))) continue;
    const file = safeRel(x.file), title = s(x.title).slice(0, 200);
    if (!file || !title) continue;
    const item = { id: x.id, file, baniId: Number(x.baniId), title, reciter: s(x.reciter).slice(0, 160), bytes: Number(x.bytes) > 0 ? Math.round(Number(x.bytes)) : 0 };
    out.paath.push(item); out.byId.set(item.id, item);
  }
  for (const x of Array.isArray(j.more) ? j.more.slice(0, MAX_ITEMS) : []) {
    if (!x || typeof x !== 'object' || !ITEM_ID.test(String(x.id)) || out.byId.has(x.id) || !KINDS.includes(x.kind)) continue;
    const file = safeRel(x.file), title = s(x.title).slice(0, 200), series = s(x.series).slice(0, 160);
    if (!file || !title || !series) continue;
    const item = { id: x.id, file, kind: x.kind, by: s(x.by).slice(0, 160), series, title, bytes: Number(x.bytes) > 0 ? Math.round(Number(x.bytes)) : 0 };
    out.more.push(item); out.byId.set(item.id, item);
  }
  return out;
}

const audioPath = (id) => ROUTE + id;
// The public answer with our copies' paths as full addresses when the app asked over https (through the tunnel), so an
// app built before our copies existed (it plays https addresses only) still plays them. base: 'https://host' or ''.
function absolute(answer, base) {
  if (!base || !/^https:\/\/[a-z0-9.-]+(:\d{1,5})?$/i.test(base)) return answer;
  const fix = (e) => (e && typeof e.audio === 'string' && e.audio.startsWith(ROUTE) ? { ...e, audio: base + e.audio, url: e.url === e.audio ? base + e.url : e.url } : e);
  return { ...answer, ...(Array.isArray(answer.items) ? { items: answer.items.map(fix) } : {}), ...(Array.isArray(answer.portals) ? { portals: answer.portals.map(fix) } : {}) };
}
// 'https://host' when the request came over https (directly, or through a proxy that says so), else ''.
function httpsBase(req) {
  const h = req && req.headers ? req.headers : {};
  const proto = String(h['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  const https = proto === 'https' || /"scheme"\s*:\s*"https"/.test(String(h['cf-visitor'] || '')) || !!(req && req.socket && req.socket.encrypted);
  const host = String(h.host || '');
  return https && /^[a-z0-9.-]+(:\d{1,5})?$/i.test(host) ? `https://${host}` : '';
}

// The Kirtan library's entries with our copies applied (see the top of this file). ragaFromTitle: kirtanlibrary's.
// blocked: the entry ids the owner deleted (kirtanremoved.js). A copy of a deleted recording, or a copy deleted itself, never shows.
const isBlocked = (it, blocked) => blocked.has(`local:${it.id}`) || (!!it.swap && blocked.has(it.swap)) || (it.replaces || []).some((id) => blocked.has(id));
// One of the copies in the Kirtan library by its id (never a paath, katha or simran recording), or null. Deleted ones are not there.
const kirtanOf = (index, id, blocked = new Set()) => { const it = index && ITEM_ID.test(String(id)) ? index.byId.get(id) : null; return it && Array.isArray(it.replaces) && !isBlocked(it, blocked) ? it : null; };
// The exact copy a Library track plays (swap), by the track's id, or null. Kept with the index, which is made anew when the file changes.
const swapsOf = new WeakMap();
function swapOf(index, trackId, blocked = new Set()) {
  if (!index || !index.items.length) return null;
  let m = swapsOf.get(index);
  if (!m) { m = new Map(index.items.filter((it) => it.swap).map((it) => [it.swap.slice(8), it])); swapsOf.set(index, m); }
  const it = m.get(trackId);
  return it && !isBlocked(it, blocked) ? it : null;
}
function applyLocal(entries, all, { ragaFromTitle = () => null, blocked = new Set() } = {}) {
  if (!all || !all.items || !all.items.length) return entries;
  const index = { items: all.items.filter((it) => !isBlocked(it, blocked)) };
  const swaps = new Map(), gone = new Map();
  for (const it of index.items) { if (it.swap) swaps.set(it.swap, it); for (const id of it.replaces) gone.set(id, it); }
  const out = [], taken = new Map(), swapped = new Set();
  for (const e of entries || []) {
    const sw = swaps.get(e.id);
    if (sw) {
      swapped.add(sw.id);
      const a = audioPath(sw.id);
      out.push({ ...e, url: a, audio: a, play: 'bar', opens: 'in-app player', source: SOURCE, local: sw.id, row: e.row ? { ...e.row, url: a, page: '' } : e.row });
      continue;
    }
    const g = gone.get(e.id);
    if (g) { if (!taken.has(g.id)) taken.set(g.id, e); continue; }
    out.push(e);
  }
  // A copy whose Library track is no longer listed (removed, or gone from library.json) still shows, as a new entry.
  for (const it of index.items) {
    if (swapped.has(it.id)) continue;
    const base = taken.get(it.id);
    const byTitle = base && base.raga ? null : ragaFromTitle(it.title);
    out.push({
      id: `local:${it.id}`, from: 'local', title: base ? base.title : it.title, gurmukhi: base ? base.gurmukhi || '' : '',
      ragi: it.ragi, ragiGurmukhi: base ? base.ragiGurmukhi || '' : '', raga: base && base.raga ? base.raga : byTitle ? byTitle.id : '',
      ang: base ? base.ang || null : null, shabadId: base ? base.shabadId || null : null, shabadFirst: base ? base.shabadFirst || '' : '',
      via: base && base.raga ? base.via : byTitle ? 'title' : '', kind: 'Recording', source: SOURCE, credit: base && base.credit ? base.credit : CREDIT,
      url: audioPath(it.id), audio: audioPath(it.id), play: 'bar', opens: 'in-app player', trackId: '', album: '', local: it.id,
      row: { id: `local:${it.id}`, title: base ? base.title : it.title, artist: it.ragi, url: audioPath(it.id), stream: audioPath(it.id), opens: 'in-app player', credit: CREDIT },
    });
  }
  return out;
}

// One bani's own recordings, shaped like the Library's (baniaudio.js). follow: false, as nobody has timed them: the text stays still.
// base: 'https://host' of the request; the app plays only https addresses on these lists, so without one there are none.
const paathFor = (index, baniId, base, blocked = new Set()) => (!index || !base ? [] : index.paath
  .filter((p) => p.baniId === baniId && !isBlocked(p, blocked))
  .map((p) => ({ id: `local:${p.id}`, title: p.title, artist: p.reciter, album: '', audioUrl: base + audioPath(p.id), credit: CREDIT, timed: false, follow: false })));
const paathBanis = (index) => [...new Set((index ? index.paath : []).map((p) => p.baniId))];

// The recordings of one kind as the app lists them, by person and series, each in the order of the file; people with a name first, then
// by how many they have. blocked: what the owner deleted. Every address is a path on this server.
function moreOf(index, kind, blocked = new Set()) {
  const people = new Map();
  for (const x of index ? index.more : []) {
    if (x.kind !== kind || isBlocked(x, blocked)) continue;
    const p = people.get(x.by) || { name: x.by, count: 0, series: new Map() };
    p.count++;
    p.series.set(x.series, [...(p.series.get(x.series) || []), { id: x.id, title: x.title }]);
    people.set(x.by, p);
  }
  return [...people.values()].sort((a, b) => !a.name - !b.name || b.count - a.count || a.name.localeCompare(b.name))
    .map((p) => ({ ...p, series: [...p.series].map(([name, items]) => ({ name, items })) }));
}

const HEAD = { 'Access-Control-Allow-Origin': '*' };
function refuse(res, code, error, extra = {}) {
  res.writeHead(code, { ...HEAD, 'Content-Type': 'application/json', ...extra });
  res.end(JSON.stringify({ error }));
}
// GET or HEAD /api/kirtan-local/<id>: one listed file, with byte ranges so the player can seek.
function serve(req, res, index, id, blocked = new Set()) {
  const it = index && ITEM_ID.test(String(id)) ? index.byId.get(id) : null;
  const file = it && !isBlocked(it, blocked) ? fileOf(index.root, it.file) : '';
  if (!file) return refuse(res, 404, 'not found');
  serveFile(req, res, file);
}
// One audio file the caller has already checked, with byte ranges (also the Sing Kirtan music-only tracks).
// maxAge: seconds a phone may keep it (a day for our own kirtan copies; less for files that can be made again).
// opts.private: the owner's private library (backend/locallibrary.js): no CORS header, and no cache but the owner's own.
function serveFile(req, res, file, maxAge = 86400, opts = {}) {
  const priv = !!(opts && opts.private);
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return refuse(res, 404, 'This recording is not on the server');
    const range = rangeOf(req.headers.range, st.size);
    if (range && !range.length) return refuse(res, 416, 'Range not satisfiable', { 'Content-Range': `bytes */${st.size}` });
    const [first, last] = range || [0, st.size - 1];
    res.writeHead(range ? 206 : 200, {
      ...(priv ? {} : HEAD), 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Length': last - first + 1,
      'Cache-Control': priv ? 'private, no-store' : `public, max-age=${maxAge}`, ...(range ? { 'Content-Range': `bytes ${first}-${last}/${st.size}` } : {}),
    });
    if (req.method === 'HEAD' || !st.size) return res.end();
    const stream = fs.createReadStream(file, { start: first, end: last });
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  });
}

// ---------- matching, for npm run kirtan:sort ----------

// Words that say nothing about which Shabad it is.
const NOISE = new Set(['bhai', 'sahib', 'saheb', 'ji', 'jee', 'singh', 'kaur', 'sikhlive', 'com', 'www', 'mp3', 'live', 'new', 'kirtan', 'keertan',
  'shabad', 'sabad', 'shabd', 'hazoori', 'hajoori', 'ragi', 'raagi', 'jatha', 'track', 'audio', 'full', 'hd', 'official', 'by', 'and', 'the', 'of', 'wale', 'vale', 'wala']);
const words = (t) => s(t).normalize('NFC').toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean)
  .map((w) => (/^[a-z0-9]+$/.test(w) ? foldLatin(w) : w));

// A title's key: its own words, without the ragi's name, track numbers or watermark words. '' when under two words are left.
function titleKey(title, ragi = '') {
  const t = s(title).replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[[(]?\s*(?:www\.)?sikhlive\.com\s*[\])]?/gi, ' ').replace(/^\s*\d{1,3}\s*[-._)]*\s*/, '');
  const drop = new Set([...words(ragi), ...[...NOISE].map((w) => foldLatin(w))]);
  const left = words(t).filter((w) => !drop.has(w) && !/^\d+$/.test(w));
  return left.length >= 2 ? left.join(' ') : '';
}

// Ragi names of the library, by key: { full: Map key -> name, short: Map key -> name (only when one ragi has it) }.
// short: the name without its bracket ("Balbir Singh (Hazoori Ragi Sri Darbar Sahib Amritsar)" -> "Balbir Singh").
function ragiIndex(names) {
  const full = new Map(), short = new Map(), shortSeen = new Map();
  for (const n of names) {
    const name = s(n); if (!name) continue;
    const k = nameKey(name); if (k && !full.has(k)) full.set(k, name);
    const bare = name.replace(/\([^)]*\)/g, ' ');
    const sk = nameKey(bare);
    if (sk && sk !== k) { const set = shortSeen.get(sk) || new Set(); set.add(name); shortSeen.set(sk, set); }
  }
  for (const [k, set] of shortSeen) if (set.size === 1 && !full.has(k)) short.set(k, [...set][0]);
  return { full, short };
}
// Pieces of a name-like text worth trying: the whole, each part between dashes or bars, each without its bracket.
function pieces(text) {
  const t = s(text).replace(/\.[a-z0-9]{2,4}$/i, '').replace(/_/g, ' ');
  if (!t) return [];
  const parts = [t, ...t.split(/\s+[-–|]\s+|\s-|-\s|\s{2,}/)].map(s).filter(Boolean);
  const out = [];
  for (const p of parts) for (const v of [p, p.replace(/^\d{1,3}\s*[-.)]?\s*/, ''), p.replace(/\([^)]*\)/g, ' ')]) { const x = s(v); if (x && !out.includes(x)) out.push(x); }
  return out;
}
// The library's ragi for one text: { name, level: 'sure' | 'likely' } or null. canon: the owner's merges (raginames).
function ragiOf(text, idx, canon = (x) => x) {
  for (const p of pieces(text)) {
    const c = s(canon(p));
    const k = nameKey(c);
    if (k && idx.full.has(k)) return { name: idx.full.get(k), level: 'sure' };
  }
  for (const p of pieces(text)) {
    const k = nameKey(p);
    if (k && idx.short.has(k)) return { name: idx.short.get(k), level: 'likely' };
  }
  return null;
}
// The largest library ragi whose name is inside the text: a suggestion for the review list only, never used to sort.
function suggestRagi(text, idx) {
  const k = nameKey(text);
  let best = '';
  if (k) for (const [rk, name] of idx.full) if (rk.length >= 10 && k.includes(rk) && rk.length > nameKey(best).length) best = name;
  return best;
}

const fileBase = (u) => { try { return decodeURIComponent(new URL(u).pathname.split('/').pop() || '').toLowerCase(); } catch { return ''; } };

// The plan for the files found. files: [{ path, name, folders (nearest first), bytes, sha1 (or ''), tags: { title, artist, albumArtist, album } }].
// entries: the Kirtan library's entries (list rows and Library tracks) with the names the app shows.
// Returns rows { action: 'sort' | 'review' | 'duplicate' | 'skip', file, ragi, level, how, title, swap, replaces, linkTitle, note }.
function plan(files, entries, { canon = (x) => x } = {}) {
  const shabadEntries = (entries || []).filter((e) => (e.from === 'library' || e.from === 'list') && e.ragi && e.title && e.play !== 'none');
  const idx = ragiIndex(shabadEntries.map((e) => e.ragi));
  const byTrack = new Map(shabadEntries.filter((e) => e.from === 'library' && e.trackId).map((e) => [e.trackId, e]));
  const byRagi = new Map();
  for (const e of shabadEntries) { const l = byRagi.get(e.ragi) || []; l.push(e); byRagi.set(e.ragi, l); }
  const seenHash = new Map(), claimed = new Set();
  const rows = [];
  for (const f of files) {
    const row = { action: 'review', file: f.path, bytes: f.bytes, ragi: '', level: '', how: '', title: '', swap: '', replaces: '', linkTitle: '', linkRagi: '', note: '' };
    rows.push(row);
    if (f.sha1 && seenHash.has(f.sha1)) { Object.assign(row, { action: 'duplicate', note: `Same file as ${seenHash.get(f.sha1)}` }); continue; }
    if (f.sha1) seenHash.set(f.sha1, f.path);
    const stem = f.name.replace(/\.[a-z0-9]{2,4}$/i, '');
    // 1. A copy of a Library track, named by its id: certain.
    const own = /^[0-9a-f]{12}$/.test(stem) ? byTrack.get(stem) : null;
    if (own) {
      Object.assign(row, { action: 'sort', ragi: own.ragi, level: 'sure', how: 'Library track id', title: own.title });
      if (!claimed.has(own.id)) { claimed.add(own.id); row.swap = own.id; row.linkTitle = own.title; row.linkRagi = own.ragi; }
      continue;
    }
    // 2. The ragi from the tags, then the folders, then the file name. Two different sure names: the owner decides.
    const tries = [['artist tag', f.tags.artist], ['album artist tag', f.tags.albumArtist], ...f.folders.slice(0, 3).map((x) => ['folder', x]), ['file name', stem], ['title tag', f.tags.title]];
    let hit = null, how = '', other = '';
    for (const [where, text] of tries) {
      const r = text ? ragiOf(text, idx, canon) : null;
      if (!r) continue;
      if (!hit || (hit.level !== 'sure' && r.level === 'sure')) { hit = r; how = where; continue; }
      if (r.name !== hit.name && r.level === 'sure' && (where === 'folder' || where.endsWith('tag')) && hit.level === 'sure') { other = `${r.name} (${where})`; break; }
    }
    const title = s(f.tags.title) || stem;
    row.title = title;
    if (!hit || other) {
      row.note = other ? `Two ragis: ${hit.name} (${how}) and ${other}` : 'No ragi of the library found in its tags, folders or name';
      const sug = suggestRagi([f.tags.artist, f.folders[0], stem].filter(Boolean).join(' '), idx);
      if (sug && !other) row.note += `; maybe ${sug}`;
      continue;
    }
    Object.assign(row, { action: 'sort', ragi: hit.name, level: hit.level, how });
    if (hit.level !== 'sure') { row.note = 'Ragi from the name without its bracket: check it'; continue; }
    // 3. The same Shabad by the same ragi in the library: the same file name as its link (an exact copy), else one title.
    const mine = byRagi.get(hit.name) || [];
    const exact = mine.filter((e) => e.from === 'library' && e.audio && fileBase(e.audio) === f.name.toLowerCase() && !claimed.has(e.id));
    if (exact.length === 1) { claimed.add(exact[0].id); Object.assign(row, { swap: exact[0].id, linkTitle: exact[0].title, linkRagi: exact[0].ragi }); continue; }
    const k = titleKey(title, hit.name) || titleKey(stem, hit.name);
    if (!k) continue;
    const same = mine.filter((e) => titleKey(e.title, hit.name) === k);
    if (same.length === 1 && !claimed.has(same[0].id)) { claimed.add(same[0].id); Object.assign(row, { replaces: same[0].id, linkTitle: same[0].title, linkRagi: same[0].ragi }); }
    else if (same.length > 1) row.note = `${same.length} recordings of this Shabad by this ragi in the library: links kept`;
    else if (same.length === 1) row.note = 'Another of our copies already takes this Shabad\'s place';
  }
  return rows;
}

module.exports = { serveFile, FORMAT, FILE, SOURCE, CREDIT, ROUTE, TYPES, safeRel, inside, fileOf, cleanFile, applyLocal, serve, audioPath, absolute, httpsBase, titleKey, ragiIndex, ragiOf, suggestRagi, pieces, plan, isBlocked, kirtanOf, swapOf, paathFor, paathBanis, moreOf, KINDS };
