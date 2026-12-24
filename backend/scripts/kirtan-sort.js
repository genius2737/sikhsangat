#!/usr/bin/env node
// Sorts the owner's downloaded kirtan files by the Kirtan library's ragi names, and gives the app our own copies in
// place of the outside links for those same Shabads (backend/kirtanlocal.js, feat_kirtan_local, docs/KIRTAN-LIBRARY.md).
//
// Dry run (reads only; writes the plan):
//   npm run kirtan:sort -- --data <DATA_DIR> --scan <folder> [--scan <folder> ...] --dest <folder> [--out <folder>]
// Apply the plan he checked (copies; the originals are never moved, changed or deleted):
//   npm run kirtan:sort -- --data <DATA_DIR> --dest <folder> --apply <plan.csv>
//
//   --data   the backend data folder (library.json, kirtan.json, pothi.json, ragi-names.json, ...)
//   --scan   where the downloads are (whole drive allowed); work folders of the app are left out
//   --dest   where the sorted copies go, one folder per ragi (the app plays them from there)
//   --out    where the plan goes (default: <dest>\..\kirtan-sort-plans\<date-time>)
// The plan: plan.csv (every file), review.csv and review-folders.csv (no sure ragi), links.csv (the links our copies
// take the place of), summary.txt. --apply copies the rows with Action = sort (a review row the owner gave a Ragi and set
// to sort is copied too), skips a file already copied, and writes <data>\kirtan-local.json.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const KL = require('../kirtanlocal');
const L = require('../library');
const K = require('../kirtanlibrary');
const RN = require('../raginames');
const artists = require('../artists');
const pothi = require('../pothi');
const listen = require('../listenseed');
const removed = require('../kirtanremoved');
const KR = require('../kirtanraags');

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const opts = (name) => args.flatMap((a, i) => (a === name && args[i + 1] ? [args[i + 1]] : []));
const HERE = process.env.INIT_CWD || process.cwd();
const fromHere = (p) => path.resolve(HERE, p);

