// Repeating a shabad: node src/listen/rounds.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { afterLines, afterPiece, bounds, cleanSpeed, minutesFor, newRounds, ofRounds, SPEEDS, speedsFor, wordSpeed } from './rounds.ts';

const piece = (key, from, to) => ({ item: { key }, from, to });
test('one press plays exactly the number of times asked for', () => {
  let r = newRounds('g1', [piece('a', 100, 300)], 108), rounds = 0;
  for (let i = 0; i < 500; i++) { const a = afterPiece(r); if (a.round) rounds++; r = a.next; if (a.over) break; }
  assert.equal(rounds, 108); assert.equal(r.done, 108);
});
test('a shabad over two Angs: both pieces make one round', () => {
  const r = newRounds('x', [piece('a', 900, 1000), piece('b', 0, 80)], 2);
  const one = afterPiece(r); assert.deepEqual([one.round, one.next.at], [false, 1]);
  const two = afterPiece(one.next); assert.deepEqual([two.round, two.over, two.next.at, two.next.done], [true, false, 0, 1]);
});
test('only the part of the recording is played', () => {
  assert.deepEqual(bounds(piece('a', 100, 300), 200), { start: 20, end: 60 });
  assert.deepEqual(bounds(piece('a', 0, 1000), 200), { start: 0, end: null });
  assert.deepEqual(bounds(piece('a', 0, 998), 200), { start: 0, end: null });
  assert.deepEqual(bounds(piece('a', 100, 300), 0), { start: 0, end: null });
});
test('faster, and how long it takes', () => {
  assert.equal(cleanSpeed(1.5), 1.5); assert.equal(cleanSpeed(9), 1);
  assert.equal(Math.max(...speedsFor(false)), 2, 'the phone player stops at 2'); assert.equal(Math.max(...speedsFor(true)), 3);
  const p = [piece('a', 0, 1000)];
  assert.equal(minutesFor(p, [30], 108, 1), 54); assert.equal(minutesFor(p, [30], 108, 1.5), 36);
});
test('a paath goes faster gently, so that every word is heard; a kirtan at the speed of the button', () => {
  const p = { ...piece('a', 0, 1000), paath: true };
  assert.deepEqual(SPEEDS.map((v) => wordSpeed(p, v)), [1, 1.1, 1.2, 1.4, 1.55, 1.7]);
  assert.deepEqual(SPEEDS.map((v) => wordSpeed(piece('a', 0, 1000), v)), SPEEDS); assert.equal(wordSpeed(undefined, 2), 2);
  assert.equal(Math.max(...speedsFor(false, true)), 3, 'never over 2 in truth, so the phone has every button');
  assert.equal(minutesFor([p], [28], 108, 2), Math.round((28 * 108) / 1.4 / 60));
});
test('a recording that sings the line 108 times: every time counts', () => {
  const p = { ...piece('k', 0, 1000), sings: 108 }, D = 590;
  const run = (total, step) => { let r = newRounds('p1', [p], total), n = 0, secs = 0;
    for (;;) for (let t = 0; ; t += step) { const end = t >= D, a = afterLines(r, Math.min(t, D), D, end); n += a.counted; r = a.next; secs += step; if (a.over) return [n, r.done, Math.round(secs)]; if (end) break; } };
  assert.deepEqual(run(108, 0.5).slice(0, 2), [108, 108]); assert.deepEqual(run(250, 1.5).slice(0, 2), [250, 250]);
  const [n, , s] = run(11, 0.5); assert.equal(n, 11); assert.ok(Math.abs(s - 60) <= 2, `stops after 11 lines, a minute: ${s}`);
  const r = { ...newRounds('p1', [p], 108), sung: 3, done: 3 };
  assert.equal(afterLines(r, 300, D, false, true).counted, 0, 'moved along: not counted'); assert.equal(afterLines(r, 300, D, false, true).next.sung, 54);
  assert.deepEqual([afterLines(r, 2, D, false).counted, afterLines(r, 2, D, false).next.sung], [0, 0], 'gone back');
  assert.equal(afterLines(newRounds('a', [piece('a', 0, 1000)], 5), 9, 10, false).counted, 0, 'any other recording: only when it ends');
  assert.equal(minutesFor([p], [D], 108, 1), 10); assert.equal(minutesFor([p], [D], 54, 1), 5);
});
test('nothing to play, or no times: no rounds', () => {
  assert.equal(newRounds('x', [], 5), null); assert.equal(newRounds('x', [piece('a', 0, 10)], 0), null);
  assert.equal(ofRounds(null, 'a'), false); assert.equal(ofRounds(newRounds('x', [piece('a', 0, 10)], 1), 'a'), true);
});
