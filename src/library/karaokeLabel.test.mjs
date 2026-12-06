// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/library/karaokeLabel.test.mjs
import assert from 'node:assert/strict';
import { NOT_VERIFIED_LABEL, canOpenKaraoke, timingLabel } from './karaokeLabel.ts';
import { parseWords } from './wordsync.ts';

const file = (extra = {}) => ({ id: 'abc', sequence: [{ ang: 1, line: 1, words: [{ w: 'x', start: 0, end: 1, sung: true }] }], ...extra });
assert.equal(parseWords(file(), 'abc').verified, false);
assert.equal(parseWords(file({ verified: true }), 'abc').verified, true);
assert.equal(parseWords(file({ verified: 'yes' }), 'abc').verified, false);
assert.equal(timingLabel('words', false), NOT_VERIFIED_LABEL);
assert.equal(timingLabel('lines', false), NOT_VERIFIED_LABEL);
assert.equal(timingLabel('words', true), '');
assert.equal(timingLabel('', false), '');
assert.equal(canOpenKaraoke(null, null), false);
assert.equal(canOpenKaraoke({ lines: [1] }, null), true);
assert.equal(canOpenKaraoke(null, { sequence: [1] }), true);
console.log('ok  : karaokeLabel');
