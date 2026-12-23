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

let counter = 0;
function writeAtomic(file, text, opts = {}) {
  const tmp = `${file}.${process.pid}.${++counter}.tmp`;
  try {
    fs.writeFileSync(tmp, text, opts.mode ? { mode: opts.mode } : undefined);
    renameRetry(tmp, file);
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch { /* it was never made */ }
    throw e;
  }
}

// DATA_DIR/version.json: the number the app compares to know that content changed.
function writeVersion(dir) { writeAtomic(path.join(dir, 'version.json'), JSON.stringify({ version: Date.now() })); }

module.exports = { writeAtomic, writeVersion, renameRetry };