const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw new Error(`${f} is not valid JSON: ${e.message}`); } };
const writeFile = (f, text) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.tmp', text); fs.renameSync(f + '.tmp', f); };
const cell = (v) => { const t = v == null ? '' : String(v); return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
const toCsv = (head, rows) => '\uFEFF' + [head, ...rows.map((r) => head.map((h) => r[h]))].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
const gb = (n) => (n / 1e9).toFixed(1) + ' GB';

// ---------- the library as the app shows it (the same steps as kirtanEntries in server.js) ----------
function libraryEntries(dataDir) {
  const lib = readJson(path.join(dataDir, 'library.json'), null);
  if (!lib) throw new Error(`No library.json in ${dataDir}. Pass --data with the backend data folder.`);
  const data = L.checkLibrary(lib);
  const quiet = { log: () => {} };
  const off = removed.create(dataDir, quiet).blocked();
  const ragi = RN.create(dataDir, quiet);
  const rename = { canon: ragi.canon, nameOf: ragi.nameOf, moved: (id, base) => { const m = ragi.data().moves[id]; return !!m && m.base === base; } };
  const settings = L.cleanSettings(readJson(path.join(dataDir, 'library-settings.json'), {}));
  const credits = artists.cleanCredits(readJson(path.join(dataDir, 'library-credits.json'), {}));
  const index = L.buildIndex({ ...data, tracks: data.tracks.filter((t) => !off.has(`library:${t.id}`)) }, settings, credits, rename);
  const rows = (readJson(path.join(dataDir, 'kirtan.json'), []) || []).filter((r) => r && !off.has(`list:${r.id}`) && listen.isShown(r))
    .map((r) => (r.artist ? { ...r, artist: ragi.nameOf(`list:${r.id}`, String(r.artist).trim()) } : r));
  let links = null; try { links = pothi.cleanLinks(readJson(path.join(dataDir, 'pothi.json'), null)); } catch {}
  let entries = K.buildEntries({ rows, tracks: index.all(), pothiLinks: links });
  try { const raags = KR.cleanFile(readJson(path.join(dataDir, 'kirtan-raags.json'), null)); if (raags.size) entries = KR.applyList(entries, raags); } catch {}
  return { entries, canon: ragi.canon };
}

// ---------- finding the files ----------
const AUDIO = /\.(mp3|m4a)$/i;
// The app's own work folders and our output: never taken as downloads.
const SKIP = /[\\/](\$recycle\.bin|system volume information|node_modules|\.git|kirtan-by-ragi|kirtan-sort-plans|kirtan-sort|raag-list|sing-kit|sing|cleaned|amritvela|sehaj-paath[^\\/]*|windowsapps|tmp|temp|cache)([\\/]|$)/i;
const MIN_BYTES = 300 * 1024;
function walk(root, dest, out, skipped) {
  const destKey = path.resolve(dest).toLowerCase();
  const stack = [path.resolve(root)];
  while (stack.length) {
    const dir = stack.pop();
    const key = dir.toLowerCase();
    if (key === destKey || key.startsWith(destKey + path.sep)) continue;
    let list; try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch { skipped.unreadable++; continue; }
    for (const d of list) {
      const full = path.join(dir, d.name);
      if (d.isSymbolicLink()) continue;
      if (d.isDirectory()) { if (!SKIP.test(path.sep + d.name + path.sep)) stack.push(full); else skipped.workFolders++; continue; }
      if (!d.isFile() || !AUDIO.test(d.name)) continue;
      // The kirtan batch's working copies (kirtan\<track id>\audio.mp3) are copies of Library tracks already listed.
      if (/^audio\.mp3$/i.test(d.name) && /^[0-9a-f]{12}$/.test(path.basename(dir))) { skipped.batchCopies++; continue; }
      let st; try { st = fs.statSync(full); } catch { skipped.unreadable++; continue; }
      if (st.size < MIN_BYTES) { skipped.small++; continue; }
      out.push({ path: full, name: d.name, bytes: st.size, folders: path.relative(path.parse(full).root, dir).split(path.sep).filter(Boolean).reverse() });
    }
  }
}

// ---------- ID3 tags (v2.2, v2.3, v2.4 and v1): title, artist, album artist, album ----------
function text(buf) {
  if (!buf.length) return '';
  const enc = buf[0], b = buf.subarray(1);
  let t;
  if (enc === 1 || enc === 2) {
    let le = enc === 1, x = b;
    if (x[0] === 0xff && x[1] === 0xfe) { le = true; x = x.subarray(2); } else if (x[0] === 0xfe && x[1] === 0xff) { le = false; x = x.subarray(2); }
    if (!le) { x = Buffer.from(x); for (let i = 0; i + 1 < x.length; i += 2) { const c = x[i]; x[i] = x[i + 1]; x[i + 1] = c; } }
    t = x.subarray(0, x.length - (x.length % 2)).toString('utf16le');
  } else t = b.toString(enc === 3 ? 'utf8' : 'latin1');
  return t.split('\0').map((p) => p.trim()).filter(Boolean).join(' / ');
}
const FRAMES = { TIT2: 'title', TT2: 'title', TPE1: 'artist', TP1: 'artist', TPE2: 'albumArtist', TP2: 'albumArtist', TALB: 'album', TAL: 'album' };
function readTags(file) {
  const out = { title: '', artist: '', albumArtist: '', album: '' };
  let fd; try { fd = fs.openSync(file, 'r'); } catch { return out; }
  try {
    const head = Buffer.alloc(10);
    if (fs.readSync(fd, head, 0, 10, 0) === 10 && head.toString('latin1', 0, 3) === 'ID3' && head[3] >= 2 && head[3] <= 4) {
      const ver = head[3], flags = head[5];
      const size = ((head[6] & 0x7f) << 21) | ((head[7] & 0x7f) << 14) | ((head[8] & 0x7f) << 7) | (head[9] & 0x7f);
      let buf = Buffer.alloc(Math.min(size, 2 << 20));
      buf = buf.subarray(0, fs.readSync(fd, buf, 0, buf.length, 10));
      if (ver < 4 && flags & 0x80) { const c = []; for (let i = 0; i < buf.length; i++) { c.push(buf[i]); if (buf[i] === 0xff && buf[i + 1] === 0) i++; } buf = Buffer.from(c); }
      let p = 0;
      if (ver >= 3 && flags & 0x40 && buf.length >= 4) p = ver === 4 ? ((buf[0] & 0x7f) << 21) | ((buf[1] & 0x7f) << 14) | ((buf[2] & 0x7f) << 7) | (buf[3] & 0x7f) : buf.readUInt32BE(0) + 4;
      const idLen = ver === 2 ? 3 : 4, hLen = ver === 2 ? 6 : 10;
      while (p + hLen <= buf.length) {
        const id = buf.toString('latin1', p, p + idLen);
        if (!/^[A-Z0-9]{3,4}$/.test(id)) break;
        const n = ver === 2 ? (buf[p + 3] << 16) | (buf[p + 4] << 8) | buf[p + 5]
          : ver === 4 ? ((buf[p + 4] & 0x7f) << 21) | ((buf[p + 5] & 0x7f) << 14) | ((buf[p + 6] & 0x7f) << 7) | (buf[p + 7] & 0x7f) : buf.readUInt32BE(p + 4);
        if (n <= 0 || p + hLen + n > buf.length) break;
        const key = FRAMES[id];
        if (key && !out[key]) out[key] = text(buf.subarray(p + hLen, p + hLen + n));
        p += hLen + n;
      }
    }
    if (!out.title || !out.artist) {
      const size = fs.fstatSync(fd).size, v1 = Buffer.alloc(128);
      if (size > 128 && fs.readSync(fd, v1, 0, 128, size - 128) === 128 && v1.toString('latin1', 0, 3) === 'TAG') {
        const f = (a, b) => v1.toString('latin1', a, b).replace(/\0[\s\S]*$/, '').trim();
        out.title = out.title || f(3, 33); out.artist = out.artist || f(33, 63); out.album = out.album || f(63, 93);
      }
    }
  } catch { /* an unreadable tag: the folders and the name still count */ } finally { fs.closeSync(fd); }
  return out;
}
function sha1(file) {
  const h = crypto.createHash('sha1'), fd = fs.openSync(file, 'r'), buf = Buffer.alloc(1 << 20);
  try { let n; while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) h.update(buf.subarray(0, n)); } finally { fs.closeSync(fd); }
  return h.digest('hex');
}

