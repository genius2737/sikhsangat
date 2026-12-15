// The Nitnem list (src/data/nitnem.ts): the seven banis, in order, with BaniDB's own ids. Tests only.
// Run: npm run test:nitnem   (Node 22.18+ runs .ts imports). The Gurmukhi names are never edited here.
import assert from 'node:assert/strict';
import { NITNEM } from './nitnem.ts';
import { nitnemNow } from '../nitnem/now.ts';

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
if (!process.exitCode) console.log(`nitnem list: ${n} tests passed`);
