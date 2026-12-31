// Tests for Display settings (feat_display_settings). Run: npm run test:display (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { APP_STEPS, DISPLAY_DEFAULTS, HOME_SECTIONS, cleanDisplay, moveSection, gurmukhiLine, scaledText, flatColumns, tileColumns, widths } from './logic.ts';
import { DEFAULT_SETTINGS, cleanSettings } from '../settings.ts';

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; } catch (e) { console.error(`FAIL ${name}\n`, e); process.exitCode = 1; }
}
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

test('nothing saved gives the look the app had', () => {
  assert.deepEqual(cleanDisplay({}), DISPLAY_DEFAULTS);
  assert.deepEqual(widths('auto', 'normal'), { page: 960, column: 640 });
  for (const k of Object.keys(DISPLAY_DEFAULTS)) assert.deepEqual(DEFAULT_SETTINGS[k], DISPLAY_DEFAULTS[k], k);
});
test('app text has 5 steps, up to 200%', () => {
  assert.equal(APP_STEPS.length, 5);
  assert.equal(APP_STEPS.at(-1), 2);
});
test('bad saved values fall back, good ones stay', () => {
  const bad = cleanDisplay({ appText: 9, translationSize: '2', lineSpacing: 0.5, layout: 'x', readingWidth: 'toString', themeSystem: 1, reduceMotion: 'yes', homeOrder: 'a', homeHidden: ['nope', 7] });
  assert.deepEqual(bad, DISPLAY_DEFAULTS);
  const good = cleanSettings({ appText: 1.5, lineSpacing: 1.4, layout: 'wide', readingWidth: 'full', homeHidden: ['news', 'news'] });
  assert.equal(good.appText, 1.5);
  assert.equal(good.lineSpacing, 1.4);
  assert.equal(good.layout, 'wide');
  assert.deepEqual(good.homeHidden, ['news']);
});
test('a saved Home order keeps its places and gets sections added later', () => {
  const s = cleanDisplay({ homeOrder: ['explore', 'picture', 'reading'] });
  assert.equal(s.homeOrder.length, HOME_SECTIONS.length);
  assert.deepEqual([...s.homeOrder].sort(), [...HOME_SECTIONS].sort());
  assert.equal(s.homeOrder[0], 'explore');
  assert.equal(s.homeOrder.indexOf('hukamnama'), s.homeOrder.indexOf('picture') + 1);
});
test('moving a section skips the ones not listed, and stops at the ends', () => {
  const listed = ['picture', 'reading', 'explore'];
  const moved = moveSection([...HOME_SECTIONS], listed, 'explore', -1);
  assert.deepEqual(moved.filter((x) => listed.includes(x)), ['picture', 'explore', 'reading']);
  assert.deepEqual(moveSection([...HOME_SECTIONS], listed, 'picture', -1), [...HOME_SECTIONS]);
  assert.deepEqual(moveSection([...HOME_SECTIONS], listed, 'explore', 1), [...HOME_SECTIONS]);
});
test('layout and reading width', () => {
  assert.deepEqual(widths('phone', 'full'), { page: 480, column: 480 });
  assert.deepEqual(widths('auto', 'full'), { page: 960, column: 960 });
  assert.deepEqual(widths('wide', 'normal'), { page: 1280, column: 960 });
  assert.deepEqual(widths('wide', 'full'), { page: 1280, column: 1280 });
});
test('text scaling: 100% changes nothing, nested text keeps its parent size', () => {
  assert.equal(scaledText({ fontSize: 16 }, 1, false), null);
  assert.deepEqual(scaledText({ fontSize: 16, lineHeight: 25 }, 2, false), { fontSize: 32, lineHeight: 50 });
  assert.deepEqual(scaledText({}, 2, false), { fontSize: 28 });
  assert.deepEqual(scaledText({}, 2, true), {});
});
test('tiles: unchanged at 100%, fewer columns for large words', () => {
  assert.deepEqual([280, 350, 600].map((w) => tileColumns(w, 1)), [2, 3, 4]);
  assert.deepEqual([280, 350, 600, 1100].map((w) => tileColumns(w, 2)), [1, 1, 2, 4]);
  assert.equal(tileColumns(372, 1.5), 2);
});
test('a phone lays the entries flat, two in a row, one where names do not fit; wider windows keep the arches', () => {
  assert.deepEqual([280, 320, 350, 374, 520, 1100].map((w) => flatColumns(w, 1)), [2, 2, 2, 2, 0, 0]);
  assert.deepEqual([1.25, 1.5, 2].map((k) => flatColumns(350, k)), [2, 1, 1]);
  const ui = read('../ui.tsx');
  assert.match(ui, /const cols = flatColumns\(avail, text \* scale\) \|\| tileColumns\(avail, text\), flat = !!flatColumns\(avail, text \* scale\);/, 'every ArchGrid follows it');
  assert.match(read('../home/PolishHero.tsx'), /<ArchGrid>\{tiles\.map/, 'the quick places of Home too');
});
test('app Text is swapped for the scaled one in app/ and src/ only', () => {
  const require = createRequire(import.meta.url);
  const { transformSync } = require('@babel/core');
  const plugin = require('../../babel/appText.js');
  const run = (file) => transformSync("import { Text, TextInput as Box, View } from 'react-native';",
    { filename: `${process.cwd()}/${file}`, cwd: process.cwd(), babelrc: false, configFile: false, plugins: [plugin] }).code;
  const out = run('src/x.js');
  assert.match(out, /import \{ View \} from 'react-native'/);
  assert.match(out, /import \{ Text, TextInput as Box \} from "@\/display\/Text"/);
  assert.match(run('src/display/DisplaySection.js'), /@\/display\/Text/);
  for (const f of ['node_modules/a/src/x.js','src/display/Text.js', 'src/affirmations/BackgroundLayer.js', 'scripts/x.js']) assert.doesNotMatch(run(f), /display\/Text/, f);
});
test('the switch is off by default and listed for the owner', () => {
  assert.match(read('../content.tsx'), /feat_display_settings: 'off'/);
  assert.match(read('../../backend/server.js'), /key: 'feat_display_settings'/);
  assert.match(read('../../backend/adminpreview.js'), /flag: 'feat_display_settings'/);
});

test('no Gurmukhi line is tighter than its vowel signs need', () => {
  const label = { fontSize: 15, lineHeight: 21 };
  assert.equal(gurmukhiLine(label, 'ਜਪੁਜੀ', 1.9), 29);
  assert.equal(gurmukhiLine(label, ['Listen: ', 'ਗੁਰ'], 1.9), 29);
  assert.equal(gurmukhiLine(label, 'Japji Sahib', 1.9), null);
  assert.equal(gurmukhiLine({ fontSize: 22, lineHeight: 42 }, 'ਗੁਰ', 1.9), null);
  assert.equal(gurmukhiLine({ fontSize: 22 }, 'ਗੁਰ', 1.9), null); // the font's own line already has room
  assert.match(read('./Text.tsx'), /gurmukhiLine\(/);
});

console.log(`${passed} display tests passed`);
