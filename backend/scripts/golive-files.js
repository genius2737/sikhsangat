// Two file jobs of the owner's go-live block of 29 December 2026, done on his PC before the new version starts:
//   1. his new list of own recordings takes the place of DATA_DIR/kirtan-local.json (the old one is kept beside it);
//   2. the recordings he deleted in the app also go from the disk (his word of 29 Dec): only the ones on the saved list.
// Usage: node scripts/golive-files.js --data <DATA_DIR> --list <new list> --library <audio-library\files> --music <folder> [--write] [--file <path in that folder>]...
// Without --write it only says what it would do. Nothing outside golive-files.json can be deleted: that file holds the
// SHA-256 of every allowed name, not the names. A recording he has put back since, or that another list still plays, stays.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');
// The same list whatever its line ends or spaces.
const listSha = (buf) => { try { return sha(JSON.stringify(JSON.parse(String(buf).replace(/^\uFEFF/, '')))); } catch { return ''; } };
const ID = /^[0-9a-f]{12}$/;

// Ids that another list in DATA_DIR still plays from audio-library\files.
function usedElsewhere(data) {
  const used = new Set();
  for (const f of fs.readdirSync(data)) {
    if (!/\.jsonl?$/.test(f) || /^kirtan-removed/.test(f)) continue;
    for (const m of fs.readFileSync(path.join(data, f), 'utf8').matchAll(/audio-library[\\/]+files[\\/]+([0-9a-f]{12})\.mp3/gi)) used.add(m[1].toLowerCase());
  }
  return used;
}

function run({ data, list, library, music, files = [], write = false, allowed }) {
  const out = { list: '', deleted: 0, bytes: 0, missing: 0, kept: [], problems: [] };
  // 1. The new list
  const target = path.join(data, 'kirtan-local.json');
  const next = fs.existsSync(list) ? fs.readFileSync(list) : null;
  if (!next) out.problems.push(`the new list of recordings was not found: ${list}`);
  else if (listSha(next) !== allowed.list) out.problems.push('the new list of recordings is not the one that was checked, so the old one stays');
  else if (fs.existsSync(target) && listSha(fs.readFileSync(target)) === allowed.list) out.list = 'already there';
  else {
    if (write) {
      const before = path.join(data, 'kirtan-local.before-29dec.json');
      if (fs.existsSync(target) && !fs.existsSync(before)) fs.copyFileSync(target, before);
      fs.writeFileSync(target + '.tmp', next); fs.renameSync(target + '.tmp', target);
    }
    out.list = 'put in place';
  }
  // 2. The deletions
  const remove = (file, name) => {
    let st; try { st = fs.lstatSync(file); } catch (e) { if (e.code === 'ENOENT') { out.missing++; return; } throw e; }
    if (!st.isFile()) { out.problems.push(`not a file, left alone: ${name}`); return; }
    if (write) { try { fs.unlinkSync(file); } catch (e) { out.problems.push(`could not be deleted (${e.code}): ${name}`); return; } }
    out.deleted++; out.bytes += st.size;
  };
  if (allowed.library.length !== allowed.count) { out.problems.push('the saved list is not whole, so nothing was deleted'); return out; }
  let gone; try { gone = JSON.parse(fs.readFileSync(path.join(data, 'kirtan-removed.json'), 'utf8')); } catch (e) { out.problems.push(`the list of deleted kirtans could not be read (${e.code || 'not valid'}), so nothing was deleted`); return out; }
  const now = new Set([...(gone.removed || []).map((r) => r && r.id), ...(gone.gone || [])].filter((i) => /^library:/.test(i)).map((i) => i.slice(8)));
  const ok = new Set(allowed.library), used = usedElsewhere(data);
  let found = 0;
  for (const id of now) {
    if (!ID.test(id) || !ok.has(sha(id))) continue;
    found++;
    if (used.has(id)) out.kept.push(id); else remove(path.join(library, `${id}.mp3`), `${id}.mp3`);
  }
  out.putBack = allowed.count - found;
  for (const f of files) {
    if (!allowed.music.includes(sha(f.replace(/\\/g, '/')))) out.problems.push(`not on the saved list, left alone: ${f}`);
    else remove(path.join(music, ...f.split(/[\\/]/)), f);
  }
  return out;
}

module.exports = { run, sha };
if (require.main === module) {
  const a = process.argv.slice(2), one = (k) => { const i = a.indexOf(k); return i < 0 ? '' : a[i + 1] || ''; };
  const o = { data: one('--data'), list: one('--list'), library: one('--library'), music: one('--music'), write: a.includes('--write'), files: a.flatMap((v, i) => (a[i - 1] === '--file' ? [v] : [])) };
  if (!o.data || !o.list || !o.library || !o.music) { console.error('usage: --data --list --library --music [--file ...] [--write]'); process.exit(2); }
  const r = run({ ...o, allowed: require('./golive-files.json') });
  console.log(`New list of recordings: ${r.list || 'NOT changed'}`);
  console.log(`${o.write ? 'Deleted' : 'Would delete'}: ${r.deleted} files, ${(r.bytes / 1e9).toFixed(1)} GB. Already gone: ${r.missing}. Put back by you, so kept: ${r.putBack || 0}. Still played elsewhere, so kept: ${r.kept.length}.`);
  for (const p of r.problems) console.log(`Note: ${p}`);
}
