import assert from 'node:assert/strict';
import { classify, parseFailures } from './checks.mjs';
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
console.log('ci checks: all passed');
