// Tests for src/gurus/logic.ts. Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/gurus/logic.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dateInYear, linkedDay, nextOccurrence, toEvents } from '../calendar/logic.ts';
import { toHistoric } from '../review/logic.ts';
import { TIMELINE, eventGuru, guruDays, guruKey, guruNumber, gurdwarasOf, isoDay, labelBox, labelLayout, namesIn, guruship, gurushipLabel, lifeYears, nameKey, neighbours, paragraphs, relatedTo, teachingsList, toFraction, toGurus } from './logic.ts';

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
test('each Guru keeps his own number while another is hidden or moved in the dashboard', () => {
  const without = list.filter((g) => g.id !== 'g2');
  assert.deepEqual(without.map((g) => guruNumber(g, without)), [1, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual([...list].reverse().map((g) => guruNumber(g, list)), [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
  assert.equal(guruNumber({ id: 'added' }, [{ id: 'g1' }, { id: 'added' }]), 2, 'a row added in the dashboard: its place');
});
test('neighbours', () => {
  assert.equal(neighbours(list, 'g1').prev, null); assert.equal(neighbours(list, 'g1').next.id, 'g2');
  assert.equal(neighbours(list, 'g10').next, null); assert.deepEqual(neighbours(list, 'x'), { prev: null, next: null });
});
test('timeline numbers that would touch drop to another row, inside the strip', () => {
  assert.deepEqual(labelLayout([30, 60, 100], 200).map((s) => s.row), [0, 0, 0]);
  assert.deepEqual(labelLayout([30, 35, 42, 120], 200).map((s) => s.row), [0, 1, 2, 0]);
  const edge = labelLayout([0, 200], 200);
  assert.equal(edge[0].left, 0, 'the first number is not cut off at the left');
  assert.equal(edge[1].left, 178, 'the last number is not cut off at the right');
});
// The ten Gurus' own bands (seed data): every number shows, at phone and tablet widths and with large text.
const seedGurus = list;
test('every Guru number on the timeline shows, none touching another, with large text too', () => {
  const bands = seedGurus.map((g) => guruship(g)).filter(Boolean);
  assert.equal(bands.length, 10);
  for (const width of [280, 320, 360, 414, 640]) {
    for (const scale of [1, 1.3, 2]) {
      const { box, rowH } = labelBox(scale);
      assert.ok(rowH > 18 * scale, 'rows a full line apart');
      const centres = bands.map((p) => (toFraction(p.start) + toFraction(p.end)) * width / 2);
      const spots = labelLayout(centres, width, box);
      assert.equal(spots.length, 10);
      spots.forEach((s, i) => {
        assert.ok(s.left >= 0 && s.left + box <= width, `${width}px x${scale}: Guru ${i + 1} inside the strip`);
        for (let j = 0; j < i; j++) {
          const o = spots[j];
          if (o.row === s.row) assert.ok(s.left >= o.left + box, `${width}px x${scale}: Guru ${j + 1} and ${i + 1} do not overlap`);
        }
      });
      // Guru 4, 8 and 9 (the ones the review could not see) each have their own place.
      for (const i of [3, 7, 8]) assert.ok(spots.filter((o) => o.row === spots[i].row && Math.abs(o.left - spots[i].left) < box).length === 1, `${width}px x${scale}: Guru ${i + 1}`);
    }
  }
});
test('number box grows with the text size, never below the base', () => {
  assert.deepEqual(labelBox(1), { box: 22, rowH: 20 });
  assert.deepEqual(labelBox(0.85), { box: 22, rowH: 20 });
  assert.deepEqual(labelBox(NaN), { box: 22, rowH: 20 });
  assert.deepEqual(labelBox(2), { box: 44, rowH: 38 });
});
// ---------- Gurpurabs and historical Gurdwaras on a Guru's page ----------
const events = toEvents(read('events'));
const places = toHistoric(read('historic_gurdwaras'));
const lastOf = (e) => (e.year === null ? null : dateInYear(e, e.year));
const days = (g, now) => guruDays(g, events, now, nextOccurrence, lastOf);
const byId = (id) => list.find((g) => g.id === id);

test('event titles split into kind and Guru; titles with no Guru name are not Gurpurabs', () => {
  assert.deepEqual(eventGuru('Prakash Purab: Guru Arjan Dev Ji'), { kind: 'Prakash Purab', name: 'Guru Arjan Dev Ji' });
  assert.equal(eventGuru('Hola Mohalla'), null);
  assert.equal(eventGuru(': Guru Nanak Dev Ji'), null);
  assert.equal(eventGuru('Prakash Purab:'), null);
});
test('every Guru gets their own days from the calendar seed, one per kind, and nobody else\'s', () => {
  const now = new Date(2026, 11, 21);
  for (const g of list) {
    const d = days(g, now);
    assert.ok(d.length >= (g.id === 'g1' ? 2 : 3), `${g.name} has ${d.length}`); // the founder has no Gurgaddi day
    const kinds = d.map((x) => x.kind);
    assert.equal(new Set(kinds).size, kinds.length, `one row per kind for ${g.name}`);
    for (const x of d) assert.ok(x.event.title.endsWith(g.name), `${x.event.title} on ${g.name}'s page`);
    assert.ok(kinds.includes('Prakash Purab'), `${g.name}: Prakash Purab`);
    assert.ok(kinds.includes('Jyoti Jot') !== kinds.includes('Shaheedi'), `${g.name}: Jyoti Jot or Shaheedi, as the calendar has it`);
  }
  assert.ok(days(byId('g5'), now).some((x) => x.kind === 'Shaheedi'), 'Guru Arjan Dev Ji: Shaheedi');
  assert.ok(days(byId('g9'), now).some((x) => x.kind === 'Shaheedi'), 'Guru Tegh Bahadur Sahib Ji: Shaheedi');
  assert.ok(!days(byId('g1'), now).some((x) => /Granth/.test(x.event.title)), 'Guru Granth Sahib Ji days are not Guru Nanak Dev Ji\'s');
  // Maghi names Guru Gobind Singh Ji only in its note, not after the colon, so it is not one of his Gurpurabs
  assert.ok(!days(byId('g10'), now).some((x) => /Maghi/.test(x.event.title)));
});
test('each kind shows its next date (the 2027 one once the 2026 one has passed), soonest first', () => {
  const now = new Date(2026, 11, 21);
  const g1 = days(byId('g1'), now);
  const prakash = g1.find((x) => x.kind === 'Prakash Purab');
  assert.equal(prakash.event.id, 'c27-g1-prakash');
  assert.equal(isoDay(prakash.date), '2027-11-14');
  assert.equal(prakash.past, false);
  assert.equal(prakash.event.checked, true, 'checked mark comes from the calendar row');
  const jot = g1.find((x) => x.kind === 'Jyoti Jot');
  assert.equal(jot.event.needsReview, true, 'needs-review mark comes from the calendar row');
  for (let i = 1; i < g1.length; i++) assert.ok(g1[i - 1].date <= g1[i].date);
  const g10 = days(byId('g10'), new Date(2026, 0, 1));
  assert.equal(g10[0].kind, 'Prakash Purab');
  assert.equal(isoDay(g10[0].date), '2026-01-05');
});
test('after the last date in the calendar, each kind shows its latest date marked past', () => {
  const later = days(byId('g5'), new Date(2028, 5, 1));
  assert.ok(later.length >= 3 && later.every((x) => x.past && x.event.year === 2027));
  const yearly = guruDays(byId('g1'), [{ id: 'y', title: 'Prakash Purab: Guru Nanak Dev Ji', month: 11, day: 5, year: null }], new Date(2030, 0, 1), nextOccurrence, lastOf);
  assert.equal(yearly.length, 1); assert.equal(yearly[0].past, false); assert.equal(isoDay(yearly[0].date), '2030-11-05');
});
test('a day on the Guru page opens the same day in the Calendar', () => {
  const now = new Date(2026, 11, 21);
  for (const g of list) for (const x of days(g, now)) {
    const d = linkedDay(isoDay(x.date));
    assert.deepEqual(d, { year: x.date.getFullYear(), month: x.date.getMonth() + 1, day: x.date.getDate() });
    assert.ok(events.some((e) => e.id === x.event.id && e.month === d.month && e.day === d.day && (e.year === null || e.year === d.year)), x.event.id);
  }
  assert.equal(linkedDay('2027-02-30'), null);
  assert.equal(linkedDay('11-24'), null, 'a yearly date names no year to open');
  assert.equal(linkedDay(undefined), null);
});
test('historical Gurdwaras: listed under every Guru their Guru field names, and only there', () => {
  assert.deepEqual(namesIn('Guru Ram Das Ji and Guru Arjan Dev Ji'), ['Guru Ram Das Ji', 'Guru Arjan Dev Ji']);
  assert.deepEqual(namesIn('A, B & C'), ['A', 'B', 'C']);
  const harmandir = places.find((p) => p.id === 'hg-harmandir');
  assert.ok(gurdwarasOf(byId('g4'), places).includes(harmandir));
  assert.ok(gurdwarasOf(byId('g5'), places).includes(harmandir));
  assert.ok(!gurdwarasOf(byId('g6'), places).includes(harmandir));
  assert.equal(gurdwarasOf(byId('g1'), places).length, places.filter((p) => p.guru === 'Guru Nanak Dev Ji').length);
  for (const g of list) for (const p of gurdwarasOf(g, places)) assert.ok(p.guru.includes(g.name), `${p.name} on ${g.name}'s page`);
  // Places named after the Sahibzade or the Chali Mukte are not put on a Guru's page
  const others = places.filter((p) => !list.some((g) => gurdwarasOf(g, places).includes(p)));
  assert.ok(others.length >= 3 && others.every((p) => !/^Guru /.test(p.guru)), others.map((p) => p.guru).join('; '));
});
test('Har Rai, Har Krishan and Hargobind never take each other\'s days or places; rows naming two Gurus go to nobody', () => {
  const now = new Date(2026, 11, 21);
  const row = (id, title) => ({ id, title, month: 6, day: 1, year: null });
  const live = [
    row('a', 'Gurgaddi: Guru Har Rai Sahib Ji (from Guru Hargobind Sahib Ji)'),
    row('b', 'Jyoti Jot: Guru Harkrishan Ji'),
    row('c', 'Prakash Purab: Guru Har Gobind Sahib'),
    row('d', 'Gurgaddi: Guru Har Krishan Sahib Ji and Guru Tegh Bahadur Sahib Ji'),
    row('e', 'Gurgaddi: Guru Har Rai Sahib Ji, Guru Hargobind Sahib Ji'),
    row('f', 'Shaheedi: Guru Har'),
  ];
  const ids = (gid) => guruDays(byId(gid), live, now, nextOccurrence, lastOf).map((x) => x.event.id);
  assert.deepEqual(ids('g7'), ['a'], 'Guru Har Rai: only the row naming him alone');
  assert.deepEqual(ids('g8'), ['b'], 'Guru Har Krishan: "Harkrishan" is his');
  assert.deepEqual(ids('g6'), ['c'], 'Guru Hargobind: "Har Gobind" is his');
  assert.deepEqual(ids('g9'), [], 'a Gurgaddi row naming two Gurus is not put on either page');
  const keys = list.map((g) => guruKey(g.name));
  assert.equal(new Set(keys).size, 10, keys.join(' '));
  assert.ok(keys.every(Boolean));
  assert.equal(guruKey('Guru Ram Das Ji and Guru Arjan Dev Ji'), '');
  const two = [{ id: 'p', guru: 'Guru Hargobind Sahib Ji and Guru Har Rai Sahib Ji' }, { id: 'q', guru: 'Guru Har Rai Sahib Ji (with Guru Hargobind Sahib Ji)' }];
  assert.deepEqual(gurdwarasOf(byId('g6'), two).map((p) => p.id), ['p']);
  assert.deepEqual(gurdwarasOf(byId('g7'), two).map((p) => p.id), ['p', 'q']);
  assert.deepEqual(gurdwarasOf(byId('g8'), two), []);
});
test('the historical Gurdwaras page opens the place a Guru page asked for, even with old words in its search box', () => {
  // Read as git stores it (LF): a Windows checkout (core.autocrlf) has CRLF, which the \n in the pattern below would never match.
  const src = readFileSync(new URL('../../app/historic-gurdwaras.tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.match(src, /useState<string \| null>\(typeof openId === 'string' && openId \? openId : null\)/, 'opens with that place shown');
  assert.match(src, /if \(openId && scoped\.active && !scoped\.shown\.some\(\(g\) => g\.id === openId\)\) scoped\.setQuery\(''\);\n  \}, \[openId\]\)/, 'clears a remembered search that hides it, once');
  const guru = readFileSync(new URL('../../app/guru/[id].tsx', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.match(guru, /pathname: '\/historic-gurdwaras', params: \{ open: p\.id \}/);
  assert.match(guru, /pathname: '\/calendar', params: \{ date: isoDay\(d\.date\) \}/);
  assert.match(guru, /useFocusEffect\(useCallback\(\(\) => \{ setSeen/, 'dates are worked out again when the page comes back into view');
});
// 24 December 2026: "Banis are still missing" and M43.
{
  const B = await import('./banis.ts');
  const S = await import('../search/logic.ts');
  const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
  const rows = json('../search/banis.json').banis, seedGurus = json('../data/seed/gurus.json');
  const of = (i, over = {}) => B.banisOf(i + 1, over.summary ?? seedGurus[i].summary, rows, S.baniTitleOf, (id) => S.BANI_NAMES[id] ?? []).map((b) => b.id);
  assert.deepEqual(of(0), [2, 48, 106]);
  assert.deepEqual(of(2), [10, 44, 51, 91, 99, 102]);
  assert.deepEqual(of(3), [11, 86, 88, 93, 94, 95, 98, 105, 107]);
  assert.deepEqual(of(4), [17, 27, 31, 45, 49, 79, 80, 89, 92, 100, 103]);
  assert.deepEqual(of(8), [30]);
  assert.deepEqual(of(9), [5], 'Shabad Hazare Patshahi 10: its own heading');
  for (const i of [1, 5, 6, 7]) assert.deepEqual(of(i), [], 'no bani is made up for a Guru the data names none for');
  const all = seedGurus.flatMap((_, i) => of(i));
  assert.equal(new Set(all).size, all.length, 'no bani stands on two pages');
  for (const id of [81, 82, 83, 84, 85]) assert.ok(!all.includes(id), 'the Savaiye in praise of a Guru are not listed as his');
  assert.deepEqual(of(2, { summary: '' }), [44, 51, 91, 99, 102], 'the owner\'s text decides what it names');
  assert.deepEqual(of(2, { summary: 'He loved to hear Sukhmani Sahib.' }), [44, 51, 91, 99, 102], 'a bani only mentioned is not listed');
  assert.equal(json('../../scripts/samples/banis-2.json').baniInfo.writer.english, 'Guru Nanak Dev Ji', 'Japji Sahib: the writer BaniDB gives');
  const page = readFileSync(new URL('../../app/guru/[id].tsx', import.meta.url), 'utf8');
  assert.match(page, /title: g \? \(on\('header_i18n'\) \? ct\(g\.name\) : g\.name\) : /, 'the Guru\'s name is the title of the page');
  assert.match(readFileSync(new URL('../../app/gurus.tsx', import.meta.url), 'utf8'), /title: ct\('The Ten Gurus'\)/);
  assert.doesNotMatch(readFileSync(new URL('./GuruPortrait.tsx', import.meta.url), 'utf8'), /<Khanda|<Text|<Image/, 'no symbol and no sentence in place of a picture');
  console.log('ok  : banis of each Guru, the page titles, no Khanda');
}
console.log(`${n} tests passed`);
