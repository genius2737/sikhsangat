// The website's page keys (src/keyScroll.ts). Run: npm run test:key-scroll
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installKeyScroll, nextTop } from './keyScroll.ts';

let n = 0;
const test = (name, fn) => { try { fn(); n++; } catch (e) { console.error('FAIL ' + name, e); process.exitCode = 1; } };
const at = (top) => ({ top, view: 400, full: 1000 });

test('each key goes where a page goes, and stops at the ends', () => {
  assert.equal(nextTop('PageDown', false, at(0)), 350);
  assert.equal(nextTop('PageDown', false, at(500)), 600);
  assert.equal(nextTop('PageDown', false, at(600)), null);
  assert.equal(nextTop('PageUp', false, at(600)), 250);
  assert.equal(nextTop(' ', false, at(0)), 350);
  assert.equal(nextTop(' ', true, at(600)), 250);
  assert.equal(nextTop('End', false, at(0)), 600);
  assert.equal(nextTop('Home', false, at(600)), 0);
  assert.equal(nextTop('ArrowDown', false, at(0)), 40);
  assert.equal(nextTop('ArrowUp', false, at(0)), null);
  assert.equal(nextTop('a', false, at(0)), null);
});

// A page of plain objects: boxes that scroll, and what stands in front at a point.
const box = (over = {}) => {
  const e = { scrollTop: 0, scrollHeight: 2000, clientHeight: 500, clientWidth: 400, parentElement: null, isConnected: true, style: 'auto', ...over };
  e.getBoundingClientRect = () => ({ left: 0, top: 0, width: e.clientWidth, height: e.clientHeight });
  e.contains = (x) => { for (let a = x; a; a = a.parentElement) if (a === e) return true; return false; };
  e.closest = () => (e.input ? e : null);
  return e;
};
function page(boxes, front) {
  const on = {}, body = box({ scrollHeight: 500 });
  const document = { body, activeElement: body, querySelectorAll: () => boxes, elementFromPoint: () => front(), addEventListener: (k, f) => { on[k] = f; }, removeEventListener: (k) => { delete on[k]; } };
  const win = { document, setTimeout: (f) => f(), addEventListener: (k, f) => { on[k] = f; }, removeEventListener: (k) => { delete on[k]; } };
  globalThis.getComputedStyle = (e) => ({ overflowY: e.style });
  const stop = installKeyScroll(win);
  return { document, press: (key, more = {}) => on.keydown({ key, ...more }), touch: (target) => on.pointerdown({ target }), stop, on };
}

test('with nothing pressed yet, Page Down moves the screen', () => {
  const main = box(), p = page([main], () => main);
  p.press('PageDown');
  assert.ok(main.scrollTop > 400);
  p.press('End');
  assert.equal(main.scrollTop, 1500);
  p.press('Home', { ctrlKey: true });
  assert.equal(main.scrollTop, 1500);
  p.stop();
  assert.deepEqual(p.on, {});
});
test('a dialog in front takes the keys, never the screen under it', () => {
  const main = box({ clientWidth: 900 }), dialog = box(), p = page([main, dialog], () => dialog);
  p.press('PageDown');
  assert.equal(main.scrollTop, 0);
  assert.ok(dialog.scrollTop > 0);
});
test('typing, a control with its own use for the key, and a key already used are left alone', () => {
  const main = box(), p = page([main], () => main);
  p.document.activeElement = box({ scrollHeight: 10, input: true });
  p.press('PageDown'); p.press(' ');
  p.document.activeElement = box({ scrollHeight: 10 }); // a button in the top bar
  p.press(' '); p.press('ArrowDown');
  p.document.activeElement = p.document.body;
  p.press('PageDown', { defaultPrevented: true });
  assert.equal(main.scrollTop, 0);
  p.document.activeElement = box({ scrollHeight: 10 });
  p.press('PageDown'); // the button has no use for this one
  assert.ok(main.scrollTop > 0);
});
test('a box the browser scrolls by itself is not moved twice', () => {
  const main = box(), p = page([main], () => main);
  p.touch(box({ scrollHeight: 10, parentElement: main }));
  p.press('PageDown');
  assert.equal(main.scrollTop, 0);
});
test('the website starts it', () => {
  assert.match(readFileSync(new URL('../app/_layout.tsx', import.meta.url), 'utf8'), /Platform\.OS === 'web' \? installKeyScroll\(\)/);
});
console.log(`key scroll: ${n} ok`);
