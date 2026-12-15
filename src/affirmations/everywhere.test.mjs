// Tests for background affirmations on every screen (src/affirmations/everywhere.ts): the safety caps cannot be exceeded.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/affirmations/everywhere.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CAPS, DEFAULT_PREFS, SCREEN_GROUPS, SPEEDS, cleanPrefs, cleanRows, clampFade, clampGap, clampOpacity, createLimiter,
  groupOf, isReaderPath, mayRun, mayShowHere, opacityAt, pickLine, placeFor, planFor, WORD_COLOUR, statusOf, STATUS_TEXT,
} from './everywhere.ts';
import { TEXT } from './everywhereText.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('caps are the TV overlay limits', () => {
  assert.deepEqual({ ...CAPS }, { maxPerSecond: 2, minGapMs: 500, maxOpacity: 0.22, minFadeMs: 180 });
});
test('clamps cannot be beaten, whatever is passed in', () => {
  for (const v of [5, 1, 0.23, Infinity, NaN, '0.9', null, undefined, -1]) assert.ok(clampOpacity(v) <= 0.22 && clampOpacity(v) >= 0);
  for (const v of [0, 1, 179, -5, NaN, undefined, 'x']) assert.ok(clampFade(v) >= 180);
  for (const v of [0, 1, 499, -5, NaN, undefined]) assert.ok(clampGap(v) >= 500);
});
test('every speed plan stays inside the caps (timing, opacity, fade)', () => {
  for (const sp of [...SPEEDS, 'bogus', undefined, 42]) {
    const p = planFor(sp);
    assert.ok(p.gap >= CAPS.minGapMs && p.fade >= CAPS.minFadeMs && p.peak <= CAPS.maxOpacity);
    assert.ok(p.gap >= p.total, 'one line at a time');
    assert.ok(1000 / p.gap <= CAPS.maxPerSecond);
  }
  assert.ok(planFor('quick').gap >= 4000, 'even quick is one line every 4 seconds');
});
test('opacity over a line life never passes the cap and fades in and out', () => {
  for (const still of [false, true]) {
    const p = planFor('quick');
    let max = 0;
    for (let t = -50; t < p.total + 100; t += 5) { const o = opacityAt(t, p, still); assert.ok(o >= 0 && o <= CAPS.maxOpacity); max = Math.max(max, o); }
    assert.ok(max > 0);
  }
  const p = planFor('normal');
  assert.equal(opacityAt(0, p), 0);
  assert.equal(opacityAt(p.total, p), 0);
  assert.ok(opacityAt(p.fade / 2, p) < p.peak, 'a fade, not a jump');
  assert.equal(opacityAt(NaN, p), 0);
});
test('the limiter never allows more than 2 in a second or two within 500 ms', () => {
  const l = createLimiter();
  const ok = [];
  for (let t = 0; t < 10000; t += 7) if (l.allow(t)) ok.push(t);
  for (let i = 1; i < ok.length; i++) assert.ok(ok[i] - ok[i - 1] >= 500);
  for (const t0 of ok) assert.ok(ok.filter((t) => t >= t0 && t < t0 + 1000).length <= 2);
  assert.ok(ok.length >= 18, 'it still lets lines through');
  const burst = createLimiter();
  assert.equal(burst.allow(100), true);
  assert.equal(burst.allow(300), false);
  assert.equal(burst.allow(599), false);
  assert.equal(burst.allow(600), true);
  assert.equal(burst.allow(700), false);
});
test('off by default: nothing runs until switched on and the notice is accepted', () => {
  assert.equal(DEFAULT_PREFS.on, false);
  assert.equal(DEFAULT_PREFS.overReader, false);
  assert.equal(DEFAULT_PREFS.noticeAccepted, false);
  assert.equal(mayRun(true, DEFAULT_PREFS), false);
  assert.equal(mayRun(true, { ...DEFAULT_PREFS, on: true }), false, 'notice not accepted');
  assert.equal(mayRun(false, { ...DEFAULT_PREFS, on: true, noticeAccepted: true }), false, 'feature switch off');
  assert.equal(mayRun(true, { ...DEFAULT_PREFS, on: true, noticeAccepted: true, paused: true }), false, 'paused');
  assert.equal(mayRun(true, { ...DEFAULT_PREFS, on: true, noticeAccepted: true }), true);
});
test('feature switch is off in the app defaults and not in the backend MVP list', () => {
  assert.match(fs.readFileSync('src/content.tsx', 'utf8'), /feat_affirm_everywhere: 'off'/);
  const srv = fs.readFileSync('backend/server.js', 'utf8');
  assert.ok(!/MVP_ON = \[[^\]]*feat_affirm_everywhere/s.test(srv));
  assert.match(srv, /key: 'feat_affirm_everywhere'/);
});
test('never over Gurbani reading, audio, or a text box unless the sub-switch is on', () => {
  const p = { ...DEFAULT_PREFS, on: true, noticeAccepted: true };
  for (const path of ['/sggs', '/hukamnama', '/nitnem', '/simran', '/sehaj-paath', '/granths/read', '/paath/bani', '/bani/1', '/pothi/shabad', '/library/karaoke', '/kirtan-karaoke']) {
    assert.equal(isReaderPath(path), true, path);
    assert.equal(mayShowHere(p, { path, typing: false, playing: false }), false, path);
  }
  assert.equal(mayShowHere(p, { path: '/', typing: false, playing: false }), true);
  assert.equal(mayShowHere(p, { path: '/', typing: true, playing: false }), false, 'text box');
  assert.equal(mayShowHere(p, { path: '/', typing: false, playing: true }), false, 'audio playing');
  const over = { ...p, overReader: true };
  assert.equal(mayShowHere(over, { path: '/sggs', typing: false, playing: true }), true);
  assert.equal(mayShowHere(over, { path: '/sggs', typing: true, playing: false }), false, 'a text box is never covered');
});
test('per-screen exclusion', () => {
  const p = { ...DEFAULT_PREFS, excluded: ['learn'] };
  assert.equal(groupOf('/learn/index'), 'learn');
  assert.equal(mayShowHere(p, { path: '/learn/level', typing: false, playing: false }), false);
  assert.equal(mayShowHere(p, { path: '/', typing: false, playing: false }), true);
  for (const g of SCREEN_GROUPS) assert.ok(TEXT.groups[g].en && TEXT.groups[g].pa && TEXT.groups[g].hi);
});
test('only the owner\'s lines: Gurbani, hidden, empty and repeated rows are dropped; long lines cut', () => {
  const rows = [
    { id: 1, text: 'I am calm', category: 'calm' }, { id: 2, text: 'I am calm' }, { id: 3, text: 'ਸਤਿ ਨਾਮੁ ॥' },
    { id: 4, text: 'ik onkar satnam' }, { id: 5, text: 'Draft', active: 'no' }, { id: 6, text: '   ' }, null, 'x',
    { id: 7, text: 'x'.repeat(200) }, { id: 8, text: 'ਮੈਂ ਸ਼ਾਂਤ ਹਾਂ', category: 'pa' },
  ];
  const out = cleanRows(rows);
  assert.deepEqual(out.map((l) => l.id), ['1', '7', '8']);
  assert.ok(out.every((l) => l.text.length <= 60));
  assert.deepEqual(cleanRows('nope'), []);
  assert.equal(cleanRows(Array.from({ length: 500 }, (_, i) => ({ id: i, text: 'line ' + i }))).length, 200);
});
test('pickLine avoids repeating when there is a choice and handles empty', () => {
  const ls = [{ id: 'a', text: 'a', category: 'x' }, { id: 'b', text: 'b', category: 'x' }];
  for (let r = 0; r < 1; r += 0.1) assert.equal(pickLine(ls, 'a', r).id, 'b');
  assert.equal(pickLine([ls[0]], 'a', 0.5).id, 'a');
  assert.equal(pickLine([], null, 0.5), null);
  assert.equal(pickLine(ls, null, NaN) !== null, true);
});
test('saved prefs are cleaned: junk cannot switch things on', () => {
  assert.deepEqual(cleanPrefs('not json'), DEFAULT_PREFS);
  assert.deepEqual(cleanPrefs(null), DEFAULT_PREFS);
  const c = cleanPrefs({ on: 'yes', speed: 'warp', excluded: ['learn', 'x', 3], overReader: 1, noticeAccepted: 'true' });
  assert.equal(c.on, false); assert.equal(c.speed, 'normal'); assert.deepEqual(c.excluded, ['learn']);
  assert.equal(c.overReader, false); assert.equal(c.noticeAccepted, false);
});
test('placement stays in the middle band; colours are never red', () => {
  for (const a of [0, 0.5, 1, 9, NaN]) for (const b of [0, 1, NaN]) { const p = placeFor(a, b); assert.ok(p.top >= 18 && p.top <= 75 && p.left >= 8 && p.left <= 40); }
  for (const c of Object.values(WORD_COLOUR)) { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); assert.ok(!(r > 180 && g < 90 && b < 90)); }
});
test('the layer is mounted once, pointerEvents none, hidden from screen readers, sub-switch default off', () => {
  const layer = fs.readFileSync('src/affirmations/BackgroundLayer.tsx', 'utf8');
  assert.match(layer, /pointerEvents="none"/);
  assert.match(layer, /accessibilityElementsHidden/);
  assert.match(layer, /no-hide-descendants/);
  assert.match(layer, /useNativeDriver/);
  assert.equal((fs.readFileSync('app/_layout.tsx', 'utf8').match(/<Everywhere \/>/g) || []).length, 1);
});
test('words make no subliminal or medical claims, and Punjabi and Hindi exist for every string', () => {
  const walk = (o, f) => (o && typeof o === 'object' && 'en' in o && 'pa' in o ? f(o) : o && typeof o === 'object' ? Object.values(o).forEach((v) => walk(v, f)) : null);
  let count = 0;
  walk(TEXT, (x) => { count++; assert.ok(x.en.trim() && x.pa.trim() && x.hi.trim()); assert.ok(!/subliminal|subconscious|cure|heal|treat(s|ment) /i.test(x.en), x.en); });
  assert.ok(count >= 15);
  assert.match(TEXT.title.en, /Background affirmations/);
});
console.log(`\n${n} tests passed`);

// Job 217: the row in Settings can always say what the layer is doing, or why nothing shows.
{
  const on = { ...DEFAULT_PREFS, on: true, noticeAccepted: true };
  assert.equal(statusOf(DEFAULT_PREFS, 3, '/settings'), 'off');
  assert.equal(statusOf({ ...on, paused: true }, 3, '/settings'), 'paused');
  assert.equal(statusOf(on, 0, '/settings'), 'noLines');
  assert.equal(statusOf({ ...on, excluded: ['settings'] }, 3, '/settings'), 'hiddenHere');
  assert.equal(statusOf(on, 3, '/settings'), 'on');
  assert.equal(Object.keys(STATUS_TEXT).length, 5);
  console.log('ok  : status of the layer');
}
