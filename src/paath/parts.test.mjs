// A recording in parts, under its ragi (src/paath/parts.ts). Run: node src/paath/parts.test.mjs. Part of npm test in backend.
import assert from 'node:assert/strict';
import { nameParts, partNumbers, partOf, partRows } from './parts.ts';
const x = (id, title, artist = 'A', album = 'Asa') => ({ id, title, artist, album });
assert.deepEqual(partOf('Asa Di War Part 1s'), { base: 'Asa Di War', n: 1 });
assert.deepEqual(partOf('Asa Ki Vaar Part 2'), { base: 'Asa Ki Vaar', n: 2 });
assert.deepEqual(partOf('Asa Di War Live 05'), { base: 'Asa Di War Live', n: 5 });
assert.deepEqual(partOf('Asa Di War 1'), { base: 'Asa Di War', n: 1 });
for (const t of ['Asa Di Vaar', 'Sukhmani Sahib Ashtpadi 1-8', 'Pauri 3', 'Anand Sahib 2011', '02', '', 'Asa Di War 1 of 4']) assert.equal(partOf(t), null, t);
// As the live list has them: four tapes' sides named 1, 1, 2, 2, each another length. None is dropped; they are Parts 1 to 4.
const gurmail = [x('a', 'Asa Di War 1'), x('b', 'Asa Di War 1'), x('c', 'Asa Di War 2'), x('d', 'Asa Di War 2')];
assert.deepEqual(partNumbers(gurmail), [1, 2, 3, 4]);
assert.deepEqual(nameParts(gurmail).map((t) => [t.id, t.title]), [['a', 'Asa Di War Part 1'], ['b', 'Asa Di War Part 2'], ['c', 'Asa Di War Part 3'], ['d', 'Asa Di War Part 4']]);
assert.deepEqual(partRows(nameParts(gurmail)).rows.map((r) => r.part), [1, 2, 3, 4]);
const zakhmi = [x('2', 'Asa Di War Part 2s'), x('1', 'Asa Di War Part 1s')];
assert.equal(nameParts(zakhmi), zakhmi, 'titles that differ stay as they are');
assert.deepEqual(partRows(zakhmi), { parts: true, rows: [{ track: zakhmi[1], part: 1, album: '' }, { track: zakhmi[0], part: 2, album: '' }] });
// Three different readings of one bani by one person are not parts: told apart by their albums.
const three = [x('p', 'Anand Sahib', 'T', 'Slow'), x('q', 'Anand Sahib', 'T', 'Seven banis')];
assert.deepEqual(partRows(three).rows.map((r) => [r.part, r.album]), [[0, 'Slow'], [0, 'Seven banis']]); assert.equal(partRows(three).parts, false);
assert.equal(partNumbers([x('1', 'Japji 1'), x('2', 'Jaap 2')]), null, 'two banis are not two parts');
assert.deepEqual(nameParts([]), []);
console.log('ok  : recordings in parts');
