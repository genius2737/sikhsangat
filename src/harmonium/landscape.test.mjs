// Tests for src/harmonium/landscape.ts. Run: npm run test:harmonium-landscape (Node 22.18+)
import assert from 'node:assert/strict';
import {
  BAR_H, BLACK_RATIO, GUTTER, MAX_KEY_H, MAX_WHITE, MIN_KEY, MIN_KEY_H, MIN_WHITE, STRIP_H, WHITE_KEYS,
  createOrientationLock, landscapeLayout, needsTurnOverlay, uprightKeyH,
  MIN_UPRIGHT_KEY_H, OCTAVE_ROW_H, UPRIGHT_MAX, UPRIGHT_PAD, uprightLayout,
} from './landscape.ts';
import { readFileSync } from 'node:fs';
import { BLACK_RATIO as LOGIC_RATIO, KEY_COUNT, isBlack, keyAt, keyboardLayout } from './logic.ts';

let n = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const none = { top: 0, bottom: 0, left: 0, right: 0 };
// An iPhone on its side: 844 x 390 with the notch on the left and the home bar below.
const iphone = { width: 844, height: 390, insets: { top: 0, bottom: 21, left: 47, right: 47 } };

test('the numbers agree with the keyboard in logic.ts and the 44 pt minimum', () => {
  assert.equal(WHITE_KEYS, Array.from({ length: KEY_COUNT }, (_, k) => k).filter((k) => !isBlack(k)).length);
  assert.equal(BLACK_RATIO, LOGIC_RATIO);
  assert.equal(MIN_KEY, 44);
  assert.ok(MIN_WHITE * BLACK_RATIO >= MIN_KEY, 'black keys at the narrowest white key are still 44 wide');
  assert.ok((MIN_WHITE - 1) * BLACK_RATIO < MIN_KEY, 'and it is the narrowest such key');
});

test('phone on its side: every key at least 44 wide, whole keys only, the row fills the width between the notches', () => {
  const L = landscapeLayout({ ...iphone, minWhite: 64, panel: true });
  const avail = iphone.width - 2 * GUTTER - 47 - 47;
  assert.ok(L.whiteW >= MIN_WHITE && L.blackW >= MIN_KEY);
  assert.equal(L.visibleWhites, Math.floor(avail / 64));
  assert.equal(L.fitsAll, false);
  assert.ok(L.keysW <= avail && avail - L.keysW < L.visibleWhites, 'leftover is less than a point per key');
  assert.ok(L.padLeft >= GUTTER + 47 && L.padRight >= GUTTER + 47, 'never under the notch');
  assert.equal(L.padLeft + L.keysW + L.padRight, iphone.width);
  assert.ok(Math.abs(L.padLeft - L.padRight) <= 1, 'centred');
});

test('wide screen: all 22 white keys show, no strip needed, keys never wider than the cap', () => {
  const L = landscapeLayout({ width: 1600, height: 900, insets: none, minWhite: 64, panel: true });
  assert.equal(L.fitsAll, true);
  assert.equal(L.visibleWhites, WHITE_KEYS);
  assert.equal(L.whiteW, Math.floor((1600 - 2 * GUTTER) / WHITE_KEYS));
  assert.equal(L.keysW, WHITE_KEYS * L.whiteW);
  const huge = landscapeLayout({ width: 4000, height: 1200, insets: none, minWhite: 64, panel: false });
  assert.equal(huge.whiteW, MAX_WHITE);
  assert.equal(huge.padLeft + huge.keysW + huge.padRight, 4000);
});

test('a learner with big keys (seniors: 86) keeps them; fewer keys show instead', () => {
  const L = landscapeLayout({ ...iphone, minWhite: 86, panel: false });
  assert.ok(L.whiteW >= 86);
  assert.equal(L.visibleWhites, Math.floor((844 - 16 - 94) / 86));
  const small = landscapeLayout({ ...iphone, minWhite: 20, panel: false });
  assert.ok(small.whiteW >= MIN_WHITE, 'a too-small size is raised to the 44 pt minimum');
});

