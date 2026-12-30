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

test('on a slow TV the second is counted from the moment the word is really put up', () => {
  const g = L.flashLimiter(), up = [];
  // A word is asked for every 330 ms; the first takes 60 ms to find its place, the others none.
  for (let t = 0; t <= 2000; t += 10) if (t % 330 === 0 || t === 1000 || t === 1050) { if (g.allow(t)) { const at = t === 0 ? 60 : t; g.putUp(at); up.push(at); } }
  assert.ok(up.length >= 5);
  assert.ok(L.maxPerSecond(up) <= 3, up.join());
  g.putUp(5); assert.equal(g.allow(2010), false, 'an earlier time changes nothing');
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

test('screen care: the session and the slept screen are black (OLED safe) with faint cream words, never pure white', () => {
  const css = readFileSync(join(APP, 'style.css'), 'utf8');
  const session = /#session \{[^}]*background: (#[0-9A-Fa-f]{6})/.exec(css)[1], word = /#word \{[^}]*color: (#[0-9A-Fa-f]{6})/.exec(css)[1];
  assert.equal(session.toUpperCase(), '#000000');
  assert.equal(/#slept \{[^}]*background: (#[0-9A-Fa-f]{6})/.exec(css)[1], '#000000');
  assert.equal(word.toUpperCase(), '#F5EFE4');
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/#FFFFFF|#FFF\b|\bwhite\b(?!-space)/i.test(rules), 'no pure white anywhere');
  // Black only where it rests the screen: the session and the slept screen, nowhere else.
  const blacks = [...rules.matchAll(/([^{}]+)\{[^}]*#000000/g)].map((m) => m[1].trim());
  assert.deepEqual(blacks, ['#session', '#slept']);
  // Nothing stays lit in one place: the bar fades away and "Paused" moves.
  assert.match(rules, /#bar\.gone \{ opacity: 0; \}/);
  const app = readFileSync(join(APP, 'js', 'app.js'), 'utf8');
  assert.match(app, /className = 'gone'; \}, 10000\)/, 'the bar is gone after 10 seconds');
  assert.match(app, /placeAtFlash\(\$\('paused'\)/, 'Paused moves');
  assert.match(app, /sleptTimer = setTimeout\(moveSlept, 60000\)/, 'the slept note moves every minute');
});

test('running all day: settings, resuming after a reload or power-on, the sleep timer', () => {
  const d = L.cleanSettings(null);
  assert.deepEqual([d.continuous, d.sleepHours, d.nightDim, d.running], [false, 0, false, null]);
  assert.deepEqual([...L.SLEEP_HOURS], [0, 1, 2, 4, 8]);
  const odd = L.cleanSettings({ continuous: 'yes', sleepHours: 3, nightDim: 1, running: { listKey: 5 } });
  assert.deepEqual([odd.continuous, odd.sleepHours, odd.nightDim, odd.running], [false, 0, false, null]);
  assert.deepEqual(L.cleanSettings({ running: { listKey: 'tv:calm', sleepUntil: 99 } }).running, { listKey: 'tv:calm', sleepUntil: 99 });
  const t = 1_800_000_000_000;
  assert.equal(L.sleepUntil(0, t), 0, 'Off: no end');
  assert.equal(L.sleepUntil(8, t), t + 8 * 3600000);
  assert.equal(L.sleepUntil(3, t), 0, 'not a step: Off');
  assert.equal(L.sleepText(1), '1 hour'); assert.equal(L.sleepText(4), '4 hours'); assert.equal(L.sleepText(0), 'Off');
  // What happens when the page opens.
  const run = { listKey: 'tv:a', sleepUntil: 0 };
  assert.equal(L.startupAction({ warned: false, running: run, continuous: true }, true, t), 'none', 'never before the warning has had its OK');
  assert.equal(L.startupAction({ warned: true, running: run }, false, t), 'resume', 'a reload or crash carries on');
  assert.equal(L.startupAction({ warned: true, running: { listKey: 'tv:a', sleepUntil: t - 1 } }, false, t), 'slept', 'a sleep timer that ended while off stays ended');
  assert.equal(L.startupAction({ warned: true, running: null, continuous: true }, true, t), 'boot', 'the TV turned on with Run continuously chosen');
  assert.equal(L.startupAction({ warned: true, running: null, continuous: false }, true, t), 'none');
  assert.equal(L.startupAction({ warned: true, running: null, continuous: true }, false, t), 'none', 'opening by hand does not start by itself');
  // A continuous session never ends by itself: no timer.
  const p = L.positionAt(3, 4500, 48 * 3600000, Infinity, 0.25);
  assert.equal(p.done, false); assert.ok(p.flash > 38000 && p.index >= 0 && p.index < 3);
});

test('the gentle night dim: half as visible from 22:00 to 06:00, easing in and out, never a jump', () => {
  assert.equal(L.nightFactor(12 * 60, true), 1); assert.equal(L.nightFactor(23 * 60, true), L.NIGHT_FACTOR); assert.equal(L.nightFactor(3 * 60, true), L.NIGHT_FACTOR);
  assert.equal(L.nightFactor(23 * 60, false), 1, 'off: no dim');
  let prev = L.nightFactor(0, true), maxStep = 0;
  for (let m = 1; m <= 1440; m++) { const f = L.nightFactor(m, true); maxStep = Math.max(maxStep, Math.abs(f - prev)); prev = f; }
  assert.ok(maxStep < 0.02, `at most a small change a minute (${maxStep.toFixed(4)})`);
  assert.equal(L.peakNow(0.25, 23 * 60, true), 0.125);
  assert.equal(L.peakNow(0.1, 23 * 60, true), L.MIN_VIS, 'never fainter than the floor');
  assert.equal(L.peakNow(0.04, 23 * 60, true), 0.04, 'a level already below the floor is not raised');
  assert.ok(L.peakNow(5, 12 * 60, false) <= L.MAX_OPACITY);
});

test('starting with the TV (Android): plain notes, no prompt, and honest about boxes that block it', () => {
  assert.deepEqual(L.cleanAutoStart(null), { on: true, overlay: 'unsupported', last: 'none' }, 'on by default');
  assert.equal(L.cleanAutoStart({ on: false }).on, false);
  const all = (v) => L.autoStartLines(v).join(' ');
  assert.match(all({ last: 'none' }), /opened once/);
  assert.match(all({ last: 'none' }), /Jio/);
  assert.match(all({ last: 'noBroadcast' }), /blocks automatic start/);
  assert.match(all({ last: 'blocked' }), /did not let the app open/);
  assert.match(all({ last: 'started' }), /started by itself/);
  assert.match(all({ overlay: 'ask' }), /Special app access, Display over other apps, Sangat Saathi TV, Allow/);
  assert.ok(!/Display over other apps, Sangat/.test(all({ overlay: 'allowed' })), 'no steps once it is allowed');
  assert.match(all({ on: false }), /^Off/);
  assert.match(L.WEB_AUTO_START_TEXT, /cannot open by itself/);
});

test('subtle by default: small (3 to 4% of the screen height), faint, one word at a time, the phone app\'s timing', () => {
  const d = L.cleanSettings(null);
  assert.ok(d.size >= 3 && d.size <= 4, `default size ${d.size}%`);
  assert.ok(d.vis > 0 && d.vis <= 0.3, `default visibility ${d.vis}`);
  assert.equal(d.mode, 'silent', 'silent by default');
  assert.equal(L.wordPx(d.size, 1080), Math.round(d.size * 10.8));
  assert.equal(L.wordPx(d.size, 720), Math.round(d.size * 7.2));
  assert.equal(L.wordPx(99, 1080), L.wordPx(L.DEFAULTS.size, 1080), 'a size that is not a step falls back to the default');
  assert.ok(Math.max(...L.SIZES) <= 8 && Math.min(...L.SIZES) >= 2.5);
  assert.ok(Math.max(...L.VISIBILITY) <= L.MAX_OPACITY && Math.min(...L.VISIBILITY) > 0);
  assert.deepEqual({ ...L.SPEEDS }, { slow: 10000, normal: 7000, quick: 4500 }, 'the phone app\'s speeds');
  assert.equal(L.FADE_MS, 600); assert.equal(L.HOLD_MS, 1500);
  const plan = L.flashPlan(L.SPEEDS.normal);
  assert.deepEqual([plan.fadeIn, plan.hold, plan.fadeOut], [600, 1500, 600], 'shown briefly, as in the phone app\'s Silent mode');
  assert.ok(plan.rest >= 3000, 'then the screen rests');
  // The peak is the chosen visibility, never more.
  for (const v of L.VISIBILITY) { let top = 0; for (let t = 0; t < plan.interval; t += 10) top = Math.max(top, L.opacityAt(t, plan, v)); assert.ok(Math.abs(top - v) < 1e-9, `peak ${top} for ${v}`); }
  assert.ok(L.opacityAt(1000, plan, 5) <= L.MAX_OPACITY, 'a silly visibility is capped');
});

test('Size, Visibility and Voice volume step one at a time and stop at either end', () => {
  assert.equal(L.stepIn(L.SIZES, 3.5, 1), 4); assert.equal(L.stepIn(L.SIZES, 3.5, -1), 3);
  assert.equal(L.stepIn(L.SIZES, L.SIZES[0], -1), L.SIZES[0]);
  assert.equal(L.stepIn(L.SIZES, L.SIZES[L.SIZES.length - 1], 1), L.SIZES[L.SIZES.length - 1]);
  assert.equal(L.stepIn(L.VISIBILITY, 0.25, 1), 0.35);
  assert.equal(L.stepIn(L.VOICE_LEVELS, 0.35, 1), 0.35, 'the voice never goes above its cap');
  assert.equal(L.stepIn(L.SIZES, 42, 1), L.SIZES[0], 'an unknown value restarts at the smallest');
  assert.equal(L.percent(0.25), '25%'); assert.equal(L.sizeText(3.5), '3.5% of the screen height');
});

test('changing places: every 20 words visit all 20 places, never the same place twice in a row, inside the safe area', () => {
  const N = L.CELLS;
  assert.equal(N, 20);
  for (const seed of [1, 2, 77, 12345]) {
    let last = -1;
    for (let round = 0; round < 20; round++) {
      const cells = new Set();
      for (let k = 0; k < N; k++) {
        const p = L.placeAt(round * N + k, seed);
        cells.add(p.cell);
        assert.notEqual(p.cell, last, `seed ${seed}, word ${round * N + k}: same place twice`);
        last = p.cell;
        assert.ok(p.x > L.EDGE && p.x < 100 - L.EDGE && p.y > L.EDGE && p.y < 100 - L.EDGE, `inside the title-safe edge: ${p.x},${p.y}`);
        const b = L.wordBox(p.x);
        assert.ok(b.left >= L.EDGE && b.left + b.width <= 100 - L.EDGE, `the box stays inside: ${b.left}+${b.width}`);
      }
      assert.equal(cells.size, N, `all ${N} places in a round`);
    }
  }
  assert.deepEqual(L.placeAt(5, 3), L.placeAt(5, 3), 'the same word in the same session is in the same place');
});

test('over a long run the words cover the whole usable screen evenly (no spot used over and over)', () => {
  // 10 x 10 squares of the screen; 24 hours of Quick words (one every 4.5 s).
  const words = Math.floor(24 * 3600000 / L.SPEEDS.quick), grid = new Array(100).fill(0);
  let minX = 100, maxX = 0, minY = 100, maxY = 0;
  for (let f = 0; f < words; f++) {
    const p = L.placeAt(f, 4242);
    grid[Math.min(9, Math.floor(p.y / 10)) * 10 + Math.min(9, Math.floor(p.x / 10))]++;
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
  }
  assert.ok(minX < 8 && maxX > 92 && minY < 8 && maxY > 90, `reaches every edge of the safe area: x ${minX}..${maxX}, y ${minY}..${maxY}`);
  const inner = []; for (let r = 1; r < 9; r++) for (let c = 1; c < 9; c++) inner.push(grid[r * 10 + c]);
  const mean = inner.reduce((a, b) => a + b, 0) / inner.length;
  assert.ok(Math.min(...inner) > 0, 'every inner square is used');
  assert.ok(Math.max(...inner) < mean * 2, `no square gets more than twice its share (max ${Math.max(...inner)}, mean ${mean.toFixed(0)})`);
});

test('sound: Silent is silent; Quiet voice starts very low, is capped, and the soft tone is off unless chosen', () => {
  assert.deepEqual([...L.MODES], ['silent', 'voice']);
  assert.deepEqual(L.mixFor('silent', 0.35, true), { voice: 0, bed: 0, sound: false }, 'Silent plays nothing, whatever else is set');
  assert.equal(L.mixFor('nonsense', 0.35, true).sound, false);
  assert.ok(L.DEFAULTS.voice <= 0.05, 'the voice volume starts very low');
  assert.ok(L.VOICE_LEVELS[0] <= 0.02);
  assert.deepEqual(L.mixFor('voice', L.DEFAULTS.voice, false), { voice: L.DEFAULTS.voice, bed: 0, sound: true });
  for (const v of [...L.VOICE_LEVELS, 1, 99, -1, 'x']) {
    const m = L.mixFor('voice', v, true);
    assert.ok(m.voice <= L.VOICE_MAX && m.voice <= L.SAFE_MAX && m.bed <= L.TONE_MAX && m.bed < m.voice, JSON.stringify(m));
  }
  assert.equal(L.mixFor('voice', 0.35, false).bed, 0, 'no tone unless it is turned on');
  assert.ok(L.BED_LOWPASS_HZ <= 1000, 'the soft tone is a low rumble: nothing high-pitched, nothing ultrasonic');
  const app = readFileSync(join(APP, 'js', 'app.js'), 'utf8');
  assert.ok(!/createOscillator|OscillatorNode|frequency\.value\s*=\s*(1[5-9]|[2-9]\d)\d{3}/.test(app), 'no oscillators or tones are made');
  assert.ok(/lp\.type = 'lowpass'; lp\.frequency\.value = L\.BED_LOWPASS_HZ/.test(app), 'the noise goes through the low-pass filter');
});

test('sound notes: say plainly what cannot play; words always keep going', () => {
  assert.equal(L.soundNote('silent', false, false, true), '');
  assert.match(L.soundNote('voice', false, false, false), /cannot read the words aloud.*words will still show/);
  assert.match(L.soundNote('voice', false, true, true), /Spoken words are not available/);
  assert.match(L.soundNote('voice', true, false, true), /soft tone is not available/);
  assert.equal(L.soundNote('voice', true, false, false), '', 'no tone asked for, so nothing is missing');
  assert.equal(L.soundNote('voice', true, true, true), '');
});

test('the limits are said plainly: sound only while the page is open, nothing over other apps from a web page', () => {
  assert.match(L.SOUND_LIMIT_TEXT, /only while this page is open/);
  assert.match(L.SOUND_LIMIT_TEXT, /cannot be mixed into another app/);
  assert.match(L.OVERLAY_WEB_TEXT, /cannot show anything over another app/);
  const app = readFileSync(join(APP, 'js', 'app.js'), 'utf8');
  assert.ok(/\$\('soundLimit'\)\.textContent = L\.SOUND_LIMIT_TEXT/.test(app), 'on the settings screen');
  assert.ok(/L\.OVERLAY_WEB_TEXT/.test(app));
  const doc = readFileSync(join(ROOT, 'docs', 'TV.md'), 'utf8');
  assert.match(doc, /only while (the|this) page is open/i);
  assert.match(doc, /cannot draw over another app/i);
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
  for (const k of Object.keys(L.WHY_TEXT)) assert.ok(!claims.test(L.WHY_TEXT[k]), k);
  for (const s of [L.SOUND_LIMIT_TEXT, L.OVERLAY_WEB_TEXT]) assert.ok(!claims.test(s), s);
  const java = readFileSync(join(ROOT, 'tv-android', 'app', 'src', 'main', 'java', 'org', 'sangatsaathi', 'tv', 'Overlay.java'), 'utf8');
  assert.ok(!claims.test(java), 'no claims in the Android overlay');
  assert.match(html, /Over other apps[\s\S]*Experimental/);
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

test('my own lists come first, kept apart; an own list with no lines yet is not offered for playing', () => {
  const b = [{ id: 'b1', name: 'Bundled', lines: ['x'] }];
  const own = [{ id: 'my1', name: 'Mine', lines: ['I am here'] }, { id: 'my2', name: 'Empty', lines: [] }];
  assert.deepEqual(L.listChoices(b, [], [], own).map((c) => c.key + '/' + c.group), ['mine:my1/mine', 'tv:b1/tv']);
  assert.deepEqual(L.cleanOwnLists([{ id: 'my1', name: '', lines: [] }, { id: 'my1', name: 'Dup', lines: [] }, { id: 'bad id', name: 'x', lines: [] }, { id: 'my3', name: 'G', lines: ['Waheguru', 'ok'] }]),
    [{ id: 'my1', name: 'My affirmations', lines: [] }, { id: 'my3', name: 'G', lines: ['ok'] }]);
  assert.equal(L.cleanOwnLists(Array.from({ length: 40 }, (_, i) => ({ id: 'my' + i, name: 'n', lines: [] }))).length, L.MAX_OWN_LISTS);
  assert.deepEqual(L.cleanSettings({ ownLists: own }).ownLists, own, 'kept on the TV');
});

test('editing my lists: add, edit, delete, reorder and rename, each checked, nothing changed in place', () => {
  const l = { id: 'my1', name: 'Mine', lines: ['One', 'Two', 'Three'] };
  const frozen = JSON.stringify(l);
  assert.deepEqual(L.addLine(l, '  Four  ').list.lines, ['One', 'Two', 'Three', 'Four']);
  assert.deepEqual(L.addLine(l, ''), { ok: false, why: 'empty' });
  assert.deepEqual(L.addLine(l, 'x'.repeat(141)), { ok: false, why: 'long' });
  assert.deepEqual(L.addLine(l, 'ਵਾਹਿਗੁਰੂ'), { ok: false, why: 'gurbani' });
  assert.deepEqual(L.addLine({ id: 'a', name: 'a', lines: Array(100).fill('x') }, 'y'), { ok: false, why: 'full' });
  assert.equal(L.addLine(l, '<b>Kind</b>').list.lines[3], 'Kind', 'plain text only');
  assert.deepEqual(L.editLine(l, 1, 'Second').list.lines, ['One', 'Second', 'Three']);
  assert.equal(L.editLine(l, 9, 'x').ok, false);
  assert.deepEqual(L.removeLine(l, 0).lines, ['Two', 'Three']);
  assert.deepEqual(L.removeLine(l, 9).lines, l.lines);
  assert.deepEqual(L.moveLine(l, 2, -1).lines, ['One', 'Three', 'Two']);
  assert.deepEqual(L.moveLine(l, 0, -1).lines, l.lines, 'the first stays first');
  assert.deepEqual(L.moveLine(l, 2, 1).lines, l.lines, 'the last stays last');
  assert.deepEqual(L.moveItem(['a', 'b', 'c'], 1, 1), ['a', 'c', 'b']);
  assert.equal(L.renameList(l, ' Evening ').list.name, 'Evening');
  assert.equal(L.renameList(l, '').ok, false); assert.equal(L.renameList(l, 'x'.repeat(41)).why, 'long');
  assert.equal(JSON.stringify(l), frozen, 'the list given is never changed');
  for (const k of ['empty', 'long', 'gurbani', 'full', 'lists']) assert.ok(L.WHY_TEXT[k], k);
  let i = 0; const ids = [0.1, 0.1, 0.2];
  const a = L.newListId([], () => ids[i++]); const b = L.newListId([{ id: a }], () => ids[i++]);
  assert.notEqual(a, b); assert.match(a, /^my[0-9a-z]+$/);
});

test('typing on the TV: keys add letters (joined as Unicode NFC), Delete takes one away, the length is capped', () => {
  assert.equal(L.typeKey('I am', ' calm'), 'I am calm');
  assert.equal(L.typeKey('x'.repeat(140), 'y'), 'x'.repeat(140));
  assert.equal(L.typeKey('ab', 'c', 2), 'ab');
  assert.equal(L.typeKey('ਸ', '਼'), 'ਸ਼'.normalize('NFC'));
  assert.equal(L.backspace('calm'), 'cal'); assert.equal(L.backspace(''), '');
  assert.equal(L.backspace('a😀'), 'a', 'an emoji goes in one press');
});

test('the on-screen keyboard has the in-app keyboard\'s English, Hindi and Punjabi layouts (run npm run tv:keys after changing them)', () => {
  const make = require(join(ROOT, 'tv', 'scripts', 'make-keys.js'));
  assert.equal(readFileSync(join(APP, 'data', 'keys.js'), 'utf8').replace(/\r\n/g, '\n'), make.fileText(), 'tv/app/data/keys.js is up to date');
  const k = make.layouts();
  assert.deepEqual(k.langs, ['en', 'hi', 'pa']);
  for (const lang of k.langs) for (const page of ['base', 'shift', 'symbols']) assert.ok(k.layouts[lang][page].length >= 3, lang + ' ' + page);
  const html = readFileSync(join(APP, 'index.html'), 'utf8');
  assert.ok(html.indexOf('data/keys.js') > 0 && html.indexOf('data/keys.js') < html.indexOf('js/app.js'), 'keys.js loads before app.js');
});

test('Android TV overlay payload: the same capped, faint, slow words', () => {
  const p = L.overlayPayload(['One', '', 'Waheguru', 'Two'], { size: 3.5, vis: 0.25, speed: 'quick', minutes: 15 });
  assert.deepEqual([...p.lines], ['One', 'Two']);
  assert.equal(p.size, 3.5); assert.equal(p.opacity, 0.25); assert.equal(p.minutes, 15);
  assert.ok(p.interval >= L.MIN_INTERVAL_MS && p.fade >= 300 && p.hold > 0);
  const bad = L.overlayPayload(['x'], { size: 50, vis: 7, speed: 'warp', minutes: 999 });
  assert.equal(bad.size, L.DEFAULTS.size); assert.equal(bad.opacity, L.DEFAULTS.vis); assert.equal(bad.minutes, L.DEFAULTS.minutes);
  assert.equal(bad.interval, L.SPEEDS.normal);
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
test('settings: anything stored becomes valid; sound is never turned on by itself', () => {
  const d = L.cleanSettings(null);
  assert.equal(d.mode, 'silent'); assert.equal(d.minutes, 10); assert.equal(d.speed, 'normal'); assert.equal(d.warned, false); assert.equal(d.code, '');
  assert.equal(d.tone, false); assert.deepEqual(d.ownLists, []);
  for (const old of ['flash', 'whisper', 'silent', 'loud', undefined]) assert.equal(L.cleanSettings({ mode: old, silentOk: true }).mode, 'silent', `older mode ${old} becomes Silent`);
  assert.equal(L.cleanSettings({ mode: 'voice' }).mode, 'voice');
  assert.equal(L.cleanSettings({ minutes: 7, speed: 'warp', mode: 'loud' }).minutes, 10);
  const odd = L.cleanSettings({ size: 40, vis: 1, voice: 0.9, tone: 'yes' });
  assert.deepEqual([odd.size, odd.vis, odd.voice, odd.tone], [L.DEFAULTS.size, L.DEFAULTS.vis, L.DEFAULTS.voice, false]);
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
  const p = L.positionAt(3, 7000, 0, 5);
  assert.equal(p.index, 0); assert.equal(p.done, false); assert.equal(p.left, 300000);
  assert.equal(L.positionAt(3, 7000, 7000 * 4 + 10, 5).index, 1);
  assert.equal(L.positionAt(3, 7000, 300000, 5).done, true);
  assert.equal(L.positionAt(0, 2500, 0, 5).done, true);
  assert.equal(L.remaining(61000), '1:01'); assert.equal(L.remaining(-5), '0:00');
  assert.deepEqual(L.TIMERS, [5, 10, 15, 30, 60]);
});

// ---------- remote control ----------
test('remote keys: LG webOS and Samsung Tizen codes, and a PC keyboard', () => {
  assert.equal(L.keyAction(461), 'back'); assert.equal(L.keyAction(10009), 'back'); assert.equal(L.keyAction(0, 'Escape'), 'back');
  assert.deepEqual([403, 404, 405, 406].map((k) => L.keyAction(k)), ['red', 'green', 'yellow', 'blue']);
  assert.deepEqual([37, 38, 39, 40, 13].map((k) => L.keyAction(k)), ['left', 'up', 'right', 'down', 'enter']);
  assert.deepEqual([415, 19, 413, 10252].map((k) => L.keyAction(k)), ['play', 'pause', 'stop', 'playpause']);
  assert.equal(L.keyAction(65, 'a'), null, 'letters are not remote keys (only the typing screen takes them)');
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
  for (const f of ['icon-80.png', 'icon-130.png', 'fonts/OFL-Fraunces.txt', 'fonts/OFL-DMSans.txt', 'fonts/LICENSE-mukta-mahee.txt', 'fonts/LICENSE-mukta.txt']) assert.ok(files.includes(f), f);
});

test('the page served by our own server asks that same server for lists, so the TV code works with nothing built in', () => {
  const app = readFileSync(join(APP, 'js/app.js'), 'utf8');
  assert.match(app, /function pageApi\(\) \{ return document\.documentElement\.getAttribute\('data-gate'\) === 'server' \?/);
  assert.match(app, /return S\.apiUrl \|\| L\.cleanApiUrl\(CFG\.apiUrl \|\| ''\) \|\| pageApi\(\);/);
  assert.equal(L.cleanApiUrl('https://app.example.org'), 'https://app.example.org'); assert.equal(L.cleanApiUrl('http://192.168.1.5:8080'), 'http://192.168.1.5:8080');
});
test('Punjabi and Hindi letters are drawn with fonts the TV app brings along', () => {
  const css = readFileSync(join(APP, 'style.css'), 'utf8');
  assert.match(css, /MuktaMahee_600SemiBold\.ttf[^}]*U\+0A00-0A7F/); assert.match(css, /Mukta_400Regular\.ttf[^}]*U\+0900-097F/);
  for (const m of css.matchAll(/font-family: ('(?:Fraunces|DM Sans)',[^;]*);/g)) assert.match(m[1], /'Mukta Mahee', 'Mukta'/, m[1]);
});

test('the scripts are plain ES5, so older TV browsers can run them', () => {
  let acorn = null;
  try { acorn = require('acorn'); } catch { /* not installed */ }
  if (!acorn) { console.log('      (acorn not found: ES5 check skipped)'); return; }
  for (const f of ['js/gurbani.js', 'js/logic.js', 'js/app.js', 'js/config.js', 'data/lists.js', 'data/keys.js']) {
    assert.doesNotThrow(() => acorn.parse(readFileSync(join(APP, f), 'utf8'), { ecmaVersion: 5 }), f);
  }
});

console.log(`\n${n} TV app tests passed`);
