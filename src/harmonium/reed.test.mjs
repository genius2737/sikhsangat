// Tests for the richer reed sound (feat_harm_reed_sound): the synthesis in scripts/make-harmonium-sounds.js, the
// files it wrote, the attack and release curves (src/harmonium/envelope.ts) and the switch. Run: npm run test:harmonium-reed
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { BELLOWS_IN_SHARE, BELLOWS_OUT_SHARE, PUFF_GAP_MS, REED_ATTACK_MS, REED_RELEASE_MS, reedAttack, reedRelease, shapedLevel, shouldPuff } from './envelope.ts';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const S = createRequire(import.meta.url)('../../scripts/make-harmonium-sounds.js');

let failed = 0;
function test(name, fn) {
  try { fn(); console.log('ok  :', name); } catch (e) { failed++; console.error('FAIL:', name, e); }
}

const NOTES = [];
for (let m = S.LOW; m <= S.HIGH; m++) NOTES.push(m);
const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
const peak = (x) => x.reduce((p, v) => Math.max(p, Math.abs(v)), 0);
// Strength of the partial with c whole cycles in the loop x (one DFT bin: exact, because every partial is whole).
function bin(x, c) {
  let re = 0, im = 0;
  const n = x.length;
  for (let i = 0; i < n; i++) { const a = (2 * Math.PI * c * i) / n; re += x[i] * Math.cos(a); im += x[i] * Math.sin(a); }
  return (2 * Math.hypot(re, im)) / n;
}
const db = (a, ref) => 20 * Math.log10(a / ref);

test('every key is in tune (under half a cent) with a whole, even number of main-reed cycles in its loop', () => {
  for (const m of NOTES) {
    const p = S.reedPlan(m);
    assert.ok(Math.abs(p.cents) < 0.5, `${S.noteName(m)}: ${p.cents} cents`);
    assert.ok(Number.isInteger(p.k) && p.k % 2 === 0 && p.k > 0, `${S.noteName(m)}: k ${p.k}`);
    assert.ok(p.n >= Math.round(S.REED_LOOP_MIN * S.RATE) && p.n <= Math.round(S.REED_LOOP_MAX * S.RATE), `${S.noteName(m)}: n ${p.n}`);
    assert.ok(p.m >= 1 && p.m <= 3, `${S.noteName(m)}: beats ${p.m}`);
  }
  // The beat is wider low down and narrower high up (in cents), as on real reeds.
  const cents = (m) => { const p = S.reedPlan(m); return 1200 * Math.log2((p.k + p.m) / p.k); };
  assert.ok(cents(43) > cents(60) && cents(60) > cents(90));
  assert.ok(cents(90) > 1 && cents(43) < 20, 'gentle beating, never out of tune');
});

test('every partial makes whole cycles in the loop and stays well under half the sample rate (no aliasing)', () => {
  for (const m of NOTES) {
    const p = S.reedPlan(m);
    for (const q of S.reedPartials(p)) {
      assert.ok(Number.isInteger(q.c) && q.c > 0, `${S.noteName(m)}: ${q.c}`);
      assert.ok((q.c * S.RATE) / p.n < S.REED_TOP && S.REED_TOP < S.RATE / 2);
      assert.ok(Number.isInteger(q.s));
    }
  }
});

const loops = new Map(NOTES.map((m) => [m, S.renderReed(m)]));

test('each loop joins cleanly: the step from the last sample to the first is no bigger than the steps inside it', () => {
  for (const [m, x] of loops) {
    const n = x.length;
    assert.equal(n, S.reedPlan(m).n);
    let maxStep = 0;
    for (let i = 1; i < n; i++) maxStep = Math.max(maxStep, Math.abs(x[i] - x[i - 1]));
    const wrap = Math.abs(x[0] - x[n - 1]);
    assert.ok(wrap <= maxStep, `${S.noteName(m)}: wrap ${wrap} vs ${maxStep}`);
    // And the slope carries on: the second difference across the join is like those inside.
    let maxCurve = 0;
    for (let i = 2; i < n; i++) maxCurve = Math.max(maxCurve, Math.abs(x[i] - 2 * x[i - 1] + x[i - 2]));
    assert.ok(Math.abs(x[0] - 2 * x[n - 1] + x[n - 2]) <= maxCurve && Math.abs(x[1] - 2 * x[0] + x[n - 1]) <= maxCurve, S.noteName(m));
  }
});