test('heights: bar, keys, strip, panel and the home bar add up to the screen; closing Settings gives the keys the room', () => {
  const open = landscapeLayout({ ...iphone, minWhite: 64, panel: true });
  const closed = landscapeLayout({ ...iphone, minWhite: 64, panel: false });
  const room = 390 - BAR_H - STRIP_H - 2 * GUTTER - 21;
  assert.equal(closed.keyH, room);
  assert.equal(closed.panelH, 0);
  assert.equal(open.keyH + open.panelH, room);
  assert.ok(open.keyH >= MIN_KEY_H && open.keyH > open.panelH, 'keys keep most of the room');
  assert.ok(closed.keyH > open.keyH);
  const tablet = landscapeLayout({ width: 1366, height: 1024, insets: none, minWhite: 64, panel: false });
  assert.equal(tablet.keyH, MAX_KEY_H, 'keys stop growing on a tall screen');
  const tiny = landscapeLayout({ width: 568, height: 200, insets: none, minWhite: 64, panel: true });
  assert.ok(tiny.keyH > 0 && tiny.keyH + tiny.panelH <= 200 - BAR_H, 'a very short screen still fits');
});

test('the keys the layout gives are playable: every touch in view lands on a key', () => {
  const L = landscapeLayout({ ...iphone, minWhite: 64, panel: false });
  const K = keyboardLayout(L.whiteW, L.keyH);
  assert.equal(K.width, WHITE_KEYS * L.whiteW);
  for (const r of K.keys) assert.ok(r.w >= MIN_KEY, `key ${r.key} is ${r.w} wide`);
  for (let x = 0; x < L.keysW; x += 7) for (let y = 0; y <= L.keyH; y += 13) assert.notEqual(keyAt(K, x, y), null, `${x},${y}`);
});

test('the web version asks to turn the phone only while it is upright and not dismissed', () => {
  assert.equal(needsTurnOverlay({ web: true, width: 390, height: 844, dismissed: false }), true);
  assert.equal(needsTurnOverlay({ web: true, width: 844, height: 390, dismissed: false }), false);
  assert.equal(needsTurnOverlay({ web: true, width: 390, height: 844, dismissed: true }), false);
  assert.equal(needsTurnOverlay({ web: true, width: 820, height: 1180, dismissed: false }), false, 'a tablet held upright has room for the keys');
  assert.equal(needsTurnOverlay({ web: false, width: 390, height: 844, dismissed: false }), false);
});

// ---------- the orientation lock ----------
const driver = (fail = {}) => {
  const calls = [];
  return {
    calls,
    landscape: () => { calls.push('landscape'); return fail.landscape ? Promise.reject(new Error('no')) : Promise.resolve(); },
    normal: () => { calls.push('normal'); if (fail.throws) throw new Error('sync'); return fail.normal ? Promise.reject(new Error('no')) : Promise.resolve(); },
  };
};

test('lock: landscape while a playing screen holds it, upright again when it lets go (twice is harmless)', async () => {
  const d = driver();
  const lock = createOrientationLock(d);
  const release = lock.hold();
  await lock.settled();
  assert.equal(lock.state, 'landscape');
  release(); release();
  await lock.settled();
  assert.equal(lock.state, 'normal');
  assert.equal(lock.holders, 0);
  assert.deepEqual(d.calls, ['landscape', 'normal']);
});

test('lock: going from one playing screen to the next stays sideways until the last one leaves', async () => {
  const d = driver();
  const lock = createOrientationLock(d);
  const a = lock.hold(), b = lock.hold();
  a();
  await lock.settled();
  assert.equal(lock.state, 'landscape');
  b();
  await lock.settled();
  assert.equal(lock.state, 'normal');
  assert.deepEqual(d.calls, ['landscape', 'normal']);
});

