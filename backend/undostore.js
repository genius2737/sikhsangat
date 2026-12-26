// What Undo needs to put a change back, when it may not stand in the change log itself (backend/changelog.js):
//   private  the words of a person (a deleted feedback message, a Kirat post with its phone number and photos, a nickname).
//            Kept KEEP_MS at most, never longer than the thing itself would have been kept, then deleted.
//   large    more than the log's MAX_UNDO_BYTES (an import). Kept while the change is in the log and there is room.
// One file for one change: DATA_DIR/admin-undo/<change id>.json.gz (folder 0700, files 0600, written whole or not at all).
// The log's own line holds only { until?, subject? }: when the copy ends, and a one-way code of whose thing it is, so a
// person who deletes or changes it themselves takes the copy away with it (forget). gzip carries a checksum, so a damaged
// file is found and never half used. Nothing in these files is shown on any page. Tested by undoareas.test.js.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const { writeAtomic } = require('./atomicjson');

const HOUR = 3600 * 1000;
const KEEP_MS = 24 * HOUR; // a person's words
const MAX_LARGE = 10, MAX_PRIVATE = 300; // copies kept; the oldest go first
const MAX_FILE = 60_000_000, MAX_TOTAL = 300_000_000; // bytes on the disk
const FILE = /^([0-9a-f]{12})\.json\.gz$/;
// A one-way code for "kirat:<post id>" and the like: the log names nobody.
const subjectCode = (s) => crypto.createHash('sha256').update(String(s)).digest('hex').slice(0, 24);

// list(): the log's lines, oldest first. A line that has a copy holds x.held = { until?, subject? }.
function create(dataDir, { now = Date.now, list }) {
  const dir = path.join(dataDir, 'admin-undo');
  const fileOf = (id) => path.join(dir, `${id}.json.gz`);
  const drop = (id) => { try { fs.unlinkSync(fileOf(id)); } catch (e) { if (e.code !== 'ENOENT') console.error('A copy kept for Undo could not be deleted:', e.code || e.message); } };
  // Also ended when its end is further away than a copy can ever be kept: the computer's clock was put back since.
  const ended = (x) => !!(x.held && x.held.until && (now() >= x.held.until || x.held.until - now() > KEEP_MS + 60_000));
  const has = (x) => !!x.held && !ended(x) && fs.existsSync(fileOf(x.id));

  // Deletes every copy whose time is over, whose change is not in the log any more, or that is past the limits.
  function tidy() {
    let names; try { names = fs.readdirSync(dir); } catch { return; } // nothing was ever kept
    const lines = new Map(list().filter((x) => x.held).map((x) => [x.id, x])), order = [...lines.keys()];
    const kept = [];
    for (const n of names) {
      const m = FILE.exec(n), x = m && lines.get(m[1]);
      if (x && !ended(x)) { let size = 0; try { size = fs.statSync(path.join(dir, n)).size; } catch { continue; } kept.push({ id: m[1], size, large: !x.held.until }); }
      else try { fs.unlinkSync(path.join(dir, n)); } catch { /* already gone */ }
    }
    kept.sort((a, b) => order.indexOf(b.id) - order.indexOf(a.id)); // newest first
    let total = 0, large = 0, small = 0;
    for (const k of kept) { total += k.size; if ((k.large ? ++large > MAX_LARGE : ++small > MAX_PRIVATE) || total > MAX_TOTAL) { drop(k.id); total -= k.size; } }
  }

  // Keeps the copy; false when it is too big. Throws when the disk refuses.
  function keep(id, undo) {
    const z = zlib.gzipSync(JSON.stringify({ id, undo }), { level: 1 });
    if (z.length > MAX_FILE) return false;
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    writeAtomic(fileOf(id), z, { mode: 0o600 });
    return true;
  }
  // The copy: { undo }, or { gone: 'ended' | 'missing' | 'damaged' }.
  function read(x) {
    if (ended(x)) return { gone: 'ended' };
    let z; try { z = fs.readFileSync(fileOf(x.id)); } catch { return { gone: 'missing' }; }
    try { const v = JSON.parse(zlib.gunzipSync(z).toString('utf8')); if (v.id === x.id && Array.isArray(v.undo)) return { undo: v.undo }; } catch { /* said below */ }
    return { gone: 'damaged' };
  }
  const of = (subject) => { const s = subjectCode(subject); return list().filter((x) => x.held && x.held.subject === s); };
  tidy();
  const timer = setInterval(tidy, 60_000); if (timer.unref) timer.unref();
  return { keep, read, has, ended, drop, tidy, subjectCode,
    // The person changed or deleted it themselves, or its time to be kept is over: no copy stays.
    forget(subject) { for (const x of of(subject)) drop(x.id); },
    // The copies that hold one thing (only to check that somebody who asks for its deletion is its author).
    copies: (subject) => of(subject).map((x) => read(x).undo).filter(Boolean) };
}

module.exports = { create, subjectCode, KEEP_MS, MAX_LARGE, MAX_PRIVATE, MAX_FILE, MAX_TOTAL };
