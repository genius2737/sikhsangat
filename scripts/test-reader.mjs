// Tests for src/reader/position.ts. Run: node scripts/test-reader.mjs (Node 22.6+ strips the TypeScript types).
import assert from 'node:assert/strict';
import { atEnd, fraction, localDay, offsetFor, positionAt, pruneDays } from '../src/reader/position.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };

const boxes = [{ y: 20, h: 100 }, { y: 144, h: 50 }, { y: 218, h: 200 }];

test('positionAt above the first verse', () => assert.deepEqual(positionAt(boxes, 0), { verse: 0, ratio: 0 }));
test('positionAt inside a verse', () => assert.deepEqual(positionAt(boxes, 169), { verse: 1, ratio: 0.5 }));
test('positionAt in the gap after a verse clamps ratio to 1', () => assert.deepEqual(positionAt(boxes, 130), { verse: 0, ratio: 1 }));
test('positionAt past the end', () => assert.equal(positionAt(boxes, 5000).verse, 2));
test('positionAt skips verses not laid out yet', () => assert.equal(positionAt([boxes[0], undefined, boxes[2]], 300).verse, 2));

test('offsetFor round-trips positionAt', () => assert.equal(offsetFor(boxes, positionAt(boxes, 268)), 268));
test('offsetFor waits for layout', () => assert.equal(offsetFor([boxes[0]], { verse: 2, ratio: 0 }), null));
test('same spot after a larger text size', () => {
  const pos = positionAt(boxes, 169);
  const bigger = boxes.map((b) => ({ y: b.y * 2, h: b.h * 2 }));
  assert.equal(offsetFor(bigger, pos), 338);
});

test('atEnd', () => {
  assert.equal(atEnd(900, 600, 1500), true);
  assert.equal(atEnd(700, 600, 1500), false);
  assert.equal(atEnd(0, 0, 0), false);
});

test('fraction', () => {
  assert.equal(fraction(undefined), 0);
  assert.equal(fraction({ verse: 5, ratio: 0, y: 0, at: 0 }), 0);
  assert.equal(fraction({ verse: 5, ratio: 0, y: 0, at: 0, of: 10 }), 0.5);
  assert.equal(fraction({ verse: 0, ratio: 0, y: 0, at: 0, of: 10, done: true }), 1);
});

test('localDay uses the local date', () => {
  const d = new Date(2026, 0, 2, 0, 30);
  assert.equal(localDay(d.getTime()), '2026-01-02');
});

test('pruneDays keeps the newest days', () => {
  assert.deepEqual(Object.keys(pruneDays({ '2026-01-03': [], '2026-01-01': [], '2026-01-02': ['a'] }, 2)), ['2026-01-02', '2026-01-03']);
});

console.log(`${n} tests passed`);