test('even loudness across the range, never above the peak limit, no DC offset', () => {
  const levels = [...loops.values()].map(rms);
  for (const [m, x] of loops) {
    assert.ok(peak(x) <= 0.7 + 1e-9, `${S.noteName(m)} peak ${peak(x)}`);
    assert.ok(Math.abs(x.reduce((s, v) => s + v, 0) / x.length) < 1e-9, `${S.noteName(m)} DC`);
  }
  assert.ok(db(Math.max(...levels), Math.min(...levels)) < 1, `levels ${Math.min(...levels)} to ${Math.max(...levels)}`);
  assert.ok(Math.min(...levels) > 0.15);
});

test('richer reeds: many strong harmonics, a second reed that beats, and a bass reed an octave below from about D3', () => {
  for (const m of [55, 60, 69]) {
    const x = loops.get(m), p = S.reedPlan(m);
    const fund = bin(x, p.k);
    const strong = [];
    for (let h = 1; (h * p.k * S.RATE) / p.n < S.REED_TOP && h <= 48; h++) if (db(bin(x, h * p.k), fund) > -40) strong.push(h);
    assert.ok(strong.length >= 12, `${S.noteName(m)}: ${strong.length} harmonics`);
    assert.ok(db(bin(x, p.k + p.m), fund) > -6, `${S.noteName(m)}: second reed`);
    assert.ok(db(bin(x, p.k / 2), fund) > -20, `${S.noteName(m)}: bass reed`);
    // The reed chamber's body: harmonics near 900 Hz stand out over a plain falling slope.
    const near = Math.round(900 / ((p.k * S.RATE) / p.n));
    if (near > 1) assert.ok(bin(x, near * p.k) > bin(x, p.k) / Math.pow(near, 0.6), S.noteName(m));
  }
  const g2 = S.reedPlan(43);
  // Only the faint air noise is there (it touches every frequency), far under where the bass reed sits on C4.
  assert.ok(db(bin(loops.get(43), g2.k / 2), bin(loops.get(43), g2.k)) < -35, 'no bass reed on the lowest keys (it would only rumble)');
});

test('the bellows one-shots start and end in silence and stay soft', () => {
  for (const [x, len, top] of [[S.renderBellowsIn(), 0.16, 0.5], [S.renderBellowsOut(), 0.22, 0.35]]) {
    assert.equal(x.length, Math.round(len * S.RATE));
    assert.ok(Math.abs(x[0]) < 0.01 && Math.abs(x[x.length - 1]) < 1e-9, 'silent at both ends');
    assert.ok(peak(x) <= top + 1e-9 && peak(x) > top * 0.9);
  }
});

