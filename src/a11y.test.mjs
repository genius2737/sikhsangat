// Tests for the accessibility pass (src/a11y.ts, feat_a11y_pass). Run: npm run test:a11y
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FOCUS_STYLE_ID, decorative, gurmukhiLang, hitSlopFor, setFocusRing } from './a11y.ts';

let n = 0;
const test = (name, fn) => { try { fn(); n++; } catch (e) { console.error('FAIL ' + name, e); process.exitCode = 1; } };

test('off changes nothing', () => {
  assert.deepEqual(decorative(false), {});
  assert.deepEqual(gurmukhiLang(false), {});
});
test('on hides decoration and tags Punjabi', () => {
  assert.equal(decorative(true).accessibilityElementsHidden, true);
  assert.equal(decorative(true).importantForAccessibility, 'no-hide-descendants');
  assert.equal(gurmukhiLang(true).lang, 'pa');
});
test('hit slop tops small targets up to 48', () => {
  assert.deepEqual(hitSlopFor(48, 48), { top: 0, bottom: 0, left: 0, right: 0 });
  assert.deepEqual(hitSlopFor(24, 30), { top: 9, bottom: 9, left: 12, right: 12 });
});
test('focus ring is added once and removed', () => {
  const nodes = new Map();
  const doc = {
    head: { appendChild: (e) => nodes.set(e.id, e) },
    getElementById: (id) => nodes.get(id) ? { remove: () => nodes.delete(id) } : null,
    createElement: () => ({}),
  };
  setFocusRing(true, doc); setFocusRing(true, doc);
  assert.equal(nodes.size, 1);
  assert.ok(nodes.get(FOCUS_STYLE_ID).textContent.includes(':focus-visible'));
  setFocusRing(false, doc);
  assert.equal(nodes.size, 0);
  setFocusRing(true, null); // no document (phone): does nothing
});
test('the switch is off by default and listed for the dashboard', () => {
  assert.match(readFileSync(new URL('./content.tsx', import.meta.url), 'utf8'), /feat_a11y_pass: 'off'/);
  assert.match(readFileSync(new URL('../backend/server.js', import.meta.url), 'utf8'), /key: 'feat_a11y_pass'/);
});
test('Gurmukhi text is only tagged, never rewritten', () => {
  const ui = readFileSync(new URL('./ui.tsx', import.meta.url), 'utf8');
  assert.match(ui, /gurmukhiLang\(a11y\)/);
});
console.log(`a11y: ${n} passed`);
