// Tests for Vyakhya in the app (src/vyakhya/logic.ts and the screens that use it). Run: npm run test:vyakhya
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  ALL, angsOfTitle, partsShown, EMPTY, LAST_ANG, NITNEM_ANGS, SECTIONS, TEXT, angTopic, baniTopic, cleanItems, countLabel, creditLine, filterItems, forAng, forBani,
  isDirectAudio, itemsFor, languages, linkFor, pageAudio, parseSaved, parseTopic, playKey, playsInApp, queueFor, resumeAt, sectionOf,
  pickSeries, sectionTopic, seriesLabel, seriesOf, speakerKey, speakerName, speakers, startIndex, toListenItem, topicCounts, withPosition, written, SEHAJ_KEY, lastLeft,
} from './logic.ts';
import { NITNEM } from '../data/nitnem.ts';
import { kathaRecordings, kathaText } from './found.ts';
import { filterRows } from '../search/logic.ts';
import { isRecording, parseSaved as parseListen } from '../listen/logic.ts';

const require = createRequire(import.meta.url);
const backend = require('../../backend/vyakhya.js');
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const seed = JSON.parse(read('../data/seed/vyakhya.json'));
const seedSources = JSON.parse(read('../data/seed/sources.json'));

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

const row = (o) => ({ id: 'r', scope: 'bani', baniId: '2', title: 'Katha 01', speaker: 'S1', language: 'pa', kind: 'audio', url: 'https://x.org/a01.mp3', source: 'Src', status: 'needs review', ...o });
const SRC = [{ name: 'Src', kind: 'audio', url: 'https://x.org', hidden: 'no' }, { name: 'Off', kind: 'audio', url: 'https://off.org', hidden: 'yes' }];

// ---------- the copy of the backend's tables ----------
test('the Ang ranges match backend/vyakhya.js exactly', () => {
  assert.deepEqual(SECTIONS.map((s) => [s.id, s.title, s.from, s.to]), backend.SECTIONS.map((s) => [s.id, s.title, s.from, s.to]));
});
test('the Nitnem Angs match backend/vyakhya.js, and the banis match src/data/nitnem.ts', () => {
  assert.deepEqual(Object.fromEntries(backend.NITNEM.filter((b) => b.angs).map((b) => [b.id, b.angs])), NITNEM_ANGS);
  assert.deepEqual(backend.NITNEM.map((b) => b.id), NITNEM.map((b) => b.id));
});
test('direct audio is recognised the same way as on the server', () => {
  for (const u of ['https://a.org/x.mp3', 'https://a.org/x.MP3?x=1', 'https://play.sikhnet.com/album/japji-sahib-0', 'http://a.org/x.mp3', 'https://a.org/x.mp3 y'])
    assert.equal(isDirectAudio(u), backend.isDirectAudio(u), u);
});
test('a numbered title gives a recording its own Angs, the same way as on the server', () => {
  for (const x of ['00034 Ang 0026 - A', '00035 Ang 0026 to Ang 0027 - B', '00127 Ang 0071 to 0073 - C', 'Ang 86 · Salok', '0046 Sri Guru Granth Sahib Katha', '00001 Ang 1500 - X', ''])
    assert.deepEqual(angsOfTitle(x), backend.angsOfTitle(x), x);
  const [it] = cleanItems([row({ scope: 'ang', baniId: '', angFrom: '26', angTo: '39', title: '00034 Ang 0026 - A' })], SRC);
  assert.deepEqual([it.angFrom, it.angTo], [26, 26]);
  assert.equal(forAng(cleanItems(seed, seedSources), 39).some((i) => i.title.startsWith('00034')), false);
});
test('a long series shows its first parts, always the one to play next, and says how many are listed', () => {
  assert.equal(partsShown(3, 0, false), 3);
  assert.equal(partsShown(6, 0, false), 6);
  assert.equal(partsShown(27, 0, false), 5);
  assert.equal(partsShown(27, 9, false), 11);
  assert.equal(partsShown(27, 0, true), 27);
  const panel = read('./Panel.tsx');
  assert.match(panel, /Show all \{n\} parts/);
  assert.match(panel, /TEXT\.partsHere/);
});
test('the Katha page finds the recordings themselves: "nanak", a speaker, a bani, in three scripts', () => {
  const all = kathaRecordings(cleanItems(seed, seedSources));
  assert.equal(new Set(all.map((i) => i.url)).size, all.length);
  const name = (id) => { const b = NITNEM.find((n) => n.id === id); return b ? `${b.title} ${b.gurmukhi}` : ''; };
  const find = (q) => filterRows(all, q, (i) => kathaText(i, name));
  for (const q of ['nanak', 'ਨਾਨਕ', 'नानक']) {
    const got = find(q);
    assert.ok(got.length >= 5, `${q}: ${got.length}`);
    assert.ok(got.some((i) => i.title.includes('Moti Ta Mandar')), `${q}: the source keeps it in its Sri Guru Nanak Dev Ji folder`);
  }
  assert.ok(find('maskeen').length >= 5 && find('maskeen').every((i) => /maskeen/i.test(kathaText(i, name))));
  assert.ok(find('japji').some((i) => i.baniId === 2));
  const links = read('../officiallinks/OfficialLinks.tsx');
  assert.match(links, /useKathaFound\(list === 'katha_links' && scopes \? q : ''\)/);
  assert.match(links, /found\.length \+ recordings\.total/);
});
test('every Ang belongs to a section', () => {
  for (let a = 1; a <= LAST_ANG; a++) assert.ok(sectionOf(a), `Ang ${a}`);
  assert.equal(sectionOf(14).title, 'Sri Raag');
  assert.equal(sectionOf(1430).id, 'saloks');
  assert.equal(sectionOf(1431), null);
});

