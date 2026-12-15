// Tests for src/gurus/logic.ts. Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/gurus/logic.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TIMELINE, labelRows, guruship, gurushipLabel, lifeYears, nameKey, neighbours, paragraphs, relatedTo, teachingsList, toFraction, toGurus } from './logic.ts';

const read = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));
const list = toGurus(read('gurus'));
const sakhis = read('sakhis');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('seed has ten Gurus with every field', () => {
  assert.equal(list.length, 10);
  assert.ok(list.every((g) => g.name && g.years && g.gurgaddi && g.born && g.place && g.essence && g.summary && g.teachings));
});
test('guruships run back to back from 1469 to 1708', () => {
  const spans = list.map(guruship);
  assert.ok(spans.every(Boolean));
  assert.equal(spans[0].start, TIMELINE.start);
  assert.equal(spans[9].end, TIMELINE.end);
  for (let i = 1; i < 10; i++) assert.equal(spans[i].start, spans[i - 1].end, list[i].name);
});
test('each Guru lived through their own guruship', () => {
  for (const g of list) { const { born, died } = lifeYears(g); const p = guruship(g); assert.ok(born <= p.start && p.end === died, g.name); }
});
test('guruship label', () => {
  assert.equal(gurushipLabel(list[0]), '1469 – 1539 (about 70 years)');
  assert.equal(gurushipLabel(list[7]), '1661 – 1664 (about 3 years)');
  assert.equal(gurushipLabel({ ...list[0], years: '', gurgaddi: 'Founder' }), 'Founder');
});
test('fractions are clamped', () => {
  assert.equal(toFraction(1469), 0); assert.equal(toFraction(1708), 1); assert.equal(toFraction(1300), 0); assert.equal(toFraction(9999), 1);
});
test('admin rows are cleaned', () => {
  const out = toGurus([{ id: 'a', name: ' N ' }, { id: 'a', name: 'dup' }, { name: 'no id' }, null]);
  assert.equal(out.length, 1); assert.equal(out[0].name, 'N'); assert.equal(out[0].summary, '');
  assert.deepEqual(toGurus(undefined), []);
});
test('teachings and paragraphs', () => {
  assert.deepEqual(teachingsList('- One\n\n2. Two\n• Three \n'), ['One', 'Two', 'Three']);
  assert.deepEqual(paragraphs('a\nb\n\n c '), ['a b', 'c']);
});
test('related sakhis match by name, ignoring honorifics', () => {
  assert.equal(nameKey('Sri Guru Nanak Dev Ji'), 'guru nanak');
  assert.equal(relatedTo(list[0], sakhis).length, sakhis.filter((s) => s.guru === 'Guru Nanak Dev Ji').length);
  assert.ok(relatedTo(list[0], [{ guru: 'guru nanak' }]).length === 1);
  assert.equal(relatedTo(list[6], [{ guru: 'Guru Har Krishan Sahib Ji' }]).length, 0);
});
test('neighbours', () => {
  assert.equal(neighbours(list, 'g1').prev, null); assert.equal(neighbours(list, 'g1').next.id, 'g2');
  assert.equal(neighbours(list, 'g10').next, null); assert.deepEqual(neighbours(list, 'x'), { prev: null, next: null });
});
console.log(`${n} tests passed`);

test('timeline numbers that would touch drop to another row', () => {
  assert.deepEqual(labelRows([10, 40, 80]), [0, 0, 0]);
  assert.deepEqual(labelRows([10, 15, 22, 100]), [0, 1, 2, 0]);
  assert.deepEqual(labelRows([10, 12, 14]), [0, 1, 2]);
});
