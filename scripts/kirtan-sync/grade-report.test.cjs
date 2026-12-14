const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('./grade-report.cjs');
const K = require('./kirtan-lines.cjs');

const good = { avgConf: -0.6, cover: 0.7, controlRatio: 10, margin: 0.2, occurrences: 20 };

test('the failed checks agree with the grade the batch gives', () => {
  assert.deepEqual(R.failed(good), []);
  assert.equal(K.grade(good), 'A');
  const weak = { ...good, cover: 0.5, margin: 0.6 };
  assert.deepEqual(R.failed(weak), ['cover', 'margin']);
  assert.deepEqual(R.failed(weak, 'B'), []);
  assert.equal(K.grade(weak), 'B');
});

const file = (sequence) => ({ duration: 10, sequence });

test('on screen: lit share and the longest stretch with no lit line', () => {
  const s = R.onScreen(file([{ line_id: 1, start: 1, end: 3 }, { line_id: 2, start: 8, end: 9 }]));
  assert.equal(s.lit, 0.3);
  assert.equal(s.gap, 5);
});

test('compare: same line, another line, no line', () => {
  const a = file([{ line_id: 1, start: 0, end: 6 }]);
  const b = file([{ line_id: 1, start: 0, end: 3 }, { line_id: 2, start: 3, end: 4.5 }]);
  assert.deepEqual(R.compare(a, b), { same: 0.5, other: 0.25, none: 0.25 });
});