// ---------- cleaning ----------
test('bad rows are dropped: no speaker, no source, not https, wrong scope, bad Angs', () => {
  const bad = [row({ speaker: '' }), row({ source: '' }), row({ url: 'http://x.org/a.mp3' }), row({ scope: 'x' }), row({ baniId: '' }),
    row({ scope: 'ang', baniId: '', angFrom: '20', angTo: '10' }), row({ scope: 'ang', angFrom: '1', angTo: '1431' }), null, 'x'];
  assert.equal(cleanItems(bad, SRC).length, 0);
  assert.equal(cleanItems('nope', SRC).length, 0);
});
test('hidden rows and rows of a hidden source are dropped (the bundled seed has every row)', () => {
  const list = cleanItems([row({ id: 'a' }), row({ id: 'b', status: 'hidden' }), row({ id: 'c', source: 'Off' })], SRC);
  assert.deepEqual(list.map((i) => i.id), ['a']);
});
test('each item keeps its speaker, source and the source address for the credit', () => {
  const [it] = cleanItems([row({})], SRC);
  assert.equal(it.speaker, 'S1');
  assert.equal(it.sourceUrl, 'https://x.org');
  assert.equal(creditLine(it), 'S1');
  assert.equal(it.checked, false);
  assert.equal(cleanItems([row({ checked: 'yes' })], SRC)[0].checked, true);
});
test('the bundled seed cleans to every row, each with speaker and source', () => {
  const list = cleanItems(seed, seedSources);
  assert.equal(list.length, seed.length);
  assert.ok(list.every((i) => i.speaker && i.source && i.sourceUrl.startsWith('https://')));
});

