// Tests for cleaning saved settings and content. Run: npm run test:settings   (Node 22.18+ runs the .ts imports directly)
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, FONT_STEP, MAX_FONT, MIN_FONT, clampFont, cleanNumbers, cleanSettings, contentRow } from './settings.ts';
import { CHROME_TEXT as CHROME } from './chrome/strings.ts';
import { mergeContent } from './contentMerge.ts';

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
  } catch (e) {
    console.error(`FAIL ${name}\n`, e);
    process.exitCode = 1;
  }
}

// --- Settings ---
test('keep screen on is on unless turned off (feat_keep_awake)', () => {
  assert.equal(cleanSettings({}).keepAwake, true);
  assert.equal(cleanSettings({ keepAwake: false }).keepAwake, false);
  assert.equal(cleanSettings({ keepAwake: 'no' }).keepAwake, true);
});
test('nothing saved gives the defaults', () => {
  for (const raw of [undefined, null, 'x', 42, [], [1, 2]]) assert.deepEqual(cleanSettings(raw), DEFAULT_SETTINGS);
});
test('good saved values are kept', () => {
  const s = cleanSettings({ ...DEFAULT_SETTINGS, fontSize: 30, dark: true, english: false, reminderHour: 23, reminderMinute: 59 });
  assert.equal(s.fontSize, 30);
  assert.equal(s.dark, true);
  assert.equal(s.english, false);
  assert.equal(s.reminderHour, 23);
  assert.equal(s.reminderMinute, 59);
});
test('a text size that is not a number falls back to the default', () => {
  for (const v of ['abc', '', null, NaN, Infinity, {}, true]) assert.equal(cleanSettings({ fontSize: v }).fontSize, DEFAULT_SETTINGS.fontSize, String(v));
});
test('a text size out of range is pulled back into range', () => {
  assert.equal(cleanSettings({ fontSize: 2 }).fontSize, MIN_FONT);
  assert.equal(cleanSettings({ fontSize: 400 }).fontSize, MAX_FONT);
  assert.equal(cleanSettings({ fontSize: '28' }).fontSize, 28);
  assert.equal(cleanSettings({ fontSize: 25.6 }).fontSize, 26);
});
test('clampFont keeps sizes between the limits', () => {
  assert.equal(clampFont(MIN_FONT - 2), MIN_FONT);
  assert.equal(clampFont(MAX_FONT + 2), MAX_FONT);
  assert.equal(clampFont(24), 24);
});
test('switches must be true or false', () => {
  const s = cleanSettings({ dark: 'yes', english: 0, translit: 1, larivaar: null, simranBreath: 'true' });
  assert.equal(s.dark, false);
  assert.equal(s.english, true);
  assert.equal(s.translit, false);
  assert.equal(s.larivaar, false);
  assert.equal(s.simranBreath, false);
});
test('a reminder time out of range falls back to 06:00', () => {
  const s = cleanSettings({ reminderHour: 24, reminderMinute: -1 });
  assert.equal(s.reminderHour, 6);
  assert.equal(s.reminderMinute, 0);
  assert.equal(cleanSettings({ reminderHour: '7' }).reminderHour, 7);
});
test('unknown keys are dropped', () => {
  assert.equal('evil' in cleanSettings({ evil: 1 }), false);
});
test('saved reader offsets keep only finite numbers', () => {
  assert.deepEqual(cleanNumbers({ 'bani:2': 120, 'bani:3': 'x', 'ang:1': NaN, 'ang:2': null, 'ang:3': 0 }), { 'bani:2': 120, 'ang:3': 0 });
  assert.deepEqual(cleanNumbers([1, 2]), {});
  assert.deepEqual(cleanNumbers(null), {});
});

