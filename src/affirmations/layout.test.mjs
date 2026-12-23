// Tests for the Affirmations layout (feat_affirm_layout, off by default): the switch is wired like the others, the
// three screens follow it, and every notice and safety piece is drawn the same with the switch on or off.
// Run: node src/affirmations/layout.test.mjs (also part of backend npm test).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
// Read as git stores it (LF), so a Windows checkout with CRLF line endings reads the same.
const read = (p) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

const server = read('backend/server.js');
const content = read('src/content.tsx');
const layout = read('src/affirmations/layout.tsx');
const home = read('app/affirmations/index.tsx');
const play = read('app/affirmations/play.tsx');
const settings = read('app/affirmations/settings.tsx');

test('the switch: off by default in the app and the server, with a dashboard switch, help text and Feature check row', () => {
  assert.match(content, /feat_affirm_layout: 'off'/);
  assert.match(server, /\{ key: 'feat_affirm_layout', label: 'Feature: Affirmations layout/);
  const mvp = server.slice(server.indexOf('const MVP_ON'), server.indexOf('const ALWAYS_ON'));
  assert.ok(!mvp.includes('feat_affirm_layout'), 'not on by default');
  assert.match(read('backend/admin.html'), /feat_affirm_layout: 'Affirmations layout:/);
  assert.match(read('backend/adminpreview.js'), /flag: 'feat_affirm_layout', open: 'affirmations'/);
  assert.match(read('docs/FEATURE-SWITCHES.md'), /`feat_affirm_layout` \| off/);
  assert.match(layout, /on\('affirm_layout'\)/);
});

test('the three screens follow the switch', () => {
  for (const [name, s] of [['index', home], ['play', play]]) assert.match(s, /const layout = useAffLayout\(\)/, name);
  assert.equal((settings.match(/<AffSection /g) || []).length, 6, 'six groups in Sound and look');
  assert.equal((settings.match(/<AffSection /g) || []).length, (settings.match(/<\/AffSection>/g) || []).length);
  assert.ok(!/<SectionTitle/.test(settings), 'every heading of Sound and look goes through AffSection');
  // Off keeps the earlier look: AffSection draws the plain heading and its group when the switch is off.
  assert.match(layout, /if \(!layout\) return <><SectionTitle title=\{title\} action=\{action\} onAction=\{onAction\} \/>\{children\}<\/>;/);
});

test('every notice and safety piece is outside the layout choice, so it shows on and off', () => {
  // Affirmations: the first-use note and why the themes are greyed.
  assert.match(home, /\{!ready \? <FirstNote \/> : null\}/);
  assert.match(home, /!ready \? <P muted>\{S\.startAfterNote\}<\/P>/);
  assert.match(home, /disabled=\{!ready\}/);
  // Player: first-use note, the photosensitivity warning before Silent mode, the Silent label, Stop never disabled.
  for (const re of [/<FirstNote \/>/, /needFlashNote \? <FlashNote \/> : null/, /S\.silentLabel/, /<Ctl icon="stop" label=\{S\.stop\} onPress=\{p\.stop\} ink=\{ink\} \/>/, /disabled=\{!lines\.length \|\| !prefs\.noteSeen \|\| needFlashNote\}/])
    assert.match(play, re);
  // Sound and look: the volume cap, the Silent confirmation with its warning, the greyed reasons.
  for (const re of [/<Help>\{S\.volumeCap\}<\/Help>/, /S\.flashWarning\}/, /disabled=\{!prefs\.bg\} reason=\{S\.needBg\}/, /reason=\{S\.needVoice\}/])
    assert.match(settings, re);
});

test('the player keeps every control in both layouts, each made once', () => {
  for (const c of ['speedChips', 'smaller', 'bigger', 'darkChip', 'nowChip', 'settingsChip']) {
    assert.equal((play.match(new RegExp(`const ${c} = `, 'g')) || []).length, 1, `${c} made once`);
    assert.equal((play.match(new RegExp(`\\{${c}\\}`, 'g')) || []).length, 2, `${c} placed in both layouts`);
  }
});

test('My lists: New list is always one tap away, in both layouts', () => {
  assert.match(home, /<ListItem icon="add" label=\{S\.newList\} onPress=\{\(\) => router\.push\('\/affirmations\/lists'\)\} \/>/);
  assert.match(home, /\{!layout \? <Button title=\{S\.newList\}/);
});

test('design rules: no shadow, no gradient, no number corners, colours from the theme', () => {
  const code = layout.split('\n').filter((l) => !/^\s*(\/\/|\/\*\*)/.test(l)).join('\n'); // the code, not its comments
  assert.ok(!/shadow|elevation|LinearGradient/i.test(code));
  assert.ok(!/#[0-9A-Fa-f]{3,6}\b/.test(code));
  assert.ok(!/Radius: *\d/.test(code));
  assert.match(layout, /raised\(t\)/, 'the card is the shared raised paper card');
});

console.log(`\n${n} affirmations layout tests passed`);
