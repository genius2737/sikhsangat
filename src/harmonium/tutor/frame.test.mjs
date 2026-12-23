// Tests for src/harmonium/tutor/frame.ts (feat_harm_drawn, the drawn harmonium). Run: npm run test:harmonium-drawn (Node 22.18+)
import assert from 'node:assert/strict';
import {
  BLACK_RATIO, FIT_MIN_WHITE, KEY_COUNT, MAX_WHITE, MIN_KEY, MIN_KEYS_H, MIN_TOUCH, MIN_WHITE, WHITE_KEYS,
  bellowsFolds, canStep, follow, glowRings, grainPaths, harmoniumFrame, maxStart, orientationOf, snapStart, step, stopsFor,
} from './frame.ts';
import * as logic from '../logic.ts';
import * as land from '../landscape.ts';
import { MIN_TOUCH as THEME_TOUCH } from '../../theme.ts';

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const phoneUp = { width: 390, height: 300 }; // the bottom area of an upright phone
const phoneSide = { width: 760, height: 250 }; // a phone on its side, between the notches
const tablet = { width: 1180, height: 420 };

test('the numbers agree with logic.ts, landscape.ts and the theme', () => {
  assert.equal(KEY_COUNT, logic.KEY_COUNT);
  assert.equal(WHITE_KEYS, Array.from({ length: logic.KEY_COUNT }, (_, k) => k).filter((k) => !logic.isBlack(k)).length);
  assert.equal(BLACK_RATIO, logic.BLACK_RATIO);
  assert.equal(MIN_WHITE, land.MIN_WHITE);
  assert.equal(FIT_MIN_WHITE, land.FIT_MIN_WHITE);
  assert.equal(MAX_WHITE, land.MAX_WHITE);
  assert.equal(MIN_TOUCH, THEME_TOUCH);
  assert.ok(MIN_WHITE * BLACK_RATIO >= MIN_KEY);
});

test('upright or sideways follows the box, and can be chosen', () => {
  assert.equal(orientationOf(390, 844), 'upright');
  assert.equal(orientationOf(844, 390), 'sideways');
  assert.equal(orientationOf(300, 300), 'upright');
  assert.equal(harmoniumFrame({ ...phoneSide }).orientation, 'sideways');
  assert.equal(harmoniumFrame({ ...phoneSide, orientation: 'upright' }).orientation, 'upright');
});

test('the parts stack up to the height of the box: bellows, stops board, keys, front rail', () => {
  for (const box of [phoneUp, phoneSide, tablet]) for (const orientation of ['upright', 'sideways']) {
    const F = harmoniumFrame({ ...box, orientation, minWhite: 64 });
    assert.equal(F.bellowsH + F.boardH + F.keysH + F.railH, F.height);
    assert.equal(F.height, box.height, `${orientation} ${box.width}x${box.height}`);
    assert.ok(F.bellowsH > 0 && F.boardH > 0 && F.railH > 0 && F.keysH >= MIN_KEYS_H);
    assert.ok(F.keysH > F.bellowsH + F.boardH + F.railH, 'the keys are the biggest part');
  }
});

test('upright shows more of the box as wood and bellows; sideways gives the keys more of the height', () => {
  const up = harmoniumFrame({ width: 390, height: 360, orientation: 'upright' });
  const side = harmoniumFrame({ width: 390, height: 360, orientation: 'sideways' });
  assert.ok(up.bellowsH > side.bellowsH);
  assert.ok(side.keysH > up.keysH);
});

test('a tiny box still keeps the keys playable (never under the minimum height)', () => {
  const F = harmoniumFrame({ width: 300, height: 40 });
  assert.ok(F.keysH >= MIN_KEYS_H);
  assert.equal(F.bellowsH + F.boardH + F.keysH + F.railH, F.height);
  const bad = harmoniumFrame({ width: NaN, height: 'x' });
  assert.equal(bad.width, 0);
  assert.ok(bad.keysH >= MIN_KEYS_H && bad.visibleWhites >= 1);
});

test('the wood fills the width: cheek, whole keys, cheek', () => {
  for (const box of [phoneUp, phoneSide, tablet, { width: 401, height: 300 }]) {
    const F = harmoniumFrame({ ...box, minWhite: 64 });
    const right = F.width - F.keysX - F.keysW;
    assert.equal(F.keysW, F.visibleWhites * F.whiteW);
    assert.ok(right >= 0 && F.keysX >= F.cheekW && right === F.cheekW, `${box.width}: left ${F.keysX}, right ${right}`);
    assert.ok(Math.abs(F.keysX - right) <= 1, 'the keys sit in the middle');
  }
});

test('when not every key fits, the cheeks are wide enough for a 48 point button each', () => {
  const F = harmoniumFrame({ ...phoneUp, minWhite: 64 });
  assert.equal(F.fitsAll, false);
  assert.ok(F.cheekW >= MIN_TOUCH);
  assert.ok(F.whiteW >= 64 && F.whiteW * BLACK_RATIO >= MIN_KEY, 'every key at least 44 wide');
  const T = harmoniumFrame({ width: 22 * 64 + 20, height: 300, minWhite: 64 });
  assert.equal(T.fitsAll, true);
  assert.ok(T.cheekW < MIN_TOUCH, 'with every key in view the cheeks are thin');
});