// ---------- where a copy goes ----------
const safeFolder = (name) => String(name).replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '').slice(0, 120) || 'Unknown';
function targetFor(dest, ragi, name, used, bytes) {
  const folder = safeFolder(ragi), ext = path.extname(name), stem = path.basename(name, ext);
  for (let i = 1; i < 1000; i++) {
    const rel = `${folder}/${i === 1 ? stem : `${stem} (${i})`}${ext}`;
    const key = rel.toLowerCase();
    if (used.has(key)) continue;
    let st = null; try { st = fs.statSync(path.join(dest, ...rel.split('/'))); } catch {}
    if (st && st.size !== bytes) continue; // another file of that name is already there
    used.add(key);
    return { rel, there: !!st };
  }
  throw new Error(`Too many files named ${name} for ${ragi}`);
}
const itemId = (rel) => crypto.createHash('sha1').update(rel.toLowerCase()).digest('hex').slice(0, 16);

// ---------- dry run ----------
function dryRun(dataDir, scans, dest, outDir) {
  const { entries, canon } = libraryEntries(dataDir);
  const files = [], skipped = { workFolders: 0, batchCopies: 0, small: 0, unreadable: 0 };
  for (const root of scans) walk(root, dest, files, skipped);
  files.sort((a, b) => a.path.localeCompare(b.path));
  console.log(`Found ${files.length} audio files. Reading their tags...`);
  const bySize = new Map(); for (const f of files) bySize.set(f.bytes, (bySize.get(f.bytes) || 0) + 1);
  files.forEach((f, i) => {
    f.tags = readTags(f.path);
    f.sha1 = bySize.get(f.bytes) > 1 ? (() => { try { return sha1(f.path); } catch { return ''; } })() : '';
    if ((i + 1) % 500 === 0) console.log(`  ${i + 1} of ${files.length}`);
  });
  const rows = KL.plan(files, entries, { canon });
  const used = new Set();
  const byEntry = new Map(entries.map((e) => [e.id, e]));
  const out = rows.map((r) => {
    const t = r.action === 'sort' ? targetFor(dest, r.ragi, path.basename(r.file), used, r.bytes) : null;
    return {
      Action: r.action, Ragi: r.ragi, Level: r.level, How: r.how, Title: r.title, Bytes: r.bytes, File: r.file,
      Target: t ? path.join(dest, ...t.rel.split('/')) : '', AlreadyCopied: t && t.there ? 'yes' : '',
      Swap: r.swap, Replaces: r.replaces, LinkTitle: r.linkTitle, LinkRagi: r.linkRagi, LinkSource: (byEntry.get(r.swap || r.replaces) || {}).source || '', Note: r.note,
    };
  });
  fs.mkdirSync(outDir, { recursive: true });
  const HEAD = ['Action', 'Ragi', 'Level', 'How', 'Title', 'Bytes', 'File', 'Target', 'AlreadyCopied', 'Swap', 'Replaces', 'LinkTitle', 'LinkRagi', 'LinkSource', 'Note'];
  writeFile(path.join(outDir, 'plan.csv'), toCsv(HEAD, out));
  const review = out.filter((r) => r.Action === 'review');
  writeFile(path.join(outDir, 'review.csv'), toCsv(HEAD, review));
  const folders = new Map();
  for (const r of review) { const d = path.dirname(r.File); const f = folders.get(d) || { Folder: d, Files: 0, Bytes: 0, Example: path.basename(r.File), Note: r.Note }; f.Files++; f.Bytes += r.Bytes; folders.set(d, f); }
  writeFile(path.join(outDir, 'review-folders.csv'), toCsv(['Folder', 'Files', 'Bytes', 'Example', 'Note'], [...folders.values()].sort((a, b) => b.Files - a.Files)));
  const links = out.filter((r) => r.Swap || r.Replaces).map((r) => ({ Change: r.Swap ? 'plays our copy (same recording)' : 'link leaves, our copy takes its place', Entry: r.Swap || r.Replaces, Ragi: r.Ragi, LinkTitle: r.LinkTitle, LinkSource: r.LinkSource, OurFile: r.Target }));
  writeFile(path.join(outDir, 'links.csv'), toCsv(['Change', 'Entry', 'Ragi', 'LinkTitle', 'LinkSource', 'OurFile'], links));

  const count = (a) => out.filter((r) => r.Action === a);
  const sort = count('sort'), toCopy = sort.filter((r) => !r.AlreadyCopied);
  const need = toCopy.reduce((n, r) => n + Number(r.Bytes), 0);
  let free = null; try { const st = fs.statfsSync(fs.existsSync(dest) ? dest : path.parse(path.resolve(dest)).root); free = st.bavail * st.bsize; } catch {}
  const ragis = new Map(); for (const r of sort) ragis.set(r.Ragi, (ragis.get(r.Ragi) || 0) + 1);
  const lines = [
    'Kirtan sorted by ragi: dry run (nothing copied, nothing changed)',
    `Files found: ${files.length} (work folders left out: ${skipped.workFolders}, kirtan batch copies: ${skipped.batchCopies}, under 300 KB: ${skipped.small}, unreadable: ${skipped.unreadable})`,
    `To sort: ${sort.length} into ${ragis.size} ragi folders (sure ragi: ${sort.filter((r) => r.Level === 'sure').length}, from the name without its bracket: ${sort.filter((r) => r.Level === 'likely').length})`,
    `  of which copies of Library tracks (by track id): ${sort.filter((r) => r.How === 'Library track id').length}; already copied before: ${sort.length - toCopy.length}`,
    `For review (no sure ragi): ${review.length} in ${folders.size} folders`,
    `Duplicates skipped (the same file twice): ${count('duplicate').length}`,
    `Links our copies take the place of: ${links.length} (same recording: ${links.filter((l) => l.Change.startsWith('plays')).length}, same Shabad and ragi: ${links.filter((l) => !l.Change.startsWith('plays')).length}); every other link stays`,
    `Space: ${gb(need)} to copy${free == null ? '' : `, ${gb(free)} free on the drive${need > free * 0.95 ? ' - NOT ENOUGH' : ''}`}`,
    'Top ragis: ' + [...ragis.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, c]) => `${n} ${c}`).join('; '),
    'Top review folders: ' + [...folders.values()].sort((a, b) => b.Files - a.Files).slice(0, 5).map((f) => `${f.Folder} (${f.Files})`).join('; '),
    `Plan: ${path.join(outDir, 'plan.csv')}`,
  ];
  writeFile(path.join(outDir, 'summary.txt'), lines.join('\r\n') + '\r\n');
  for (const l of lines) console.log(l);
}

