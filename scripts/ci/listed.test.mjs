// No test file is forgotten: every *.test.mjs, *.test.js and *.test.cjs of the repo is run by `npm test`, or stands in BROWSER with the
// reason why it is not. `npm test` runs the list in backend/run-tests.js; in it backend/test.js runs every src/**/*.test.mjs and
// scripts/test-*.mjs by itself (./apptests.cjs). Run: node scripts/ci/listed.test.mjs (part of npm test).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const need = createRequire(import.meta.url);

// These open real pages in Chromium (Playwright), which npm test does not have. ci: in the list of scripts/ci/run-checks.mjs web, which
// GitHub runs (browser-tests.yml). Else: the command that runs it by hand.
const BROWSER = {
  ci: ['affirm-everywhere', 'alerts', 'app-words', 'bg-voice', 'flaky', 'gurdwaras', 'inapp-player', 'inpage-play', 'journeys', 'links', 'louder', 'offline', 'onboarding', 'path-pane', 'player',
    'points', 'professionals', 'reminders', 'review-news', 'sikhnet-play', 'social-login'].map((n) => `scripts/${n}-web.test.mjs`),
  'npm run test:admin-viewer-web': ['scripts/admin-viewer-web.test.mjs'],
  'npm run test:affirm-languages-web': ['scripts/affirm-languages-web.test.mjs'],
  'npm run test:dropdown-web': ['scripts/dropdown-web.test.mjs'],
  'npm run test:paath-parts-web': ['scripts/paath-parts-web.test.mjs'],
  'npm run test:speak-web': ['scripts/speak-web.test.mjs'],
  'npm run test:admin-edit': ['backend/adminedit.browser.test.mjs'],
  'npm run test:admin-phone': ['backend/adminphone.browser.test.mjs'],
  'npm run test:admin-play': ['backend/adminplay.browser.test.mjs', 'backend/adminplayvisible.browser.test.mjs'],
  'npm run test:audio-clean': ['backend/audioclean.browser.test.mjs'],
  'npm run test:keyboard': ['backend/adminkeyboard.browser.test.mjs'],
  'npm run test:tv': ['tv/tests/browser.test.mjs', 'tv/tests/gate.test.mjs'],
  'npm run test:tv-soak': ['tv/tests/soak.test.mjs'],
  'npm run test:tv-android': ['tv-android/tests/bridge.test.mjs'],
  'node backend/adminparity.browser.test.mjs': ['backend/adminparity.browser.test.mjs'],
};
// Run from inside another test of the list.
const WITHIN = { 'scripts/scan-gurmat.test.mjs': 'backend/locallibrary.test.js' };

const SKIP = new Set(['node_modules', '.git', '.expo', 'dist', 'ci-out', 'data']);
function testFiles(root) {
  const out = [];
  const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) => {
    if (e.isDirectory()) { if (!SKIP.has(e.name) || (e.name === 'data' && !d.endsWith('backend'))) walk(join(d, e.name)); } else if (/\.test\.(mjs|js|cjs)$/.test(e.name)) out.push(relative(root, join(d, e.name)).replace(/\\/g, '/'));
  });
  walk(root);
  return out;
}
const forgotten = (files, run) => files.filter((f) => !run.has(f));

const listed = need('../../backend/run-tests.js').COMMANDS.map((c) => relative(ROOT, resolve(ROOT, 'backend', c.trim().split(/\s+/).filter((w) => w !== 'node' && !w.startsWith('--')).pop())).replace(/\\/g, '/'));
assert.ok(listed.includes('backend/test.js') && /apptests\.cjs'\)\.appTests\(/.test(read('backend/test.js')), 'backend/test.js runs the tests of src and scripts/test-*');
const browser = Object.values(BROWSER).flat();
const run = new Set([...listed, ...need('./apptests.cjs').appTests(ROOT), ...Object.keys(WITHIN), ...browser]);
const files = testFiles(ROOT);
assert.ok(files.length > 400, `the whole repo is read (${files.length})`);
assert.deepEqual(forgotten(files, run), [], 'a test file that nothing runs: add a line to COMMANDS in backend/run-tests.js (or, when it needs a browser, to BROWSER here)');

// The check itself sees a forgotten file, of each kind.
for (const f of ['scripts/new.test.cjs', 'backend/new.test.js', 'tv/tests/new.test.mjs', 'plugins/new.test.js']) assert.deepEqual(forgotten([...files, f], run), [f]);

// The exceptions are true: the file is there, needs a browser, is not in the list too, and is run by what is named.
const pack = JSON.parse(read('package.json')).scripts, ci = /const WEB = \[([\s\S]*?)\];/.exec(read('scripts/ci/run-checks.mjs'))[1];
for (const [how, list] of Object.entries(BROWSER)) for (const f of list) {
  assert.ok(existsSync(join(ROOT, f)), `${f} is gone: take it out of BROWSER`);
  assert.match(read(f), /playwright|chromium/i, `${f} needs no browser: it belongs in backend/run-tests.js`);
  assert.ok(!listed.includes(f), `${f} is in the list: take it out of BROWSER`);
  const name = f.split('/').pop();
  const there = how === 'ci' ? ci.includes(`'${name.replace('.test.mjs', '')}'`) : how.startsWith('npm run ') ? (pack[how.slice(8)] ?? '').includes(name) : how.endsWith(f);
  assert.ok(there, `${f} is not run by ${how}`);
}
for (const [f, by] of Object.entries(WITHIN)) assert.ok(existsSync(join(ROOT, f)) && listed.includes(by) && new RegExp(`runOther\\([^\\n]*'${f.split('/').pop().replace(/\./g, '\\.')}'`).test(read(by)), `${f} is run by ${by}`);
console.log(`every test file is run: ${files.length - browser.length} by npm test, ${browser.length} in a browser`);
