// Tests for the TV remote logic in tv/app/js/logic.js: key mapping, focus movement, Back handling, typing keys.
// Pure logic only, no device. Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tv/tests/remote.test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const L = require(join(dirname(fileURLToPath(import.meta.url)), '..', 'app', 'js', 'logic.js'));
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const R = (left, top, width = 100, height = 50) => ({ left, top, width, height });

test('keyAction: key code wins over key name', () => {
  assert.equal(L.keyAction(13, 'Escape'), 'enter');
  assert.equal(L.keyAction(0, 'Escape'), 'back');
});
test('keyAction: every Back key on LG, Samsung and PC', () => {
  for (const c of [461, 10009, 8, 27]) assert.equal(L.keyAction(c), 'back');
  for (const k of ['Escape', 'Esc', 'Backspace', 'GoBack', 'BrowserBack']) assert.equal(L.keyAction(0, k), 'back');
});
test('keyAction: colour keys by name and by code', () => {
  assert.deepEqual(['ColorF0Red', 'ColorF1Green', 'ColorF2Yellow', 'ColorF3Blue'].map((k) => L.keyAction(0, k)), ['red', 'green', 'yellow', 'blue']);
});
test('keyAction: media keys by name and 179 / 10252 as play-pause', () => {
  assert.deepEqual(['MediaPlay', 'MediaPause', 'MediaStop', 'MediaPlayPause'].map((k) => L.keyAction(0, k)), ['play', 'pause', 'stop', 'playpause']);
  assert.equal(L.keyAction(179), 'playpause');
});
test('keyAction: unknown, empty and inherited property names give null', () => {
  assert.equal(L.keyAction(), null);
  assert.equal(L.keyAction(0, ''), null);
  assert.equal(L.keyAction(99999, 'F13'), null);
  assert.equal(L.keyAction(0, 'toString'), null);
  assert.equal(L.keyAction('constructor'), null);
});

test('backRoute: Back on home or the notice leaves the app', () => {
  assert.deepEqual(L.backRoute('home'), { kind: 'exit' });
  assert.deepEqual(L.backRoute('warn'), { kind: 'exit' });
});
test('backRoute: typing is cancelled and edit returns to the list', () => {
  assert.deepEqual(L.backRoute('type'), { kind: 'type' });
  assert.deepEqual(L.backRoute('edit'), { kind: 'edit' });
});
test('backRoute: other screens go home and focus their own section', () => {
  assert.deepEqual(L.backRoute('settings'), { kind: 'home', focus: 'settings' });
  assert.deepEqual(L.backRoute('look'), { kind: 'home', focus: 'look' });
  assert.deepEqual(L.backRoute('mine'), { kind: 'home', focus: 'mine' });
  assert.deepEqual(L.backRoute('anything-else'), { kind: 'home', focus: 'start' });
});

test('sessionAction: Back, red and stop always stop', () => {
  assert.deepEqual(['back', 'red', 'stop'].map(L.sessionAction), ['stop', 'stop', 'stop']);
});
test('sessionAction: pause and play keys', () => {
  assert.equal(L.sessionAction('green'), 'toggle');
  assert.equal(L.sessionAction('playpause'), 'toggle');
  assert.equal(L.sessionAction('pause'), 'pause');
  assert.equal(L.sessionAction('play'), 'play');
});
test('sessionAction: arrows move, everything else is ignored', () => {
  assert.deepEqual(['up', 'down', 'left', 'right'].map(L.sessionAction), ['move', 'move', 'move', 'move']);
  for (const k of ['enter', 'tab', 'yellow', 'blue', null, undefined, '']) assert.equal(L.sessionAction(k), null);
});
test('every key keyAction can return is either handled in a session or deliberately ignored', () => {
  const ignored = new Set(['enter', 'tab', 'yellow', 'blue']);
  for (const code of [37, 38, 39, 40, 13, 461, 403, 404, 405, 406, 415, 19, 413, 10252, 9]) {
    const a = L.keyAction(code);
    assert.ok(a, `code ${code} maps`);
    assert.ok(ignored.has(a) || L.sessionAction(a), `${a} has a session meaning`);
  }
});