test('the files on disk are what the script makes now (run: npm run sounds:harmonium), and the first set is untouched', () => {
  const { files, map } = S.build();
  for (const [f, b] of Object.entries(files)) assert.ok(fs.readFileSync(path.join(ROOT, 'assets/harmonium', f)).equals(b), f);
  assert.equal(read('src/harmonium/sounds.ts'), map);
  const reedKeys = [...map.match(/REED_FILES[^}]*}/)[0].matchAll(/^\s+(\d+): require\('\.\.\/\.\.\/assets\/harmonium\/reed\//gm)].map((x) => Number(x[1]));
  assert.deepEqual(reedKeys, NOTES, 'one reed file per key, the same range as the first set');
  assert.match(map, /BELLOWS_IN = require\('\.\.\/\.\.\/assets\/harmonium\/reed\/bellows-in\.wav'\)/);
  assert.match(map, /BELLOWS_OUT = require\('\.\.\/\.\.\/assets\/harmonium\/reed\/bellows-out\.wav'\)/);
  // The first set is still the 0.8 second crossfaded loop that the dashboard preview copies.
  assert.ok(files['C4.wav'].equals(fs.readFileSync(path.join(ROOT, 'assets/harmonium/C4.wav'))));
  assert.notEqual(files['C4.wav'].length, files['reed/C4.wav'].length);
});

test('attack: a smooth swell from silence to full; release: falls fast, then trails off', () => {
  assert.equal(reedAttack(0), 0); assert.equal(reedAttack(1), 1); assert.equal(reedAttack(-1), 0); assert.equal(reedAttack(2), 1);
  assert.equal(reedRelease(0), 1); assert.equal(reedRelease(1), 0); assert.equal(reedRelease(5), 0);
  for (let i = 1; i <= 100; i++) {
    assert.ok(reedAttack(i / 100) >= reedAttack((i - 1) / 100));
    assert.ok(reedRelease(i / 100) <= reedRelease((i - 1) / 100));
  }
  assert.ok(reedAttack(0.1) < 0.1, 'the reed takes a moment to speak');
  assert.ok(reedRelease(0.5) < 0.5, 'most of the sound is gone by half way');
  assert.equal(shapedLevel(0, 0.6, 0), 0); assert.equal(shapedLevel(0, 0.6, 1), 0.6);
  assert.equal(shapedLevel(0.6, 0, 0), 0.6); assert.equal(shapedLevel(0.6, 0, 1), 0);
  assert.ok(Math.abs(shapedLevel(0.2, 0.6, 0.5) - 0.4) < 1e-12);
  assert.ok(REED_ATTACK_MS > 30 && REED_ATTACK_MS <= 120 && REED_RELEASE_MS > 160 && REED_RELEASE_MS <= 400);
  assert.ok(BELLOWS_IN_SHARE > 0 && BELLOWS_IN_SHARE < 1 && BELLOWS_OUT_SHARE > 0 && BELLOWS_OUT_SHARE < BELLOWS_IN_SHARE);
  assert.ok(shouldPuff(1000, -Infinity) && !shouldPuff(1000, 1000 - PUFF_GAP_MS + 1) && shouldPuff(1000, 1000 - PUFF_GAP_MS));
});

test('the switch: off by default, in the dashboard with a description and a check row, read by the app', () => {
  assert.match(read('src/content.tsx'), /feat_harm_reed_sound: 'off'/);
  const server = read('backend/server.js');
  assert.doesNotMatch(server.match(/const MVP_ON = \[[\s\S]*?\];/)[0], /'feat_harm_reed_sound'/);
  assert.match(server, /key: 'feat_harm_reed_sound', label: 'Feature: [^']*synthesised[^']*', type: 'select', options: \['on', 'off'\]/);
  assert.match(read('backend/admin.html'), /feat_harm_reed_sound:'[^']*synthesised/);
  assert.match(read('backend/adminpreview.js'), /flag: 'feat_harm_reed_sound'/);
  assert.match(read('docs/FEATURE-SWITCHES.md'), /\| `feat_harm_reed_sound` \| off \|/);
  assert.match(read('src/harmonium/hooks.ts'), /useContent\(\)\.on\('harm_reed_sound'\)/);
  assert.match(read('src/harmonium/hooks.ts'), /audio\.setReedSound\(reed\)/);
});

test('with the switch off the instrument is as before: the same files and the same straight 30 ms / 160 ms fades', () => {
  const audio = read('src/harmonium/audio.ts');
  assert.match(audio, /const ATTACK_MS = 30;/);
  assert.match(audio, /const RELEASE_MS = 160;/);
  assert.match(audio, /let reed = false;/);
  assert.match(audio, /reed && REED_FILES\[midi\] \? REED_FILES\[midi\] : NOTE_FILES\[midi\]/);
  assert.match(audio, /else ramp\(v, ATTACK_MS\);/);
  assert.match(audio, /else ramp\(v, RELEASE_MS\);/);
  assert.match(read('src/harmonium/droneAudio.ts'), /createAudioPlayer\(noteFile\(midi\)\)/);
  assert.match(read('src/library/exportTake.ts'), /noteFile\(n\.midi\)/);
});

test('honest: the app and the docs say the sound is synthesised, not recorded', () => {
  assert.match(read('src/harmonium/pages/index.tsx'), /The sounds are made by the app \(synthesised\), not recorded from a real harmonium\./);
  assert.match(read('docs/HARMONIUM.md'), /feat_harm_reed_sound/);
  assert.match(read('scripts/make-harmonium-sounds.js'), /Both sets are synthesised: nothing is recorded and nothing is downloaded\./);
});

if (failed) { console.error(`\n${failed} failed`); process.exit(1); }
console.log('\nall reed sound tests passed');
