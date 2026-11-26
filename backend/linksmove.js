// Moves official-links rows a server already stored into the folders they belong to now (docs/MEDIA-FOLDERS.md).
//
// 1. A split list (media_links: Videos, Speeches, Dhadi Vaar and SikhSong together) is sorted into the lists that hold
//    those sections now (videos_links, speeches_links, dhadi_links). The owner's rows and edits move as they are; the
//    seed record (DATA_DIR/<list>-seed.json) moves with them, so `npm run seed:links` neither adds them twice nor
//    takes them out. A row already in the new list (same id) is not copied again. The old file is renamed to
//    <list>.moved.json and kept; it is never deleted.
// 2. A stored row whose section its list no longer has (history_links was one "History" section) takes the starter
//    row's section and sub-section (same id), or the list's first section. Nothing else in a row is changed.
//
// Runs once at server start, before any list is read (server.js), and at the start of backend/scripts/seed-links.js.
// Safe to run any number of times. Zero dependencies; the sorting itself is in officiallinks.js (splitMoved, placeRows).
const fs = require('fs');
const path = require('path');
const { MOVED, NAMES, splitMoved, placeRows } = require('./officiallinks');

const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw new Error(`${f} is not valid JSON: ${e.message}`); } };
const writeJson = (f, v) => { fs.writeFileSync(f + '.tmp', JSON.stringify(v, null, 2)); fs.renameSync(f + '.tmp', f); };

function moveStoredLinks(dataDir, seedDir) {
  const report = { moved: {}, placed: {} };
  const file = (n) => path.join(dataDir, `${n}.json`);
  const seedFile = (n) => path.join(dataDir, `${n}-seed.json`);
  let changed = false;
  for (const old of Object.keys(MOVED)) {
    if (!fs.existsSync(file(old))) continue;
    const rows = readJson(file(old), []);
    const applied = readJson(seedFile(old), { applied: {} }).applied || {};
    for (const [to, part] of Object.entries(splitMoved(old, rows, applied))) {
      // A list that was never stored starts from the moved rows only (not from its starter file, which holds the same
      // rows): the starter rows that are new reach it with `npm run seed:links`.
      const have = readJson(file(to), []);
      const ids = new Set(have.map((r) => r && r.id));
      const add = part.rows.filter((r) => !ids.has(r.id));
      writeJson(file(to), [...have, ...add]);
      const rec = readJson(seedFile(to), { applied: {} });
      writeJson(seedFile(to), { ...rec, applied: { ...part.applied, ...(rec.applied || {}) }, movedFrom: old, movedAt: new Date().toISOString() });
      report.moved[to] = add.length;
    }
    fs.renameSync(file(old), path.join(dataDir, `${old}.moved.json`));
    if (fs.existsSync(seedFile(old))) fs.renameSync(seedFile(old), path.join(dataDir, `${old}-seed.moved.json`));
    changed = true;
  }
  for (const n of NAMES) {
    if (!fs.existsSync(file(n))) continue;
    const seed = readJson(path.join(seedDir, `${n}.json`), []);
    const r = placeRows(n, readJson(file(n), []), seed);
    if (!r.placed) continue;
    writeJson(file(n), r.rows);
    report.placed[n] = r.placed;
    changed = true;
  }
  if (changed) fs.writeFileSync(path.join(dataDir, 'version.json'), JSON.stringify({ version: Date.now() }));
  return { ...report, changed };
}

module.exports = { moveStoredLinks };