// ---------- where items show ----------
const ITEMS = cleanItems([
  row({ id: 'j1', title: 'Katha 02', url: 'https://x.org/j2.mp3' }),
  row({ id: 'j2', title: 'Katha 01', url: 'https://x.org/j1.mp3' }),
  row({ id: 'j3', title: 'Katha 10', url: 'https://x.org/j10.mp3' }),
  row({ id: 'm1', speaker: 'S2', language: 'hi', url: 'https://x.org/m1.mp3' }),
  row({ id: 'pg', speaker: 'S3', url: 'https://x.org/album/japji' }),
  row({ id: 'tx', kind: 'text', speaker: 'Prof', url: 'https://x.org/0001.html' }),
  row({ id: 'r1', scope: 'ang', baniId: '', angFrom: '14', angTo: '25', speaker: 'S4', url: 'https://x.org/r1.mp3' }),
  row({ id: 'r2', scope: 'ang', baniId: '', angFrom: '20', angTo: '20', speaker: 'S4', title: 'Ang 20', url: 'https://x.org/r2.mp3' }),
  row({ id: 'dp', scope: 'ang', baniId: '', angFrom: '1', angTo: '1430', kind: 'text', speaker: 'Prof', url: 'https://x.org/{ang4}.html' }),
], SRC);
test('a bani shows its own items; an Ang shows every range that holds it', () => {
  assert.deepEqual(forBani(ITEMS, 2).map((i) => i.id), ['j1', 'j2', 'j3', 'm1', 'pg', 'tx']);
  assert.deepEqual(forBani(ITEMS, 4), []);
  assert.deepEqual(forAng(ITEMS, 20).map((i) => i.id), ['r1', 'r2', 'dp']);
  assert.deepEqual(forAng(ITEMS, 700).map((i) => i.id), ['dp']);
  assert.deepEqual(itemsFor(ITEMS, sectionTopic(SECTIONS[3])).map((i) => i.id), ['r1', 'r2', 'dp']);
});
test('written vyakhya links the source page for the Ang being read', () => {
  const dp = ITEMS.find((i) => i.id === 'dp');
  assert.equal(linkFor(dp, 7), 'https://x.org/0007.html');
  assert.equal(linkFor(dp, 1430), 'https://x.org/1430.html');
  assert.equal(linkFor(dp), 'https://x.org/0001.html');
  assert.equal(linkFor(ITEMS.find((i) => i.id === 'tx'), 5), 'https://x.org/0001.html');
  assert.deepEqual(written(forAng(ITEMS, 20)).map((i) => i.id), ['dp']);
});
test('only direct audio plays in the app; a page opens the source\'s own player', () => {
  assert.equal(playsInApp(ITEMS.find((i) => i.id === 'j1')), true);
  assert.equal(playsInApp(ITEMS.find((i) => i.id === 'pg')), false);
  assert.equal(playsInApp(ITEMS.find((i) => i.id === 'tx')), false);
  assert.deepEqual(pageAudio(forBani(ITEMS, 2)).map((i) => i.id), ['pg']);
});

// ---------- filters ----------
test('language and speaker filters', () => {
  const b = forBani(ITEMS, 2);
  assert.deepEqual(languages(b), ['pa', 'hi']);
  assert.deepEqual(speakers(b), ['Prof', 'S1', 'S2', 'S3']);
  const gt = (id, speaker) => ({ ...b[0], id, speaker });
  assert.deepEqual(speakers([gt('a', 'Giani Thakur Singh'), gt('b', 'Giani Thakur Singh Ji'), gt('c', 'Giani Thakur Singh (Patiala Wale)')]), ['Giani Thakur Singh (Patiala Wale)'], 'one person once, by one name');
  assert.equal(filterItems([gt('a', 'Giani Thakur Singh'), gt('b', 'Giani Thakur Singh Ji')], { speaker: 'Giani Thakur Singh' }).length, 2);
  assert.deepEqual(filterItems(b, { language: 'hi' }).map((i) => i.id), ['m1']);
  assert.deepEqual(filterItems(b, { speaker: 'S3' }).map((i) => i.id), ['pg']);
  assert.equal(filterItems(b, { language: ALL, speaker: ALL }).length, b.length);
});
test('counts per row, and a clear note when none is listed', () => {
  assert.deepEqual(topicCounts(ITEMS, baniTopic(NITNEM[0])), { audio: 5, text: 1 });
  assert.equal(countLabel({ audio: 5, text: 1 }), '5 katha · written');
  assert.equal(countLabel({ audio: 0, text: 0 }), 'None listed yet');
  assert.deepEqual(topicCounts(ITEMS, baniTopic(NITNEM[1])), { audio: 0, text: 0 });
  assert.ok(TEXT.noneHere.length > 20);
});