const grid = [R(0, 0), R(200, 0), R(400, 0), R(0, 100), R(200, 100), R(400, 100)];
test('pickNext: moves one step in each direction on a grid', () => {
  assert.equal(L.pickNext(grid, 4, 'left'), 3);
  assert.equal(L.pickNext(grid, 4, 'right'), 5);
  assert.equal(L.pickNext(grid, 4, 'up'), 1);
  assert.equal(L.pickNext(grid, 1, 'down'), 4);
});
test('pickNext: stays put at every edge', () => {
  assert.equal(L.pickNext(grid, 0, 'left'), 0);
  assert.equal(L.pickNext(grid, 2, 'right'), 2);
  assert.equal(L.pickNext(grid, 1, 'up'), 1);
  assert.equal(L.pickNext(grid, 5, 'down'), 5);
});
test('pickNext: an unknown direction or a single item stays put', () => {
  assert.equal(L.pickNext(grid, 0, 'diagonal'), 0);
  assert.equal(L.pickNext(grid, 0, undefined), 0);
  assert.equal(L.pickNext([R(0, 0)], 0, 'down'), 0);
});
test('pickNext: no valid current item goes to the first, or -1 when empty', () => {
  assert.equal(L.pickNext(grid, -1, 'left'), 0);
  assert.equal(L.pickNext(grid, 99, 'up'), 0);
  assert.equal(L.pickNext([], 0, 'up'), -1);
});
test('pickNext: prefers the item in line over a nearer one off to the side', () => {
  const rs = [R(0, 0), R(20, 120), R(0, 200)];
  assert.equal(L.pickNext(rs, 0, 'down'), 1, 'nearest wins when both are in line');
  const far = [R(0, 0, 100, 50), R(300, 60, 100, 50), R(0, 400, 100, 50)];
  assert.equal(L.pickNext(far, 0, 'down'), 2, 'score = gap + 2 x side offset: 10 + 600 loses to 350 + 0');
});
test('pickNext: a column of buttons walks down and back up in order', () => {
  const col = [0, 1, 2, 3, 4].map((i) => R(0, i * 70, 300, 60));
  let i = 0; const seen = [i];
  for (let s = 0; s < 6; s++) { i = L.pickNext(col, i, 'down'); seen.push(i); }
  assert.deepEqual(seen, [0, 1, 2, 3, 4, 4, 4]);
  for (let s = 0; s < 6; s++) i = L.pickNext(col, i, 'up');
  assert.equal(i, 0);
});
test('pickNext: overlapping rows do not trap focus, and left never jumps right', () => {
  const rs = [R(0, 0), R(150, 10), R(300, -10)];
  assert.equal(L.pickNext(rs, 1, 'left'), 0);
  assert.equal(L.pickNext(rs, 1, 'right'), 2);
});

test('typeKey: normalises, respects the cap and never grows past it', () => {
  assert.equal(L.typeKey('', 'a'), 'a');
  assert.equal(L.typeKey('abc', 'd', 4), 'abcd');
  assert.equal(L.typeKey('abcd', 'e', 4), 'abcd');
  assert.equal(L.typeKey(undefined, 'x'), 'undefinedx', 'callers pass a string; a non-string is stringified');
});
test('backspace: removes one letter, one pair for an emoji, and empties safely', () => {
  assert.equal(L.backspace('ab'), 'a');
  assert.equal(L.backspace('a'), '');
  assert.equal(L.backspace(''), '');
  assert.equal(L.backspace('😀'), '');
  assert.equal(L.backspace('x😀😀'), 'x😀');
  assert.equal(L.backspace(null), 'nul', 'null is stringified, as before');
});

console.log(`\n${n} passed`);
