// The owner's private local library (feat_local_library, docs/LOCAL-LIBRARY.md): his own kirtan and shabad recordings that
// stay on his PC, listed by ragi in DATA_DIR/local-library.json (made by `node scripts/scan-gurmat.mjs <music folder> <DATA_DIR>`).
// PRIVATE: the list and the audio are answered only to the signed-in owner (the dashboard's admin token), under
// /api/admin/local-library. There is no public address. The audio is read from the folder in place (never copied or
// uploaded), only the files the index names, and only when they resolve inside the folder (no "..", no drive letters, no
// links out of the folder). Zero dependencies; locallibrary.test.js.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const KL = require('./kirtanlocal');

const FORMAT = 'sangat-saathi/local-library@1';
const FILE = 'local-library.json';
const UNKNOWN = 'Ragi not identified';
const ROUTE = '/api/admin/local-library/audio/';
const TYPES = KL.TYPES;
const ITEM_ID = /^[0-9a-f]{16}$/;
const MAX_ITEMS = 50000;
// Nitnem and paath recordings (the `paath` list of local-library.json): one row per file, by BaniDB bani id and reciter. The
// names are the usual English spellings of the bani, written here only to label the owner's own list (never Gurbani text).
const UNKNOWN_RECITER = 'Reciter not identified';
const NITNEM_ORDER = [2, 4, 6, 9, 10, 21, 23, 24];
const BANI_NAMES = {
  2: 'Japji Sahib', 4: 'Jaap Sahib', 5: 'Shabad Hazare Patshahi 10', 6: 'Tav-Prasad Savaiye', 7: 'Savaiye Deenan ki', 8: 'Akal Ustat Chaupai',
  9: 'Chaupai Sahib', 10: 'Anand Sahib', 17: 'Phunhe', 18: 'Chaubole', 19: 'Shastar Naam Mala', 21: 'Rehras Sahib', 22: 'Aarti Aarta',
  23: 'Kirtan Sohila', 24: 'Ardas', 29: 'Akal Ustat', 30: 'Salok Mahalla 9', 31: 'Sukhmani Sahib', 46: 'Ramkali Sadd', 53: 'Ugardanti',
  78: 'Salok Sheikh Farid', 90: 'Asa di Vaar', 99: 'Ramkali ki Vaar M3', 100: 'Ramkali ki Vaar M5', 101: 'Ramkali ki Vaar Rai Balvand',
};

const s = (v) => (v == null ? '' : String(v)).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
// An item's id: from its path inside the folder, so it stays the same when the list is made again.
const itemId = (rel) => crypto.createHash('sha1').update(String(rel).toLowerCase()).digest('hex').slice(0, 16);

// The index as the server keeps it: { root, items, byId }. Anything malformed is left out; a bad file gives no items.
function cleanFile(j) {
  const out = { root: '', items: [], paath: [], byId: new Map() };
  if (!j || typeof j !== 'object' || j.format !== FORMAT || typeof j.root !== 'string' || !path.isAbsolute(j.root)) return out;
  out.root = j.root;
  for (const x of Array.isArray(j.items) ? j.items.slice(0, MAX_ITEMS) : []) {
    if (!x || typeof x !== 'object' || !ITEM_ID.test(String(x.id)) || out.byId.has(x.id)) continue;
    const file = KL.safeRel(x.file), ragi = s(x.ragi).slice(0, 160), title = s(x.title).slice(0, 300);
    if (!file || !ragi || !title) continue;
    const item = { id: x.id, file, ragi, title, bytes: Number(x.bytes) > 0 ? Math.round(Number(x.bytes)) : 0 };
    out.items.push(item); out.byId.set(item.id, item);
  }
  // The Nitnem and paath list: the same checks, and an id that is already a kirtan row is not listed twice.
  for (const x of Array.isArray(j.paath) ? j.paath.slice(0, MAX_ITEMS) : []) {
    if (!x || typeof x !== 'object' || !ITEM_ID.test(String(x.id)) || out.byId.has(x.id)) continue;
    const file = KL.safeRel(x.file), baniId = Number(x.baniId), reciter = s(x.reciter).slice(0, 160) || UNKNOWN_RECITER, title = s(x.title).slice(0, 300);
    if (!file || !title || !Number.isInteger(baniId) || !BANI_NAMES[baniId]) continue;
    const item = { id: x.id, file, baniId, reciter, title, bytes: Number(x.bytes) > 0 ? Math.round(Number(x.bytes)) : 0 };
    out.paath.push(item); out.byId.set(item.id, item);
  }
  return out;
}