test('one speaker, one name: the spellings of the sources are shown as one person (review, 14 Dec 2026)', () => {
  for (const raw of ['Giani Thakur Singh Ji', 'Giani Thakur Singh', 'Giani Thakur Singh (Patiala wale)', '  giani thakur singh ji ']) assert.equal(speakerName(raw), 'Giani Thakur Singh (Patiala Wale)', raw);
  assert.equal(speakerName('Sant Gurbachan Singh (Bhindran wale)'), 'Sant Gurbachan Singh (Bhindran Wale)', 'the Kirtan library style');
  assert.equal(speakerName('S1'), 'S1', 'a name the style cannot read stays as it came');
  // The bundled list: Giani Thakur Singh once in the filter, and every item named the same way.
  const seed = cleanItems(require('../data/seed/vyakhya.json'));
  const names = speakers(seed);
  assert.equal(names.filter((n) => /thakur singh/i.test(n)).length, 1);
  assert.ok(seed.filter((i) => /thakur singh/i.test(i.speaker)).every((i) => i.speaker === 'Giani Thakur Singh (Patiala Wale)'));
  assert.equal(new Set(names.map((n) => n.toLowerCase())).size, names.length, 'no name twice');
});
test('different people are never merged: the same name from another place stays apart (review of PR 40)', () => {
  const a = 'Bhai Harjinder Singh (Srinagar wale)', b = 'Bhai Harjinder Singh (Delhi Wale)', bare = 'Bhai Harjinder Singh';
  assert.notEqual(speakerKey(a), speakerKey(b), 'two places, two people');
  assert.notEqual(speakerKey(bare), speakerKey(a), 'a bare name is not assumed to be one of them');
  assert.equal(speakerKey('Bhai Harjinder Singh Ji (Srinagar Vale)'), speakerKey(a), 'Ji and the spelling of Wale do not matter');
  assert.notEqual(speakerName('Giani Thakur Singh (Amritsar wale)'), 'Giani Thakur Singh (Patiala Wale)', 'only the known person is renamed');
  const items = cleanItems([row({ id: 'p1', speaker: a, source: 'Gurmat Veechar' }), row({ id: 'p2', speaker: b, source: 'Gurmat Veechar', url: 'https://x.org/d01.mp3' })]);
  assert.equal(seriesOf(items).length, 2, 'one series each');
  assert.equal(speakers(items).length, 2);
  assert.equal(filterItems(items, { speaker: speakerName(a) }).length, 1);
});
test('the speaker picker: one person from two sources says which source; the choice is kept by series', () => {
  const two = cleanItems([row({ id: 'x1', speaker: 'Giani Thakur Singh Ji', source: 'SikhLive.com' }), row({ id: 'x2', speaker: 'Giani Thakur Singh (Patiala wale)', source: 'Gurmat Veechar', url: 'https://x.org/b01.mp3' }), row({ id: 'x3', speaker: 'S9', url: 'https://x.org/c01.mp3' })]);
  const s = seriesOf(two);
  assert.equal(s.length, 3);
  assert.deepEqual(s.map((x) => seriesLabel(x, s)), ['Giani Thakur Singh (Patiala Wale) · SikhLive.com', 'Giani Thakur Singh (Patiala Wale) · Gurmat Veechar', 'S9']);
  assert.equal(pickSeries(s, s[1].key), s[1], 'the second source can be chosen');
  assert.equal(pickSeries(s, 'Giani Thakur Singh Ji'), s[0], 'a name saved by an older version still finds the person');
  assert.equal(pickSeries(s, 'gone'), s[0]);
  assert.equal(pickSeries([], undefined), null);
  // The same person and source under two spellings is one series.
  assert.equal(seriesOf(cleanItems([row({ id: 'y1', speaker: 'Giani Thakur Singh' }), row({ id: 'y2', speaker: 'Giani Thakur Singh Ji', url: 'https://x.org/a02.mp3' })])).length, 1);
});
// ---------- topics ----------
test('topics: banis, sections and single Angs, from the screen address', () => {
  assert.equal(parseTopic('bani:2', NITNEM).title, 'Japji Sahib');
  assert.equal(parseTopic('bani:2', NITNEM).detail, 'Ang 1 to 8');
  assert.equal(parseTopic('bani:4', NITNEM).detail, 'Sri Dasam Granth Sahib');
  assert.equal(parseTopic('ang:14-93', NITNEM).title, 'Sri Raag');
  assert.equal(parseTopic('ang:700-700', NITNEM).title, 'Ang 700');
  assert.equal(angTopic(700).detail, 'Raag Jaitsri');
  for (const bad of ['', 'bani:99', 'ang:0-5', 'ang:10-5', 'ang:1-1431', 'x']) assert.equal(parseTopic(bad, NITNEM), null, bad);
});

