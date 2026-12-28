// Removed tracks of the Kirtan library (dashboard only): Delete, Restore and Delete forever.
// Zero dependencies. Delete only takes an entry off the list: no audio file and no source site is ever touched.
//
// DATA_DIR/kirtan-removed.json: { removed: [{ id, title, ragi, at }], gone: [id] }
// ids are the Kirtan library's entry ids: "library:<track id>", "list:<row id>" or "local:<our own copy>". `removed` can be restored; `gone`
// (deleted forever) keeps a Library track from coming back when library.json is imported again.
// Every write keeps the version before it in kirtan-removed.json.bak and replaces the file in one rename.

const fs = require('fs');
const path = require('path');
const { writeAtomic } = require('./atomicjson');

const ID = /^(library|list|local):[^\s"\\]{1,100}$/;
const MAX_IDS = 20000; // far above the whole library
const TYPED_ABOVE = 500; // more tracks than this: the owner must type the number

const fieldError = (field, msg, status = 400) => Object.assign(new Error(msg), { field, status });

const clean = (data) => ({
  removed: (Array.isArray(data && data.removed) ? data.removed : []).filter((r) => r && ID.test(r.id)),
  gone: (Array.isArray(data && data.gone) ? data.gone : []).filter((id) => ID.test(id)),
});

// The ids of one request. { confirm } is the number of tracks, needed above TYPED_ABOVE.
function requestIds(body, { needsNumber = true } = {}) {
  const ids = body && body.ids;
  if (!Array.isArray(ids) || !ids.length || ids.length > MAX_IDS || !ids.every((id) => typeof id === 'string' && ID.test(id))) throw fieldError('ids', `ids must be 1 to ${MAX_IDS} entry ids`);
  const unique = [...new Set(ids)];
  if (needsNumber && unique.length > TYPED_ABOVE && Number(body.confirm) !== unique.length) throw fieldError('confirm', `Type ${unique.length} to confirm: more than ${TYPED_ABOVE} tracks.`);
  return unique;
}

function create(dataDir, { log = (m) => console.log(m) } = {}) {
  const file = path.join(dataDir, 'kirtan-removed.json');
  let cache = null, rev = 0;
  const mtime = () => { try { return fs.statSync(file).mtimeMs; } catch { return 0; } };
  const parse = (f) => clean(JSON.parse(fs.readFileSync(f, 'utf8')));

  // A damaged file must not bring deleted tracks back: the backup is read instead, and nothing is written over it.
  function read() {
    const m = mtime();
    if (cache && cache.m === m) return cache;
    let data = clean(null), damaged = false;
    if (m) {
      try { data = parse(file); } catch (e) {
        damaged = true;
        log(`kirtan-removed.json not readable (${e.message}): using the backup`);
        try { data = parse(file + '.bak'); } catch { /* no backup: nothing to hide */ }
      }
    }
    rev++;
    cache = { m, rev, data, damaged, blocked: new Set([...data.removed.map((r) => r.id), ...data.gone]) };
    return cache;
  }

  function write(data, what, ids) {
    if (read().damaged) throw fieldError('file', 'kirtan-removed.json is damaged. Nothing was changed: repair it from kirtan-removed.json.bak first.', 500);
    if (fs.existsSync(file)) fs.copyFileSync(file, file + '.bak');
    writeAtomic(file, JSON.stringify(data, null, 2));
    cache = null;
    const shown = ids.slice(0, 50).join(' ');
    log(`${new Date().toISOString()} kirtan library ${what}: ${ids.length} [${shown}${ids.length > 50 ? ' ...' : ''}]`);
  }

  // The entries of `ids` that are removed now (the others are ignored, so a repeated request changes nothing).
  const removedOf = (data, ids) => { const want = new Set(ids); return data.removed.filter((r) => want.has(r.id)); };

  return {
    stamp: () => read().rev,
    blocked: () => read().blocked,
    list: () => read().data.removed,
    // entries: [{ id, title, ragi }] as the Kirtan library lists them now.
    remove(entries) {
      const { data, blocked } = read();
      const at = new Date().toISOString();
      const add = entries.filter((e) => !blocked.has(e.id)).map((e) => ({ id: e.id, title: String(e.title || ''), ragi: String(e.ragi || ''), at }));
      if (add.length) write({ removed: [...add, ...data.removed], gone: data.gone }, 'delete', add.map((r) => r.id));
      return add.length;
    },
    restore(ids) {
      const { data } = read();
      const back = new Set(removedOf(data, ids).map((r) => r.id));
      if (back.size) write({ removed: data.removed.filter((r) => !back.has(r.id)), gone: data.gone }, 'restore', [...back]);
      return back.size;
    },
    // dropRows(rowIds): takes the Kirtan library list rows out of kirtan.json, before they are forgotten here.
    forever(ids, dropRows) {
      const { data, damaged } = read();
      const out = new Set(removedOf(data, ids).map((r) => r.id));
      if (!out.size) return 0;
      if (!damaged) dropRows([...out].filter((id) => id.startsWith('list:')).map((id) => id.slice(5)));
      write({ removed: data.removed.filter((r) => !out.has(r.id)), gone: [...data.gone, ...[...out].filter((id) => !id.startsWith('list:'))] }, 'delete forever', [...out]);
      return out.size;
    },
  };
}

module.exports = { create, requestIds, TYPED_ABOVE };
