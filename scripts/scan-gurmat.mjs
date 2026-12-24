#!/usr/bin/env node
// Finds the owner's own kirtan and shabad recordings in a music folder (L:\Gurmat) and lists them by ragi for the private
// local library (backend/locallibrary.js). Run:
//
//   node scripts/scan-gurmat.mjs <music folder> <DATA_DIR> [--doc <file.md>]
//
// It writes DATA_DIR/local-library.json (and, with --doc, the count per ragi as markdown). Nothing else is written: the
// audio is only read (its tags), never copied, moved, changed, uploaded or sent anywhere.
//
// What is taken: kirtan and shabad singing only. A file is left out when its folders or name say katha, vichar, vyakhya,
// simran, paath, nitnem banis, ringtones, courses or videos, and when nothing says it is kirtan (a kirtan or shabad
// folder, a kirtan word in its name, or a ragi of the Kirtan library). The same recording twice is listed once.
//
// The ragi: from the audio tags, the file name and the folders. A name that is exactly a ragi of the Kirtan library
// (with the owner's merges, ragi-names.json) goes into that ragi's list. Any other name stays under its own exact name:
// two different names are never joined, even when they look alike (they are listed in the doc as "may be the same person"
// for the owner to decide). When the evidence disagrees or no name is found, the file goes under "Ragi not identified".
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const BACKEND = path.join(HERE, '..', 'backend');
const { readTags } = require(path.join(BACKEND, 'scripts', 'kirtan-sort.js'));
const { nameKey } = require(path.join(BACKEND, 'raginames.js'));
const { foldLatin } = require(path.join(BACKEND, 'namefold.js'));
const LL = require(path.join(BACKEND, 'locallibrary.js'));
const BA = require(path.join(BACKEND, 'baniaudio.js'));

export const UNKNOWN = LL.UNKNOWN;
export const MIN_BYTES = 300 * 1024;
const AUDIO = new RegExp(`(${Object.keys(LL.TYPES).map((e) => e.replace('.', '\\.')).join('|')})$`, 'i');

const s = (v) => (v == null ? '' : String(v)).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
const flat = (v) => s(v).toLowerCase().replace(/[_\-.,()[\]{}]+/g, ' ').replace(/\s+/g, ' ').trim();

// ---------- is it kirtan? ----------
// Words in a folder name that say it is not kirtan singing.
const NOT_FOLDER = /\b(katha|kathaa|vichar|vichaar|vyakhya|vyakhay|vyakhia|viyakhia|vakhia|steek|teeka|simran|simrans|paath|path|paths|nitnem|ringtone|ringtones|rintones|subliminal|ajapa|course|video|videos|lecture|speech|ardas|sehaj|sahej|dasam|chandi|maskin|trailer|trailor|introduction|affirmation|affirmations|invocation|mool mantar|mool mantra|sarab ro|sarb rog|aukhad nam|rehat|maryada|mahatam|shaheedi|sakhi|sakhia|akal ustat|jaap sahib|jap sahib|japji sahib|jap ji sahib|rehras sahib|rehraas sahib|anand sahib|chaupai sahib|sukhmani sahib|sukhmani|sohila sahib|baraha maha|barah maha|bareh maha|bawan akhri|baavan akhri|baavan akhree|sawaiye|swaiye|kirtan sohil\w*|sohil\w*|sohel\w*|shabad hazar\w*|thakur singh|gts)\b/;
// Words in a file name that say so. Tighter than the folders': a kirtan can be named "Bin Simran Jo Jivan Balna".
const NOT_NAME = /\b(katha|kathaa|vichar|vichaar|vyakhya|vyakhay|vyakhia|viyakhia|vakhia|steek|teeka|paath|ringtone|ringtones|subliminal|trailer|trailor|introduction|nitnem path|japji sahib|jaap sahib|jap sahib|rehras sahib|rehraas sahib|anand sahib|chaupai sahib|sukhmani sahib|sohila sahib|baraha maha|barah maha|bareh maha|baavan akhri|baavan akhree|sawaiye|swaiye|kirtan sohil\w*|sohil\w*|sohel\w*|shabad hazar\w*|thakur singh|gts)\d*\b|^avseq|(?:^| )(?:best|naam|waheguru|satnam|ajapa|jap)\s+simran\b|simran\s*(?:sadhna|abhyaas|mix|loop|sound)\b|(?:^| )simran\s*$/;
const KIRTAN = /\b(kirtan|keertan|kirtana|shabad|shabads|sabad|shabd|amrit ?vela|amritvela|atam ras|sikhsangeet|raagi|ragi|hazoori)\b/;
const BARE_NAAM = /^(?:\d+\s*)*(?:waheguru|wahe guru|satnam|sat nam|ji|jaap|jap)(?:\s+(?:waheguru|wahe guru|satnam|sat nam|ji|jaap|jap|\d+))*$/;

