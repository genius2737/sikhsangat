#!/usr/bin/env node
// Same as backend/scripts/import-library.js, so it also runs from the repo root:
//   node scripts/import-library.js <file.csv> [--dry-run]
// Writes DATA_DIR/library.json (default backend/data/library.json).
process.exitCode = require('../backend/scripts/import-library.js').main(process.argv);
