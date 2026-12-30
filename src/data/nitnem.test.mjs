// The Nitnem list (src/data/nitnem.ts): the seven banis, in order, with BaniDB's own ids. Tests only.
// Run: npm run test:nitnem   (Node 22.18+ runs .ts imports). The Gurmukhi names are never edited here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ARDAS, NITNEM } from './nitnem.ts';
import { ARDAS_KEY, ardasMark, nitnemGroups, nitnemNow, partOfDay, startBani } from '../nitnem/now.ts';
import { baniKey } from '../gutkas/logic.ts';

let n = 0;
function test(name, fn) { try { fn(); n++; } catch (e) { console.error(`FAIL ${name}\n`, e); process.exitCode = 1; } }

test('the list has the seven daily banis', () => { assert.equal(NITNEM.length, 7); });
test('ids and tokens are unique; ids are whole numbers', () => {
  assert.equal(new Set(NITNEM.map((b) => b.id)).size, NITNEM.length);
  assert.equal(new Set(NITNEM.map((b) => b.token)).size, NITNEM.length);
  assert.ok(NITNEM.every((b) => Number.isInteger(b.id) && b.id > 0));
});
test('BaniDB ids are the verified ones', () => {
  assert.deepEqual(NITNEM.map((b) => [b.token, b.id]), [['japji', 2], ['jaap', 4], ['svaiye', 6], ['chaupai', 9], ['anand', 10], ['rehras', 21], ['sohila', 23]]);
});
test('every entry has a title, a Gurmukhi name and a time of day', () => {
  for (const b of NITNEM) {
    assert.ok(b.title.trim() && b.gurmukhi.trim() && b.token.trim(), b.token);
    assert.ok(['Morning', 'Evening', 'Night'].includes(b.when), `${b.token}: ${b.when}`);
  }
});
test('order follows the day: morning, then evening, then night', () => {
  const rank = { Morning: 0, Evening: 1, Night: 2 };
  const r = NITNEM.map((b) => rank[b.when]);
  assert.deepEqual(r, [...r].sort((a, b) => a - b));
  assert.equal(NITNEM.filter((b) => b.when === 'Morning').length, 5);
});
test('Gurmukhi names are stored as given (no trimming, no ascii copies)', () => {
  for (const b of NITNEM) assert.ok(/[^\x00-\x7f]/.test(b.gurmukhi), b.token);
});

test('Nitnem of the hour (feat_home_nitnem_now): every hour has one, and it has banis', () => {
  assert.deepEqual([3, 4, 15, 16, 19, 20, 0].map(nitnemNow), ['Night', 'Morning', 'Morning', 'Evening', 'Evening', 'Night', 'Night']);
  for (let h = 0; h < 24; h++) assert.ok(NITNEM.some((b) => b.when === nitnemNow(h)));
});
test('M6: Ardas closes every part of the day, and is marked for the part it was read in', () => {
  const g = nitnemGroups(NITNEM, ARDAS);
  for (const w of ['Morning', 'Evening', 'Night']) assert.equal(g[w].at(-1).id, ARDAS.id, w);
  assert.deepEqual(g.Night.map((b) => b.token), ['sohila', 'ardas']);
  assert.deepEqual(nitnemGroups(NITNEM, null).Evening.map((b) => b.token), ['rehras'], 'off: no Ardas');
  assert.equal(ARDAS_KEY, baniKey(ARDAS.id), 'the key the reader saves it under');
  assert.notEqual(ardasMark('Morning'), ardasMark('Night'));
});
test('Ardas is marked for the part of the day it was opened from, not for the hour (before four in the morning it was the night\'s)', () => {
  const g = nitnemGroups(NITNEM, ARDAS), ids = (w) => g[w].map((b) => b.id);
  for (const w of ['Morning', 'Evening', 'Night']) assert.equal(partOfDay(NITNEM, ids(w)), w);
  assert.equal(partOfDay(NITNEM, [22, 24, 11]), null, 'from the prayers of Gutkas: by the hour');
  assert.equal(partOfDay(NITNEM, [2, 21, 24]), null); assert.equal(partOfDay(NITNEM, undefined), null);
  assert.match(readFileSync(new URL('../Reader.tsx', import.meta.url), 'utf8'), /markFinished\(key, part \?\? partOfDay\(NITNEM, gutka\?\.ids\)\)/);
});
test('M6: Start opens the bani of this hour', () => {
  const g = nitnemGroups(NITNEM, ARDAS);
  const none = () => false;
  assert.equal(startBani(g, none, 20).token, 'sohila', 'at 8 pm, not Japji Sahib');
  assert.equal(startBani(g, none, 5).token, 'japji');
  assert.equal(startBani(g, none, 18).token, 'rehras');
  const read = (...ids) => (b) => ids.includes(b.token);
  assert.equal(startBani(g, read('japji', 'jaap'), 5).token, 'svaiye', 'the next one not read');
  assert.equal(startBani(g, (b, w) => w === 'Morning', 9).token, 'rehras', 'the morning is done: the next in the day');
  assert.equal(startBani(g, () => true, 9).token, 'japji', 'all read: this part again');
  assert.equal(startBani(g, none, 20, 'Morning').token, 'japji', 'a part chosen by hand');
});
test('the card: this hour\'s part all read, an earlier one not: nothing already read is called next', () => {
  const g = nitnemGroups(NITNEM, ARDAS), next = startBani(g, (b, w) => w === 'Night', 21);
  assert.equal(next.token, 'sohila', 'Start opens it again');
  const row = readFileSync(new URL('../nitnem/PolishRows.tsx', import.meta.url), 'utf8'), page = readFileSync(new URL('../../app/(tabs)/nitnem.tsx', import.meta.url), 'utf8');
  assert.match(page, /done=\{next && isRead\(next, nextWhen\) \?/);
  assert.match(row, /done \? ct\('\{part\}: read for today', \{ part: done \}\)/); assert.match(row, /all \|\| done \? 'Read again'/);
});
// 29 Dec 2026 (owner: less space): the arrow says that a row opens; the word Open is left out, and Read is still never written on an unread one.
test('M5: a bani not read yet has only the arrow, never Read, and a read one has a tick', () => {
  const row = readFileSync(new URL('../nitnem/PolishRows.tsx', import.meta.url), 'utf8');
  assert.match(row, /const word = status \? /);
  assert.match(row, /name="chevron-forward"/);
  assert.doesNotMatch(row, /ct\('Read'\)/);
  assert.match(row, /done \? <Icon name="checkmark-circle"/);
});
if (!process.exitCode) console.log(`nitnem list: ${n} tests passed`);