// { keep: bool, why: string }: for one file by its folders (nearest first), its name and tags. knownRagi: a ragi of the library was found.
export function judge({ folders, name, tags = {}, knownRagi = false }) {
  const stem = flat(name.replace(/\.[a-z0-9]{2,4}$/i, ''));
  const dirs = folders.map(flat);
  for (const d of dirs) { const m = NOT_FOLDER.exec(d); if (m) return { keep: false, why: `folder says ${m[1]}` }; }
  // The title tag counts like the name; the album does not (an album called "Naam Simran" can hold shabads).
  const t = flat(`${tags.title || ''}`), album = flat(`${tags.album || ''}`);
  for (const [text, label] of [[stem, 'name'], [t, 'title']]) {
    if (!text) continue;
    const m = NOT_NAME.exec(text); if (m) return { keep: false, why: `${label} says ${(m[1] || m[0]).trim() || 'simran'}` };
  }
  const bare = stem.replace(/^\d+\s*/, '');
  if (BARE_NAAM.test(bare)) return { keep: false, why: 'only the Name repeated (simran)' };
  const hay = [...dirs, stem, t, album].join(' | ');
  if (KIRTAN.test(hay)) return { keep: true, why: 'kirtan word in the folder or name' };
  if (knownRagi) return { keep: true, why: 'a ragi of the library' };
  return { keep: false, why: 'nothing says it is kirtan' };
}

// ---------- the ragi's name ----------
const HONOR = new Set(['bhai', 'bibi', 'sant', 'giani', 'gyani', 'prof', 'professor', 'dr', 'baba', 'jathedar', 'pandit', 'ustad', 'bhaji', 'sahib']);
const SURNAME = new Set(['singh', 'kaur', 'singhni']);
const TAIL_WORD = new Set(['khalsa', 'riar', 'rangila', 'jodhpuri', 'taan', 'grewal', 'patiala', 'sethi', 'ji', 'jee']);
const NOT_A_NAME = /\b(waheguru|gurbani|shabad|kirtan|simran|unknown|various|track|album|audio|guru|satguru|satgur|dhan|waho|gobind|nanak|arjan|tegh|hargobind|bani|baani|vyakhya|katha|ringtone)\b/;
const TAIL_STOP = new Set(['tusi', 'mehar', 'karo', 'live', 'part', 'new', 'old', 'best', 'full', 'song', 'songs', 'audio', 'mp3', 'kirtan', 'shabad', 'the', 'and', 'with', 'by', 'ka', 'ki', 'ke', 'da', 'di', 'de', 'mera', 'meri', 'tera', 'teri', 'hai', 'hain', 'nahi', 'naam', 'name', 'sahib']);
const WALE = new Set(['wale', 'wala', 'vale', 'vala', 'waale', 'valeh', 'waley']);
const GROUP = /\b(council|group|jatha|ragis?|raagis?)\b/i;

// A name cleaned of site marks, bracketed tags and track numbers: "01 - Bhai Test Singh Ji [PBReligous]" -> "Bhai Test Singh Ji".
export function cleanName(text) {
  let t = s(text).replace(/\.[a-z0-9]{2,4}$/i, '').replace(/_/g, ' ');
  t = t.replace(/\s*[[(]\s*(?:www\.)?[^)\]]*\.(?:com|net|org|in|fm|tv|co|info|biz|pk|me)\s*[\])]/gi, ' ').replace(/\s*\[[^\]]*\]/g, ' ');
  t = t.replace(/\b(?:www\.)?[\w-]+\.(?:com|net|org|in|fm|tv|co|info|biz|pk|me)\b\w*/gi, ' ').replace(/[-–]\s*(?:jatthd|djpunjab|vipjatt)\S*/gi, ' ');
  t = t.replace(/^\s*\d{1,3}\s*[-._)]*\s*/, '');
  return s(t.replace(/^[\s\-–.,:]+|[\s\-–.,:]+$/g, ''));
}
// The words of a name that tell people apart (the library's own identity, nameKey, but as a list).
// Spelled the way the library spells identity (foldLatin: "Surender" and "Surinder" are one word), so the same name written two ways is one name.
const keyWords = (name) => s(name).toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter((w) => w && !['bhai', 'sahib', 'saheb', 'ji', 'jee', 'wale', 'wala', 'waale', 'vale', 'vala', 'valeh', 'waley'].includes(w))
  .map((w) => (/^[a-z0-9]+$/.test(w) ? foldLatin(w === 'shri' ? 'sri' : w) : w));