const audioPath = (id) => ROUTE + id;
// What the owner's app and dashboard are told: no folder names and no disk paths, only the ragi, the title and the audio address.
// Ragis by name (the unsure ones last), recordings by title.
function view(index) {
  const items = (index && index.items) || [];
  const by = new Map();
  for (const it of items) { const l = by.get(it.ragi) || []; l.push(it); by.set(it.ragi, l); }
  const ragis = [...by.entries()]
    .sort((a, b) => (a[0] === UNKNOWN) - (b[0] === UNKNOWN) || a[0].localeCompare(b[0]))
    .map(([name, list]) => ({ name, count: list.length, items: list.slice().sort((x, y) => x.title.localeCompare(y.title)).map((it) => ({ id: it.id, title: it.title, ragi: it.ragi, bytes: it.bytes, audio: audioPath(it.id) })) }));
  return { total: items.length, unknown: UNKNOWN, ragis };
}

// The Nitnem and paath list for the owner: by bani (the Nitnem banis in their daily order first, then the others by number),
// then by reciter (the unsure ones last), then by title. No folder names and no disk paths, only the audio address.
function paathView(index) {
  const items = (index && index.paath) || [];
  const by = new Map();
  for (const it of items) { const l = by.get(it.baniId) || []; l.push(it); by.set(it.baniId, l); }
  const rank = (id) => { const i = NITNEM_ORDER.indexOf(id); return i < 0 ? 100 + id : i; };
  const banis = [...by.entries()].sort((a, b) => rank(a[0]) - rank(b[0])).map(([baniId, list]) => {
    const rec = new Map();
    for (const it of list) { const l = rec.get(it.reciter) || []; l.push(it); rec.set(it.reciter, l); }
    const reciters = [...rec.entries()].sort((a, b) => (a[0] === UNKNOWN_RECITER) - (b[0] === UNKNOWN_RECITER) || a[0].localeCompare(b[0]))
      .map(([name, l]) => ({ name, count: l.length, items: l.slice().sort((x, y) => x.title.localeCompare(y.title)).map((it) => ({ id: it.id, title: it.title, ragi: name, bytes: it.bytes, audio: audioPath(it.id) })) }));
    return { baniId, name: BANI_NAMES[baniId], count: list.length, reciters };
  });
  return { total: items.length, unknown: UNKNOWN_RECITER, banis };
}

// The file on disk for one listed id: inside the folder, a real file, not a link out of it. '' otherwise.
function resolve(index, id) {
  const it = index && ITEM_ID.test(String(id)) ? index.byId.get(String(id)) : null;
  const file = it ? KL.fileOf(index.root, it.file) : '';
  if (!file) return '';
  try {
    const real = fs.realpathSync(file), base = fs.realpathSync(path.resolve(index.root));
    return real.startsWith(base + path.sep) ? real : '';
  } catch { return ''; }
}
// GET or HEAD one listed file, with byte ranges so the player can seek. Never cached by a shared cache; no CORS header.
function serve(req, res, index, id) {
  const file = resolve(index, id);
  if (!file) { res.writeHead(404, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify({ error: 'not found' })); }
  KL.serveFile(req, res, file, 0, { private: true });
}

module.exports = { FORMAT, FILE, UNKNOWN, UNKNOWN_RECITER, BANI_NAMES, ROUTE, TYPES, itemId, cleanFile, view, paathView, resolve, serve, audioPath };
