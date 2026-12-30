// Find in this text (src/reader/find.ts, feat_reader_find). Run: npm run test:reader-find
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { findLines } from './find.ts';

const lines = [
  { gurmukhi: 'ਸੋਚੈ ਸੋਚਿ ਨ ਹੋਵਈ ਜੇ ਸੋਚੀ ਲਖ ਵਾਰ ॥', translit: 'sochai soch na hovee je sochee lakh vaar', english: 'By thinking, He cannot be reduced to thought' },
  { gurmukhi: 'ਚੁਪੈ ਚੁਪ ਨ ਹੋਵਈ ਜੇ ਲਾਇ ਰਹਾ ਲਿਵ ਤਾਰ ॥', translit: 'chupai chup na hovee je laai rahaa liv taar', english: 'By remaining silent, inner silence is not obtained' },
];
assert.deepEqual(findLines(lines, ''), []);
assert.deepEqual(findLines(lines, 'ਚੁਪ'), [1]);
assert.deepEqual(findLines(lines, 'lakh vaar'), [0]);
assert.deepEqual(findLines(lines, 'silence'), [1]);
assert.deepEqual(findLines(lines, 'hovee'), [0, 1]);
assert.deepEqual(findLines(lines, 'qqqqqq'), []);
// "Type a word, or the first letters of the words": the letters were never looked at (30 Dec 2026).
assert.deepEqual(findLines(lines, 'ਸਸਨਹ'), [0]);
assert.deepEqual(findLines(lines, 'ਸ ਸ ਨ ਹ'), [0]);
assert.deepEqual(findLines(lines, 'ccnh'), [1]);
assert.deepEqual(findLines(lines, 'nhj'), [0, 1], 'from the middle of a line');
assert.deepEqual(findLines(lines, 'zzz'), []); assert.deepEqual(findLines(lines, 'zq'), []);
// Escape reaches the page before the text box, which keeps its keys to itself: else the box had to be left first.
assert.equal(readFileSync(new URL('../Reader.tsx', import.meta.url), 'utf8').match(/addEventListener\('keydown', key, true\)/g)?.length, 3);
// Android Back and web Escape close the Find panel before they leave the reader.
const reader = readFileSync(new URL('../Reader.tsx', import.meta.url), 'utf8');
assert.match(reader, /if \(!finding\) return;[\s\S]{0,400}hardwareBackPress', \(\) => \{ setFinding\(false\); return true; \}/);
assert.match(reader, /e\.key === 'Escape'\) setFinding\(false\)/);
console.log('reader find: 14 checks passed');