// Does this text look like a person's or a jatha's name (and not a title)?
export function looksLikeName(text) {
  const t = cleanName(text);
  if (!t || t.length > 90) return false;
  const lower = flat(t);
  if (NOT_A_NAME.test(lower) || /\d/.test(lower)) return false;
  const bracket = /[(][^)]*[)]\s*$/.test(t) ? t.replace(/\s*[(][^)]*[)]\s*$/, '') : t;
  const words = flat(bracket).split(' ').filter(Boolean);
  if (words.length < 2 || words.length > 9) return false;
  // honorifics first, then up to three name words, the surname, then a known tail word or a place with "wale"
  let i = 0; while (i < words.length && HONOR.has(words[i])) i++;
  const rest = words.slice(i);
  const at = rest.findIndex((w) => SURNAME.has(w));
  if (at < 1 || at > 3) return false;
  const after = rest.slice(at + 1);
  if (!after.length) return true;
  // a known tail word, or one more word (a surname or a town: "Singh Sodhi", "Singh Kanpuri"), after an optional "Ji"
  const last = after[after.length - 1];
  if (after.length === 1 && TAIL_WORD.has(last)) return true;
  if (after.length <= 2 && (after.length === 1 || after[0] === 'ji' || after[0] === 'jee') && /^[a-z]{3,}$/.test(last) && !TAIL_STOP.has(last) && !WALE.has(last)) return true;
  const w = after.findIndex((x) => WALE.has(x));
  return w >= 1 && w === after.length - 1 && after.length <= 4;
}
// A library name that may be taken for a person or a jatha: the library also holds a few names that are really Shabad titles.
const libOk = (name) => looksLikeName(name) || GROUP.test(name);

// The text pieces of a file name worth trying as a name: the whole name and each part between " - ".
function filePieces(name) {
  const stem = name.replace(/\.[a-z0-9]{2,4}$/i, '').replace(/_/g, ' ');
  const parts = stem.split(/\s+[-–|]\s+|\s-|-\s/).map(cleanName).filter(Boolean);
  return [...new Set([cleanName(stem), ...parts])].filter(Boolean);
}

// The library's ragi for a name, exactly (or through the owner's merges), or ''.
function libraryName(text, lib) {
  const c = s(lib.canon(text));
  const k = nameKey(c);
  const name = k && lib.full.has(k) ? lib.full.get(k) : '';
  return name && libOk(name) ? name : '';
}

// One file's ragi from its tags, name and folders. Returns { ragi, how, note, from: 'library' | 'name' | '' , folderOnly, words }.
export function ragiOfFile(file, lib) {
  const ev = [];
  const add = (text, where) => { const c = cleanName(text); if (c) ev.push({ text: c, where }); };
  add(file.tags.artist, 'artist tag'); add(file.tags.albumArtist, 'album artist tag');
  for (const p of filePieces(file.name)) add(p, 'file name');
  file.folders.slice(0, 4).forEach((f) => add(f, 'folder'));
  // A candidate is a name of the library or a text that looks like a name.
  const cands = [];
  for (const e of ev) {
    const inLib = libraryName(e.text, lib);
    if (inLib || looksLikeName(e.text)) cands.push({ ...e, words: keyWords(e.text), lib: inLib });
  }
  if (!cands.length) return { ragi: '', how: '', note: 'No ragi name in the tags, the file name or the folders', from: '' };
  // The same person at different lengths ("Harjinder Singh", "Harjinder Singh (Sri Nagar Wale)"): the words of one are all in
  // the other. The longer spelling stands for both. A name that is not inside another is a different person: unsure.
  const sorted = [...cands].sort((a, b) => b.words.length - a.words.length);
  const groups = [];
  for (const c of sorted) {
    const g = groups.find((x) => c.words.every((w) => x.rep.words.includes(w)));
    if (g) g.members.push(c); else groups.push({ rep: c, members: [c] });
  }
  if (groups.length > 1) return { ragi: '', how: '', note: `Two different names: ${groups.slice(0, 3).map((g) => g.rep.text).join(' and ')}`, from: '' };
  const g = groups[0], rep = g.rep;
  // Only the longest spelling is looked up in the library (with the owner's merges), so "Bhai Harjinder Singh" with a
  // folder saying "Delhi Wale" is not taken for the Sri Nagar one.
  const best = libraryName(rep.text, lib);
  const nonFolder = g.members.filter((m) => m.where !== 'folder');
  return {
    ragi: best || rep.text, how: (best ? '' : 'name ') + (nonFolder[0] || g.members[0]).where, note: '',
    from: best ? 'library' : 'name', folderOnly: nonFolder.length === 0, words: rep.words,
  };
}

