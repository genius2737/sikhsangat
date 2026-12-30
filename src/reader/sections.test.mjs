// Tests for src/reader/sections.ts (feat_path_side_pane). Run: npm run test:path-pane
// The fixture is BaniDB's own structure for nine banis (scripts/sections/make-fixture.mjs).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SECTION_TEXT, sectionName } from './sectionStrings.ts';
import { closingNumber, buildSections, paneWorthIt, sectionAt, sectionByNumber, searchLines, gurmukhiInitials, lineIn, HEADING_MIN } from './sections.ts';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const fx = JSON.parse(read('./sections.fixture.json'));
const verses = (id) => fx[id].rows.map(([header, paragraph, ang, gurmukhi, translit]) => ({ header, paragraph, ang, gurmukhi, translit }));

// 1. Every listed bani has sections, and they match BaniDB's own structure.
const expectKind = { 31: 'heading', 2: 'paragraph', 4: 'heading', 10: 'paragraph', 21: 'heading', 23: 'heading', 90: 'heading', 34: 'paragraph', 27: 'paragraph' };
for (const id of Object.keys(fx)) {
  const v = verses(id), s = buildSections(v);
  assert.equal(s.kind, expectKind[id], `${fx[id].name} kind`);
  assert.ok(s.list.length >= 2, `${fx[id].name} has sections`);
  // sections tile the whole text, in order, with no gap
  assert.equal(s.list[0].index, s.kind === 'heading' ? s.list[0].index : 0);
  s.list.forEach((x, k) => { assert.equal(x.n, k + 1); assert.ok(x.index < x.end); if (k) assert.equal(x.index, s.list[k - 1].end); });
  assert.equal(s.list[s.list.length - 1].end, v.length);
  // every section start is what BaniDB says: a heading line, or the first line of a new paragraph
  s.list.forEach((x) => {
    if (s.kind === 'heading') assert.ok(v[x.index].header > 0, 'starts on a BaniDB heading');
    else assert.ok(x.index === 0 || v[x.index].paragraph !== v[x.index - 1].paragraph, 'starts a BaniDB paragraph');
  });
  // the section list never invents text: titles and first lines are BaniDB lines
  s.list.forEach((x) => { assert.ok(x.first >= x.index && x.first < x.end); if (x.title >= 0) assert.ok(v[x.title].gurmukhi); });
}
// heading count equals BaniDB's runs of heading lines
const runs = (v) => v.filter((x, i) => x.header > 0 && !(i > 0 && v[i - 1].header > 0)).length;
for (const id of [31, 4, 21, 23, 90]) assert.equal(buildSections(verses(id)).list.length, runs(verses(id)));

// Sukhmani Sahib: 24 ashtpadis, numbered by their own count; each starts on the heading
const suk = buildSections(verses(31)), sv = verses(31);
const ash = suk.list.filter((x) => sv[x.title].gurmukhi.includes('ਅਸਟਪਦੀ'));
assert.equal(ash.length, 24);
assert.deepEqual(ash.map((x) => x.own), Array.from({ length: 24 }, (_, i) => i + 1));
assert.equal(sv[ash[0].first].gurmukhi, 'ਸਿਮਰਉ ਸਿਮਰਿ ਸਿਮਰਿ ਸੁਖੁ ਪਾਵਉ ॥');
// Heading with a number in it ("ਮਃ ੧ ॥") gets no own count
const asa = buildSections(verses(90));
assert.ok(asa.list.every((x) => !/[੦-੯]/.test(verses(90)[x.title].gurmukhi) || x.own === 0));

// 2. Where am I / jump
assert.equal(sectionAt(suk.list, 0), 0);
assert.equal(sectionAt(suk.list, ash[4].index), suk.list.indexOf(ash[4]));
assert.equal(sectionAt(suk.list, ash[4].end - 1), suk.list.indexOf(ash[4]));
assert.equal(sectionAt([], 3), -1);
assert.equal(sectionByNumber(suk.list, '5').n, 5);
for (const bad of ['0', '-1', '1.5', 'x', '', '9999']) assert.equal(sectionByNumber(suk.list, bad), null);