test('the learner\'s own key size is kept; fit all keys narrows to 36 only when all 22 then fit', () => {
  const big = harmoniumFrame({ ...phoneSide, minWhite: 86 });
  assert.ok(big.whiteW >= 86);
  const fit = harmoniumFrame({ width: 22 * 36 + 20, height: 250, minWhite: 64, fit: true });
  assert.equal(fit.fitsAll, true);
  assert.ok(fit.whiteW >= FIT_MIN_WHITE);
  const noRoom = harmoniumFrame({ ...phoneUp, minWhite: 64, fit: true });
  assert.equal(noRoom.fitsAll, false);
  assert.ok(noRoom.whiteW >= 64, 'too narrow even for 36: the keys keep their size and move instead');
  assert.ok(harmoniumFrame({ width: 5000, height: 300 }).whiteW <= MAX_WHITE);
});

test('every touch inside the window lands on a key of the real keyboard layout', () => {
  const F = harmoniumFrame({ ...phoneSide, minWhite: 64 });
  const L = logic.keyboardLayout(F.whiteW, F.keysH);
  assert.equal(L.width, WHITE_KEYS * F.whiteW);
  const x = snapStart(5 * F.whiteW, F.whiteW, F.keysW);
  for (let px = 0; px < F.keysW; px += 7) for (const py of [1, F.keysH * 0.3, F.keysH - 1]) {
    assert.notEqual(logic.keyAt(L, x + px, py), null, `${px},${py}`);
  }
});

test('stops: a row of knobs on the board over the keys, drones at the two ends, never off the board', () => {
  const F = harmoniumFrame({ ...tablet });
  assert.ok(F.stops.length >= 3 && F.stops.length <= 11);
  for (const s of F.stops) {
    assert.ok(s.cx - s.r >= F.keysX && s.cx + s.r <= F.keysX + F.keysW);
    assert.ok(s.cy - s.r >= F.bellowsH && s.cy + s.r <= F.bellowsH + F.boardH);
  }
  assert.ok(F.stops[0].drone && F.stops[F.stops.length - 1].drone && !F.stops[1].drone);
  assert.equal(stopsFor(0, 100, 0, 20).length, 3);
  assert.ok(stopsFor(0, 100, 0, 20).every((s) => !s.drone), 'a short row has no drone stops');
  assert.equal(stopsFor(0, 5000, 0, 20).length, 11);
  const xs = F.stops.map((s) => s.cx);
  assert.deepEqual(xs, [...xs].sort((a, b) => a - b), 'left to right');
});

test('the window of keys: whole keys only, the next key brought to the middle, buttons stop at the ends', () => {
  const w = 64, view = 5 * 64;
  assert.equal(maxStart(w, view), 17 * 64);
  assert.equal(snapStart(100, w, view), 128);
  assert.equal(snapStart(-50, w, view), 0);
  assert.equal(snapStart(99999, w, view), 17 * 64);
  assert.equal(follow(128, 200, 64, w, view), 128, 'already in view: nothing moves');
  const moved = follow(0, 15 * 64, 64, w, view);
  assert.ok(moved <= 15 * 64 && moved + view >= 16 * 64, 'out of view: it comes into view');
  assert.equal(moved % w, 0);
  assert.equal(step(0, 1, w, view), 4 * 64, 'a window of 5 keys moves 4 at a time');
  assert.equal(step(0, 1, w, 10 * 64), 7 * 64, 'a wide window moves an octave');
  assert.equal(step(0, -1, w, view), 0);
  assert.equal(canStep(0, -1, w, view), false);
  assert.equal(canStep(0, 1, w, view), true);
  assert.equal(canStep(17 * 64, 1, w, view), false);
  assert.equal(canStep(0, 1, w, 22 * 64), false, 'every key in view: neither button can move');
  assert.equal(snapStart(10, 0, 100), 0);
});

test('bellows: folds inside the band, spreading as the bellows open', () => {
  for (const h of [10, 26, 56]) for (const o of [0, 0.5, 1]) {
    const f = bellowsFolds(h, o);
    assert.ok(f.length >= 2 && f.every((y) => y > 0 && y < h), `${h} ${o}`);
    assert.deepEqual(f, [...f].sort((a, b) => a - b));
  }
  const shut = bellowsFolds(40, 0), open = bellowsFolds(40, 1);
  assert.ok(open[0] < shut[0], 'open: the folds reach further up');
  assert.deepEqual(bellowsFolds(40, 7), bellowsFolds(40, 1));
  assert.deepEqual(bellowsFolds(40, NaN), bellowsFolds(40, 0));
});

test('wood grain: the same seed gives the same grain, and it stays on the board', () => {
  const a = grainPaths(300, 40, 7, 6), b = grainPaths(300, 40, 7, 6), c = grainPaths(300, 40, 8, 6);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  assert.equal(a.length, 6);
  for (const d of a) {
    const ns = d.match(/-?\d+(\.\d+)?/g).map(Number);
    for (let i = 0; i < ns.length; i += 2) {
      assert.ok(ns[i] >= 0 && ns[i] <= 300.05 && ns[i + 1] >= 0 && ns[i + 1] <= 40, d);
    }
  }
  assert.deepEqual(grainPaths(0, 40, 1, 5), []);
  assert.equal(grainPaths(100, 10, 1, 999).length, 40);
});

test('the glow on the next key: two soft outlines, the outer one fainter and wider', () => {
  const [outer, inner] = glowRings({ x: 10, y: 0, w: 64, h: 200 });
  assert.ok(outer.opacity < inner.opacity && outer.width > inner.width);
  assert.ok(outer.x < inner.x && inner.x < 10 && outer.w > inner.w && inner.w > 64);
});

let n = 0;
for (const [name, fn] of tests) {
  try { fn(); n++; console.log(`ok  : ${name}`); } catch (e) { console.error(`FAIL: ${name}\n  ${e.message}`); process.exitCode = 1; }
}
console.log(`\n${n} of ${tests.length} drawn harmonium tests passed`);