// ---------- series and the player ----------
test('series: one per speaker and source, in the source numbering, direct audio only', () => {
  const s = seriesOf(forBani(ITEMS, 2));
  assert.deepEqual(s.map((x) => x.speaker), ['S1', 'S2']);
  assert.deepEqual(s[0].items.map((i) => i.title), ['Katha 01', 'Katha 02', 'Katha 10']);
});
test('the player item names speaker and source, and plays like a recording', () => {
  const it = toListenItem(ITEMS.find((i) => i.id === 'j1'));
  assert.equal(it.kind, 'vyakhya');
  assert.equal(it.key, 'vyakhya:j1');
  assert.equal(it.artist, 'S1');
  assert.equal(it.theme, 'Src');
  assert.match(it.credit, /Katha by S1\. Source: Src \(x\.org\)\./);
  assert.equal(it.url, 'https://x.org/j2.mp3');
  assert.equal(isRecording('vyakhya'), true);
  assert.equal(parseListen(JSON.stringify({ last: { key: 'vyakhya:j1', kind: 'vyakhya', title: 'x' } })).last.kind, 'vyakhya');
});
test('path with vyakhya: the path first, then the katha back to back; play next from any item', () => {
  const s = seriesOf(forBani(ITEMS, 2))[0];
  const path = { key: 'library:p', id: 'p', kind: 'library', title: 'Japji Sahib', artist: '', theme: '', note: '', url: 'https://sikhlive.com/p.mp3', license: '' };
  assert.deepEqual(queueFor(s, 0, path).map((i) => i.key), ['library:p', 'vyakhya:j2', 'vyakhya:j1', 'vyakhya:j3']);
  assert.deepEqual(queueFor(s, 1).map((i) => i.key), ['vyakhya:j1', 'vyakhya:j3']);
  assert.deepEqual(queueFor(s, -5).map((i) => i.key), ['vyakhya:j2', 'vyakhya:j1', 'vyakhya:j3']);
});

// ---------- resume ----------
test('resume: a spot is kept; the very start and the end are not', () => {
  let s = withPosition(EMPTY, 'vyakhya:a', 125.7, 1800, 1);
  assert.equal(resumeAt(s, 'vyakhya:a'), 125);
  s = withPosition(s, 'vyakhya:a', 3, 1800, 2);
  assert.equal(resumeAt(s, 'vyakhya:a'), 0);
  s = withPosition(s, 'vyakhya:b', 1795, 1800, 3);
  assert.equal(resumeAt(s, 'vyakhya:b'), 0);
});
test('resume: a series starts from the recording left most recently', () => {
  const ser = seriesOf(forBani(ITEMS, 2))[0];
  assert.equal(startIndex(EMPTY, ser), 0);
  let s = withPosition(EMPTY, playKey(ser.items[2]), 100, 2000, 5);
  s = withPosition(s, playKey(ser.items[1]), 100, 2000, 9);
  assert.equal(startIndex(s, ser), 1);
});
test('resume: saved state survives bad storage and keeps at most 200 spots', () => {
  assert.deepEqual(parseSaved(null), EMPTY);
  assert.deepEqual(parseSaved('{bad'), EMPTY);
  assert.equal(parseSaved(JSON.stringify({ mode: 'vyakhya' })).mode, 'vyakhya');
  assert.equal(parseSaved(JSON.stringify({ mode: 'other' })).mode, 'path');
  let s = EMPTY;
  for (let i = 0; i < 230; i++) s = withPosition(s, `k${i}`, 50, 1000, i);
  assert.equal(Object.keys(s.pos).length, 200);
  assert.equal(resumeAt(s, 'k0'), 0);
  assert.equal(resumeAt(s, 'k229'), 50);
});
test('the reader starts on Paath only (nothing changes until the person picks vyakhya)', () => {
  assert.equal(EMPTY.mode, 'path');
});

