// Learn Gurmukhi sounds: where a sound is missing, no dead sound button; and the list of the missing ones
// (task "unchecked", docs/UNCHECKED-AUDIT.md, section "Learn Gurmukhi sounds").
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/gurmukhi/missing.test.mjs (also part of backend npm test).
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { buildLookup, pickSource, sourceLabel } from './sound.ts';

const require = createRequire(import.meta.url);
import { isGurbani } from '../learn/sacred.ts';
const ITEMS = require('../../backend/gurmukhi-sound-items.json');
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const EMPTY = new Map();

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

// The items that have no sound at all without a recording, on a phone with a Hindi voice but no Punjabi one.
const silentWithHindi = ITEMS.filter((i) => pickSource(i.text, EMPTY, '', false, true).kind === 'none');

test('no Gurmukhi recording ships inside the app: every sound comes from the dashboard or a phone voice', () => {
  const audio = (dir) => readdirSync(new URL(dir, import.meta.url), { recursive: true }).filter((f) => /\.(mp3|m4a|wav|ogg|webm)$/i.test(f));
  assert.deepEqual(audio('../../assets/').filter((f) => !/^harmonium[\\/]/.test(f)), [], 'only harmonium notes are bundled');
  assert.ok(ITEMS.length > 500);
  for (const i of ITEMS) assert.equal(pickSource(i.text, EMPTY, '', false, false).kind, 'none', `${i.key}: silent with no recording and no voice`);
});

test('with only a Hindi voice, the missing ones are exactly the tonal sounds Hindi says another way, and Gurbani', () => {
  const TONAL = /[ਘਝਢਧਭ]|੍ਹ|ੴ/;
  assert.ok(silentWithHindi.length > 0);
  for (const i of ITEMS) assert.equal(silentWithHindi.includes(i), TONAL.test(i.text.normalize('NFC')) || isGurbani(i.text), i.key);
});

test('a recording, once approved, fills the gap for that item only', () => {
  const [first, second] = silentWithHindi;
  const lookup = buildLookup({ clips: { [first.key]: { text: first.text, url: `/api/gurmukhi-sound/file/${first.key}?v=1`, speaker: 'owner' } } });
  assert.equal(pickSource(first.text, lookup, 'https://api', false, true).kind, 'recording');
  assert.equal(pickSource(second.text, lookup, 'https://api', false, true).kind, 'none');
  assert.equal(sourceLabel({ kind: 'none' }), 'Sound not added yet');
});

test('the audit lists every missing sound by key, and nothing else', () => {
  const doc = read('../../docs/UNCHECKED-AUDIT.md');
  const part = doc.split('<!-- missing-sounds:start -->')[1]?.split('<!-- missing-sounds:end -->')[0];
  assert.ok(part, 'the list is in docs/UNCHECKED-AUDIT.md between the missing-sounds marks');
  const keys = [...part.matchAll(/`([a-z0-9_-]+)`/g)].map((m) => m[1]);
  assert.deepEqual([...keys].sort(), silentWithHindi.map((i) => i.key).sort());
});

test('screens: a missing sound shows words, never a button', () => {
  const parts = read('./SoundParts.tsx');
  // SpeakRow: 'none' returns a plain paragraph before any Pressable is made.
  const speak = parts.slice(parts.indexOf('export function SpeakRow'), parts.indexOf('function SpeedPick'));
  const noneAt = speak.indexOf("if (src.kind === 'none')"), pressAt = speak.indexOf('<Pressable');
  assert.ok(noneAt > 0 && pressAt > noneAt, 'the none case is handled before the button');
  assert.match(speak.slice(noneAt, pressAt), /return <P muted[^\n]*S\.none/);
  // Painti Akhri: a box with no sound is a View, not a Pressable.
  assert.match(parts, /const speakable = sound\.source\(c\.text\)\.kind !== 'none'/);
  assert.match(parts, /return speakable \? \(\s*<Pressable[\s\S]*?\) : \(\s*<View key=\{c\.text\}/);
  // Record the letters: Hear it now only with a sound, and it names a Hindi voice as one.
  const record = read('../../src/learn/pages/record.tsx');
  assert.match(record, /sound\.enabled && src\.kind !== 'none' \? \(\s*<Button title=\{ct\('Hear it now/);
  assert.match(record, /src\.kind === 'hindi' \? 'Hindi computer voice'/);
  // The listening quiz only starts with at least four letters that can be heard.
  assert.match(read('../../src/learn/pages/letters.tsx'), /soundPool\(sound\)\.length >= 4 \? <Practice/);
  assert.match(read('./Practice.tsx'), /LETTERS\.filter\(\(l\) => sound\.source\(l\.glyph\)\.kind !== 'none'\)/);
});

test('the server never offers a recording whose file is gone (backend/gurmukhisound.js)', () => {
  const src = read('../../backend/gurmukhisound.js');
  assert.match(src, /if \(c\.status === 'approved' && hasFile\(c\)\) out\[k\]/);
  assert.match(src, /missingCsv\(clips, hasFile\)/);
});

let passed = 0;
for (const [name, fn] of tests) {
  try { await fn(); passed++; console.log('ok  : ' + name); } catch (e) { console.error('FAIL: ' + name + '\n' + e.stack); process.exitCode = 1; }
}
console.log(`${passed} of ${tests.length} missing Gurmukhi sound tests passed (${silentWithHindi.length} of ${ITEMS.length} items silent without a recording even with a Hindi voice)`);
if (passed !== tests.length) process.exit(1);