// 3. First-letters search finds a known line, and says which section it is in.
const gi = gurmukhiInitials('ਸਿਮਰਉ ਸਿਮਰਿ ਸਿਮਰਿ ਸੁਖੁ ਪਾਵਉ ॥');
assert.equal(gi, 'ਸਸਸਸਪ');
const hits = searchLines(sv, 'ਸਸਸਸਪ');
assert.ok(hits.includes(ash[0].first));
const hit = hits.find((i) => i === ash[0].first);
assert.equal(suk.list[sectionAt(suk.list, hit)], ash[0]);
// a middle run of first letters works too ("anywhere in a line")
assert.ok(searchLines(sv, 'ਸਸਸਪ').includes(ash[0].first));
// words typed in Gurmukhi, and the Roman line's own first letters
assert.ok(searchLines(sv, 'ਸਿਮਰਉ ਸਿਮਰਿ').includes(ash[0].first));
const roman = sv[ash[0].first].translit;
assert.ok(roman);
const rl = roman.split(/\s+/).filter(Boolean).map((w) => w[0].toLowerCase()).join('');
assert.ok(searchLines(sv, rl).includes(ash[0].first));
assert.ok(searchLines(sv, roman.split(' ').slice(0, 2).join(' ')).includes(ash[0].first));
// nothing found for nonsense; one letter is too short; the result list is capped
assert.deepEqual(searchLines(sv, 'zzzzqq'), []);
assert.deepEqual(searchLines(sv, 'ਸ'), []);
assert.ok(searchLines(sv, 'ਸਸ', 20).length <= 20);
// it only looks inside the bani it is given
assert.deepEqual(searchLines(verses(23), 'ਸਿਮਰਉ ਸਿਮਰਿ ਸਿਮਰਿ'), []);

// 4. Fallbacks: pages, then blocks of lines
const pages = buildSections(Array.from({ length: 6 }, (_, i) => ({ gurmukhi: 'ਅ', ang: 1 + (i >> 1) })));
assert.equal(pages.kind, 'page'); assert.deepEqual(pages.list.map((x) => x.page), [1, 2, 3]);
const blocks = buildSections(Array.from({ length: 25 }, () => ({ gurmukhi: 'ਅ' })));
assert.equal(blocks.kind, 'lines'); assert.equal(blocks.list.length, 3);
assert.equal(buildSections(null).list.length, 0);
assert.ok(HEADING_MIN >= 2);

// Worth a pane: every fixture bani (its own headings or paragraphs); a short text (one shabad of 11 to 20 lines, or one
// shabad over two Angs) has nothing to go to; a long text with nothing but blocks of lines or pages does.
for (const id of Object.keys(fx)) assert.equal(paneWorthIt(buildSections(verses(id))), true, `${fx[id].name} keeps its pane`);
assert.equal(paneWorthIt(blocks), true, '25 lines: three blocks');
assert.equal(paneWorthIt(buildSections(Array.from({ length: 14 }, () => ({ gurmukhi: 'ਅ' })))), false, 'one shabad of 14 lines');
assert.equal(paneWorthIt(buildSections(Array.from({ length: 12 }, (_, i) => ({ gurmukhi: 'ਅ', ang: i < 6 ? 660 : 661 })))), false, 'one shabad over two Angs');
assert.equal(paneWorthIt(buildSections(Array.from({ length: 30 }, (_, i) => ({ gurmukhi: 'ਅ', ang: 660 + Math.floor(i / 10) })))), true, 'three Angs');
assert.equal(paneWorthIt(buildSections([{ gurmukhi: 'ਅ', paragraph: 1 }, { gurmukhi: 'ਅ', paragraph: 2 }])), true, 'two paragraphs of its own');
assert.equal(paneWorthIt(buildSections([])), false);
assert.match(read('../Reader.tsx'), /const hasPane = paneOn && paneWorthIt\(model\)/);

