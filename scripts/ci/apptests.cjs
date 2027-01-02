// The test files that backend/test.js runs by itself, so that they need no line in backend/run-tests.js:
// scripts/test-*.mjs and every src/**/*.test.mjs. Used by backend/test.js and by scripts/ci/listed.test.mjs.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');

// Paths from the repo's root, with forward slashes.
function appTests(root = ROOT) {
  const files = fs.readdirSync(path.join(root, 'scripts')).filter((f) => /^test-.*\.mjs$/.test(f)).map((f) => `scripts/${f}`);
  const walk = (d) => fs.readdirSync(path.join(root, d), { withFileTypes: true }).forEach((e) => {
    if (e.isDirectory()) walk(`${d}/${e.name}`); else if (/\.test\.mjs$/.test(e.name)) files.push(`${d}/${e.name}`);
  });
  walk('src');
  return files;
}
module.exports = { appTests };
