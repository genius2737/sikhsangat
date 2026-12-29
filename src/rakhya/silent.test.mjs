// The silent paath: node src/rakhya/silent.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanLoud, LEVEL, LOUDS, played } from './silent.ts';
const q = (o = {}) => ({ tag: 'p1', title: '', total: 108, done: 0, heard: 0, once: 5.46, rate: 1, ...o });
test('five steps: 12, 24 and 40 dB under the normal sound, and silent, whose own file has its level', () => {
  assert.deepEqual(LOUDS, ['aloud', 'soft', 'softer', 'whisper', 'silent']); assert.equal(LEVEL.silent, 1);
  assert.deepEqual(LOUDS.slice(0, 4).map((l) => Math.round(20 * Math.log10(LEVEL[l]))), [0, -12, -24, -40]); assert.equal(cleanLoud('x'), 'aloud');
});
test('every time through counts, by the time it has really played', () => {
  let x = q(), n = 0, ms = 0;
  for (;;) { const r = played(x, 500); ms += 500; n += r.counted; x = r.next; if (r.over) break; }
  assert.equal(n, 108); assert.ok(Math.abs(ms / 1000 - 108 * 5.46) < 1);
});
test('a phone that slept between two reports loses nothing, and never counts more than was asked', () => {
  assert.equal(played(q(), 60000).counted, 10); const r = played(q({ total: 5 }), 3600000); assert.deepEqual([r.counted, r.over], [5, true]);
  assert.equal(played(q({ rate: 1.7 }), 54600).counted, 17); assert.equal(played(q(), -50).counted, 0);
});
test('non-stop for a day and more', () => {
  let x = q({ total: Infinity }); for (let i = 0; i < 30; i++) { const r = played(x, 3600000); assert.ok(!r.over); x = r.next; }
  assert.equal(x.done, Math.floor((30 * 3600) / 5.46));
});