// ---------- apply ----------
function apply(dataDir, dest, planFile) {
  const rows = L.parseCsv(fs.readFileSync(planFile, 'utf8')).filter((r) => r.Action === 'sort' && String(r.Ragi || '').trim() && r.File);
  const idxFile = path.join(dataDir, KL.FILE);
  const old = KL.cleanFile(readJson(idxFile, null));
  const items = new Map(old.root && path.resolve(old.root).toLowerCase() === path.resolve(dest).toLowerCase() ? old.items.map((it) => [it.file.toLowerCase(), it]) : []);
  // Only what is not copied yet needs space.
  const sizeOf = (f) => { try { return fs.statSync(f).size; } catch { return -1; } };
  const probe = new Set();
  const need = rows.reduce((n, r) => { const b = sizeOf(r.File); return b < 0 || targetFor(dest, String(r.Ragi).trim(), path.basename(r.File), probe, b).there ? n : n + b; }, 0);
  const used = new Set();
  try { const st = fs.statfsSync(fs.existsSync(dest) ? dest : path.parse(path.resolve(dest)).root); if (need > st.bavail * st.bsize) throw new Error(`Not enough space: ${gb(need)} to copy, ${gb(st.bavail * st.bsize)} free. Nothing was copied.`); } catch (e) { if (/Not enough/.test(e.message)) throw e; }
  let copied = 0, there = 0, missing = 0, failed = 0;
  rows.forEach((r, i) => {
    let st; try { st = fs.statSync(r.File); } catch { missing++; return; }
    const ragi = String(r.Ragi).trim();
    const t = targetFor(dest, ragi, path.basename(r.File), used, st.size);
    const to = path.join(dest, ...t.rel.split('/'));
    if (!t.there) {
      try { fs.mkdirSync(path.dirname(to), { recursive: true }); try { fs.unlinkSync(to + '.part'); } catch {} fs.copyFileSync(r.File, to + '.part', fs.constants.COPYFILE_EXCL); fs.renameSync(to + '.part', to); }
      catch (e) { failed++; try { fs.unlinkSync(to + '.part'); } catch {} console.log(`Not copied: ${r.File} (${e.message})`); return; }
      if (fs.statSync(to).size !== st.size) { failed++; fs.unlinkSync(to); console.log(`Not copied (size differs): ${r.File}`); return; }
      copied++;
    } else there++;
    // A link is taken away only for the ragi it was matched to: a Ragi changed by hand keeps every link.
    const sameRagi = !String(r.LinkRagi || '').trim() || String(r.LinkRagi).trim() === ragi;
    const swap = sameRagi && /^library:[0-9a-f]{12}$/.test(r.Swap || '') ? r.Swap : '';
    const replaces = sameRagi ? String(r.Replaces || '').split(/\s*;\s*/).filter(Boolean) : [];
    items.set(t.rel.toLowerCase(), { id: itemId(t.rel), file: t.rel, ragi, title: String(r.Title || '').trim() || path.basename(r.File, path.extname(r.File)), swap, replaces, bytes: st.size });
    if ((i + 1) % 200 === 0) console.log(`  ${i + 1} of ${rows.length}`);
  });
  if (fs.existsSync(idxFile)) fs.copyFileSync(idxFile, idxFile + '.bak');
  const file = { format: KL.FORMAT, root: path.resolve(dest), made: new Date().toISOString(), items: [...items.values()] };
  writeFile(idxFile, JSON.stringify(file, null, 1));
  const check = KL.cleanFile(file);
  console.log(`Copied ${copied}, already there ${there}, source missing ${missing}, failed ${failed}. ${check.items.length} recordings listed in ${idxFile}.`);
  console.log('The originals were not moved or changed.');
}

function main() {
  const dataDir = fromHere(opt('--data') || process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
  const dest = opt('--dest') ? fromHere(opt('--dest')) : '';
  if (!dest) throw new Error('Pass --dest with the folder for the sorted copies.');
  if (opt('--apply')) return apply(dataDir, dest, fromHere(opt('--apply')));
  const scans = opts('--scan').map(fromHere);
  if (!scans.length) throw new Error('Pass --scan with the folder (or drive) that holds the downloads.');
  const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
  const outDir = opt('--out') ? fromHere(opt('--out')) : path.join(path.dirname(path.resolve(dest)), 'kirtan-sort-plans', stamp);
  return dryRun(dataDir, scans, dest, outDir);
}

if (require.main === module) {
  try { main(); } catch (e) { console.error(e.message); process.exit(1); }
}
module.exports = { readTags, walk, targetFor, safeFolder, itemId, SKIP, libraryEntries };
