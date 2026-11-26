// Tests for the TV app (tv/): the pure rules in tv/app/js/logic.js, the bundled lists, the page files and the safety
// limits (3 flashes a second at most, soft fades, capped quiet sound, no Gurbani, no claims, no audio files).
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tv/tests/logic.test.mjs   (part of npm run test:tv)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { looksLikeGurbani as phoneGurbani } from '../../src/affirmations/logic.ts';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const APP = join(ROOT, 'tv', 'app');
const L = require(join(APP, 'js', 'logic.js'));
const backend = require(join(ROOT, 'backend', 'tvsync.js'));

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

// ---------- safety ----------
test('never more than 3 flashes in any second, at every speed and even at an impossible speed', () => {
  for (const ms of [...Object.values(L.SPEEDS), 1000, 400, 100, 10, 0, -5]) {
    const starts = []; let last = -1;
    for (let t = 0; t < 60000; t += 5) {
      const p = L.positionAt(4, ms, t, 1);
      if (p.flash !== last && !p.done) { starts.push(t); last = p.flash; }
    }
    assert.ok(L.maxPerSecond(starts) <= 3, `interval ${ms}: ${L.maxPerSecond(starts)} a second`);
  }
  assert.equal(L.MIN_INTERVAL_MS, 334);
  assert.ok(L.safeInterval(1) >= 334 && L.safeInterval(undefined) === L.SPEEDS.normal);
});

test('the flash guard refuses a 4th word within one second', () => {
  const g = L.flashLimiter();
  assert.deepEqual([0, 10, 20, 30, 990, 1000, 1011].map((t) => g.allow(t)), [true, true, true, false, false, true, true]);
  assert.equal(L.maxPerSecond([0, 100, 200, 300]), 4);
  assert.equal(L.maxPerSecond([0, 400, 800, 1200, 1600]), 3);
});

test('words fade in and out softly: no hard cuts, never full brightness jumps', () => {
  for (const ms of Object.values(L.SPEEDS)) {
    const plan = L.flashPlan(ms);
    assert.ok(plan.fadeIn >= 300 && plan.fadeOut >= 300, `fades of at least 300 ms at ${ms}`);
    assert.equal(plan.fadeIn + plan.hold + plan.fadeOut + plan.rest, plan.interval);
    let prev = L.opacityAt(0, plan), maxStep = 0;
    assert.equal(prev, 0, 'each word starts invisible');
    for (let t = 16; t <= plan.interval; t += 16) { const o = L.opacityAt(t, plan); maxStep = Math.max(maxStep, Math.abs(o - prev)); prev = o; }
    assert.ok(maxStep < 0.1, `largest change per 60 Hz frame ${maxStep.toFixed(3)} at ${ms} ms`);
    assert.ok(L.opacityAt(plan.fadeIn + 1, plan) <= L.MAX_OPACITY && L.MAX_OPACITY < 1);
    assert.equal(L.opacityAt(plan.interval - 1, plan), 0, 'a short rest with nothing on screen');
  }
});

test('the session screen is dark blue with cream words, not black and white', () => {
  const css = readFileSync(join(APP, 'style.css'), 'utf8');
  const session = /#session \{[^}]*background: (#[0-9A-Fa-f]{6})/.exec(css)[1], word = /#word \{[^}]*color: (#[0-9A-Fa-f]{6})/.exec(css)[1];
  assert.equal(session.toUpperCase(), '#12303F');
  assert.equal(word.toUpperCase(), '#F5EFE4');
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, ''); // comments may say "not black"
  assert.ok(!/#000000|#000\b|#FFFFFF|#FFF\b|\bblack\b|\bwhite\b/i.test(rules), 'no pure black or white anywhere');
});

test('sound: Flash is silent, Silent is quieter than Whisper, all levels capped, noise low-passed', () => {
  assert.deepEqual(L.mixFor('flash'), { voice: 0, bed: 0, sound: false });
  const w = L.mixFor('whisper'), s = L.mixFor('silent');
  assert.ok(s.voice > 0 && s.voice < w.voice && s.voice <= 0.05, 'Silent is ordinary speech at a very low level');
  for (const m of L.MODES) { const x = L.mixFor(m); assert.ok(x.voice <= L.SAFE_MAX && x.bed <= L.SAFE_MAX && x.bed <= 0.1); }
  assert.ok(L.BED_LOWPASS_HZ <= 1000, 'the noise bed is a low rumble: nothing high-pitched, nothing ultrasonic');
  assert.equal(L.mixFor('nonsense').sound, false);
  const app = readFileSync(join(APP, 'js', 'app.js'), 'utf8');
  assert.ok(!/createOscillator|OscillatorNode|frequency\.value\s*=\s*(1[5-9]|[2-9]\d)\d{3}/.test(app), 'no oscillators or tones are made');
  assert.ok(/lp\.type = 'lowpass'; lp\.frequency\.value = L\.BED_LOWPASS_HZ/.test(app), 'the noise goes through the low-pass filter');
});