// ---------- the screens follow the rules ----------
const panel = read('./Panel.tsx'), store = read('./store.ts'), index = read('../../app/vyakhya/index.tsx'), topicScreen = read('../../app/vyakhya/topic.tsx');
const bani = read('../../app/bani/[id].tsx'), sggs = read('../../app/sggs.tsx'), more = read('../../app/(tabs)/more.tsx'), content = read('../content.tsx'), layout = read('../../app/_layout.tsx');
test('switched off by default and wired like the other features', () => {
  assert.match(content, /feat_vyakhya: 'off'/);
  assert.match(more, /on\('vyakhya'\) \? <ArchTile[^>]+href="\/vyakhya"/);
  assert.match(layout, /name="vyakhya\/index"/);
  assert.match(panel, /if \(!on\('vyakhya'\)\) return null;/);
  for (const s of [index, topicScreen]) assert.match(s, /if \(!on\('vyakhya'\)\) return <Screen( grid)?>/);
});
test('on every Nitnem bani and in the Guru Granth Sahib reader', () => {
  assert.match(bani, /<VyakhyaPanel topic=\{baniTopic\(bani\)\} baniId=\{bani\.id\} inReader \/>/);
  assert.match(sggs, /<VyakhyaPanel topic=\{angTopic\(ang\)\} ang=\{ang\} inReader \/>/);
  assert.ok(panel.includes('TEXT.modePath') && panel.includes('TEXT.modeVyakhya'));
});
test('nothing autoplays: playing only starts from a press', () => {
  for (const s of [panel, store, index, topicScreen]) {
    assert.ok(!/useEffect\([^)]*\b(play|playList)\(/.test(s));
    assert.ok(!/autoplay|autoPlay/.test(s));
  }
  // The resume hook only moves within a recording that is already playing; it never starts one.
  assert.ok(!/\.play\(|playList\(/.test(store));
});
test('no audio is downloaded, stored or proxied, and no text is copied', () => {
  for (const s of [panel, store, index, topicScreen, read('./logic.ts')]) {
    assert.ok(!/expo-file-system|downloadAsync|createDownloadResumable|FileSystem\./.test(s));
    assert.ok(!/fetch\(/.test(s));
  }
  // Written vyakhya opens in the in-app viewer (openLink, request D); the panel itself frames nothing.
  assert.match(panel, /open\(linkFor\(it, ang\)\)/);
  assert.ok(!/WebView|iframe/.test(panel));
});
test('speaker and source on every item; 44px tap targets and accessible labels', () => {
  assert.equal((panel.match(/creditLine\(it\)/g) || []).length >= 4, true);
  assert.ok(/minHeight: 64/.test(panel) && /minHeight: MIN_TOUCH/.test(panel));
  const pressables = (panel.match(/<Pressable/g) || []).length;
  assert.equal((panel.match(/accessibilityLabel=/g) || []).length >= pressables, true);
});

// ---------- check of 30 Dec 2026, part 14 ----------
test('Sehaj Paath: the recording left last is found again, whatever katha was heard after it', () => {
  let s = withPosition(EMPTY, `${SEHAJ_KEY}mehnga-003`, 120, 1250, 1000);
  s = withPosition(s, `${SEHAJ_KEY}mehnga-021`, 725, 1800, 2000);
  s = withPosition(s, 'vyakhya:x', 300, 900, 3000);
  assert.equal(lastLeft(s, SEHAJ_KEY), `${SEHAJ_KEY}mehnga-021`);
  assert.equal(resumeAt(s, `${SEHAJ_KEY}mehnga-021`), 725);
  s = withPosition(s, `${SEHAJ_KEY}mehnga-021`, 1795, 1800, 4000); // heard to its end
  assert.equal(lastLeft(s, SEHAJ_KEY), `${SEHAJ_KEY}mehnga-003`);
  assert.equal(lastLeft(EMPTY, SEHAJ_KEY), null);
});
test('Sehaj Paath goes to its saved spot only when asked on its own page, so a reader still starts at its Ang', () => {
  assert.match(store, /item\?\.kind === 'vyakhya' \|\| item\?\.kind === 'sehaj' \? item\.key : null/);
  assert.match(store, /pending\.current = key && \(asked \|\| goOnKey === key\) \? key : null; goOnKey = null;/);
  const rows = read('../sehajpaath/components.tsx');
  assert.match(rows, /goOnIn\(key\);\s+playList\(items, items\.findIndex\(\(x\) => x\.key === key\), \{ collection: 'paath' \}\)/, 'and the next ones follow in order, never shuffled');
  assert.match(read('../../app/sehaj-paath.tsx'), /<SehajGoOn \/>/);
  assert.doesNotMatch(read('../library/ReaderAudio.tsx'), /goOnIn/);
});
test('a recording that broke off goes back to where it was when tried again', () => {
  assert.match(store, /if \(key && phase === 'error'\) \{ pending\.current = key; return; \}/);
});
test('the language and the speaker chosen on the list come along, and never leave a topic empty that has katha', () => {
  assert.match(index, /speaker: f\.speaker/);
  assert.match(topicScreen, /const shown = \(langs as string\[\]\)\.includes\(language\) \? language : ALL;/);
  assert.match(topicScreen, /language=\{shown === ALL \? undefined : shown\} speaker=/);
  assert.match(panel, /picked \|\| \(speaker && series\.some/);
});

let failed = 0;
for (const [name, fn] of tests) {
  try { fn(); console.log('ok  :', name); } catch (e) { failed++; console.error('FAIL:', name, '\n     ', e.message); }
}
console.log(failed ? `\n${failed} of ${tests.length} Vyakhya tests failed` : `\nok  : all ${tests.length} Vyakhya tests passed`);
if (failed) process.exit(1);
