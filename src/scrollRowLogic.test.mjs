// Tests for the sideways rows (src/scrollRowLogic.ts, src/ScrollRow.tsx). Run: npm run test:scroll-row
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { edges, focusStep, pageTarget, revealTarget, shortLabel } from './scrollRowLogic.ts';

let n = 0;
const test = (name, fn) => { try { fn(); n++; } catch (e) { console.error('FAIL ' + name, e); process.exitCode = 1; } };

test('a row that fits has no arrows', () => {
  assert.deepEqual(edges(0, 390, 390), { left: false, right: false });
  assert.deepEqual(edges(0, 390, 200), { left: false, right: false });
  assert.deepEqual(edges(0, 390, 390.6), { left: false, right: false }); // sub-pixel rounding is not overflow
  assert.deepEqual(edges(0, 0, 800), { left: false, right: false }); // not measured yet
});
test('arrows show only on the side that has more', () => {
  assert.deepEqual(edges(0, 300, 900), { left: false, right: true });
  assert.deepEqual(edges(200, 300, 900), { left: true, right: true });
  assert.deepEqual(edges(600, 300, 900), { left: true, right: false });
});
test('an arrow moves 80 percent of the visible width and stops at the ends', () => {
  assert.equal(pageTarget(0, 300, 900, 1), 240);
  assert.equal(pageTarget(500, 300, 900, 1), 600);
  assert.equal(pageTarget(100, 300, 900, -1), 0);
});
test('the chosen chip is brought into view, clear of the arrows', () => {
  assert.equal(revealTarget(100, 80, 0, 300, 900, 48), null); // already in view
  assert.equal(revealTarget(0, 80, 0, 300, 900, 48), null); // first chip: nothing to move
  assert.equal(revealTarget(500, 100, 0, 300, 900, 48), 348);
  assert.equal(revealTarget(100, 80, 400, 300, 900, 48), 52);
  assert.equal(revealTarget(820, 80, 0, 300, 900, 48), 600);
  assert.equal(revealTarget(200, 400, 0, 300, 900, 48), 152); // wider than the row: show its start
});
test('arrow keys step between the chips of a row and stop at the ends', () => {
  assert.equal(focusStep('ArrowRight', 0, 3), 1);
  assert.equal(focusStep('ArrowLeft', 1, 3), 0);
  assert.equal(focusStep('ArrowRight', 2, 3), null);
  assert.equal(focusStep('ArrowLeft', 0, 3), null);
  assert.equal(focusStep('Home', 2, 3), 0);
  assert.equal(focusStep('End', 0, 3), 2);
  assert.equal(focusStep('Enter', 0, 3), null);
  assert.equal(focusStep('ArrowRight', -1, 3), null); // focus is not on a chip
});
test('long labels are shortened after about 24 characters', () => {
  assert.equal(shortLabel('Jap Ji Sahib'), 'Jap Ji Sahib');
  const s = shortLabel('Baba Baljeet Singh (Dadu Sahib Wale) · Jap Ji Sahib');
  assert.ok(s.endsWith('…') && s.length <= 24, s);
  assert.equal(shortLabel('abcdefghijklmnopqrstuvwxyz', 10), 'abcdefghi…');
  assert.equal(shortLabel('Giani Thakur Singh Ji · Jap Ji Sahib', 24), 'Giani Thakur Singh Ji…');
  assert.equal(shortLabel('ਸ੍ਰੀ ਗੁਰੂ'), 'ਸ੍ਰੀ ਗੁਰੂ'); // short Gurmukhi is untouched
  assert.ok(!/\p{M}…$/u.test(shortLabel('ਸ'.repeat(22) + 'ਿਿਿਿ')), 'never cuts a letter from its vowel sign');
});

// Every sideways row in the app goes through ScrollRow. The two left out are not rows of choices.
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OWN_SCROLL = {
  'src/ScrollRow.tsx': 'the shared row itself',
  'app/familytree/tree.tsx': 'a two-way family tree canvas moved by dragging and pinching',
  'src/harmonium/Keyboard.tsx': 'the keyboard: scrolled only by its own strip and octave buttons',
};
test('no screen makes a sideways row of its own', () => {
  const hits = [];
  const walk = (d) => {
    for (const e of readdirSync(d)) {
      const p = join(d, e);
      if (statSync(p).isDirectory()) { walk(p); continue; }
      const rel = relative(ROOT, p).replace(/\\/g, '/');
      if (/\.tsx$/.test(e) && !OWN_SCROLL[rel] && /<(ScrollView|FlatList)\b[^>]*?\shorizontal\b/s.test(readFileSync(p, 'utf8'))) hits.push(rel);
    }
  };
  walk(join(ROOT, 'app')); walk(join(ROOT, 'src'));
  assert.deepEqual(hits, []);
});
test('the arrows are named in English, Punjabi and Hindi', () => {
  const s = readFileSync(new URL('./ScrollRow.tsx', import.meta.url), 'utf8');
  for (const w of ['Scroll left', 'Scroll right', 'ਖੱਬੇ', 'ਸੱਜੇ', 'बाईं', 'दाईं']) assert.ok(s.includes(w), w);
});

if (!process.exitCode) console.log(`${n} scroll row tests passed`);
