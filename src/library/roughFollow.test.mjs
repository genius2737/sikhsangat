import assert from 'node:assert/strict';
import { weightOf, lineStarts, roughLine, roughTime } from './roughFollow.ts';

let n = 0; const ok = (name, f) => { f(); n++; };
ok('marks and spaces take no time', () => { assert.equal(weightOf('ਨਮਸਤ੍ਵੰ ਅਕਾਲੇ ॥ ੧ ॥'), weightOf('ਨਮਸਤ੍ਵੰਅਕਾਲੇ')); assert.equal(weightOf(''), 1); });
ok('starts are shares of the text', () => { const s = lineStarts(['ਕਕ', 'ਕਕ', 'ਕਕਕਕ']); assert.deepEqual(s, [0, 0.25, 0.5, 1]); });
ok('the line at a time', () => {
  const s = lineStarts(['ਕਕ', 'ਕਕ', 'ਕਕਕਕ']);
  assert.equal(roughLine(s, 0, 100), 0);
  assert.equal(roughLine(s, 24, 100), 0);
  assert.equal(roughLine(s, 25, 100), 1);
  assert.equal(roughLine(s, 70, 100), 2);
  assert.equal(roughLine(s, 100, 100), 2);
  assert.equal(roughLine(s, 500, 100), 2);
});
ok('cannot tell without a length', () => { const s = lineStarts(['ਕ']); assert.equal(roughLine(s, 5, 0), -1); assert.equal(roughLine([0], 5, 10), -1); assert.equal(roughLine(s, NaN, 10), -1); });
ok('a line\'s place in seconds', () => {
  const s = lineStarts(['ਕਕ', 'ਕਕ', 'ਕਕਕਕ']);
  assert.equal(roughTime(s, 2, 200), 100);
  assert.equal(roughTime(s, 0, 200), 0);
  assert.equal(roughTime(s, 3, 200), null);
  assert.equal(roughTime(s, 1, 0), null);
});
ok('time and line agree', () => {
  const s = lineStarts(['ਸਤਿ', 'ਨਾਮੁ ਕਰਤਾ', 'ਪੁਰਖੁ ਨਿਰਭਉ ਨਿਰਵੈਰੁ', 'ਅਕਾਲ']);
  for (let i = 0; i < 4; i++) assert.equal(roughLine(s, roughTime(s, i, 300) + 0.01, 300), i);
});
console.log(`roughFollow: ${n} ok`);