// M9: sections are called by the bani's own count, not by their place in a list.
const japji = buildSections(verses(2), 2), jv = verses(2), E = SECTION_TEXT.en;
assert.equal(japji.unit, 'pauri'); assert.equal(japji.last, 38, 'Japji Sahib has 38 pauris, not 43 sections');
const p25 = sectionByNumber(japji, '25');
assert.equal(closingNumber(jv[p25.end - 1].gurmukhi), 25, 'Join at pauri 25 opens pauri 25');
assert.equal(sectionName(E, japji, p25), 'Pauri 25');
for (const s of japji.list) if (s.unit === 'pauri') assert.equal(closingNumber(jv[s.end - 1].gurmukhi), s.num);
assert.equal(jv[sectionByNumber(japji, '1').first].gurmukhi, 'ਸੋਚੈ ਸੋਚਿ ਨ ਹੋਵਈ ਜੇ ਸੋਚੀ ਲਖ ਵਾਰ ॥');
assert.equal(sectionName(E, japji, japji.list[0]), 'Opening');
assert.equal(sectionName(E, japji, japji.list.at(-1)), 'Salok', 'BaniDB\'s own heading over the last one');
for (const bad of ['0', '39', '43', 'x']) assert.equal(sectionByNumber(japji, bad), null);
const anand = buildSections(verses(10), 10);
assert.equal(anand.last, 40); assert.equal(anand.list.length, 40, 'the heading lines stand with the first pauri');
assert.equal(suk.unit, 'ashtpadi'); assert.equal(suk.last, 24);
assert.equal(sectionByNumber(suk, '5'), ash[4]); assert.equal(sectionName(E, suk, ash[4]), 'Ashtpadi 5');
assert.equal(sectionName(E, suk, suk.list[0]), 'Salok 1');
assert.equal(asa.unit, 'pauri'); assert.equal(asa.last, 24);
const sidh = buildSections(verses(34), 34);
assert.equal(sidh.unit, 'verse'); assert.equal(sidh.last, 73); assert.equal(sectionName(E, sidh, sectionByNumber(sidh, '7')), 'No. 7', 'the text has a number and no word for it: only the number');
const rehras = buildSections(verses(21), 21);
assert.equal(sectionName(E, rehras, rehras.list[2]), 'Section 3', 'no count of its own: by place');
assert.equal(closingNumber('ਅ ॥੧॥ ਰਹਾਉ ॥'), 0);

// Script choice shows BaniDB's text unchanged; Gurmukhi where the script has none.
const one = { gurmukhi: 'ਅ', translit: 'a', hindiTranslit: '', english: 'A' };
assert.equal(lineIn(one, 'roman'), 'a'); assert.equal(lineIn(one, 'devanagari'), 'ਅ'); assert.equal(lineIn(one, 'english'), 'A');

// Sidh Gosht opens in the Granths and Banis reader (src/sources/api.ts), which keeps its own copy of a bani: BaniDB's paragraph
// numbers must come through it, or the pane has nothing of the bani's own to go to and "Go to" 28 opens another part.
await import('../../scripts/test-mocks/register.mjs');
globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => ({ baniInfo: { source: { sourceId: 'G' }, unicode: fx[34].name },
  verses: fx[34].rows.map(([header, paragraph, ang, gurmukhi], i) => ({ header, paragraph, existsSGPC: 1, existsMedium: 1, existsTaksal: 1, existsBuddhaDal: 1, verse: { verseId: i + 1, pageNo: ang, verse: { unicode: gurmukhi } } })) }) });
const { getBani, baniText } = await import('../sources/api.ts');
const opened = baniText((await getBani(34)).items, 's'), pane = buildSections(opened, 34);
assert.equal(opened.length, fx[34].rows.length); assert.equal(pane.last, 73);
assert.equal(closingNumber(opened[sectionByNumber(pane, '28').end - 1].gurmukhi), 28, 'Go to 28 opens 28 in the Granths reader too');

// 5. Wiring: on by default (20 Dec 2026), in the admin list, and the reader reads it.
assert.match(read('../content.tsx'), /feat_path_side_pane: 'on'/);
assert.match(read('./placeStore.ts'), /getItem\(key\('bani:' \+ old\[1\]\)\)/, 'a place kept under the old key of the bani page is still found');
assert.match(read('../../backend/server.js'), /key: 'feat_path_side_pane'/);
assert.match(read('../Reader.tsx'), /on\('path_side_pane'\)/);
assert.match(read('../api/banidb.ts'), /header/);
// The letters have one name in the app: the chooser on the page (src/reading/text.ts) and this pane say the same.
const { READING_TEXT } = await import('../reading/text.ts');
for (const l of ['en', 'pa', 'hi']) { assert.equal(SECTION_TEXT[l].scripts.devanagari, READING_TEXT.devanagari[l]); assert.equal(SECTION_TEXT[l].scripts.roman, READING_TEXT.roman[l]); }
// A line in Hindi letters is drawn in the Hindi font even when it begins with ੴ, and that sign alone in the Gurmukhi font (boxes before).
assert.match(read('./SectionsPane.tsx'), /script === 'devanagari' \? \{ fontFamily: fonts\.devanagari \}[^\n]*\{hindiLine\(s\)\}/);
assert.match(read('../Reader.tsx'), /const script = [^\n]*\n[^\n]*\{hindiLine\(words\)\}/);
assert.match(read('./hindi.tsx'), /s\.split\('ੴ'\)[^\n]*fontFamily: fonts\.gurmukhi \}\}>ੴ</);
console.log('path side pane: ok');
