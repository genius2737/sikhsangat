// Tests for src/reader/position.ts. Run: node scripts/test-reader.mjs (Node 22.6+ strips the TypeScript types).
import assert from 'node:assert/strict';
import { atEnd, autoScrollStep, openAt, cleanPosition, cleanSaved, fraction, localDay, offsetFor, positionAt, pruneDays } from '../src/reader/position.ts';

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

test('cleanPosition drops damaged positions and repairs odd values', () => {
  assert.equal(cleanPosition(null), null);
  assert.equal(cleanPosition({ verse: 'x' }), null);
  assert.equal(cleanPosition({ verse: -1 }), null);
  assert.deepEqual(cleanPosition({ verse: 3.7, ratio: 5, y: -4, at: 'x', of: 0, done: 'yes' }), { verse: 3, ratio: 1, y: 0, at: 0 });
  assert.deepEqual(cleanPosition({ verse: 2, ratio: 0.5, y: 100, at: 9, of: 40, done: true }), { verse: 2, ratio: 0.5, y: 100, at: 9, of: 40, done: true });
});
test('cleanSaved keeps good entries only', () => {
  const s = cleanSaved({ pos: { 'bani:2': { verse: 1, ratio: 0, y: 0, at: 1 }, 'bani:3': 'x' }, read: { '2026-10-26': ['bani:2', 4], bad: ['x'], '2026-10-25': 'x' }, speed: 'fast' });
  assert.deepEqual(Object.keys(s.pos), ['bani:2']);
  assert.deepEqual(s.read, { '2026-10-26': ['bani:2'] });
  assert.equal('speed' in s, false, 'a speed that is not a number is dropped');
  assert.equal(cleanSaved({ speed: 1.2 }).speed, 1.2);
  assert.deepEqual(cleanSaved(null), { pos: {}, read: {} });
  assert.deepEqual(cleanSaved([1]), { pos: {}, read: {} });
});

// Reader audit (docs/READER-AUDIT.md): where a text opens, and when auto-scroll stops.
test('openAt resumes a saved place, clamped to the text', () => {
  assert.deepEqual(openAt({ verse: 4, ratio: 0.3, y: 900, at: 1 }, undefined, 10), { verse: 4, ratio: 0.3 });
  assert.deepEqual(openAt({ verse: 40, ratio: 0.3, y: 900, at: 1 }, undefined, 10), { verse: 9, ratio: 0.3 }, 'a shorter text than when saved');
});
test('openAt goes to the top for a finished or new text, not wherever the last text was left', () => {
  assert.deepEqual(openAt({ verse: 0, ratio: 0, y: 0, at: 1, done: true }, undefined, 10), { y: 0 });
  assert.deepEqual(openAt(undefined, undefined, 10), { y: 0 });
  assert.deepEqual(openAt(undefined, 0, 10), { y: 0 });
  assert.deepEqual(openAt({ verse: 0, ratio: 0, y: 0, at: 1, done: true }, 700, 10), { y: 0 }, 'a newer finished mark wins over an old offset');
});
test('openAt falls back to an older build offset', () => assert.deepEqual(openAt(undefined, 640, 10), { y: 640 }));

test('autoScrollStep moves by the speed and stops at the end', () => {
  assert.deepEqual(autoScrollStep(100, 1.2, 600, 2000, true), { to: 101.2, stop: false });
  assert.deepEqual(autoScrollStep(1399.5, 1.2, 600, 2000, true), { to: 1400, stop: true });
});
test('autoScrollStep stops when the whole text fits on the screen', () => {
  assert.deepEqual(autoScrollStep(0, 1.2, 800, 640, true), { to: 0, stop: true });
  assert.deepEqual(autoScrollStep(0, 1.2, 800, 800, true), { to: 0, stop: true });
});
test('autoScrollStep keeps going while the text is still loading', () => {
  assert.deepEqual(autoScrollStep(0, 1.2, 800, 76, false), { to: 0, stop: false });
  assert.deepEqual(autoScrollStep(0, 1.2, 0, 0, true), { to: 0, stop: false }, 'not measured yet');
});

console.log(`${n} tests passed`);
