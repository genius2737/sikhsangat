// Tests for src/library/kirtansync.ts (kirtan line karaoke in the Library player).
// Run: npm run test:kirtan-sync (Node 22.18+). Test lines are placeholder words, not Gurbani.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DEFAULT_KIRTAN_PREFS, DEFAULT_KIRTAN_SIZE, KIRTAN_SIZES, LINE_HOLD_SECONDS, cleanKirtanPrefs, kirtanAt, lineText, parseKirtanLines, stepSize,
} from './kirtansync.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const file = (extra = {}) => ({ ...JSON.parse(readFileSync(new URL('../../scripts/kirtan-sync/sample/kirtan-file.json', import.meta.url), 'utf8')), ...extra });
const ID = 'abcdef123456';

test('parseKirtanLines reads the lines and the sung occurrences; needs the right id and kind', () => {
  const tm = parseKirtanLines(file(), ID);
  assert.equal(tm.sequence.length, 4);
  assert.equal(tm.lines.size, 3);
  assert.deepEqual(tm.sequence[2], { lineId: 900105, start: 19.5, end: 24 });
  assert.equal(parseKirtanLines(file(), 'ffffffffffff'), null);
  assert.equal(parseKirtanLines(file({ kind: undefined }), ID), null, 'a paath word file is not a kirtan file');
  assert.equal(parseKirtanLines(null, ID), null);
  assert.equal(parseKirtanLines('x', ID), null);
});

test('grade C (or anything but A and B) is never shown, even if a server sends it', () => {
  assert.equal(parseKirtanLines(file({ grade: 'C' }), ID), null);
  assert.ok(parseKirtanLines(file({ grade: 'B' }), ID));
});

test('bad occurrences are dropped, never shown; nothing left means null', () => {
  const f = file();
  f.sequence.splice(1, 0, { line_id: 1, start: 14, end: 15 }, { line_id: 900104, start: 16, end: 16 }, { line_id: 900104, start: 2, end: 3 });
  const tm = parseKirtanLines(f, ID);
  assert.equal(tm.sequence.length, 4, 'unknown line, zero length and going back in time are dropped');
  assert.equal(parseKirtanLines(file({ sequence: [{ line_id: 1, start: 1, end: 2 }] }), ID), null);
  assert.equal(parseKirtanLines(file({ lines: [{ id: 'x', gur: 'y' }] }), ID), null);
});

test('kirtanAt: before the singing, while a line is sung, a short pause, music between lines, after the end', () => {
  const tm = parseKirtanLines(file(), ID);
  assert.deepEqual(kirtanAt(tm, 0), { current: -1, lit: false, next: 0 }, 'before: only the next line');
  assert.deepEqual(kirtanAt(tm, 11), { current: 0, lit: true, next: 1 });
  assert.deepEqual(kirtanAt(tm, 14.5), { current: 0, lit: true, next: 1 }, 'a pause shorter than the hold: still lit');
  assert.deepEqual(kirtanAt(tm, 19.2), { current: 1, lit: true, next: 2 }, 'the same line again is its own occurrence');
  assert.deepEqual(kirtanAt(tm, 24 + LINE_HOLD_SECONDS / 2), { current: 2, lit: false, next: 3 }, 'music follows: dimmed at once');
  assert.deepEqual(kirtanAt(tm, 30), { current: 2, lit: false, next: 3 }, 'during the music: the last line dim, the next one shown');
  assert.deepEqual(kirtanAt(tm, 41), { current: 3, lit: true, next: -1 }, 'the last line has no next');
  assert.deepEqual(kirtanAt(tm, 100), { current: 3, lit: false, next: -1 });
});

test('lineText gives the Gurmukhi of an occurrence, or nothing', () => {
  const tm = parseKirtanLines(file(), ID);
  assert.equal(lineText(tm, 3), 'ਕਮਲ ਨਗਰ ਸੜਕ ਪਹਾੜ ਦਰਿਆ ॥');
  assert.equal(lineText(tm, -1), '');
  assert.equal(lineText(tm, 9), '');
});

test('text size steps along the list and stops at its ends', () => {
  assert.equal(stepSize(DEFAULT_KIRTAN_SIZE, 1), KIRTAN_SIZES[KIRTAN_SIZES.indexOf(DEFAULT_KIRTAN_SIZE) + 1]);
  assert.equal(stepSize(KIRTAN_SIZES[0], -1), KIRTAN_SIZES[0]);
  assert.equal(stepSize(KIRTAN_SIZES.at(-1), 1), KIRTAN_SIZES.at(-1));
  assert.equal(stepSize(999, -1), KIRTAN_SIZES[KIRTAN_SIZES.indexOf(DEFAULT_KIRTAN_SIZE) - 1], 'an unknown size starts from the default');
});

test('saved choices are checked: Show lines on by default, sizes only from the list', () => {
  assert.deepEqual(cleanKirtanPrefs(null), DEFAULT_KIRTAN_PREFS);
  assert.deepEqual(cleanKirtanPrefs('{"show":false,"size":32}'), { show: false, size: 32 });
  assert.deepEqual(cleanKirtanPrefs({ show: 'no', size: 31 }), DEFAULT_KIRTAN_PREFS);
  assert.deepEqual(cleanKirtanPrefs('not json'), DEFAULT_KIRTAN_PREFS);
  assert.equal(DEFAULT_KIRTAN_PREFS.show, true);
});

console.log(`\n${n} kirtan-sync app tests passed`);