test('sound notes: say plainly what cannot play; words always keep going', () => {
  assert.equal(L.soundNote('flash', false, false), '');
  assert.match(L.soundNote('whisper', false, false), /cannot play sound.*words will still show/);
  assert.match(L.soundNote('silent', false, true), /Spoken words are not available/);
  assert.match(L.soundNote('whisper', true, false), /background sound is not available/);
  assert.equal(L.soundNote('whisper', true, true), '');
});

// ---------- Gurbani and wording ----------
test('Gurbani is never used: same answers as the phone app and the backend on known samples', () => {
  const yes = ['ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ', 'ਮਨਿ ਮਾਨਿਐ ਅੰਮ੍ਰਿਤ ਰਸੁ ਪੀਜੈ ॥੧॥', 'Waheguru', 'ਵਾਹਿਗੁਰੂ', 'ik oankaar sat naam karta purakh', 'Ek Onkar', 'sati naamu', 'nirbhau nirvair akaal moorat', 'gur prasad', 'Ajooni Saibhang', 'satnam'];
  const no = ['ਇਹ ਪਲ ਕਾਫ਼ੀ ਹੈ।', 'I am calm and steady', 'Today I will be kind', 'I sat down and rested', 'Karta is my friend'];
  for (const s of yes) { assert.ok(L.looksLikeGurbani(s), s); assert.ok(phoneGurbani(s), 'phone: ' + s); assert.ok(backend.looksLikeGurbani(s), 'backend: ' + s); }
  for (const s of no) { assert.ok(!L.looksLikeGurbani(s), s); assert.ok(!phoneGurbani(s)); assert.ok(!backend.looksLikeGurbani(s)); }
  assert.deepEqual(L.cleanLines(['I am here', 'Waheguru', '<b>Kind</b> words', '', 'x'.repeat(200)]), ['I am here', 'Kind words', 'x'.repeat(140)]);
});

test('no medical, guaranteed or "it works" claims on any TV screen or list', () => {
  const claims = /\b(cure[sd]?|heal(s|ed|ing)?|guarantee[sd]?|therap(y|eutic)|treat(s|ment)? (anxiety|depression|illness)|proven|reprogram|subconscious|manifest|subliminal|brainwash)\b/i;
  // "Subliminal Affirmation" is the feature's name (the phone feature it points to); any other "subliminal" is a claim.
  const html = readFileSync(join(APP, 'index.html'), 'utf8').replace(/<[^>]+>/g, ' ').replace(/Subliminal Affirmation/g, 'Affirmation');
  assert.ok(!claims.test(html), (html.match(claims) || [])[0]);
  for (const m of L.MODES) assert.ok(!claims.test(L.MODE_TEXT[m].about), m);
  const app = readFileSync(join(APP, 'js', 'app.js'), 'utf8');
  for (const s of app.match(/'[^'\n]{12,}'/g) || []) assert.ok(!claims.test(s), s);
  for (const l of seedLists()) for (const line of l.lines) { assert.ok(!claims.test(line), line); assert.ok(!L.looksLikeGurbani(line), line); }
  assert.match(html, /Silent[\s\S]*Experimental/);
  assert.match(html, /no hidden, ultrasonic or special tones/);
});

// ---------- lists ----------
function seedLists() {
  return JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'seed', 'tv_lists.json'), 'utf8'))
    .filter((r) => r.active !== 'no').map((r) => ({ id: r.id, name: r.name, lines: r.lines.split(/\r?\n/).map((x) => x.trim()).filter(Boolean) }));
}
function bundled() {
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(join(APP, 'data', 'lists.js'), 'utf8'), ctx);
  return JSON.parse(JSON.stringify(ctx.window.TV_BUILTIN_LISTS)); // out of the vm realm
}
test('the bundled offline lists are the same as the dashboard starter rows (run tv/scripts/make-lists.js after changing them)', () => {
  assert.deepEqual(bundled(), seedLists());
  assert.ok(bundled().length >= 5);
  assert.deepEqual(L.cleanLists(bundled()), bundled(), 'every bundled list is valid as it is');
});