test('lock: the app going to the background lets go, coming back locks again', async () => {
  const d = driver();
  const lock = createOrientationLock(d);
  const release = lock.hold();
  lock.setBackground(true);
  await lock.settled();
  assert.equal(lock.state, 'normal');
  lock.setBackground(false);
  await lock.settled();
  assert.equal(lock.state, 'landscape');
  release();
  lock.setBackground(true); lock.setBackground(false);
  await lock.settled();
  assert.equal(lock.state, 'normal', 'nothing held: coming back stays upright');
  assert.deepEqual(d.calls, ['landscape', 'normal', 'landscape', 'normal']);
});

test('lock: a failed landscape call falls back to upright; failing or throwing calls never break the chain', async () => {
  const d = driver({ landscape: true });
  const lock = createOrientationLock(d);
  const release = lock.hold();
  await lock.settled();
  assert.equal(lock.state, 'normal');
  assert.deepEqual(d.calls, ['landscape', 'normal']);
  release();
  const t = driver({ throws: true });
  const lock2 = createOrientationLock(t);
  const r2 = lock2.hold();
  await lock2.settled();
  r2();
  await lock2.settled();
  assert.equal(lock2.state, 'normal');
  const r3 = lock2.hold();
  await lock2.settled();
  assert.equal(lock2.state, 'landscape', 'still works after a throw');
  await lock2.reset();
  assert.equal(lock2.state, 'normal');
  assert.equal(lock2.holders, 0);
  r3();
  assert.equal(lock2.holders, 0, 'a release after reset does not go below zero');
});

test('upright, the keys keep to a bottom area so the lesson text has room', () => {
  assert.equal(uprightKeyH(844, 190), 169, 'about a fifth of a phone');
  assert.equal(uprightKeyH(543, 190), MIN_KEY_H, 'never under the smallest key height');
  assert.equal(uprightKeyH(1400, 190), 190, 'never over the learner\'s own height');
});

test('upright: the whole keyboard area (keys, strip, octave buttons, home bar) stays within 40% of the height', () => {
  const phones = [[568, 0], [667, 0], [740, 24], [844, 34], [932, 34], [1024, 20], [1366, 20], [480, 0]];
  for (const [h, inset] of phones) for (const want of [150, 190, 260]) {
    const u = uprightLayout({ height: h, want, bottomInset: inset });
    assert.ok(u.total <= Math.floor(h * UPRIGHT_MAX) || u.keyH === MIN_UPRIGHT_KEY_H, `${h}/${want}: ${u.total} of ${h}`);
    assert.ok(u.total <= h * UPRIGHT_MAX + 1 || h < 500, `${h}: the lesson text keeps at least 60%`);
    assert.ok(u.keyH >= MIN_UPRIGHT_KEY_H && u.keyH <= Math.max(want, MIN_KEY_H), `${h}: key height ${u.keyH}`);
    assert.equal(u.total, UPRIGHT_PAD + STRIP_H + inset + u.keyH + (u.octaves ? OCTAVE_ROW_H : 0));
  }
  const tall = uprightLayout({ height: 844, want: 190, bottomInset: 34 });
  assert.equal(tall.octaves, true, 'a tall phone also gets Low, Middle and High');
  assert.equal(uprightLayout({ height: 568, want: 190 }).octaves, false, 'a short phone keeps the strip only');
  assert.ok(MIN_UPRIGHT_KEY_H >= MIN_KEY, 'even the shortest upright key is a full tap target');
});

test('the strip and octave rows are as tall as the 48 pt targets the keyboard draws', () => {
  const kb = readFileSync(new URL('./Keyboard.tsx', import.meta.url), 'utf8');
  assert.match(kb, /height: MIN_TOUCH, marginTop: 8/, 'strip: MIN_TOUCH plus 8');
  assert.equal(STRIP_H, 48 + 8);
  assert.equal(OCTAVE_ROW_H, 48 + 8);
});

