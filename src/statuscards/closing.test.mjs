// Which lines a Hukamnama's card starts with, and choosing others (closing.ts). The real texts are BaniDB's, as saved in the repo
// (src/reader/sections.fixture.json); no Gurbani is typed here beyond the name and the words after a number that the rule itself looks for.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAX_LINES, cleanChosen, closingLines, endsVerse, nearLines, tapLine } from './closing.ts';
import { firstChoice } from './logic.ts';

const T = (...rows) => rows.map((r) => (r.startsWith('#') ? { gurmukhi: r.slice(1), heading: true } : { gurmukhi: r, heading: false }));
const at = (...rows) => closingLines(T(...rows));
// Verse of two, of four, of three; a number counted twice or three times.
assert.deepEqual(at('#head', 'a ॥', 'b ॥੧॥', 'c ॥', 'd ॥੨॥'), [3, 4]);
assert.deepEqual(at('a ॥੧॥', 'b ॥', 'c ॥', 'd ॥', 'e ॥੪॥੨॥੯॥'), [1, 2, 3, 4]);
assert.deepEqual(at('a ॥੧॥', 'b ॥', 'c ॥', 'd ॥ ੪ ॥ ੨ ॥'), [1, 2, 3]);
// Longer than four (a pauri, a chhant), or no number at all: the last two.
assert.deepEqual(at('#salok', 'a ॥', 'b ॥੧॥', '#pauri', 'c ॥', 'd ॥', 'e ॥', 'f ॥', 'g ॥੧੨॥'), [7, 8]);
assert.deepEqual(at('a ॥', 'b ॥', 'c ॥', 'd ॥'), [2, 3]);
// Never over a heading: a pauri of one line does not take the salok before it.
assert.deepEqual(at('a ॥', 'b ॥੧॥', '#pauri', 'c ॥੧॥'), [3]); assert.deepEqual(at('a ॥', '#x', 'b ॥'), [2]);
// A verse of one line has the one before it, while both are at most four lines.
assert.deepEqual(at('a ॥੧॥', 'b ॥', 'c ॥੨॥', 'd ॥੩॥'), [1, 2, 3]);
assert.deepEqual(at('a ॥', 'b ॥', 'c ॥', 'd ॥੨॥', 'e ॥੩॥'), [4]);
// A Rahao at the end: the verse with the name comes with it; a Rahao that has the name itself stands.
assert.deepEqual(at('a ॥੧॥', 'b ॥', 'ਨਾਨਕ c ॥੪॥', 'd ॥', 'e ॥੧॥ ਰਹਾਉ ਦੂਜਾ ॥੧॥੩॥'), [1, 2, 3, 4]);
assert.deepEqual(at('a ॥੧॥', 'b ॥', 'ਨਾਨਕ c ॥੪॥', 'd ॥', 'ਨਾਨਕ e ॥੧॥ ਰਹਾਉ ॥'), [3, 4]);
// Headings, empty lines and the scribe's word at the end are not lines of the shabad.
assert.deepEqual(at('a ॥੧॥', 'b ॥', 'c ॥੨॥', 'ਸੁਧੁ ਕੀਚੇ', '#x', ''), [1, 2]); assert.deepEqual(at('a ॥', 'b ॥੨੪॥੧॥ ਸੁਧੁ'), [0, 1]);
assert.deepEqual(at(), []); assert.deepEqual(at('#x'), []);
assert(endsVerse('a ॥੧॥ ਰਹਾਉ ॥') && !endsVerse('a ॥') && !endsVerse('੧ ॥੧॥ a b c d e ॥'));

// Every shabad, salok and pauri of the saved BaniDB texts: from a heading to the next.
const fx = JSON.parse(readFileSync(new URL('../reader/sections.fixture.json', import.meta.url), 'utf8'));
let n = 0, short = 0, sggs = 0, named = 0;
for (const [id, { rows }] of Object.entries(fx)) {
  let u = [];
  rows.forEach((r, i) => {
    u.push({ gurmukhi: r[3], heading: r[0] !== 0, ang: r[2], english: '', punjabi: '', hindi: '' });
    if (r[0] !== 0 || (rows[i + 1] && rows[i + 1][0] === 0)) return;
    const c = closingLines(u), end = u.length - 1; n++;
    assert(c.length >= 1 && c.length <= MAX_LINES && c[c.length - 1] === end, `${id}: ends with the text`);
    assert(c.every((x, k) => !u[x].heading && (!k || x === c[k - 1] + 1)), 'its own order, no gap, no heading');
    if (c.length === 1) short++;
    if (c.length > 2) assert(c[0] === 0 || u[c[0] - 1].heading || endsVerse(u[c[0] - 1].gurmukhi), 'more than two lines are a whole verse');
    assert.deepEqual(firstChoice(u), c, 'and they all fit on the picture');
    if (id === '23') { sggs++; if (c.some((x) => u[x].gurmukhi.includes('ਨਾਨਕ'))) named++; }
    u = [];
  });
}
assert(n >= 100, `${n} real texts`); assert(short <= 1); assert(sggs === 5 && named === 5, 'the five shabads of Sohila each close with the line of the name');

// Choosing: lines that stand together, at most four, always one.
const L = T('#h', 'a', 'b', 'c', 'd', 'e', 'f', '#h', 'g');
const tap = (chosen, i) => tapLine(chosen, i, L);
assert.deepEqual(tap([2, 3], 4), { chosen: [2, 3, 4], full: false }); assert.deepEqual(tap([2, 3], 1).chosen, [1, 2, 3]);
assert.deepEqual(tap([1, 2, 3, 4], 5), { chosen: [1, 2, 3, 4], full: true });
assert.deepEqual(tap([1, 2, 3], 1).chosen, [2, 3]); assert.deepEqual(tap([1, 2, 3], 3).chosen, [1, 2]); assert.deepEqual(tap([1, 2, 3], 2).chosen, [2]);
assert.deepEqual(tap([1, 2], 5).chosen, [5]); assert.deepEqual(tap([6], 8).chosen, [8], 'a heading parts two lines'); assert.deepEqual(tap([2], 2).chosen, [2]); assert.deepEqual(tap([2], 0).chosen, [2]);
assert.deepEqual(cleanChosen([3, 2], L), [2, 3]); for (const bad of [null, [], [2, 4], [0], [6, 7, 8], [1, 2, 3, 4, 5], ['1'], [99]]) assert.equal(cleanChosen(bad, L), null);
assert.deepEqual(nearLines([...Array(100).keys()], 50), { part: [...Array(60).keys()].map((x) => x + 30), at: 20 }); assert.equal(nearLines([1, 2], 1).at, 1);
console.log(`closing lines ok: ${n} real texts`);