test('the TV lists are the TV\'s own: not the phone app\'s lists or ids', () => {
  const phoneIds = /\b(calm|conf|grat|heal|focs|slep|cour)\d{2}\b/;
  for (const l of bundled()) assert.ok(!phoneIds.test(l.id), l.id);
  const files = ['js/app.js', 'js/logic.js', 'index.html'].map((f) => readFileSync(join(APP, f), 'utf8')).join('\n');
  assert.ok(!/src\/affirmations|sangat-saathi:affirmations|AsyncStorage/.test(files), 'the TV page reads nothing of the phone app');
  assert.ok(/'sangat-saathi-tv:v1'/.test(files), 'the TV keeps its settings under its own key');
});

test('list choices: the server collection replaces the bundled one; phone copies come after, kept apart', () => {
  const b = [{ id: 'b1', name: 'Bundled', lines: ['x'] }], s = [{ id: 's1', name: 'Server', lines: ['y'] }], p = [{ id: 's1', name: 'Phone', lines: ['z'] }];
  assert.deepEqual(L.listChoices(b, [], []).map((c) => c.key), ['tv:b1']);
  assert.deepEqual(L.listChoices(b, s, p).map((c) => c.key + '/' + c.group), ['tv:s1/tv', 'phone:s1/phone']);
  assert.equal(L.findChoice(L.listChoices(b, s, p), 'phone:s1').name, 'Phone');
  assert.equal(L.findChoice(L.listChoices(b, s, p), 'phone:gone').key, 'tv:s1', 'a list that went away falls back to the first');
  assert.deepEqual(L.cleanLists([{ id: 'a', name: 'A', lines: ['ok'] }, { id: 'a', name: 'Dup', lines: ['x'] }, { id: 'bad id!', name: 'B', lines: ['x'] }, { id: 'c', name: '', lines: ['x'] }, { id: 'd', name: 'D', lines: ['Waheguru'] }, null]),
    [{ id: 'a', name: 'A', lines: ['ok'] }]);
});

// ---------- settings and codes ----------
test('settings: anything stored becomes valid; Silent needs the deliberate OK', () => {
  const d = L.cleanSettings(null);
  assert.equal(d.mode, 'flash'); assert.equal(d.minutes, 10); assert.equal(d.speed, 'normal'); assert.equal(d.warned, false); assert.equal(d.code, '');
  assert.equal(L.cleanSettings({ mode: 'silent' }).mode, 'flash', 'Silent never comes back by itself');
  assert.equal(L.cleanSettings({ mode: 'silent', silentOk: true }).mode, 'silent');
  assert.equal(L.cleanSettings({ minutes: 7, speed: 'warp', mode: 'loud' }).minutes, 10);
  assert.equal(L.cleanSettings({ apiUrl: 'javascript:alert(1)' }).apiUrl, '');
  assert.equal(L.cleanSettings({ apiUrl: 'https://api.example.org/' }).apiUrl, 'https://api.example.org');
  assert.equal(L.cleanApiUrl('http://192.168.1.5:4000'), 'http://192.168.1.5:4000');
  assert.equal(L.cleanApiUrl('https://x.org/?a=<b>'), '');
});

test('TV codes: 6 easy-to-read characters, the same alphabet as the backend', () => {
  assert.equal(L.CODE_CHARS, backend.CODE_CHARS);
  let i = 0; const seq = [0, 0.999, 0.5, 0.25, 0.75, 0.1];
  const c = L.makeCode(() => seq[i++]);
  assert.ok(L.isCode(c) && c.length === 6 && c[0] === 'A' && c[1] === '9', c);
  for (let k = 0; k < 200; k++) assert.ok(L.isCode(L.makeCode()));
  assert.equal(L.spacedCode('AB3K9Q'), 'AB3 K9Q');
  assert.ok(!L.isCode('AB3K9O') && !L.isCode('ab3k9q') && !L.isCode('AB3K9'));
});

// ---------- timing ----------
test('a session loops the words until the timer ends, then is done', () => {
  const p = L.positionAt(3, 2500, 0, 5);
  assert.equal(p.index, 0); assert.equal(p.done, false); assert.equal(p.left, 300000);
  assert.equal(L.positionAt(3, 2500, 2500 * 4 + 10, 5).index, 1);
  assert.equal(L.positionAt(3, 2500, 300000, 5).done, true);
  assert.equal(L.positionAt(0, 2500, 0, 5).done, true);
  assert.equal(L.remaining(61000), '1:01'); assert.equal(L.remaining(-5), '0:00');
  assert.deepEqual(L.TIMERS, [5, 10, 15, 30, 60]);
});

