// Tests for src/library/kirtansync.ts (kirtan line karaoke in the Library player).
// Run: npm run test:kirtan-sync (Node 22.18+). Test lines are placeholder words, not Gurbani.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DEFAULT_KIRTAN_PREFS, DEFAULT_KIRTAN_SIZE, KIRTAN_SIZES, LINE_HOLD_SECONDS, cleanKirtanPrefs, kirtanAt, lineText, parseKirtanLines, stepSize,
} from './kirtansync.ts';
import * as K from './kirtansync.ts';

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

test('practising a part: span in either order, padded bounds, turns round at its end only', () => {
  const tm = parseKirtanLines(file(), ID);
  const last = tm.sequence.length - 1;
  assert.deepEqual(K.partOf(tm, 2, 1), { from: 1, to: 2 });
  assert.equal(K.partOf(tm, -1, 0), null);
  assert.equal(K.partOf(tm, 0, last + 1), null);
  const b = K.partBounds(tm, { from: 1, to: 2 });
  assert.equal(b.start, Math.max(0.05, tm.sequence[1].start - K.PART_PAD));
  assert.equal(b.end, tm.sequence[2].end + K.PART_PAD);
  assert.equal(K.partSeek(b.start + 0.1, b), null);
  assert.equal(K.partSeek(b.end - 0.01, b), null);
  assert.equal(K.partSeek(b.end, b), b.start);
  assert.equal(K.partSeek(b.end + 100, b), b.start, 'a seek past the part comes back to it');
  assert.equal(K.clock(125.7), '2:05');
});

test('Shabad runs and Next / Previous Shabad inside one recording', () => {
  const lines = new Map([[1, { id: 1, shabad: 10, gur: 'a' }], [2, { id: 2, shabad: 10, gur: 'b' }], [3, { id: 3, shabad: 20, gur: 'c' }], [4, { id: 4, shabad: null, gur: 'd' }]]);
  const seq = [[1, 5, 9], [2, 10, 14], [3, 30, 34], [4, 35, 38], [3, 40, 44], [1, 60, 64], [2, 65, 69]].map(([lineId, start, end]) => ({ lineId, start, end }));
  const runs = K.shabadRuns({ id: 'm', text: '', lines, sequence: seq });
  assert.deepEqual(runs.map((r) => [r.shabad, r.start]), [[10, 5], [20, 30], [10, 60]], 'a Shabad sung again starts a new run; no-id lines join the run');
  assert.deepEqual(K.shabadRuns({ id: 's', text: '', lines, sequence: seq.slice(0, 2) }), [], 'one Shabad: no runs, no buttons');
  assert.equal(K.shabadJump(runs, 0, 1), 5, 'before the first line, Next goes to the first Shabad');
  assert.equal(K.shabadJump(runs, 12, 1), 30);
  assert.equal(K.shabadJump(runs, 61, 1), null, 'no Next after the last');
  assert.equal(K.shabadJump(runs, 31, -1), 5, 'just into a Shabad, Previous goes to the one before');
  assert.equal(K.shabadJump(runs, 40, -1), 30, 'well into a Shabad, Previous goes to its start');
  assert.equal(K.shabadJump(runs, 6, -1), null);
  assert.equal(K.shabadJump(runs, 2, -1), null);
  assert.equal(K.shabadJump([], 10, 1), null);
  // Review 2026-11-29: a jump lands JUMP_LEAD s before the start; from there a second Next goes on, not to the same one.
  const landed = 30 - K.JUMP_LEAD;
  assert.equal(K.runIndex(runs, landed), 1, 'just before a jump target already counts as that Shabad (label updates at once)');
  assert.equal(K.shabadJump(runs, landed, 1), 60, 'Next twice goes on to the next Shabad');
  assert.equal(K.shabadJump(K.shabadRuns({ id: 'm', text: '', lines, sequence: seq }), 12, 1), 30);
  // The label counts Shabads, not runs: 10, 20, 10 is 2 Shabads in 3 parts, the last part Shabad 10 sung again.
  assert.deepEqual(K.runLabel(runs, 2), { shabads: 2, nth: 2, times: 2 });
  assert.deepEqual(K.runLabel(runs, 1), { shabads: 2, nth: 1, times: 1 });
});

test('a one-line quotation from another Shabad is folded in, not a stop for Next', () => {
  const lines = new Map([[1, { id: 1, shabad: 10, gur: 'a' }], [2, { id: 2, shabad: 10, gur: 'b' }], [9, { id: 9, shabad: 99, gur: 'q' }], [3, { id: 3, shabad: 20, gur: 'c' }]]);
  const mk = (rows) => ({ id: 'q', text: '', lines, sequence: rows.map(([lineId, start, end]) => ({ lineId, start, end })) });
  // 10, quote 99 (one line, 2 s), 10 again: one Shabad, so no buttons at all.
  assert.deepEqual(K.shabadRuns(mk([[1, 5, 9], [9, 10, 12], [2, 13, 20]])), []);
  // 10, quote, 10, then 20 for real: two runs, 10 and 20.
  assert.deepEqual(K.shabadRuns(mk([[1, 5, 9], [9, 10, 12], [2, 13, 20], [3, 40, 50], [3, 55, 60]])).map((r) => [r.shabad, r.start]), [[10, 5], [20, 40]]);
  // A single long line of another Shabad (20 s or more) is kept.
  assert.deepEqual(K.shabadRuns(mk([[1, 5, 9], [3, 10, 30], [2, 31, 40], [1, 41, 45]])).map((r) => r.shabad), [10, 20, 10]);
});

test('word times inside a line are used only when the file passed the word checks', () => {
  const words = [{ w: 'aa', start: 1, end: 2, sung: true }, { w: 'bb', start: 2.5, end: 3, sung: true }];
  const raw = file();
  raw.sequence = raw.sequence.map((o, i) => (i ? o : { ...o, words }));
  assert.equal(parseKirtanLines(raw, ID).tier, 'unverified');
  assert.equal(parseKirtanLines(raw, ID).sequence[0].words, undefined);
  assert.equal(parseKirtanLines({ ...raw, tier: 'line-level' }, ID).sequence[0].words, undefined);
  const tm = parseKirtanLines({ ...raw, tier: 'verified-word' }, ID);
  assert.deepEqual([0.5, 1.2, 2.6].map((t) => K.kirtanWord(tm, 0, t)), [-1, 0, 1]);
  assert.equal(K.kirtanWord(tm, 1, 100), -1);
});

test('whose lines: a Library track by its id, one of our own recordings by the id of its file, nothing else', () => {
  assert.equal(K.linesIdOf({ kind: 'library', id: '00000000000a' }), '00000000000a');
  assert.equal(K.linesIdOf({ kind: 'kirtan', id: 'local:a000000000000001' }), 'a000000000000001');
  for (const x of [null, undefined, { kind: 'kirtan', id: 'list:k1' }, { kind: 'kirtan', id: 'local:a00' }, { kind: 'kirtan', id: 'local:../../x' }, { kind: 'radio', id: 'local:a000000000000001' }, { kind: 'sehaj', id: 'mehnga-001' }]) assert.equal(K.linesIdOf(x), null);
});

console.log(`\n${n} kirtan-sync app tests passed`);
