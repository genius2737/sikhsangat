import test from 'node:test';
import assert from 'node:assert/strict';
import { firstLine, amritvelaOrder, gurpurabOnly } from './today.ts';

test('first line skips headings and empty lines', () => {
  assert.equal(firstLine([{ gurmukhi: 'x', heading: true }, { gurmukhi: ' ', heading: false }, { gurmukhi: ' ab ', heading: false }]), 'ab');
  assert.equal(firstLine([]), null);
});
test('Amritvela order is the morning banis in list order', () => {
  const l = [{ id: 1, when: 'Morning' }, { id: 2, when: 'Evening' }, { id: 3, when: 'Morning' }];
  assert.deepEqual(amritvelaOrder(l).map((b) => b.id), [1, 3]);
});
test('only checked Gurpurabs', () => {
  const e = [{ category: 'Gurpurab', checked: true }, { category: 'Gurpurab', checked: false }, { category: 'Sangrand', checked: true }];
  assert.equal(gurpurabOnly(e).length, 1);
});
test('Home names an earlier Hukamnama day by its date, never as today\'s', async () => {
  const { readFileSync } = await import('node:fs');
  const s = readFileSync(new URL('./TodayBlock.tsx', import.meta.url), 'utf8');
  assert.match(s, /isStale\(line\.date\) \? ct\('Hukamnama of \{date\}'/);
  assert.match(s, /date: c\.day\.date/);
  assert.doesNotMatch(s, /\{ct\("Today's Hukamnama"\)\}\{typeof line/, 'the row title comes from hukamTitle');
  const { chromeText } = await import('../chrome/strings.ts');
  assert.equal(chromeText('pa', 'Hukamnama of {date}', { date: 'X' }), 'X ਦਾ ਹੁਕਮਨਾਮਾ');
  assert.equal(chromeText('en', 'Hukamnama of {date}', { date: 'X' }), 'Hukamnama of X');
});
