// Run: npm run test:dropdown
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { filterChoices, listWidth, moveLit, needsDropdown, needsSearch, placeList, rowHeight, shownLabel, ROW_HEIGHT, startRow, twoLines, WHOLE } from './logic.ts';

const cs = Array.from({ length: 12 }, (_, i) => ({ value: 'v' + i, label: 'Name ' + i, detail: i % 2 ? 'odd' : 'even', keywords: i === 3 ? 'three' : '' }));
assert.equal(needsDropdown(6), false); assert.equal(needsDropdown(7), true);
assert.equal(needsSearch(8), false); assert.equal(needsSearch(9), true);
assert.equal(filterChoices(cs, '').length, 12);
assert.equal(filterChoices(cs, 'name 1').length, 3); // 1, 10, 11
assert.deepEqual(filterChoices(cs, 'THREE').map((c) => c.value), ['v3']);
assert.equal(filterChoices(cs, 'odd name').length, 6);
assert.equal(filterChoices(cs, 'zzz').length, 0);
assert.equal(rowHeight(1), ROW_HEIGHT);
assert.ok(rowHeight(1.3) >= 2 * 25 * 1.3 && rowHeight(2) >= 2 * 25 * 2, 'two lines of the usual words fit in a row at large text (M61)');
{
  const short = [{ label: 'Japji Sahib' }], day = [{ label: 'Japji Sahib' }, { label: 'Shaheedi: Chhote Sahibzade and Mata Gujri Ji' }];
  assert.equal(listWidth(300, 360, 1, short), 300, 'as wide as its box'); assert.equal(listWidth(120, 360, 1, short), 240);
  assert.equal(listWidth(170, 360, 1, day), 336, 'words that need more: wider than a small box, never past the window');
  assert.equal(listWidth(170, 1280, 1, day), 420);
  assert.equal(twoLines(1, short, 240), false); assert.equal(twoLines(1.3, short, 240), true);
  assert.equal(twoLines(1, day, 336), true, 'a long name in the list is not cut with dots');
  assert.equal(twoLines(1, day, 700), false);
  // "How loud", a box in half the page at 432 px: the words beside the name leave it less room.
  const loud = [{ label: 'Completely silent' }, { label: 'The normal sound', detail: 'heard by all in the room' }];
  assert.ok(listWidth(190, 432, 1, loud) > 380); assert.equal(twoLines(1, loud, listWidth(190, 432, 1, loud)), true);
  assert.equal(listWidth(100, 360, 1, [{ label: 'ਸ਼ਹੀਦੀ' }]), listWidth(100, 360, 1, [{ label: 'abc' }]), 'signs over a letter take no room');
}
console.log('ok  : the search finds every word in the label, detail or search words');

assert.equal(moveLit(-1, 'ArrowDown', 5), 0);
assert.equal(moveLit(4, 'ArrowDown', 5), 4);
assert.equal(moveLit(0, 'ArrowUp', 5), 0);
assert.equal(moveLit(3, 'Home', 5), 0); assert.equal(moveLit(1, 'End', 5), 4);
assert.equal(moveLit(0, 'ArrowDown', 0), -1);
console.log('ok  : arrow keys stay inside the list');

const below = placeList({ y: 100, height: 48 }, 800, 12 * ROW_HEIGHT, 52);
assert.equal(below.side, 'below'); assert.equal(below.top, 152);
const above = placeList({ y: 700, height: 48 }, 800, 12 * ROW_HEIGHT, 52);
assert.equal(above.side, 'above'); assert.ok(above.top + above.maxHeight <= 700);
console.log('ok  : the list opens under the box, or above it when there is no room');

// Owner, 29 Dec 2026: the open list ran past the bottom of a short window. Whatever the box, the window and the rows, it is inside.
for (const h of [300, 360, 480, 640, 915]) for (let y = 0; y < h; y += 20) for (const rows of [1, 3, 9, 23, 400]) for (const search of [0, 56, 104]) {
  const p = placeList({ y, height: 48 }, h, rows * ROW_HEIGHT, search), at = JSON.stringify({ h, y, rows, search, p });
  assert.ok(p.top >= 12 && p.top + p.maxHeight <= h - 12, 'inside the window ' + at);
  assert.ok(p.maxHeight >= Math.min(h - 24, search + Math.min(rows, 3) * ROW_HEIGHT), 'room for a few rows ' + at);
}
console.log('ok  : the open list is always inside the window');

assert.equal(shownLabel(cs, 'v2', 'Choose'), 'Name 2'); assert.equal(shownLabel(cs, null, 'Choose'), 'Choose');

// The component is wired for taps outside, keys, screen readers and 44 px rows.
const src = readFileSync(new URL('./Dropdown.tsx', import.meta.url), 'utf8');
assert.match(src, /ROW_HEIGHT/); assert.match(src, /expanded/); assert.match(src, /Escape/);
assert.match(src, /if \(key === 'Escape'\) \{ close\(\); if \(isWeb\) keepEscapeHere\(\); return true; \}/, 'Escape closes the list alone, not the form under it');
assert.match(src, /<TextBox/); assert.match(src, /KeyboardArea/); assert.match(src, /onRequestClose/);
assert.doesNotMatch(src, /import \{[^}]*\bTextInput\b[^}]*\} from 'react-native'/);
console.log('ok  : Dropdown has 44 px rows, a search TextBox, Escape, outside tap and expanded state');

// Android draws nothing above the row a list starts at: a short list starts at none, and a long one leaves its box full.
assert.equal(startRow(3, 4, 300, 44), 0); assert.equal(startRow(95, 96, 440, 44), 85); assert.equal(startRow(20, 96, 440, 44), 20); assert.equal(startRow(0, 96, 440, 44), 0);
assert.ok(WHOLE >= 20); assert.match(src, /initialNumToRender=\{shown\.length <= WHOLE \? Math\.max\(1, shown\.length\) : 20\}/); assert.match(src, /shown\.length <= WHOLE \? undefined : startRow\(/);
console.log('ok  : every choice is drawn when the list opens on its last one');
