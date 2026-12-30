// Tests for the Gurus layout in cards (src/gurus/cards.ts and GuruCards.tsx, feat_gurus_layout, off by default).
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/gurus/cards.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { toGurus } from './logic.ts';
import { GURUS_LAYOUT_FLAG, glanceFacts, heroLines, listLine, ordinalLine, rowLabel, showsLifeBars } from './cards.ts';

const require = createRequire(import.meta.url);
const gurus = toGurus(require('../data/seed/gurus.json'));
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const blank = { id: 'x', name: 'Someone', years: '', gurgaddi: '', born: '', place: '', essence: '', summary: '', teachings: '' };

test('the ten starter Gurus are there to lay out', () => {
  assert.equal(gurus.length, 10);
});
test('ordinal line: first to tenth, nothing past the tenth or for a bad index', () => {
  assert.equal(ordinalLine(0), 'The first Guru');
  assert.equal(ordinalLine(4), 'The fifth Guru');
  assert.equal(ordinalLine(9), 'The tenth Guru');
  assert.equal(ordinalLine(10), '');
  assert.equal(ordinalLine(-1), '');
  assert.equal(ordinalLine(1.5), '');
});
test('list line: years as Guru from the rows, or the years of life when the guruship is unknown', () => {
  for (const g of gurus) assert.match(listLine(g), /^Guru \d{4} – \d{4}$/, g.name);
  assert.equal(listLine({ ...blank, years: 'about 1500' }), 'about 1500');
  assert.equal(listLine(blank), '');
});
test('row label says the number, the name and the essence, with no empty parts', () => {
  const g = gurus[0];
  const label = rowLabel(g, 1);
  assert.ok(label.startsWith(`1. ${g.name}, Guru `), label);
  assert.ok(label.endsWith(g.essence), label);
  assert.equal(rowLabel(blank, 3), '3. Someone');
});
test('facts at a glance: only what the row has, in order, the founder labelled as such', () => {
  const first = glanceFacts(gurus[0], 0);
  assert.deepEqual(first.map((f) => f.key), ['born', 'place', 'guruship']);
  assert.equal(first[2].label, 'Guru (founder)');
  assert.equal(glanceFacts(gurus[1], 1)[2].label, 'Guruship');
  for (const f of first) assert.ok(f.value.trim());
  assert.deepEqual(glanceFacts(blank, 3), []);
  assert.deepEqual(glanceFacts({ ...blank, place: 'Somewhere' }, 3).map((f) => f.key), ['place']);
});
test('facts and lines are the rows\' own words: nothing is written about the Gurus here', () => {
  for (const [i, g] of gurus.entries()) {
    const f = glanceFacts(g, i);
    assert.equal(f.find((x) => x.key === 'born')?.value ?? '', g.born);
    assert.equal(f.find((x) => x.key === 'place')?.value ?? '', g.place);
    assert.deepEqual(heroLines(g, i), { overline: ordinalLine(i), years: g.years });
  }
});
test('the timeline key shows only when a row draws a life bar', () => {
  assert.equal(showsLifeBars(gurus), true);
  assert.equal(showsLifeBars([blank]), false);
  assert.equal(showsLifeBars([]), false);
});
test('the cards draw no picture and no symbol, and take colours and corners from the theme', () => {
  const src = read('./GuruCards.tsx');
  assert.doesNotMatch(src, /Khanda|IkOnkar|Ik Onkar|ੴ|<Image|GuruPortrait/);
  assert.doesNotMatch(src, /#[0-9a-fA-F]{3,8}\b/, 'no hex colour of its own');
  assert.doesNotMatch(src, /borderRadius:\s*\d/, 'every corner is a token');
});
test('both screens use it behind the switch, and keep the earlier layout when off', () => {
  for (const p of ['../../app/gurus.tsx', '../../app/guru/[id].tsx']) {
    const s = read(p);
    assert.match(s, /const cards = on\(GURUS_LAYOUT_FLAG\)/, p);
    assert.match(s, /cards \?/, p);
    assert.match(s, /<TimelineStrip /, `${p} still has the earlier layout`);
  }
  assert.equal(GURUS_LAYOUT_FLAG, 'gurus_layout');
});
test('the switch is off by default in the app and on the server, with its dashboard switch and check row', () => {
  assert.match(read('../content.tsx'), /feat_gurus_layout: 'off'/);
  const server = read('../../backend/server.js');
  assert.match(server, /key: 'feat_gurus_layout'/);
  assert.ok(!server.match(/const MVP_ON = \[([^\]]*)\]/s)[1].includes("'feat_gurus_layout'"));
  assert.match(read('../../backend/adminpreview.js'), /flag: 'feat_gurus_layout'/);
  assert.match(read('../../backend/admin.html'), /feat_gurus_layout: '/);
  assert.match(read('../../docs/FEATURE-SWITCHES.md'), /`feat_gurus_layout` \| off/);
});
test('the previous and next card ask for their words before they may stop: the first and the last Guru have one side empty', () => {
  const src = read('./GuruCards.tsx'), body = src.slice(src.indexOf('function Neighbour('));
  assert.ok(body.indexOf('useChrome()') < body.indexOf('if (!guru)'), 'every hook runs each time');
});
console.log(`gurus layout: ${n} tests ok`);
