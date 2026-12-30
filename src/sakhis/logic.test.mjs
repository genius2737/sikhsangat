// Tests for src/sakhis/logic.ts. Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/sakhis/logic.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALL, favKey, filterSakhis, neighbours, paragraphs, people, shareText, stepTextSize, storyOfTheDay, toSakhis } from './logic.ts';

const seed = JSON.parse(readFileSync(new URL('../data/seed/sakhis.json', import.meta.url), 'utf8'));
const list = toSakhis(seed);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('seed loads, every story has a lesson', () => {
  assert.equal(list.length, seed.length);
  assert.ok(list.every((s) => s.lesson && s.title && s.body));
});
test('admin rows are cleaned', () => {
  const rows = [{ id: 'a', title: ' T ', body: 'B' }, { id: 'a', title: 'dup', body: 'B' }, { title: 'no id', body: 'B' }, { id: 'b', title: 'no body' }, null, 'x'];
  assert.deepEqual(toSakhis(rows), [{ id: 'a', title: 'T', guru: '', summary: '', body: 'B', lesson: '' }]);
  assert.deepEqual(toSakhis(undefined), []);
});
test('people come from the data, in order, without blanks', () => {
  const p = people(list);
  assert.equal(p[0], 'Guru Nanak Dev Ji');
  assert.equal(new Set(p).size, p.length);
  assert.deepEqual(people(toSakhis([{ id: 'x', title: 'T', body: 'B' }])), []);
});
test('search and filter', () => {
  assert.equal(filterSakhis(list, '', ALL).length, list.length);
  assert.ok(filterSakhis(list, 'LANGAR').length >= 2);
  assert.deepEqual(filterSakhis(list, 'emperor floor').map((s) => s.id), ['s9']);
  assert.ok(filterSakhis(list, '', 'Guru Nanak Dev Ji').every((s) => s.guru === 'Guru Nanak Dev Ji'));
  assert.equal(filterSakhis(list, 'langar', 'Guru Ram Das Ji').length, 0);
});
test('previous and next', () => {
  assert.deepEqual(neighbours(list, list[0].id), { prev: null, next: list[1] });
  assert.equal(neighbours(list, list.at(-1).id).next, null);
  assert.deepEqual(neighbours(list, 'missing'), { prev: null, next: null });
});
test('story of the day is stable within a day and changes the next day', () => {
  const morning = storyOfTheDay(list, new Date(2026, 9, 21, 0, 5));
  const night = storyOfTheDay(list, new Date(2026, 9, 21, 23, 55));
  const tomorrow = storyOfTheDay(list, new Date(2026, 9, 22, 0, 5));
  assert.equal(morning, night);
  assert.notEqual(morning, tomorrow);
  const seen = new Set();
  for (let d = 1; d <= list.length; d++) seen.add(storyOfTheDay(list, new Date(2026, 0, d, 12)).id);
  assert.equal(seen.size, list.length, 'every story comes round');
  assert.equal(storyOfTheDay([], new Date()), null);
});
test('paragraphs and share text', () => {
  assert.deepEqual(paragraphs('One\nline.\n\n  Two.  \n\n\n'), ['One line.', 'Two.']);
  const s = list.find((x) => x.id === 's9');
  const text = shareText(s);
  assert.ok(text.startsWith('First the Langar (Guru Amar Das Ji)\n\n'));
  assert.ok(text.includes('What it teaches: ') && text.endsWith('Shared from Sangat Saathi'));
  assert.ok(!/[<>]/.test(text));
});
test('text size steps stay in range', () => {
  assert.equal(stepTextSize(17, 1), 19);
  assert.equal(stepTextSize(15, -1), 15);
  assert.equal(stepTextSize(25, 1), 25);
  assert.equal(stepTextSize(99, -1), 15);
  assert.equal(favKey('s1'), 'sakhi:s1');
});
test('the story before and after come from the list on show, so a hidden one is never opened; the story is saved under the name on show', () => {
  const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  const all = [{ id: 'a' }, { id: 'b' }, { id: 'c' }], shown = all.filter((x) => x.id !== 'b');
  assert.equal(neighbours(shown, 'a').next.id, 'c'); assert.deepEqual(neighbours(shown, 'b'), { prev: null, next: null });
  assert.match(read('./list.ts'), /arrange\(tree, 's:sakhis', every/); assert.match(read('../gurus/list.ts'), /arrange\(tree, 's:gurus', every/);
  const story = read('../../app/sakhi/[id].tsx'), guru = read('../../app/guru/[id].tsx');
  assert.match(story, /neighbours\(list, s\.id\)/); assert.match(guru, /neighbours\(list, g\.id\)/);
  assert.match(story, /save\(\{ key: favKey\(s\.id\), title: text\.title \}\)/);
});
console.log(`${n} passed`);
