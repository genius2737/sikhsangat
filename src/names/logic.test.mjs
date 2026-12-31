// Tests for src/names/logic.ts. Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/names/logic.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  AKHAR, PAGE, akharOf, appendPage, favKey, fetchNames, filterNames, idFromFavKey, initial, namesUrl, parsePage, queryNames,
  romanKey, sections, shareShortlistText, shareText, shortlist, shortlistIds, toNames, meaningOf, NAME_AKHAR, hukamLetter, isHukamHeading,
  countText, activeFilters, nameRank, rankGroups, rowLetters,
} from './logic.ts';
import { isHeading } from '../dailyhukamnama/logic.ts';

const backend = createRequire(import.meta.url)('../../backend/names.js');
import { originIn } from './origin.ts';
const seed = JSON.parse(readFileSync(new URL('../data/seed/names.json', import.meta.url), 'utf8'));
const list = toNames(seed);
let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };

await test('seed loads: 1000+ names, unique ids and names, all fields filled', () => {
  assert.equal(list.length, seed.length);
  assert.ok(list.length >= 1000);
  assert.equal(new Set(list.map((x) => romanKey(x.name))).size, list.length);
  assert.ok(list.every((x) => x.meaning && x.gurmukhi && x.pronunciation && /[਀-੿]/.test(x.gurmukhi) && AKHAR.includes(x.letter)));
});
await test('sorted A to Z', () => {
  const names = list.map((x) => x.name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })));
});
await test('admin rows are cleaned; the first letter comes from the spelling when not stored', () => {
  const rows = [{ id: 'a', name: ' Bo ', gender: 'X' }, { id: 'a', name: 'dup' }, { name: 'no id' }, { id: 'b' }, null, 'x'];
  assert.deepEqual(toNames(rows), [{ id: 'a', name: 'Bo', meaning: '', meaningPa: '', meaningHi: '', gender: 'U', gurmukhi: '', pronunciation: '', letter: '', origin: '', review: '' }]);
  assert.deepEqual(toNames(undefined), []);
  assert.equal(toNames([{ id: 'c', name: 'Amrit', gurmukhi: 'ਅੰਮ੍ਰਿਤ' }])[0].letter, 'ਅ');
  assert.equal(toNames([{ id: 'c', name: 'Amrit', gurmukhi: 'ਅੰਮ੍ਰਿਤ', letter: 'Q' }])[0].letter, 'ਅ');
});
await test('the app and the server agree on first letters, spelling keys and query answers', () => {
  assert.deepEqual(AKHAR, backend.AKHAR);
  for (const x of seed) {
    assert.equal(akharOf(x.gurmukhi), backend.akharOf(x.gurmukhi), x.name);
    assert.equal(romanKey(x.name), backend.romanKey(x.name), x.name);
  }
  for (const o of [{}, { q: 'harjit' }, { q: 'lotus', gender: 'F' }, { letter: 'ਸ', gender: 'M' }, { q: 'ਸਿਮਰਨ' }, { q: 'ਰੌਸ਼ਨੀ' }, { q: 'प्यार', gender: 'F' }, { q: 'sikh history', offset: 10 }, { gender: 'U', offset: 100 }]) {
    const a = queryNames(list, o), b = backend.queryNames(seed, o);
    assert.equal(a.total, b.total, JSON.stringify(o));
    assert.deepEqual(a.letters, b.letters, JSON.stringify(o));
    assert.deepEqual(a.names.map((x) => x.id), b.names.map((x) => x.id), JSON.stringify(o));
  }
});
await test('the meaning and the origin are said in the language of the app; one without words there stays in English', () => {
  const g = list.find((x) => x.name === 'Gurpreet');
  assert.deepEqual(['en', 'pa', 'hi'].map((l) => meaningOf(g, l)), ['Love for the Guru', 'ਗੁਰੂ ਨਾਲ ਪਿਆਰ', 'गुरु से प्यार']);
  assert.equal(meaningOf({ meaning: 'Mine', meaningPa: '', meaningHi: '' }, 'pa'), 'Mine');
  assert.ok(shareText(g, undefined, 'hi').includes('गुरु से प्यार') && shareShortlistText([g], undefined, 'pa').includes('ਗੁਰੂ ਨਾਲ ਪਿਆਰ'));
  for (const x of list) if (x.origin) {
    assert.match(originIn(x.origin, 'pa'), /^[\u0A00-\u0A7F\s,;:()+]+$/, `${x.name}: ${x.origin}`);
    assert.match(originIn(x.origin, 'hi'), /^[\u0900-\u097F\s,;:()+]+$/, `${x.name}: ${x.origin}`);
    assert.equal(originIn(x.origin, 'en'), x.origin);
    for (const l of ['pa', 'hi']) for (const m of originIn(x.origin, l).matchAll(/(\S+) \(([^)]+)\)/g)) assert.notEqual(m[1], m[2], `${x.name}: the same word is not said twice`);
  }
  assert.equal(originIn('Gurbani words: har (God) + jeet (victory)', 'pa'), 'ਗੁਰਬਾਣੀ ਦੇ ਸ਼ਬਦ: ਹਰ (ਰੱਬ) + ਜੀਤ (ਜਿੱਤ)');
  assert.equal(originIn('Gurbani words: amrit (nectar) + jot (light)', 'hi'), 'गुरबाणी के शब्द: अमृत + जोत (रोशनी)');
  for (const o of ['From my grandmother', 'Gurbani words: har (my word)', '']) assert.equal(originIn(o, 'pa'), o);
});
await test('gender filter: boys and girls include unisex, unisex is only unisex', () => {
  const boys = filterNames(list, '', 'M'), girls = filterNames(list, '', 'F'), uni = filterNames(list, '', 'U');
  assert.ok(boys.every((x) => x.gender !== 'F') && boys.some((x) => x.gender === 'M') && boys.some((x) => x.gender === 'U'));
  assert.ok(girls.every((x) => x.gender !== 'M') && girls.some((x) => x.gender === 'F'));
  assert.ok(uni.length > 0 && uni.every((x) => x.gender === 'U'));
  assert.equal(filterNames(list, '', 'all').length, list.length);
});
await test('search matches name, meaning, Gurmukhi, origin and other roman spellings', () => {
  assert.ok(filterNames(list, 'harp').some((x) => x.name === 'Harpreet'));
  assert.ok(filterNames(list, 'LIGHT').length > 20);
  assert.ok(filterNames(list, 'ਸਿਮਰਨ').some((x) => x.name === 'Simran'));
  assert.ok(filterNames(list, 'love guru').some((x) => x.name === 'Gurpreet'));
  assert.ok(filterNames(list, 'harjit').some((x) => x.name === 'Harjeet'));
  assert.ok(filterNames(list, 'mata').some((x) => x.name === 'Gujri'));
  assert.equal(filterNames(list, 'zzzz').length, 0);
});
await test('M33: names that begin with the letters come first, then names that hold them, then meanings', () => {
  const page = queryNames(list, { q: 'gur', limit: 2000 }), names = page.names.map((x) => x.name);
  assert.equal(page.total, filterNames(list, 'gur').length, 'nothing is left out');
  assert.ok(/^gur/i.test(names[0]), names[0]);
  const begins = names.filter((x) => /^gur/i.test(x)).length;
  assert.ok(begins > 5 && names.slice(0, begins).every((x) => /^gur/i.test(x)), 'all of them, before any other');
  const ranks = page.names.map((x) => nameRank(x, 'gur'));
  assert.deepEqual(ranks, [...ranks].sort(), 'never back to an earlier part');
  assert.ok(ranks.includes(2) && names.indexOf('Amar') >= ranks.indexOf(2), 'a name found by its meaning is not first');
  const g = rankGroups(page.names, 'gur');
  assert.equal(g.flatMap((x) => x.names).length, page.total);
  assert.deepEqual(g[0].names.map((x) => x.name), [...g[0].names.map((x) => x.name)].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })), 'A to Z inside a part');
  const pages = [0, 50].flatMap((offset) => queryNames(list, { q: 'gur', offset }).names.map((x) => x.id));
  assert.deepEqual(pages, page.names.slice(0, 100).map((x) => x.id), 'the first page already holds them');
  const someone = { name: 'Harjeet', gurmukhi: 'ਹਰਜੀਤ' };
  for (const [q, want] of [['har', 0], ['ਹਰ', 0], ['हर', 0], ['harjit', 0], ['jeet', 1], ['ਜੀਤ', 1], ['victory', 2], ['', 0]]) assert.equal(nameRank(someone, q), want, q);
  for (const x of list) for (const q of ['gur', 'ਗੁਰ', 'jit', 'har love']) assert.equal(nameRank(x, q), backend.nameRank(x, q), `${x.name} ${q}`);
});
await test('M34: a letter with no names offers the letters of its own row that have some, and nothing else', () => {
  const { letters } = queryNames(list, {});
  for (const l of ['ਘ', 'ਛ', 'ਝ', 'ਠ', 'ਡ', 'ਢ', 'ਥ']) {
    assert.ok(!letters[l], `${l} has no names yet`);
    const near = rowLetters(l, letters);
    const row = AKHAR.slice(Math.floor(AKHAR.indexOf(l) / 5) * 5).slice(0, 5);
    assert.ok(near.length && near.every((x) => row.includes(x) && letters[x] && x !== l), `${l}: ${near}`);
  }
  assert.deepEqual(rowLetters('ਘ', { 'ਕ': 1, 'ਗ': 2, 'ਚ': 3 }), ['ਕ', 'ਗ']);
  assert.deepEqual(rowLetters('ਘ', {}), []);
  assert.deepEqual(rowLetters('x', letters), []);
  const screen = readFileSync(new URL('../../app/names.tsx', import.meta.url), 'utf8');
  assert.match(screen, /only a suggestion/i);
  assert.match(screen, /ask your granthi/i);
});
await test('paging and the first-letter filter', () => {
  const p1 = queryNames(list, {});
  assert.equal(p1.total, list.length);
  assert.equal(p1.names.length, PAGE);
  const p2 = queryNames(list, { offset: PAGE });
  assert.equal(p2.names[0].id, list[PAGE].id);
  const ha = queryNames(list, { letter: 'ਹ', limit: 1000 });
  assert.ok(ha.total > 20 && ha.names.every((x) => x.letter === 'ਹ'));
  assert.equal(ha.total, p1.letters['ਹ']);
  assert.ok(Object.keys(p1.letters).length >= 20);
  // A search narrows the letter counts too.
  const lotus = queryNames(list, { q: 'lotus' });
  assert.equal(Object.values(lotus.letters).reduce((a, b) => a + b, 0), lotus.total);
});
await test('server pages: address, checking and adding the next page', async () => {
  assert.equal(namesUrl('https://x.org', {}), 'https://x.org/api/names?limit=50');
  assert.equal(namesUrl('https://x.org', { q: ' har ', gender: 'F', letter: 'ਹ', offset: 50 }), 'https://x.org/api/names?q=har&gender=F&letter=%E0%A8%B9&offset=50&limit=50');
  assert.equal(namesUrl('https://x.org', { ids: ['n1', 'n5'] }), 'https://x.org/api/names?ids=n1%2Cn5');
  assert.deepEqual(parsePage(null), { total: 0, names: [], letters: {} });
  const p = parsePage({ total: 3, names: [{ id: 'b', name: 'B', gurmukhi: 'ਬ' }, { id: 'a', name: 'A' }], letters: { 'ਬ': 1, x: 2, 'ਹ': 'no' } });
  assert.equal(p.total, 3);
  assert.deepEqual(p.names.map((x) => x.id), ['a', 'b']);
  assert.deepEqual(p.letters, { 'ਬ': 1 });
  const both = appendPage(p, { total: 3, letters: {}, names: [p.names[1], { ...p.names[0], id: 'c' }] });
  assert.deepEqual(both.names.map((x) => x.id), ['a', 'b', 'c']);
  // fetchNames with a stand-in for fetch: the server's own answer, then a failure.
  const page = backend.queryNames(seed, { q: 'kaur' });
  let asked = '';
  const ok = await fetchNames('https://x.org', { q: 'kaur' }, async (url) => { asked = url; return { ok: true, status: 200, json: async () => ({ version: 1, ...page }) }; });
  assert.equal(asked, 'https://x.org/api/names?q=kaur&limit=50');
  assert.equal(ok.total, page.total);
  await assert.rejects(fetchNames('https://x.org', {}, async () => ({ ok: false, status: 500, json: async () => ({}) })));
});
await test('sections follow the A to Z order, # last', () => {
  assert.equal(initial('amrit'), 'A');
  assert.equal(initial('ਅ'), '#');
  const s = sections(toNames([{ id: '1', name: 'Bo' }, { id: '2', name: 'ਅ' }, { id: '3', name: 'Al' }, { id: '4', name: 'Ann' }]));
  assert.deepEqual(s.map((x) => [x.letter, x.names.length]), [['A', 2], ['B', 1], ['#', 1]]);
  assert.equal(sections(list).reduce((t, x) => t + x.names.length, 0), list.length);
});
await test('shortlist uses name:<id> keys, keeps order, skips others and deleted names', () => {
  assert.equal(favKey('n3'), 'name:n3');
  assert.equal(idFromFavKey('bani:2'), null);
  const favs = ['name:n5', 'bani:2', 'name:gone', 'name:n1'];
  assert.deepEqual(shortlist(list, favs).map((x) => x.id), ['n5', 'n1']);
  assert.deepEqual(shortlist(new Map(list.map((x) => [x.id, x])), favs).map((x) => x.id), ['n5', 'n1']);
  assert.deepEqual(shortlistIds(favs), ['n5', 'gone', 'n1']);
});
await test('share text is plain text', () => {
  const amrit = list.find((x) => x.id === 'n5');
  assert.equal(shareText(amrit), 'Amrit (ਅੰਮ੍ਰਿਤ): Nectar; immortal, deathless\nSay it: UM-rit\nShared from Sangat Saathi');
  const t = shareShortlistText([amrit]);
  assert.ok(t.startsWith('Our baby name shortlist\n• Amrit') && t.endsWith('Shared from Sangat Saathi'));
});
// Naam Karan (feat_names_hukam_letter). The lines are BaniDB's Hukamnama of 25 Nov 2026 (scripts/samples), built by the
// server's own code, so no Gurbani is typed here.
const H = createRequire(import.meta.url)('../../backend/dailyhukamnama.js');
const hukamSample = JSON.parse(readFileSync(new URL('../../scripts/samples/banidb-hukamnama-2026-11-25.json', import.meta.url), 'utf8'));
const hukamLines = H.fromBaniDB(hukamSample).lines.map((l) => ({ gurmukhi: l.gurmukhi, heading: isHeading(l.gurmukhi) }));
await test('Hukamnama letter: the first letter of the first Gurbani line after the raag heading', () => {
  assert.ok(hukamLines[0].heading, 'the sample opens with its raag and mahalla heading');
  const hit = hukamLetter(hukamLines);
  assert.equal(hit.line, hukamLines[1].gurmukhi.trim(), 'the line after the heading, as BaniDB gives it');
  assert.equal(hit.letter, akharOf(hukamLines[1].gurmukhi));
  assert.equal(hit.letter, 'ਅ', 'a vowel counts under its carrier (the line opens with ਐ)');
  assert.ok(NAME_AKHAR.includes(hit.letter));
});
await test('Hukamnama letter: headings, the Mool Mantar opening and empty lines are skipped; nothing found gives null', () => {
  const ik = { gurmukhi: 'ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥', heading: false }; // an older copy may not mark it; the ੴ still skips it
  const hit = hukamLetter([{ gurmukhi: '  ', heading: false }, hukamLines[0], ik, ...hukamLines.slice(1)]);
  assert.equal(hit.line, hukamLines[1].gurmukhi.trim());
  assert.equal(hukamLetter([hukamLines[0], ik]), null);
  assert.equal(hukamLetter([]), null);
  assert.equal(hukamLetter([{ gurmukhi: '123 abc', heading: false }]), null, 'no Gurmukhi letter, no answer');
});
// Real lines with BaniDB's own line types (src/reader/sections.fixture.json: 0 = Gurbani, 2 = heading).
const sectionsFx = JSON.parse(readFileSync(new URL('../reader/sections.fixture.json', import.meta.url), 'utf8'));
const fxRow = (bani, text) => sectionsFx[bani].rows.find((r) => r[3] === text)[3];
await test('Hukamnama letter: no Gurbani line of Japji, Anand Sahib, Rehras, Sohila, Barah Maha, Sukhmani or Asa di Var is taken for a heading', () => {
  // These banis are Guru Granth Sahib's; Jaap Sahib (4) and the Dasam Granth part of Rehras have their own headings.
  const wrong = [];
  for (const [id, b] of Object.entries(sectionsFx)) for (const r of b.rows) {
    if (r[0] === 0 && isHukamHeading(r[3]) && !/ਧੁਨੀ ॥$/.test(r[3])) wrong.push(`${id}: ${r[3]}`);
  }
  assert.deepEqual(wrong, [], 'a Gurbani line skipped as a heading would give the wrong letter');
  for (const l of ['ਉਤਮ ਸਲੋਕ ਸਾਧ ਕੇ ਬਚਨ ॥', 'ਸਹਜ ਗੁਫਾ ਘਰੁ ਜਾਣੈ ਸਾਚਾ ॥']) {
    const line = Object.values(sectionsFx).flatMap((b) => b.rows).find((r) => r[3] === l)[3];
    assert.equal(isHeading(line), false, 'the Hukamnama page shows it as Gurbani too (H9)');
    assert.equal(hukamLetter([{ gurmukhi: line, heading: true }]).letter, akharOf(line), `Naam Karan reads it: ${line}`);
  }
  for (const [id, b] of Object.entries(sectionsFx)) {
    if (id === '2' || id === '4' || id === '21') continue;
    for (const r of b.rows) if (r[0] === 2) assert.ok(isHukamHeading(r[3]), `${id}: heading ${r[3]}`);
  }
});
await test('Hukamnama letter: a Hukamnama that opens with a Salok (Asa di Var) gives the first letter of the Salok', () => {
  const lines = [fxRow('90', 'ਵਾਰ ਸਲੋਕਾ ਨਾਲਿ ਸਲੋਕ ਭੀ ਮਹਲੇ ਪਹਿਲੇ ਕੇ ਲਿਖੇ ਟੁੰਡੇ ਅਸ ਰਾਜੈ ਕੀ ਧੁਨੀ ॥'), fxRow('90', 'ਸਲੋਕੁ ਮਃ ੧ ॥'),
    fxRow('90', 'ਬਲਿਹਾਰੀ ਗੁਰ ਆਪਣੇ ਦਿਉਹਾੜੀ ਸਦ ਵਾਰ ॥')].map((g) => ({ gurmukhi: g, heading: isHeading(g) }));
  assert.equal(lines[0].heading, true, 'the long Var heading is marked');
  const hit = hukamLetter(lines);
  assert.equal(hit.letter, 'ਬ');
  assert.equal(hit.line, lines[2].gurmukhi);
  const m = [fxRow('90', 'ਮਹਲਾ ੨ ॥'), fxRow('90', 'ਜੇ ਸਉ ਚੰਦਾ ਉਗਵਹਿ ਸੂਰਜ ਚੜਹਿ ਹਜਾਰ ॥')].map((g) => ({ gurmukhi: g, heading: false }));
  assert.equal(hukamLetter(m).letter, 'ਜ', 'a ਮਹਲਾ heading is skipped even when not marked');
});
await test('Hukamnama letter: raag headings of Bhagat bani are skipped; a line that starts with a Bhagat\'s name is read', () => {
  // Heading shapes only (titles, not Gurbani lines to show).
  for (const h of ['ਬਿਲਾਵਲੁ ॥', 'ਆਸਾ ॥', 'ਬਸੰਤੁ ਹਿੰਡੋਲੁ ॥', 'ਸੋਰਠਿ ਰਵਿਦਾਸ ਜੀਉ ॥', 'ਰਾਗੁ ਸੋਰਠਿ ਬਾਣੀ ਭਗਤ ਕਬੀਰ ਜੀ ਕੀ ਘਰੁ ੧', 'ਧਨਾਸਰੀ ਬਾਣੀ ਭਗਤਾਂ ਕੀ ਕਬੀਰ',
    'ਗਉੜੀ ਕਬੀਰ ਜੀ ॥', 'ਸੋਰਠਿ ਮਹਲਾ ੫ ॥', 'ਸਲੋਕੁ ਮਃ ੩ ॥', 'ਪਉੜੀ ॥', 'ਅਸਟਪਦੀ ॥', 'ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥']) assert.ok(isHukamHeading(h), h);
  // Real Gurbani lines that open with a name, a raag-like word or ਨਾਨਕ stay Gurbani.
  for (const l of [fxRow('2', 'ਨਾਨਕ ਭਗਤਾ ਸਦਾ ਵਿਗਾਸੁ ॥'), fxRow('27', 'ਨਾਨਕ ਹਰਿ ਜੀ ਮਇਆ ਕਰਿ ਸਬਦਿ ਸਵਾਰਣਹਾਰੁ ॥')]) assert.equal(isHukamHeading(l), false, l);
  const hit = hukamLetter([{ gurmukhi: 'ਬਿਲਾਵਲੁ ॥', heading: false }, { gurmukhi: fxRow('2', 'ਨਾਨਕ ਭਗਤਾ ਸਦਾ ਵਿਗਾਸੁ ॥'), heading: false }]);
  assert.equal(hit.letter, 'ਨ', 'the raag heading alone is skipped, not the line after it');
});
await test('the letter row is complete: every letter a name can start with, in the usual order, and every letter in the list', () => {
  assert.equal(NAME_AKHAR.length, 31);
  for (const l of ['ਙ', 'ਞ', 'ਣ', 'ੜ']) assert.ok(!NAME_AKHAR.includes(l), l);
  assert.deepEqual(NAME_AKHAR, AKHAR.filter((l) => NAME_AKHAR.includes(l)), 'same order as the alphabet');
  for (const x of list) assert.ok(!x.letter || NAME_AKHAR.includes(x.letter), `${x.name} starts with a letter the row shows`);
});
await test('the names screen: the row is NAME_AKHAR, the button uses hukamLetter, and an empty search shows one note, not a gap under the box', () => {
  const screen = readFileSync(new URL('../../app/names.tsx', import.meta.url), 'utf8');
  assert.match(screen, /hukamLetter\(c\.day\.lines\)/);
  assert.match(screen, /NAME_AKHAR\.includes\(letter\) \|\| !letter \? NAME_AKHAR/);
  assert.match(screen, /search\.total \? search\.total : null/, 'the box under the search never shows its own empty picture');
  const detail = readFileSync(new URL('./NameDetail.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(detail, /n\.ang|Ang \{n\}|n\.gurbani/, 'no Ang is shown for a name: the list holds none');
});
// Layout (feat_names_layout, off by default).
await test('countText: one name, a page of a longer list, or the whole answer', () => {
  assert.equal(countText(1, 1), '1 name');
  assert.equal(countText(50, 312), 'Showing 50 of 312 names');
  assert.equal(countText(12, 12), '12 names');
  assert.equal(countText(0, 0), '0 names');
});
await test('activeFilters: one removable chip per filter in force, in the order search, gender, letter', () => {
  assert.deepEqual(activeFilters({ query: '  ', gender: 'all', letter: '' }), []);
  assert.deepEqual(activeFilters({ query: ' preet ', gender: 'F', letter: 'ਸ' }), [
    { key: 'query', label: '"preet"', gurmukhi: false, a11y: 'Remove search preet' },
    { key: 'gender', label: 'Girls', gurmukhi: false, a11y: 'Remove filter Girls' },
    { key: 'letter', label: 'ਸ', gurmukhi: true, a11y: 'Remove first letter ਸ' },
  ]);
  assert.deepEqual(activeFilters({ query: '', gender: 'U', letter: '' }).map((f) => f.label), ['Both']);
});
await test('the new layout is behind feat_names_layout, off by default, with its dashboard switch and Feature check row', () => {
  const screen = readFileSync(new URL('../../app/names.tsx', import.meta.url), 'utf8');
  assert.match(screen, /on\('names_layout'\)/);
  assert.match(readFileSync(new URL('./NameDetail.tsx', import.meta.url), 'utf8'), /on\('names_layout'\)/);
  assert.match(readFileSync(new URL('../content.tsx', import.meta.url), 'utf8'), /feat_names_layout: 'off'/);
  const server = readFileSync(new URL('../../backend/server.js', import.meta.url), 'utf8');
  assert.match(server, /key: 'feat_names_layout'/);
  assert.doesNotMatch(server.match(/const MVP_ON = \[[\s\S]*?\];/)[0], /feat_names_layout/, 'not in MVP_ON');
  assert.match(readFileSync(new URL('../../backend/adminpreview.js', import.meta.url), 'utf8'), /flag: 'feat_names_layout'/);
});
console.log(`${n} tests passed`);
