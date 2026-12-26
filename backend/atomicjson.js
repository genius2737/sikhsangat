// Safe file writes: the text goes to a temporary file beside the target, then the temporary file is renamed over it.
// A crash or a full disk in the middle leaves the old file whole, never half of a new one (docs/BACKEND-SECURITY.md).
const fs = require('fs');
const path = require('path');

// On Windows a rename over a file fails with EPERM, EACCES or EBUSY while another program (a virus scanner, the search
// indexer, a backup tool) has the target open for a moment. The save then failed with a 500 although nothing was wrong.
// Such a rename is tried again a few times, about 0.6 seconds in all, before the error is passed on.
const BUSY = new Set(['EPERM', 'EACCES', 'EBUSY']);
const RETRY_MS = [10, 20, 40, 80, 150, 300];
const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function renameRetry(from, to) {
  for (let i = 0; ; i++) {
    try { return fs.renameSync(from, to); } catch (e) {
      if (!BUSY.has(e && e.code) || i >= RETRY_MS.length) throw e;
      pause(RETRY_MS[i]);
    }
  }
}

// A store that cannot be read counts as empty, so the app goes on; the next save must then not write over what is still in
// that file. Two cases, both checked here so that every store has them:
//   damaged     (not JSON: a power cut, a hand edit) it is copied to <file>.damaged-<time> before the new text takes its place.
//   unreadable  (locked or refused by the system) the save is refused; the file may be whole.
// The first save of a file looks at it once; after that only when somebody else changed it (its time or size differ).
const ours = new Map(); // file -> the stamp of what this process wrote or checked
const stampOf = (st) => `${st.mtimeMs}:${st.size}`;
function readRetry(file) {
  for (let i = 0; ; i++) {
    try { return fs.readFileSync(file, 'utf8'); } catch (e) {
      if (!BUSY.has(e && e.code) || i >= RETRY_MS.length) throw e;
      pause(RETRY_MS[i]);
    }
  }
}
const unread = new Set(); // stores that were there but could not be opened when they were read
// JSON of a store. Throws like JSON.parse(readFileSync()) does, but waits for a file that is only locked for a moment.
function readStore(file) {
  let text;
  try { text = readRetry(file); } catch (e) { if (e.code !== 'ENOENT') { unread.add(file); console.error(`${path.basename(file)} could not be opened (${e.code}): nothing is saved over it until the server has started again.`); } throw e; }
  unread.delete(file);
  return JSON.parse(text);
}
// A crash in the middle of a save leaves its temporary file behind, with everything that was in the store (phone numbers
// too). Such files are deleted before the first save of the next run.
function dropStray(file) {
  const dir = path.dirname(file), start = path.basename(file) + '.';
  try {
    for (const n of fs.readdirSync(dir)) {
      if (!n.startsWith(start) || !/^(\d+\.\d+\.)?tmp$/.test(n.slice(start.length))) continue;
      const f = path.join(dir, n);
      if (Date.now() - fs.statSync(f).mtimeMs > 60_000) fs.unlinkSync(f);
    }
  } catch { /* no folder yet, or already gone */ }
}
function keepDamaged(file) {
  if (unread.has(file)) throw Object.assign(new Error(`${path.basename(file)} could not be opened when the server started, so nothing was saved over it. Close what holds the file and start the server again.`), { status: 500 });
  if (!ours.has(file)) dropStray(file);
  let st; try { st = fs.statSync(file); } catch (e) { if (e.code === 'ENOENT') return; throw e; }
  if (!st.size || ours.get(file) === stampOf(st)) return;
  const text = readRetry(file); // throws: nothing is saved over a file that cannot be read
  try { JSON.parse(text); } catch {
    const copy = `${file}.damaged-${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}`;
    fs.copyFileSync(file, copy);
    try { fs.chmodSync(copy, 0o600); } catch { /* Windows */ }
    console.error(`${path.basename(file)} was damaged. What was in it is kept as ${path.basename(copy)}; the new file starts without it.`);
  }
}

let counter = 0;
function writeAtomic(file, text, opts = {}) {
  const store = file.endsWith('.json');
  if (store) keepDamaged(file);
  const tmp = `${file}.${process.pid}.${++counter}.tmp`;
  try {
    fs.writeFileSync(tmp, text, opts.mode ? { mode: opts.mode } : undefined);
    renameRetry(tmp, file);
    if (store) { try { ours.set(file, stampOf(fs.statSync(file))); } catch { ours.delete(file); } }
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch { /* it was never made */ }
    throw e;
  }
}

// DATA_DIR/version.json: the number the app compares to know that content changed.
function writeVersion(dir) { writeAtomic(path.join(dir, 'version.json'), JSON.stringify({ version: Date.now() })); }

// The damaged files kept in these folders of the data folder, newest first (made in earlier runs too).
function damagedIn(dir, folders = ['']) {
  return folders.flatMap((sub) => { try { return fs.readdirSync(path.join(dir, sub)).filter((n) => /\.json\.damaged-\d{14}$/.test(n)).map((n) => (sub ? sub + '/' + n : n)); } catch { return []; } })
    .sort((a, b) => b.slice(-14).localeCompare(a.slice(-14)));
}
// A person's own file goes for good: a damaged copy of it too.
function removeStore(file) {
  fs.rmSync(file, { force: true });
  try { const start = path.basename(file) + '.damaged-'; for (const n of fs.readdirSync(path.dirname(file))) if (n.startsWith(start)) fs.rmSync(path.join(path.dirname(file), n), { force: true }); } catch { /* no folder */ }
}

module.exports = { writeAtomic, writeVersion, renameRetry, readStore, damagedIn, removeStore };
