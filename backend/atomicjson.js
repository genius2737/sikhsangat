// Safe file writes: the text goes to a temporary file beside the target, then the temporary file is renamed over it.
// A crash or a full disk in the middle leaves the old file whole, never half of a new one (docs/BACKEND-SECURITY.md).
const fs = require('fs');
const path = require('path');

let counter = 0;
function writeAtomic(file, text, opts = {}) {
  const tmp = `${file}.${process.pid}.${++counter}.tmp`;
  try {
    fs.writeFileSync(tmp, text, opts.mode ? { mode: opts.mode } : undefined);
    fs.renameSync(tmp, file);
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch { /* it was never made */ }
    throw e;
  }
}

// DATA_DIR/version.json: the number the app compares to know that content changed.
function writeVersion(dir) { writeAtomic(path.join(dir, 'version.json'), JSON.stringify({ version: Date.now() })); }

module.exports = { writeAtomic, writeVersion };