test('lock: a lesson step follows the phone, never forces sideways, and a playing screen on top still turns it', async () => {
  const calls = [];
  const d = { landscape: () => { calls.push('landscape'); return Promise.resolve(); }, normal: () => { calls.push('normal'); return Promise.resolve(); }, free: () => { calls.push('free'); return Promise.resolve(); } };
  const lock = createOrientationLock(d);
  const step = lock.hold('free');
  await lock.settled();
  assert.equal(lock.state, 'free');
  const play = lock.hold();
  await lock.settled();
  assert.equal(lock.state, 'landscape', 'free play opened from a step turns sideways');
  play();
  await lock.settled();
  assert.equal(lock.state, 'free', 'back on the step: follows the phone again');
  lock.setBackground(true);
  await lock.settled();
  assert.equal(lock.state, 'normal');
  lock.setBackground(false);
  step(); step();
  await lock.settled();
  assert.equal(lock.state, 'normal');
  assert.equal(lock.holders, 0);
  assert.deepEqual(calls, ['free', 'landscape', 'free', 'normal', 'free', 'normal'], 'back from the background it follows the phone again, then lets go');
  const old = createOrientationLock({ landscape: d.landscape, normal: d.normal });
  old.hold('free');
  await old.settled();
  assert.equal(old.state, 'normal', 'without a free driver a step stays upright');
});

test('lesson steps use the follow-the-phone screen; other playing screens keep turning sideways', () => {
  const step = readFileSync(new URL('../../src/harmonium/pages/step.tsx', import.meta.url), 'utf8');
  assert.match(step, /<PlayingScreen title=\{(?:`Step \$\{n\}`|ct\('Step \{n\}', \{ n \}\))\} follow /);
  for (const f of ['instrument', 'play', 'missed']) {
    const src = readFileSync(new URL(`../../src/harmonium/pages/${f}.tsx`, import.meta.url), 'utf8');
    assert.ok(/<PlayingScreen /.test(src) && !/ follow[ >]/.test(src), f);
  }
  const web = readFileSync(new URL('./orientation.web.ts', import.meta.url), 'utf8');
  assert.match(web, /export function useFollowPhone\(/, 'the web version has the hook too, and it never asks to turn');
});

// feat_harm_guided: "Fit all keys" lets the keys go down to FIT_MIN_WHITE so that all 22 show on a big phone sideways.
test('fit all keys: the keys narrow to 36 points so every key shows, when they can', async () => {
  const { FIT_MIN_WHITE } = await import('./landscape.ts');
  assert.equal(FIT_MIN_WHITE, 36);
  const big = { width: 932, height: 430, insets: { top: 0, bottom: 21, left: 59, right: 59 } };
  const plain = landscapeLayout({ ...big, minWhite: 64, panel: false });
  const fit = landscapeLayout({ ...big, minWhite: 64, panel: false, fit: true });
  assert.equal(plain.fitsAll, false, 'at the normal size the strip is needed');
  assert.equal(fit.fitsAll, true);
  assert.equal(fit.whiteW, 36);
  assert.equal(fit.visibleWhites, WHITE_KEYS);
  assert.ok(fit.keysW <= 932 - 2 * (GUTTER + 59));
  // A narrower screen cannot fit them all even then: it scrolls, and the keys keep the learner's own size.
  const small = landscapeLayout({ ...iphone, minWhite: 64, panel: false, fit: true });
  assert.equal(small.fitsAll, false);
  assert.ok(small.whiteW >= 36);
  assert.deepEqual(small, landscapeLayout({ ...iphone, minWhite: 64, panel: false }), 'no smaller keys when they cannot all fit');
  // Without the choice nothing changes.
  assert.deepEqual(landscapeLayout({ ...big, minWhite: 64, panel: false, fit: false }), plain);
});

for (const [name, fn] of tests) { await fn(); n++; console.log('ok  :', name); }
console.log(`\n${n} harmonium landscape tests passed`);