// --- Content from the server or the cache ---
const bundled = { version: 0, config: { appName: 'Sangat Saathi', feat_simran: 'on' }, sakhis: [{ id: 'a' }], gurus: [{ id: 'g' }] };
test('good server content replaces the bundled copy', () => {
  const c = mergeContent(bundled, { version: 3, config: { feat_simran: 'off' }, sakhis: [{ id: 'b' }] });
  assert.equal(c.version, 3);
  assert.equal(c.config.feat_simran, 'off');
  assert.equal(c.config.appName, 'Sangat Saathi');
  assert.deepEqual(c.sakhis, [{ id: 'b' }]);
  assert.deepEqual(c.gurus, [{ id: 'g' }]);
});
test('a collection that is not a list keeps the bundled copy', () => {
  const c = mergeContent(bundled, { sakhis: null, gurus: { id: 'x' } });
  assert.deepEqual(c.sakhis, [{ id: 'a' }]);
  assert.deepEqual(c.gurus, [{ id: 'g' }]);
});
test('list rows that are not objects are dropped', () => {
  assert.deepEqual(mergeContent(bundled, { sakhis: [null, 'x', 3, { id: 'c' }] }).sakhis, [{ id: 'c' }]);
});
test('config values that are not text are ignored', () => {
  const c = mergeContent(bundled, { config: { feat_simran: false, appName: { a: 1 }, tagline: 'Hi' } });
  assert.equal(c.config.feat_simran, 'on');
  assert.equal(c.config.appName, 'Sangat Saathi');
  assert.equal(c.config.tagline, 'Hi');
});
test('an empty app name keeps the bundled name', () => {
  assert.equal(mergeContent(bundled, { config: { appName: '   ' } }).config.appName, 'Sangat Saathi');
});
test('content that is not an object gives the bundled copy', () => {
  for (const raw of [null, 'x', 5, [1]]) assert.deepEqual(mergeContent(bundled, raw), bundled);
});
test('unknown top-level keys are not added', () => {
  assert.equal('evil' in mergeContent(bundled, { evil: [1] }), false);
});
test('a bad version keeps the bundled version', () => {
  assert.equal(mergeContent(bundled, { version: 'x' }).version, 0);
  assert.equal(mergeContent(bundled, { version: Infinity }).version, 0);
});
test('reload: each refresh merges over the bundled copy, so what the server stopped sending goes, and the bundle is never changed', () => {
  const snapshot = JSON.stringify(bundled);
  const first = mergeContent(bundled, { version: 5, config: { feat_simran: 'off', tagline: 'One' }, sakhis: [{ id: 'b' }], structure: { roots: ['x'] } });
  assert.deepEqual(first.structure, { roots: ['x'] }, 'the server\'s app structure is taken (feat_granths_regroup)');
  const second = mergeContent(bundled, { version: 6, config: { feat_simran: 'on' }, sakhis: [] });
  assert.equal('structure' in second, false, 'regroup switched off on the server: the structure goes on the next refresh');
  assert.equal(second.config.tagline, undefined, 'a setting the server no longer sends is not kept from the last refresh');
  assert.deepEqual(second.sakhis, [], 'an empty list from the server is taken as empty (every row deleted), not the bundled rows');
  assert.equal(second.version, 6);
  assert.equal(JSON.stringify(bundled), snapshot, 'the bundled copy is not changed by a merge');
  assert.notEqual(first.config, bundled.config);
  assert.equal(mergeContent(bundled, { structure: ['x'] }).structure, undefined, 'a structure that is not an object is left out');
});

// Source checks for the audit's layout and accessibility rules (M9, M10).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
// fileURLToPath decodes %20 and the drive letter, so a repo folder with a space in its name works.
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const tsxFiles = (dir) => readdirSync(join(ROOT, dir)).flatMap((f) => {
  const p = join(dir, f);
  return statSync(join(ROOT, p)).isDirectory() ? tsxFiles(p) : p.endsWith('.tsx') ? [p] : [];
});
const sources = [...tsxFiles('app'), ...tsxFiles('src')].map((p) => [p, readFileSync(join(ROOT, p), 'utf8')]);

