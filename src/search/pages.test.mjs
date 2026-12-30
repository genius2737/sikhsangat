// H35 and M55 (24 December 2026): every tile of More is found by an everyday word in the three scripts; pages, people
// and days come before verses; a calendar day and a baby name open themselves, not the whole list.
// Run: node src/search/pages.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from './logic.ts';
import { leadSections } from './sectionOrder.ts';
import { MORE_ROUTES } from '../more/sections.ts';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const json = (rel) => JSON.parse(read(rel));
const seed = (f) => json(`../data/seed/${f}.json`);
const NOW = new Date(2026, 11, 24, 10);
const idx = L.buildIndex([
  ...L.destinationItems(() => true, true), ...L.baniItems(json('./banis.json').banis), ...L.sakhiItems(seed('sakhis')), ...L.guruItems(seed('gurus')),
  ...L.nameItems(seed('names')), ...L.eventItems(seed('events'), NOW), ...L.personItems(seed('personalities')),
]);
// A verse that BaniDB's word search could bring back with a high score.
const verse = { item: { id: 'line:1', kind: 'line', title: 'A verse', gurmukhi: 'ਅ', names: ['a verse'], target: null, source: 'G' }, score: 0.96 };
const run = (q) => L.arrange([...L.searchIndex(idx, q), verse], q);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('every tile of More is a page Search knows, with common words in the three scripts', () => {
  const by = new Map(L.DESTINATIONS.map((d) => [d.href, d]));
  for (const r of MORE_ROUTES) {
    const d = by.get(r);
    assert.ok(d, `${r} is in Search`);
    const words = [d.label.en, d.label.pa, d.label.hi, ...d.words];
    assert.ok(d.words.length >= 2, `${r} has common words`);
    assert.ok(d.words.some((w) => /[a-z]/i.test(w)), `${r}: an English or roman word`);
    assert.ok(words.some((w) => /[\u0A00-\u0A7F]/.test(w)) && words.some((w) => /[\u0900-\u097F]/.test(w)), `${r}: Gurmukhi and Hindi`);
  }
  assert.equal(new Set(L.DESTINATIONS.map((d) => d.id)).size, L.DESTINATIONS.length, 'ids are used once');
});
test('a tile found by its own label in each language is the first row', () => {
  for (const d of L.DESTINATIONS) for (const lang of L.LANGS) {
    const top = run(d.label[lang]).groups[0]?.hits[0]?.item;
    assert.equal(top?.kind, 'go', `${d.id} ${lang}: ${top?.id}`);
  }
});
test("one Hukamnama page, one row: it answers to the names of both pages it was; Today's Hukamnama alone still has its row", () => {
  const ids = (on, server = true) => L.destinationItems(on, server).filter((x) => /hukamnama/.test(x.id)).map((x) => x.id);
  assert.deepEqual(ids(() => true), ['go:hukamnama']);
  assert.deepEqual(ids((f) => f !== 'hukamnama'), ['go:dailyhukamnama']);
  for (const q of ["Today's Hukamnama", 'ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ', 'आज का हुकमनामा', 'hukamnama audio', 'darbar sahib hukamnama']) assert.equal(run(q).groups[0].hits[0].item.id, 'go:hukamnama', q);
  for (const [q, id] of [['Status cards', 'go:statuscards'], ['The Gurus', 'go:gurus'], ['Vyakhya', 'go:vyakhya']]) assert.equal(run(q).groups[0].hits[0].item.id, id, `${q}: found though its tile is joined`);
});
test('the privacy policy, Speak Punjabi, My Gurdwaras and everyday words for Settings and Learn are found (30 Dec 2026)', () => {
  const want = { privacy: 'go:privacy', 'ਪਰਦੇਦਾਰੀ': 'go:privacy', 'गोपनीयता': 'go:privacy', speak: 'go:speak', 'ਪੰਜਾਬੀ ਬੋਲੋ': 'go:speak', 'my gurdwaras': 'go:mygurdwaras', theme: 'go:display', kids: 'go:learn' };
  for (const [q, id] of Object.entries(want)) assert.equal(run(q).jump?.item.id, id, q);
});
test('the everyday words of the critique open the right page', () => {
  const want = { alarm: 'go:alarm', 'ਅਲਾਰਮ': 'go:alarm', 'अलार्म': 'go:alarm', keyboard: 'go:keyboard', 'ਕੀਬੋਰਡ': 'go:keyboard', 'कीबोर्ड': 'go:keyboard',
    jobs: 'go:kirat', 'नौकरी': 'go:kirat', news: 'go:news', 'ਖ਼ਬਰਾਂ': 'go:news', katha: 'go:katha', kirtan: 'go:kirtanlibrary', karaoke: 'go:singkirtan', 'dark mode': 'go:display', reminders: 'go:reminders',
    history: 'go:history', 'paath audio': 'go:paath', 'nitnem and paths': 'go:nitnempaths', 'ਨਿਤਨੇਮ ਅਤੇ ਪਾਠ': 'go:nitnempaths', library: 'go:library', 'ਇਤਿਹਾਸ': 'go:history', video: 'go:videos', seva: 'go:seva' };
  for (const [q, id] of Object.entries(want)) assert.equal(run(q).jump?.item.id, id, q);
  assert.notEqual(run('keyboard').groups[0].hits[0].item.id, 'go:harmonium');
});
test('days, people and pages come before verses', () => {
  const first = (q) => run(q).groups[0].hits[0].item;
  for (const q of ['vaisakhi', 'baisakhi', 'ਵਿਸਾਖੀ', 'ਵੈਸਾਖੀ', 'वैसाखी', 'बैसाखी']) {
    assert.equal(first(q).kind, 'event', q);
    assert.equal(first(q).detail, '2027-04-14', `${q}: the coming one, not April 2026`);
  }
  assert.equal(first('nanak').id, 'guru:g1');
  assert.equal(first('ਨਾਨਕ').id === 'guru:g1' || first('ਨਾਨਕ').kind === 'event', true, 'in Gurmukhi a day or the Guru, not a verse');
  assert.equal(first('banda singh').kind, 'person');
  const kinds = run('nanak').groups.map((g) => g.kind);
  assert.ok(kinds.indexOf('guru') < kinds.indexOf('line') && kinds.indexOf('event') < kinds.indexOf('line'));
  assert.equal(run('japji').groups[0].hits[0].item.id, 'bani:2', 'a bani named is still first');
});
test('the sections of the Search screen follow the same order', () => {
  const sec = (id, hits) => ({ scope: { id }, hits });
  const of = (q, kinds) => L.searchIndex(idx, q).filter((h) => kinds.includes(h.item.kind));
  const order = (q) => leadSections([sec('banis', of(q, ['bani'])), sec('granths', [verse]), sec('kirtan', []), sec('sakhis', of(q, ['sakhi'])), sec('gurus', of(q, ['guru'])),
    sec('calendar', of(q, ['event'])), sec('other', of(q, ['go', 'person']))], q).map((s) => s.scope.id);
  assert.equal(order('vaisakhi')[0], 'calendar');
  assert.equal(order('nanak')[0], 'gurus');
  assert.equal(order('alarm')[0], 'other');
  assert.equal(order('japji')[0], 'banis');
  assert.ok(order('zzzz').indexOf('granths') < order('zzzz').indexOf('kirtan'), 'without a named page the verses lead, as before');
  assert.match(read('./SectionResults.tsx'), /scope === 'all' \? leadSections\(found, query\) : found/);
});
test('M55: a calendar day opens that day, and a baby name opens that name', () => {
  const day = L.eventItems(seed('events'), NOW).find((x) => x.id === 'event:c27-g10-prakash');
  assert.deepEqual(day.target, { pathname: '/calendar', params: { date: '2027-01-05' } });
  assert.equal(day.unsure, true, 'not confirmed: the row says so');
  assert.equal(L.eventDay('04-14', NOW), '2027-04-14');
  assert.equal(L.eventDay('12-24', NOW), '2026-12-24', 'today counts');
  assert.equal(L.eventDay('02-29', NOW), '2028-02-29');
  const name = L.nameItems(seed('names')).find((x) => x.title === 'Harpreet');
  assert.deepEqual(name.target, { pathname: '/names', params: { q: 'Harpreet', open: name.id.slice(5) } });
  const names = read('../../app/names.tsx'), cal = read('../../app/calendar.tsx');
  assert.match(names, /useState<string \| null>\(linkId \|\| null\)/);
  assert.match(cal, /if \(linkedDay\(dateParam\)\) find\.setQuery\(''\)/);
});
test('past days: left out while the same day comes again, kept when the calendar has no later one', () => {
  const rows = [{ id: 'a', date: '2026-04-14', title: 'V' }, { id: 'b', date: '2027-04-14', title: 'V' }, { id: 'c', date: '2026-01-01', title: 'Only once' }];
  assert.deepEqual(L.eventItems(rows, NOW).map((x) => x.id), ['event:b', 'event:c']);
});
console.log(`${n} page search tests passed`);
