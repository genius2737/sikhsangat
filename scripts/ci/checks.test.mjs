import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { backendSuites, classify, parseFailures } from './checks.mjs';
const known = [
  { suite: 'p', check: 'karaoke one', reason: 'r1' },
  { suite: 'b/news.test.js', check: '*', reason: 'r2' },
];
assert.deepEqual(parseFailures('ok  : a\nFAIL: b\n        why\nFAIL: c d'), ['b', 'c d']);
assert.equal(classify('p', 0, [], known).status, 'pass');
assert.deepEqual(classify('p', 0, [], known).stale, ['karaoke one']);
assert.equal(classify('p', 1, ['the karaoke one thing'], known).status, 'known-failing');
assert.equal(classify('p', 1, ['the karaoke one thing', 'other'], known).status, 'fail');
assert.deepEqual(classify('p', 1, ['the karaoke one thing', 'other'], known).newFailures, ['other']);
assert.equal(classify('p', 1, [], known).status, 'fail', 'a crash with no FAIL line is never hidden');
assert.equal(classify('b/news.test.js', 1, [], known).status, 'known-failing');
assert.equal(classify('b/news.test.js', 0, [], known).status, 'pass');
assert.equal(classify('other', 1, ['x'], known).status, 'fail', 'an unlisted suite is never skipped');
// CI sees every backend test on its own, not the one command that runs them all.
const { COMMANDS } = createRequire(import.meta.url)('../../backend/run-tests.js');
const suites = backendSuites(COMMANDS);
assert.ok(suites.length > 100, `the whole list is read (${suites.length})`);
assert.equal(new Set(suites.map((s) => s.name)).size, suites.length, 'no test is listed twice');
assert.ok(suites.every((s) => existsSync(new URL('../../backend/' + s.args.at(-1), import.meta.url))), 'every listed test file is there');
assert.deepEqual(backendSuites(['node --disable-warning=X ../src/a/b.test.mjs']), [{ name: 'backend/src/a/b.test.mjs', args: ['--disable-warning=X', '../src/a/b.test.mjs'] }]);
console.log('ci checks: all passed');