test('no text is set smaller than 12 px (audit M9)', () => {
  assert.ok(sources.length > 50, 'the screens were found');
  for (const [p, s] of sources) {
    const small = s.match(/fontSize:\s*(\d+(\.\d+)?)\b(?!\s*\*\s*\w)/g)?.filter((m) => Number(m.replace(/\D+/, '')) < 12) ?? [];
    assert.deepEqual(small, [], p);
  }
});

test('switches are whole-row SwitchRow or SwitchKnob, never a bare React Native Switch (audit M10)', () => {
  for (const [p, s] of sources) assert.ok(!/<Switch[\s>]/.test(s), p);
});

// --- Settings: more gaps (job 21, tests only) ---
test('the font step moves the size, and the size stays inside the limits at both ends', () => {
  assert.ok(Number.isInteger(FONT_STEP) && FONT_STEP > 0);
  assert.equal(clampFont(MAX_FONT + FONT_STEP), MAX_FONT);
  assert.equal(clampFont(MIN_FONT - FONT_STEP), MIN_FONT);
  assert.equal(clampFont(DEFAULT_SETTINGS.fontSize + FONT_STEP), DEFAULT_SETTINGS.fontSize + FONT_STEP);
  assert.equal(clampFont(Infinity), MAX_FONT);
  assert.equal(clampFont(-Infinity), MIN_FONT);
});
test('the default size is inside the limits', () => {
  assert.ok(DEFAULT_SETTINGS.fontSize >= MIN_FONT && DEFAULT_SETTINGS.fontSize <= MAX_FONT);
});
test('cleaning twice changes nothing', () => {
  const once = cleanSettings({ ...DEFAULT_SETTINGS, fontSize: 9999, dark: true, reminderHour: 99 });
  assert.deepEqual(cleanSettings(once), once);
});
test('an out-of-range saved font size never ends up outside the limits', () => {
  for (const v of [9999, 1, -5]) {
    const f = cleanSettings({ fontSize: v }).fontSize;
    assert.ok(f >= MIN_FONT && f <= MAX_FONT, String(v));
  }
});
test('unknown saved keys are dropped', () => {
  assert.ok(!('hacked' in cleanSettings({ hacked: true })));
});
test('cleanNumbers keeps only finite numbers and does not change its input', () => {
  const raw = { a: 1, b: 'x', c: NaN, d: Infinity, e: -3 };
  const copy = { ...raw };
  assert.deepEqual(cleanNumbers(raw), { a: 1, e: -3 });
  assert.deepEqual(raw, copy);
  for (const bad of [null, undefined, 'x', 5, []]) assert.deepEqual(cleanNumbers(bad), {});
});

// --- Settings > Content: the server row ---
test('content row: with no server it is plain words, not a button that does nothing', () => {
  for (const online of [true, false]) for (const checking of [true, false]) {
    const r = contentRow(false, online, checking);
    assert.equal(r.canRefresh, false);
    assert.equal(r.label, 'No server configured. Using built-in content.');
  }
});
test('content row: with a server it can be tapped, and says what it found', () => {
  assert.deepEqual(contentRow(true, true, false), { label: 'Connected. Tap to refresh.', canRefresh: true });
  assert.deepEqual(contentRow(true, false, false), { label: 'Server unreachable. Using saved content. Tap to retry.', canRefresh: true });
});
test('content row: while it is asking it says so, and a second tap does not ask again', () => {
  for (const online of [true, false]) assert.deepEqual(contentRow(true, online, true), { label: 'Checking the server…', canRefresh: false });
});
test('content row: every label it can show has a Punjabi and Hindi draft', () => {
  for (const api of [true, false]) for (const online of [true, false]) for (const checking of [true, false]) {
    const { label } = contentRow(api, online, checking);
    assert.ok(CHROME[label]?.pa && CHROME[label]?.hi, label);
  }
});

console.log(`${passed} settings and content tests passed`);