// The names the library holds, by identity: { full: Map nameKey -> name, canon }.
export function libraryNames(names, canon = (x) => x) {
  const full = new Map();
  for (const n of names) { const name = s(n); const k = nameKey(name); if (k && !full.has(k)) full.set(k, name); }
  return { full, canon };
}

// ---------- Nitnem and paath: the bani and the reciter ----------
// The owner's own readings of the banis (Japji Sahib, Rehras Sahib, Sukhmani Sahib ...), listed apart from the kirtan: by bani,
// then by reciter. The bani is the one backend/baniaudio.js reads from the file name or the title tag (the same rules the
// Paath audio screen uses; a name of two banis or talk about a bani matches none); the reciter comes from the tags, the file
// name and the folders as for kirtan, or a "... Jatha" in them. Katha, vichar, vyakhya, steek, lectures, ringtones, courses,
// simran and the Giani Thakur Singh katha sets are never listed here.
export const UNKNOWN_RECITER = LL.UNKNOWN_RECITER;
const NOT_PAATH_FOLDER = /\b(katha|kathaa|vichar|vichaar|vyakhya|vyakhay|vyakhia|viyakhia|vakhia|steek|teeka|simran|simrans|ringtone|ringtones|rintones|subliminal|ajapa|course|video|videos|lecture|speech|maskin|trailer|trailor|introduction|affirmation|affirmations|invocation|sarab ro|sarb rog|aukhad nam|thakur singh|gts)\b/;
const NOT_PAATH_NAME = /\b(thakur singh|gts|maskin|maskeen|vyakhay|vayakhya|vayakhia|mahatam|mahaatam|mahattam|mahatma)\d*\b/;
// A folder cut into "81 PART", "24 PART" ... is a bani explained pauri by pauri (katha), not one reading of it.
const SERIES_FOLDER = /\b\d{1,3} parts?\b|\b(vayakhya|vayakhia|mahatam|mahaatam|mahattam|mahatma)\b/;
const JATHA = /((?:[a-z.']+\s+){1,3}jath(?:a|aa|ha))\b/i;
// Words that make a "... Jatha" text a title and not a jatha ("Bani" itself is a fine word in a jatha's name).
const JATHA_BAD = /\b(waheguru|gurbani|shabad|kirtan|simran|unknown|various|track|album|audio|sahib|ji)\b/;
// "Bhai Jarnail Singh Ji" inside a longer folder name ("atoz Nitnem Bhai Jarnail Singh Ji 16KBPS 37 bani") or in brackets.
const HONOUR_NAME = /\b((?:bhai|bibi|giani|gyani|sant|baba|prof|dr)\.?\s+(?:[a-z]+\s+){1,3}(?:singh|kaur))(?:\s+(?:ji|jee))?\b/i;
// A name written all in capitals ("BHAI GURIQBAL SINGH JI") is shown in ordinary capitals.
const tidy = (n) => (n === n.toUpperCase() && /[A-Z]/.test(n) ? n.replace(/^NN\s+/, '').toLowerCase().replace(/(^|[\s(])([a-z])/g, (m, a, b) => a + b.toUpperCase()) : n);

// The bani of one file by its name, title tag and (for a bare "Part 2" or "03") the album, or null.
export function baniOfFile(file) {
  const tags = file.tags || {};
  if (file.folders.some((d) => NOT_PAATH_FOLDER.test(flat(d)) || SERIES_FOLDER.test(flat(d)))) return null;
  const stem = file.name.replace(/\.[a-z0-9]{2,4}$/i, '');
  if (NOT_PAATH_NAME.test(flat(stem)) || NOT_PAATH_NAME.test(flat(tags.title || ''))) return null;
  const album = s(tags.album);
  for (const text of [stem, s(tags.title)]) { if (!text) continue; const id = BA.baniOfTitle(text, album); if (id) return id; }
  return null;
}

// One file's reciter: the same evidence as the ragi of a kirtan, else a jatha named in it. '' when none is found.
function reciterOfFile(file, lib) {
  const r = ragiOfFile(file, lib);
  if (r.ragi) return { name: tidy(r.ragi), how: r.how, from: r.from };
  if (/^Two different names/.test(r.note)) return { name: '', how: r.note, from: '' };
  const tags = file.tags || {};
  const texts = [tags.artist, tags.albumArtist, ...filePieces(file.name), ...file.folders.slice(0, 3)].map(cleanName).filter(Boolean);
  for (const t of texts) { const m = JATHA.exec(t); if (m && !JATHA_BAD.test(flat(m[1]))) return { name: tidy(s(m[1])), how: 'jatha in the tags, name or folder', from: 'name' }; }
  // A name inside a longer folder or file name, or in brackets: only when one name is there (two different ones are left unsure).
  const raw = [...file.folders.slice(0, 3), file.name.replace(/\.[a-z0-9]{2,4}$/i, '')];
  for (const t of raw) {
    const found = [...new Set([...t.replace(/_/g, ' ').matchAll(new RegExp(HONOUR_NAME.source, 'gi'))].map((m) => nameKey(m[1])).filter(Boolean))];
    if (found.length === 1) { const m = HONOUR_NAME.exec(t.replace(/_/g, ' ')); if (m && !NOT_A_NAME.test(flat(m[1]))) return { name: tidy(s(m[1])), how: 'name inside a folder or file name', from: 'name' }; }
    if (found.length > 1) break;
  }
  return { name: '', how: r.note, from: '' };
}

// ---------- the folder ----------
function walk(root, out, skipped) {
  const stack = [path.resolve(root)];
  while (stack.length) {
    const dir = stack.pop();
    let list; try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch { skipped.unreadable++; continue; }
    for (const d of list) {
      const full = path.join(dir, d.name);
      if (d.isSymbolicLink()) continue;
      if (d.isDirectory()) { stack.push(full); continue; }
      if (!d.isFile() || !AUDIO.test(d.name)) continue;
      let st; try { st = fs.statSync(full); } catch { skipped.unreadable++; continue; }
      const rel = path.relative(path.resolve(root), full).split(path.sep);
      out.push({ path: full, rel: rel.join('/'), name: d.name, bytes: st.size, folders: rel.slice(0, -1).reverse() });
    }
  }
}
const sha1 = (file) => {
  const h = crypto.createHash('sha1'), fd = fs.openSync(file, 'r'), buf = Buffer.alloc(1 << 20);
  try { let n; while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) h.update(buf.subarray(0, n)); } finally { fs.closeSync(fd); }
  return h.digest('hex');
};
// The title shown: the tag, else the file name, without track numbers, the ragi's name and site marks.
export function titleOf(file, ragi) {
  const raw = s(file.tags.title) || file.name.replace(/\.[a-z0-9]{2,4}$/i, '');
  let t = cleanName(raw).replace(/\s*-?\s*(?:sikhsangeet|sikhlive)\S*/gi, ' ');
  const pieces = t.split(/\s+[-–]\s+/).map(s).filter(Boolean);
  if (pieces.length > 1) {
    const keep = pieces.filter((p) => { const k = nameKey(p); return !(ragi && k && (k === nameKey(ragi) || nameKey(ragi).includes(k))); });
    if (keep.length) t = keep.join(' - ');
  }
  return s(t).slice(0, 200) || s(file.name).slice(0, 200);
}

// ---------- the whole scan ----------
// files: [{ path, rel, name, bytes, folders, tags, sha1 }]. Returns { items, skipped: { reason: count }, groups }.
export function classify(files, lib) {
  const skipped = {}, skipExamples = {};
  const skip = (why, f) => { skipped[why] = (skipped[why] || 0) + 1; (skipExamples[why] = skipExamples[why] || []).length < 3 && skipExamples[why].push(f.rel); };
  const seen = new Map(); const rows = []; const paathRows = [];
  for (const f of files) {
    if (f.bytes < MIN_BYTES) { skip('under 300 KB', f); continue; }
    // The same recording twice: the same bytes, or the same size under the same name (a copy in another folder, with its
    // track number or tags changed). The first by path is kept.
    const named = `${f.bytes}|${flat(f.name.replace(/\.[a-z0-9]{2,4}$/i, '')).replace(/^\d+\s*/, '')}`;
    if ((f.sha1 && seen.has(f.sha1)) || seen.has(named)) { skip('the same recording as another file', f); continue; }
    if (f.sha1) seen.set(f.sha1, f.rel);
    seen.set(named, f.rel);
    const r = ragiOfFile(f, lib);
    const j = judge({ folders: f.folders, name: f.name, tags: f.tags, knownRagi: r.from === 'library' });
    if (!j.keep) {
      skip(j.why, f);
      const baniId = baniOfFile(f);
      if (baniId) paathRows.push({ f, baniId, rec: reciterOfFile(f, lib) });
      continue;
    }
    rows.push({ f, r });
  }
  // A file whose only evidence is its folder takes the longer spelling its neighbours' tags give ("Darshan Singh Khalsa" in the
  // folder, "Prof Darshan Singh Khalsa" in the tags), when one spelling covers the folder's words.
  const byDir = new Map();
  for (const { f, r } of rows) if (r.ragi && !r.folderOnly) { const d = f.folders[0] || ''; const m = byDir.get(d) || new Map(); m.set(r.ragi, (m.get(r.ragi) || 0) + 1); byDir.set(d, m); }
  for (const x of rows) {
    if (!x.r.ragi || !x.r.folderOnly || x.r.from === 'library') continue;
    const sib = byDir.get(x.f.folders[0] || '');
    const best = sib ? [...sib].filter(([n]) => keyWords(n).length > x.r.words.length && x.r.words.every((w) => keyWords(n).includes(w))).sort((a, b) => b[1] - a[1])[0] : null;
    if (best && best[1] >= 2) { x.r.ragi = best[0]; x.r.how = 'name folder, spelling of its tags'; }
  }
  // One spelling per name: the commonest one seen (the library's own spelling for its ragis).
  const spelling = new Map();
  for (const { r } of rows) if (r.ragi) { const k = nameKey(r.ragi); const m = spelling.get(k) || new Map(); m.set(r.ragi, (m.get(r.ragi) || 0) + 1); spelling.set(k, m); }
  const shown = (name) => {
    const own = lib.full.get(nameKey(name));
    if (own && libOk(own)) return own;
    return [...spelling.get(nameKey(name))].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
  };
  const items = rows.map(({ f, r }) => {
    const ragi = r.ragi ? shown(r.ragi) : UNKNOWN;
    return { id: LL.itemId(f.rel), file: f.rel, ragi, title: titleOf(f, ragi === UNKNOWN ? '' : ragi), bytes: f.bytes, how: r.ragi ? r.how : r.note, inLibrary: !!r.ragi && r.from === 'library' };
  });
  items.sort((a, b) => a.ragi.localeCompare(b.ragi) || a.title.localeCompare(b.title) || a.file.localeCompare(b.file));
  // The Nitnem and paath list: one spelling per reciter (the commonest seen, the library's own for its ragis).
  const spell = new Map();
  for (const { rec } of paathRows) if (rec.name) { const k = nameKey(rec.name); const m = spell.get(k) || new Map(); m.set(rec.name, (m.get(rec.name) || 0) + 1); spell.set(k, m); }
  const reciter = (name) => {
    if (!name) return UNKNOWN_RECITER;
    const own = lib.full.get(nameKey(name));
    if (own && libOk(own)) return own;
    return [...spell.get(nameKey(name))].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
  };
  const paath = paathRows.map(({ f, baniId, rec }) => {
    const who = reciter(rec.name);
    return { id: LL.itemId(f.rel), file: f.rel, baniId, reciter: who, title: titleOf(f, who === UNKNOWN_RECITER ? '' : who), bytes: f.bytes, how: rec.name ? rec.how : rec.how || 'No reciter name in the tags, the file name or the folders' };
  });
  paath.sort((a, b) => a.baniId - b.baniId || (a.reciter === UNKNOWN_RECITER) - (b.reciter === UNKNOWN_RECITER) || a.reciter.localeCompare(b.reciter) || a.title.localeCompare(b.title) || a.file.localeCompare(b.file));
  return { items, paath, skipped, skipExamples };
}

// Counts per ragi: [{ name, count, inLibrary, known }], the library's own first, "Ragi not identified" last.
export function countByRagi(items) {
  const m = new Map();
  for (const it of items) { const x = m.get(it.ragi) || { name: it.ragi, count: 0, inLibrary: false }; x.count++; x.inLibrary = x.inLibrary || it.inLibrary; m.set(it.ragi, x); }
  return [...m.values()].sort((a, b) => (a.name === UNKNOWN) - (b.name === UNKNOWN) || b.count - a.count || a.name.localeCompare(b.name));
}
// Counts per bani and reciter: [{ baniId, name, count, reciters: [{ name, count }] }], the Nitnem banis first in their daily order.
export function countByBani(paath) {
  const order = [2, 4, 6, 9, 10, 21, 23, 24];
  const by = new Map();
  for (const it of paath) { const m = by.get(it.baniId) || new Map(); m.set(it.reciter, (m.get(it.reciter) || 0) + 1); by.set(it.baniId, m); }
  const rank = (id) => { const i = order.indexOf(id); return i < 0 ? 100 + id : i; };
  return [...by.entries()].sort((a, b) => rank(a[0]) - rank(b[0])).map(([baniId, m]) => {
    const reciters = [...m.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => (a.name === UNKNOWN_RECITER) - (b.name === UNKNOWN_RECITER) || b.count - a.count || a.name.localeCompare(b.name));
    return { baniId, name: LL.BANI_NAMES[baniId] || String(baniId), count: reciters.reduce((n, r) => n + r.count, 0), reciters };
  });
}
// Names that are not in the library but share all the words of one that is (or of each other): "may be the same person".
export function maybeSame(rows, lib) {
  const out = [];
  const libWords = [...lib.full.values()].map((n) => ({ name: n, words: keyWords(n.replace(/\([^)]*\)/g, ' ')) }));
  for (const r of rows) {
    if (r.name === UNKNOWN || r.inLibrary) continue;
    const w = keyWords(r.name.replace(/\([^)]*\)/g, ' '));
    const like = libWords.filter((l) => l.words.length >= 2 && (l.words.every((x) => w.includes(x)) || w.every((x) => l.words.includes(x)))).map((l) => l.name);
    if (like.length) out.push({ name: r.name, count: r.count, like });
  }
  return out;
}

export function renderDoc({ root, rows, total, skipped, skipExamples, maybe, madeOn }) {
  const lines = [
    '# Gurmat folder: kirtan by ragi', '',
    `Made by \`node scripts/scan-gurmat.mjs <music folder> <DATA_DIR> --doc docs/gurmat-ragi-list.md\` on ${madeOn}.`,
    `Folder scanned: \`${root}\`. These recordings are private: the server lists and plays them only to the signed-in owner (see docs/LOCAL-LIBRARY.md). The audio is never copied, moved or uploaded.`, '',
    `**${total} recordings** under **${rows.filter((r) => r.name !== UNKNOWN).length} ragis**` + (rows.some((r) => r.name === UNKNOWN) ? `, and ${rows.find((r) => r.name === UNKNOWN).count} under "${UNKNOWN}".` : '.'), '',
    '| Ragi | Recordings | Where the name comes from |', '| --- | ---: | --- |',
    ...rows.map((r) => `| ${r.name.replace(/\|/g, '/')} | ${r.count} | ${r.name === UNKNOWN ? 'not sure: no name, or two different names' : r.inLibrary ? 'a ragi already in the Kirtan library' : 'exact name from the tags, file name or folder'} |`), '',
  ];
  if (maybe.length) {
    lines.push('## May be the same person', '', 'These names are kept apart because the words do not match exactly. If one is the same person as a ragi of the library, merge them in the dashboard (Merge ragi names).', '');
    for (const m of maybe) lines.push(`- ${m.name} (${m.count}) - like ${m.like.slice(0, 3).join('; ')}`);
    lines.push('');
  }
  lines.push('## Left out', '', '| Reason | Files | Example |', '| --- | ---: | --- |');
  for (const [why, n] of Object.entries(skipped).sort((a, b) => b[1] - a[1])) lines.push(`| ${why} | ${n} | ${(skipExamples[why] || [])[0] ? '`' + skipExamples[why][0].replace(/\|/g, '/') + '`' : ''} |`);
  lines.push('');
  return lines.join('\n');
}

// ---------- the command ----------
export function scan(root, dataDir, { log = () => {}, names = null, canon = (x) => x } = {}) {
  let lib;
  if (names) lib = libraryNames(names, canon);
  else {
    try {
      const { libraryEntries } = require(path.join(BACKEND, 'scripts', 'kirtan-sort.js'));
      const { entries, canon: c } = libraryEntries(dataDir);
      lib = libraryNames(entries.map((e) => e.ragi).filter(Boolean), c);
    } catch (e) { log(`No Kirtan library in ${dataDir} (${e.message}): no ragi can be matched to one; every name stays exact.`); lib = libraryNames([]); }
  }
  const files = [];
  walk(root, files, { unreadable: 0 });
  files.sort((a, b) => a.rel.localeCompare(b.rel));
  log(`Found ${files.length} audio files. Reading their tags...`);
  // Cheap first: the path alone can rule a file out; only the others are read.
  const bySize = new Map();
  files.forEach((f) => { f.tags = { title: '', artist: '', albumArtist: '', album: '' }; f.sha1 = ''; bySize.set(f.bytes, (bySize.get(f.bytes) || 0) + 1); });
  let done = 0;
  for (const f of files) {
    if (f.bytes >= MIN_BYTES && !judge({ folders: f.folders, name: f.name, knownRagi: true }).keep && !baniOfFile(f)) { f.out = true; continue; }
    f.tags = readTags(f.path);
    if (bySize.get(f.bytes) > 1) { try { f.sha1 = sha1(f.path); } catch { /* not hashed: not treated as a copy */ } }
    if (++done % 200 === 0) log(`  ${done} read`);
  }
  const res = classify(files, lib);
  const rows = countByRagi(res.items);
  const file = { format: LL.FORMAT, root: path.resolve(root), made: new Date().toISOString(), items: res.items.map(({ id, file: rel, ragi, title, bytes, how }) => ({ id, file: rel, ragi, title, bytes, how })),
    paath: res.paath.map(({ id, file: rel, baniId, reciter, title, bytes, how }) => ({ id, file: rel, baniId, reciter, title, bytes, how })) };
  const checked = LL.cleanFile(file);
  if (checked.paath.length !== file.paath.length) throw new Error(`${file.paath.length - checked.paath.length} listed Nitnem and paath files would be refused by the server (path, name or bani); nothing was written.`);
  if (checked.items.length !== file.items.length) throw new Error(`${file.items.length - checked.items.length} listed files would be refused by the server (path or name); nothing was written.`);
  return { file, rows, banis: countByBani(res.paath), paath: res.paath, maybe: maybeSame(rows, lib), skipped: res.skipped, skipExamples: res.skipExamples, total: res.items.length, found: files.length };
}

function main(argv) {
  const args = argv.filter((a) => a !== '--doc');
  const di = argv.indexOf('--doc');
  const docFile = di >= 0 ? argv[di + 1] : '';
  const pos = args.filter((a) => a !== docFile);
  if (pos.length !== 2) throw new Error('Usage: node scripts/scan-gurmat.mjs <music folder> <DATA_DIR> [--doc <file.md>]');
  const [root, dataDir] = pos.map((p) => path.resolve(p));
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) throw new Error(`${root} is not a folder`);
  if (!fs.existsSync(dataDir) || !fs.statSync(dataDir).isDirectory()) throw new Error(`${dataDir} is not a folder`);
  const r = scan(root, dataDir, { log: (m) => console.log(m) });
  const out = path.join(dataDir, LL.FILE);
  fs.writeFileSync(out + '.tmp', JSON.stringify(r.file, null, 1));
  fs.renameSync(out + '.tmp', out);
  console.log(`${r.paath.length} Nitnem and paath recordings under ${r.banis.length} banis.`);
  for (const b of r.banis) console.log(`  ${b.count}  ${b.name}: ${b.reciters.map((x) => `${x.name} ${x.count}`).join('; ')}`);
  console.log(`${r.total} recordings under ${r.rows.filter((x) => x.name !== UNKNOWN).length} ragis written to ${out}`);
  for (const x of r.rows.slice(0, 12)) console.log(`  ${x.count}  ${x.name}`);
  if (docFile) {
    const doc = renderDoc({ root, rows: r.rows, total: r.total, skipped: r.skipped, skipExamples: r.skipExamples, maybe: r.maybe, madeOn: new Date().toISOString().slice(0, 10) });
    fs.mkdirSync(path.dirname(path.resolve(docFile)), { recursive: true });
    fs.writeFileSync(path.resolve(docFile), doc);
    console.log(`Count per ragi written to ${path.resolve(docFile)}`);
  }
  console.log('The audio was only read: nothing was copied, moved or sent anywhere.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exit(1); }
}