test('word sizes stay readable from 3 metres (at least 3rem = 72 px at 1080p, 144 px at 4K)', () => {
  assert.equal(L.wordSize('Calm'), 5.6);
  assert.ok(L.wordSize('x'.repeat(140)) >= 3);
});

// ---------- remote control ----------
test('remote keys: LG webOS and Samsung Tizen codes, and a PC keyboard', () => {
  assert.equal(L.keyAction(461), 'back'); assert.equal(L.keyAction(10009), 'back'); assert.equal(L.keyAction(0, 'Escape'), 'back');
  assert.deepEqual([403, 404, 405, 406].map((k) => L.keyAction(k)), ['red', 'green', 'yellow', 'blue']);
  assert.deepEqual([37, 38, 39, 40, 13].map((k) => L.keyAction(k)), ['left', 'up', 'right', 'down', 'enter']);
  assert.deepEqual([415, 19, 413, 10252].map((k) => L.keyAction(k)), ['play', 'pause', 'stop', 'playpause']);
  assert.equal(L.keyAction(65, 'a'), null, 'letters do nothing: no typing on the TV');
  // OK, however the TV browser names it: keyCode 13, Space, or keyCode 0 with only a name.
  assert.deepEqual([[13], [32], [0, 'Enter'], [0, 'Accept'], [0, 'Select'], [0, 'OK'], [0, ' '], [0, 'Spacebar']].map((a) => L.keyAction(a[0], a[1])),
    ['enter', 'enter', 'enter', 'enter', 'enter', 'enter', 'enter', 'enter']);
  assert.equal(L.keyAction(9), 'tab'); assert.equal(L.keyAction(0, 'Tab'), 'tab');
  assert.deepEqual(['Left', 'Up', 'Right', 'Down', 'Esc'].map((k) => L.keyAction(0, k)), ['left', 'up', 'right', 'down', 'back'], 'older key names');
});

test('arrow focus moves to the nearest item that way, and stays put at an edge', () => {
  const r = (left, top) => ({ left, top, width: 100, height: 40 });
  const grid = [r(0, 0), r(120, 0), r(240, 0), r(0, 60), r(120, 60), r(600, 200)];
  assert.equal(L.pickNext(grid, 0, 'right'), 1);
  assert.equal(L.pickNext(grid, 1, 'down'), 4);
  assert.equal(L.pickNext(grid, 4, 'left'), 3);
  assert.equal(L.pickNext(grid, 0, 'up'), 0);
  assert.equal(L.pickNext(grid, 0, 'left'), 0);
  assert.equal(L.pickNext(grid, 2, 'down'), 4, 'prefers what is in line, then what is near');
});

// ---------- the files ----------
function walk(dir) { return readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; }); }
test('the app is static files only: no audio files, nothing loaded from the internet, every reference exists', () => {
  const files = walk(APP).map((f) => relative(APP, f).replace(/\\/g, '/'));
  const kinds = new Set(files.map((f) => extname(f)));
  for (const k of kinds) assert.ok(['.html', '.css', '.js', '.png', '.ttf', '.txt'].includes(k), `unexpected ${k}`);
  const html = readFileSync(join(APP, 'index.html'), 'utf8'), css = readFileSync(join(APP, 'style.css'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).concat([...css.matchAll(/url\('([^']+)'\)/g)].map((m) => m[1]));
  for (const ref of refs) { assert.ok(!/^(https?:)?\/\//.test(ref), `external: ${ref}`); assert.ok(existsSync(join(APP, ref)), `missing: ${ref}`); }
  for (const f of ['icon-80.png', 'icon-130.png', 'fonts/OFL-Fraunces.txt', 'fonts/OFL-DMSans.txt']) assert.ok(files.includes(f), f);
});

test('the scripts are plain ES5, so older TV browsers can run them', () => {
  let acorn = null;
  try { acorn = require('acorn'); } catch { /* not installed */ }
  if (!acorn) { console.log('      (acorn not found: ES5 check skipped)'); return; }
  for (const f of ['js/logic.js', 'js/app.js', 'js/config.js', 'data/lists.js']) {
    assert.doesNotThrow(() => acorn.parse(readFileSync(join(APP, f), 'utf8'), { ecmaVersion: 5 }), f);
  }
});

console.log(`\n${n} TV app tests passed`);
