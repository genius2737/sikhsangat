// Tests for Paath audio (src/paath/logic.ts and its wiring). Run: npm run test:paath
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  DASAM_IDS, DEFAULT_WPM, FIXED_ORDER, FOLDER_NAMES, LANGS, MAX_WPM, MIN_LINE_MS, MIN_WPM, NITNEM_IDS, TEXT,
  BANI_NAMES, baniFolders, baniTitle, readerTitle, plainRoman, plainTitle, folderFor, versionsText, MY_NITNEM_MAX, addToMyNitnem, cleanMyNitnem, inMyNitnem, myNitnemView, mineFrom, MY_TEXT, findReciters, removeFromMyNitnem, reciterSets, missingNitnem, nitnemCount,
  clampWpm, cleanItems, creditLine, folderOf, groupByFolder, itemsFor, karaokeMode, lineAt, lineMs, paceSchedule, rescale,
  timedSchedule, timesFit, totalMs, wordCount, youtubeId, shownFolders,
} from './logic.ts';
import { parseBaniTracks, parseLibraryBanis, readerBaniTracks, savedBanis } from '../library/logic.ts';

const require = createRequire(import.meta.url);
const AP = require('../../backend/adminplay.js');
const B = require('../../backend/paathaudio.js');
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

const item = (over = {}) => ({ id: 'a', baniId: 2, title: 'Japji Sahib', artist: 'Chardikala Jatha', language: 'pa', url: 'https://play.sikhnet.com/track/japji-sahib-0', credit: 'SikhNet Play', lineTimes: [], ...over });

test('the bani reader is titled by the link, else by the bani, never only "Bani" for a known bani', () => {
  assert.equal(readerTitle('Japji Sahib', '2'), 'Japji Sahib');
  assert.equal(readerTitle(undefined, '2'), 'Japji Sahib', 'Gutkas opens a bani with no title');
  assert.equal(readerTitle('', '21'), 'Rehras Sahib');
  assert.equal(readerTitle(['Anand Sahib', 'x'], '10'), 'Anand Sahib', 'a title given twice: the first');
  assert.equal(readerTitle(undefined, ['23', '2']), 'Kirtan Sohila');
  assert.equal(readerTitle('Anand Sahib', '23'), 'Kirtan Sohila', 'a link with the title of another bani');
  assert.equal(readerTitle('Something new', '999'), 'Something new');
  assert.equal(readerTitle(undefined, 'abc'), 'Bani');
  assert.equal(readerTitle(undefined, '99999'), 'Bani');
  const screen = read('../../app/bani/[id].tsx');
  assert.match(screen, /named = readerTitle\(title, one\)/); assert.match(screen, /title: named === 'Bani' \? ct\('Bani'\) : baniIn\(lang, one, named\)/);
  assert.match(screen, /<BaniView id=\{one\} \/>/);
});

test('Nitnem ids and order are the same as src/data/nitnem.ts', () => {
  // The NITNEM list only: ARDAS (feat_nitnem_ardas) is kept apart in the same file on purpose.
  const src = read('../data/nitnem.ts');
  const list = src.slice(src.indexOf('export const NITNEM'), src.indexOf('export const ARDAS'));
  const ids = [...list.matchAll(/\{ id: (\d+),/g)].map((m) => Number(m[1]));
  assert.deepEqual(NITNEM_IDS, ids);
});

test('folders follow the bani sources: Nitnem, Sukhmani Sahib, Dasam Bani, Vaaran, Baarah Maha', () => {
  assert.deepEqual(FIXED_ORDER, ['nitnem', 'sukhmani', 'dasam', 'vaaran', 'baarahmaha']);
  assert.equal(folderOf(2), 'nitnem'); assert.equal(folderOf(4), 'nitnem'); // Jaap: Nitnem wins over Dasam Bani
  assert.equal(folderOf(31), 'sukhmani');
  assert.equal(folderOf(13), 'dasam'); // Chandi di Vaar
  assert.equal(folderOf(5), 'dasam'); // Shabad Hazare Patshahi 10
  assert.equal(folderOf(3), 'other', 'Shabad Hazare is from Sri Guru Granth Sahib Ji');
  assert.equal(folderOf(36), 'other'); // Dukh Bhanjani
  assert.equal(folderOf(90), 'vaaran'); assert.equal(folderOf(27), 'baarahmaha'); assert.equal(folderOf(30), 'saloks');
  assert.equal(folderOf(57), 'raags'); assert.equal(folderOf(81), 'savaiye'); assert.equal(folderOf(999), 'other');
  for (const id of [4, 6, 7, 8, 9, 12, 13, 19, 25, 26, 29, 53]) assert.ok(DASAM_IDS.includes(id), `source D bani ${id}`);
});

test('every folder and label has Punjabi, English and Hindi', () => {
  assert.deepEqual(LANGS, ['pa', 'en', 'hi']);
  for (const v of [...Object.values(FOLDER_NAMES), ...Object.values(TEXT)]) {
    assert.ok(v.en && /[਀-੿]/.test(v.pa) && /[ऀ-ॿ]/.test(v.hi), JSON.stringify(v));
  }
});

test('cleanItems keeps only good approved rows', () => {
  const out = cleanItems([
    item(), item({ id: 'b', baniId: '31', lineTimes: [0, 4, 9] }),
    item({ id: 'c', url: 'http://x.org' }), item({ id: 'd', baniId: 0 }), item({ id: 'e', title: '' }),
    item({ id: 'f', permission: 'pending' }), item({ id: 'g', lineTimes: [0, 5, 3] }), item({ id: 'h', language: 'fr' }), null, 'x',
  ]);
  assert.deepEqual(out.map((x) => x.id), ['a', 'b', 'g', 'h']);
  assert.equal(out[1].baniId, 31);
  assert.deepEqual(out[2].lineTimes, []); // times that go back are dropped, the link stays
  assert.equal(out[3].language, 'pa');
  assert.deepEqual(cleanItems(undefined), []);
  assert.deepEqual(cleanItems({}), []);
});

test('the server sends what the app reads (backend publicView -> cleanItems)', () => {
  const pub = B.publicView([{ id: 'z', baniId: '21', title: 'Rehras', artist: 'A', language: 'hi', url: 'https://x.org/r', credit: 'C', permission: 'approved', lineTimes: '0\n1:00' }]);
  const out = cleanItems(pub);
  assert.equal(out.length, 1);
  assert.deepEqual(out[0], { id: 'z', baniId: 21, title: 'Rehras', artist: 'A', language: 'hi', url: 'https://x.org/r', credit: 'C', lineTimes: [0, 60] });
});

test('groupByFolder: folders in order, Nitnem in daily order, other banis in BaniDB order', () => {
  const items = [item({ id: '1', baniId: 36 }), item({ id: '2', baniId: 23 }), item({ id: '3', baniId: 31 }), item({ id: '4', baniId: 2 }),
    item({ id: '5', baniId: 13 }), item({ id: '6', baniId: 90 }), item({ id: '7', baniId: 2 }), item({ id: '8', baniId: 22 })];
  const g = groupByFolder(items);
  assert.deepEqual(g.map((x) => x.id), ['nitnem', 'sukhmani', 'dasam', 'vaaran', 'other']);
  assert.deepEqual(g[0].banis.map((b) => b.baniId), [2, 23]);
  assert.deepEqual(g[0].banis[0].items.map((x) => x.id), ['4', '7']); // the dashboard's own order
  assert.deepEqual(g[4].banis.map((b) => b.baniId), [22, 36]);
  assert.deepEqual(itemsFor(items, 2).map((x) => x.id), ['4', '7']);
  assert.deepEqual(groupByFolder([]), []);
});

test('by reciter: one entry a person, most Nitnem banis first, nobody named left out, the missing banis said', () => {
  const x = (id, artist) => ({ id, artist });
  const lib = { 23: [x('s', 'Ravinder Singh')], 2: [x('a', 'Ravinder Singh'), x('b', 'ravinder  singh'), x('c', '')], 9: [x('d', 'Harbans Singh')], 31: [x('e', 'Harbans Singh'), x('f', 'Amar Singh')] };
  const sets = reciterSets(lib);
  assert.deepEqual(sets.map((s) => [s.name, s.nitnem]), [['Ravinder Singh', 2], ['Harbans Singh', 1], ['Amar Singh', 0]]);
  assert.deepEqual(sets[0].banis.map((b) => [b.baniId, b.tracks.map((t) => t.id)]), [[2, ['a', 'b']], [23, ['s']]]);
  assert.deepEqual(missingNitnem(sets[0]), [4, 6, 9, 10, 21]);
  assert.deepEqual(missingNitnem(sets[2]), [], 'someone with no Nitnem bani is not told what is missing');
  assert.equal(reciterSets({ 2: [x('a', 'Bhai Jarnail Singh (Damdami Taksal Wale)')], 4: [x('b', 'Jarnail Singh (Damdami Taksal Wale)')], 9: [x('c', 'Jarnail Singh (Another Place Wale)')] }).length, 2, 'a missing Bhai is one person; another place is not');
  assert.deepEqual(reciterSets({}), []);
  for (const l of LANGS) assert.ok(nitnemCount(5, l).includes('5'), l);
  assert.match(read('../../app/paath/index.tsx'), /<ByReciter library=\{library\} lang=\{lang\} nameOf=\{\(id\) => baniIn\(lang, id, nameOf\(id\)\)\} \/>/);
  assert.match(read('../../app/paath/bani.tsx'), /<BaniLibrary tracks=\{tracks\} lang=\{lang\} \/>/);
});

test('YouTube video links: the app and the dashboard agree', () => {
  for (const u of ['https://www.youtube.com/watch?v=abcdefghijk', 'https://youtu.be/abcdefghijk?t=5', 'https://m.youtube.com/watch?feature=x&v=abcdefghijk', 'https://www.youtube.com/live/abcdefghijk']) {
    assert.equal(youtubeId(u), 'abcdefghijk', u);
    assert.ok(AP.youtubeEmbed(u).includes('/embed/abcdefghijk?'), u);
  }
  for (const u of ['https://www.youtube.com/@amritvelatrustlive', 'https://play.sikhnet.com/track/x', 'http://youtu.be/abcdefghijk']) {
    assert.equal(youtubeId(u), '', u); assert.equal(AP.youtubeEmbed(u), '', u);
  }
});

test('the line under a recording names the reciter', () => {
  assert.equal(creditLine(item()), 'Chardikala Jatha');
  assert.equal(creditLine(item({ credit: '', url: 'https://www.sikhnet.com/x' })), 'Chardikala Jatha');
});

test('karaoke: word sync wins, then a recording whose line times fit, else follow along', () => {
  const timed = item({ lineTimes: [0, 5, 9] });
  assert.equal(karaokeMode(true, timed, 3), 'wordsync');
  assert.equal(karaokeMode(false, timed, 3), 'timed');
  assert.equal(karaokeMode(false, timed, 4), 'follow'); // another version of the bani: the times do not fit
  assert.equal(karaokeMode(false, null, 3), 'follow');
  assert.ok(timesFit([0, 1], 2) && !timesFit([], 0) && !timesFit([0], 2));
});

test('reading pace: words a minute, verse numbers not counted, a floor per line', () => {
  assert.equal(wordCount('ਸੋਚੈ ਸੋਚਿ ਨ ਹੋਵਈ ਜੇ ਸੋਚੀ ਲਖ ਵਾਰ ॥ ੧ ॥'), 8);
  assert.equal(lineMs('ਇਕ ਦੋ ਤਿੰਨ ਚਾਰ ਪੰਜ ਛੇ', 60), 6000);
  assert.equal(lineMs('ਇਕ', 60), MIN_LINE_MS);
  assert.equal(clampWpm(5), MIN_WPM); assert.equal(clampWpm(999), MAX_WPM); assert.equal(clampWpm(64), 60); assert.equal(clampWpm(NaN), DEFAULT_WPM);
  const lines = ['ਇਕ ਦੋ ਤਿੰਨ ਚਾਰ', 'ਇਕ ਦੋ', 'ਇਕ ਦੋ ਤਿੰਨ ਚਾਰ ਪੰਜ ਛੇ'];
  const s = paceSchedule(lines, 60);
  assert.deepEqual(s, [0, 4000, 6000]);
  assert.equal(totalMs(s, lines, 60, false), 12000);
  assert.deepEqual(timedSchedule([0, 4.5, 9]), [0, 4500, 9000]);
  assert.equal(totalMs([0, 4500], [], 60, true), 4500 + MIN_LINE_MS * 2);
});

test('lineAt and a speed change keep the same line lit', () => {
  const s = [0, 4000, 6000];
  assert.equal(lineAt(s, -1), -1); assert.equal(lineAt(s, 0), 0); assert.equal(lineAt(s, 3999), 0); assert.equal(lineAt(s, 4000), 1); assert.equal(lineAt(s, 99999), 2);
  assert.equal(lineAt([], 100), -1);
  const faster = [0, 2000, 3000];
  const t = rescale(s, faster, 5000); // halfway through line 1
  assert.equal(lineAt(faster, t), 1);
  assert.equal(t, 2500);
});

test('wiring: switch on by default (21 Dec 2026), Reader and bani screen use it, no audio is downloaded', () => {
  assert.match(read('../content.tsx'), /feat_paath_audio: 'on'/);
  const server = read('../../backend/server.js');
  assert.match(server, /key: 'feat_paath_audio'/);
  assert.match(server.match(/const MVP_ON = \[[^\]]*\]/)[0], /'feat_paath_audio'/);
  const reader = read('../Reader.tsx');
  assert.match(reader, /useFollowAlong\(baniId, lines, audio\.tracks\.some\(\(x\) => x\.timed !== false\)\)/);
  assert.match(reader, /<FollowBar fa=\{fa\} \/>/);
  // The official recordings stand above the text of every reading page (src/readaudio/Recordings.tsx), a bani's too.
  assert.match(reader, /<Recordings place=\{place\}/);
  assert.match(read('../readaudio/Recordings.tsx'), /usePaathItems\(place\.baniId \|\| -1\)/);
  assert.match(read('../readaudio/Recordings.tsx'), /<ListenRow key=\{x\.id\} item=\{x\} lang=\{lang\} \/>/);
  assert.match(read('../../app/(tabs)/more.tsx'), /on\('paath_audio'\)/);
  const app = read('./components.tsx') + read('./hooks.ts') + read('../../app/paath/index.tsx');
  assert.match(read('./components.tsx'), /openLink\(x\.url, \{ title: x\.title, source: creditLine\(x\) \}\)/, 'official pages open in the in-app viewer (request D)');
  assert.doesNotMatch(app, /expo-file-system|downloadAsync|createDownloadResumable|useAudioPlayer|expo-audio/);
  assert.doesNotMatch(read('../../backend/paathaudio.js'), /require\(['"](https?|fs|child_process)['"]\)/);
});

test('bani folders: one per bani, even with one reciter; Nitnem always; reciters grouped', () => {
  const items = [
    item({ id: 'a', baniId: 2, artist: 'Chardikala Jatha' }), item({ id: 'b', baniId: 2, artist: 'chardikala  jatha' }), item({ id: 'c', baniId: 2, artist: 'Bibi Jaskiran Kaur' }),
    item({ id: 'd', baniId: 90, artist: 'Bhai Someone' }), item({ id: 'e', baniId: 31, artist: '' }),
  ];
  const f = baniFolders(items);
  assert.deepEqual(f.map((x) => x.baniId), [2, 4, 6, 9, 10, 21, 23, 31, 90]);
  assert.equal(f[0].reciters.length, 2); assert.equal(f[0].reciters[0].versions.length, 2); assert.equal(f[0].count, 3);
  assert.equal(f[1].count, 0); assert.deepEqual(f[1].reciters, []);
  assert.equal(folderFor(items, 90).reciters.length, 1); assert.equal(folderFor(items, 31).reciters[0].name, 'Unknown reciter');
  assert.equal(folderFor(items, 999), null);
  assert.equal(f.reduce((n, x) => n + x.count, 0), items.length);
  assert.equal(versionsText(1, 'en'), '1 recording'); assert.equal(versionsText(2, 'en'), '2 recordings'); assert.equal(versionsText(1, 'pa'), '1 ਰਿਕਾਰਡਿੰਗ'); assert.equal(versionsText(3, 'pa'), '3 ਰਿਕਾਰਡਿੰਗਾਂ');
});

test('bani folders are behind feat_bani_folders, default off', () => {
  assert.match(read('../content.tsx'), /feat_bani_folders: 'off'/);
  assert.match(read('../../backend/server.js'), /key: 'feat_bani_folders'/);
  assert.match(read('../../app/paath/index.tsx'), /on\('bani_folders'\)/);
  assert.match(read('../../app/paath/bani.tsx'), /on\('bani_folders'\)/);
});

test('my Nitnem: add, remove, no repeats, junk dropped, capped', () => {
  const a = item({ id: 'a', baniId: 2 }); const b = item({ id: 'b', baniId: 2 });
  let l = addToMyNitnem([], a); l = addToMyNitnem(l, a); l = addToMyNitnem(l, b);
  assert.deepEqual(l.map((e) => e.itemId), ['a', 'b']); assert.ok(inMyNitnem(l, 'a'));
  assert.deepEqual(removeFromMyNitnem(l, 'a').map((e) => e.itemId), ['b']);
  assert.deepEqual(cleanMyNitnem([null, { baniId: 'x', itemId: 'q' }, { baniId: 2, itemId: '' }, { baniId: 2, itemId: 'k' }, { baniId: 3, itemId: 'k' }]), [{ baniId: 2, itemId: 'k' }]);
  assert.deepEqual(cleanMyNitnem('nope'), []);
  assert.equal(cleanMyNitnem(Array.from({ length: 100 }, (_, i) => ({ baniId: 2, itemId: 'i' + i }))).length, MY_NITNEM_MAX);
});

test('my Nitnem view: grouped per bani and reciter; withdrawn recordings drop out', () => {
  const items = [item({ id: 'a', baniId: 2, artist: 'Chardikala Jatha' }), item({ id: 'b', baniId: 21, artist: 'Bibi Jaskiran Kaur' }), item({ id: 'c', baniId: 2, artist: 'chardikala jatha' })];
  const v = myNitnemView([{ baniId: 21, itemId: 'b' }, { baniId: 2, itemId: 'a' }, { baniId: 2, itemId: 'gone' }, { baniId: 2, itemId: 'c' }], items);
  assert.deepEqual(v.map((x) => x.baniId), [21, 2]);
  assert.equal(v[1].reciters.length, 1); assert.equal(v[1].reciters[0].versions.length, 2);
  assert.deepEqual(myNitnemView([], items), []);
});

test('my Nitnem recordings: what is added from the Library shows on the page, in the person\'s order (30 Dec 2026: it stayed empty)', () => {
  const lib = { 2: [{ id: 'a' }, { id: 'b' }], 4: [{ id: 'c' }] };
  assert.deepEqual(mineFrom(['c', 'a'], lib, {}), { tracks: [{ id: 'c' }, { id: 'a' }], ask: [] });
  assert.deepEqual(mineFrom(['x', 'a'], lib, {}), { tracks: [null, { id: 'a' }], ask: ['x'] }, 'a shabad added in the player is asked for by itself');
  assert.deepEqual(mineFrom(['x', 'y'], lib, { x: { id: 'x' }, y: null }), { tracks: [{ id: 'x' }, null], ask: [] }, 'and only once');
  const page = read('../../app/paath/mynitnem.tsx'), rows = read('./components.tsx'), mine = read('./MyTracks.tsx');
  assert.match(page, /<MyTracks lang=\{lang\} \/>/); assert.match(page, /!view\.length && !library\.length/, 'the empty note waits until both lists are empty');
  assert.match(mine, /nitnemEntries\(state\)/, 'the same list the button fills');
  // The empty note names a button that is really there: under the playing row of a bani's folder.
  assert.match(rows, /item\?\.key === `library:\$\{p\.track\.id\}`[^\n]*\n[^\n]*<NitnemAddButton track=\{p\.track\} \/>/);
  assert.match(rows, /<Row key=\{x\.id\} track=\{x\} queue=\{tracks\}/); assert.match(rows, /<Row key=\{r\.track\.id\}/);
  for (const l of ['en', 'pa', 'hi']) assert.ok(MY_TEXT.empty[l].includes(MY_TEXT.add[l]), l);
});

test('one bani has one place and one heart, from Paath audio as from Gutkas; bani names follow the page language', () => {
  const bani = read('../../app/bani/[id].tsx'), index = read('../../app/paath/index.tsx');
  assert.match(bani, /baniKey\(Number\(id\)\)/); assert.match(bani, /<Reader id=\{readerId \?\? known\}/);
  assert.match(index, /<ByReciter [^\n]*nameOf=\{\(id\) => baniIn\(lang, id, nameOf\(id\)\)\}/, 'by ragi: the names of the banis were English on a Punjabi page');
});

test('without internet the website does not promise recordings saved for offline: it cannot save any', () => {
  assert.match(read('./components.tsx'), /tr\(supported \? 'offlineBody' : 'offlineWebBody', lang\)/);
  for (const l of LANGS) assert.ok(TEXT.offlineWebBody[l]);
});

test('my Nitnem is behind feat_my_nitnem, default off', () => {
  assert.match(read('../content.tsx'), /feat_my_nitnem: 'off'/);
  assert.match(read('../../backend/server.js'), /key: 'feat_my_nitnem'/);
  assert.match(read('../../app/paath/mynitnem.tsx'), /on\('my_nitnem'\)/);
  assert.match(read('./components.tsx'), /on\('my_nitnem'\)/);
});

test('Library recordings count in the bani folders, and a bani with only those gets a place', () => {
  const f = baniFolders([item()], { 2: 3, 31: 2 });
  assert.equal(f.find((x) => x.baniId === 2).count, 4);
  assert.equal(f.find((x) => x.baniId === 4).count, 0);
  assert.equal(f.find((x) => x.baniId === 31).count, 2);
  assert.equal(folderFor([], 90, { 90: 1 }).count, 1);
  assert.deepEqual(groupByFolder([], [2]), [{ id: 'nitnem', banis: [{ baniId: 2, items: [] }] }]);
});

test('titles: our clean name, else the BaniDB spelling as plain words, never its (n) marks or capitals', () => {
  assert.equal(baniTitle(24, 'aradhaas'), 'Ardas');
  assert.equal(baniTitle(10, 'ana(n)dh saahib'), 'Anand Sahib');
  assert.equal(baniTitle(999, 'baa(n)Te'), 'Baante');
  assert.equal(baniTitle(999, 'ghoReeaa mahalaa 1'), 'Ghoreeaa Mahalaa 1');
  // Every bani BaniDB lists has an English name (backend/search-banis.json is the copy of GET /v2/banis).
  const listed = JSON.parse(readFileSync(new URL('../../backend/search-banis.json', import.meta.url), 'utf8')).banis;
  for (const b of listed) assert.ok(BANI_NAMES[b.id] && !/\(n\)|[a-z][A-Z]/.test(BANI_NAMES[b.id]), `English name for bani ${b.id}`);
  assert.equal(baniTitle(40, 'ghoReeaa'), 'Ghoriaan');
});

test('wiring: titles and result rows built from BaniDB\'s spelling go through plainRoman or the English bani name', () => {
  const src = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
  assert.match(src('../../app/granths/keertan.tsx'), /detail=\{plainRoman\(h\.translit\)\}/, 'Amrit Keertan headings');
  assert.match(src('../../app/gutkas/index.tsx'), /plainRoman\(translit\)\]/, 'Gutkas search: Amrit Keertan rows');
  assert.match(src('../structure/components.tsx'), /plainRoman\(node\.translit\)/, 'Granths folders: Amrit Keertan rows');
  assert.match(src('../pothi/components.tsx'), /plainRoman\(r\.roman\)/, 'Kirtan Pothi lists and search results');
  assert.match(src('../../app/pothi/shabad.tsx'), /save\(savedItem\(ref0\)\)/, 'a Shabad saved to a folder');
  assert.match(src('../favourites/savedShabads.ts'), /title: plainRoman\(r\.roman\)/, 'its title');
  assert.match(src('../reading/AidLines.tsx'), /raw \? r\.text : plainRoman\(r\.text\)/, 'Ask, and every list of Gurbani lines');
  for (const f of ['app/ask.tsx', 'src/sggs/Search.tsx', 'src/sggs/ShabadSearch.tsx', 'src/sources/components.tsx', 'src/search/ResultRow.tsx', 'src/pothi/components.tsx']) assert.doesNotMatch(src('../../' + f), /<AidLines[^>]* raw/, f);
  assert.match(src('../../app/favorites.tsx'), /baniName\(Number\(v\)\)/, 'Saved: a bani outside Nitnem by its English name');
});
test('plain roman: BaniDB transliteration of a line as plain words for a title or a search result', () => {
  assert.equal(plainRoman('har gun gaavahi baa(n)Te ||'), 'Har gun gaavahi baante');
  assert.equal(plainRoman('ikOankaar sat naam karataa purakh || 1 ||'), 'Ikoankaar sat naam karataa purakh');
  assert.equal(plainRoman('so purakh || 1 || rahaau ||'), 'So purakh rahaau');
  assert.equal(plainRoman('ਸੋ ਪੁਰਖੁ ॥੧॥'), 'ਸੋ ਪੁਰਖੁ');
  assert.equal(plainRoman(''), '');
  assert.equal(plainRoman(undefined), '');
  assert.equal(plainTitle('aradhaas'), 'Aradhaas');
  for (const raw of ['baa(n)Te', 'ana(n)dh saahib', 'saibha(n) gur prasaadh ||']) assert.ok(!/\(n\)|\||[A-Z].*[A-Z]/.test(plainRoman(raw)), raw);
});
test('plain roman: BaniDB shapes seen in Gurbani (chained verse numbers, Hindi numerals, ^, capitals, punctuation)', () => {
  // A shabad's last line carries the pada and the shabad number: none of it is left behind.
  assert.equal(plainRoman('naanak naam milai ta(n) jeevaa(n) || 4 || 1 ||'), 'Naanak naam milai tan jeevaan');
  assert.equal(plainRoman('so purakh ||1||4||2||'), 'So purakh');
  assert.equal(plainRoman('|| 16 || 1 || 3 ||'), '');
  assert.equal(plainRoman('so purakh ॥१॥'), 'So purakh');
  assert.equal(plainRoman('rahaau dhoojaa ||1||'), 'Rahaau dhoojaa');
  // A number that belongs to the words stays ("mahalaa 1"); only numbers between verse marks go.
  assert.equal(plainRoman('salok mahalaa 1 ||'), 'Salok mahalaa 1');
  assert.equal(plainRoman('raag soraTh vaar mahale 4 kee'), 'Raag sorath vaar mahale 4 kee');
  // Capitals that mark a sound, aa / ee / oo, "^" and a comma or semicolon left before the marks.
  assert.equal(plainRoman('pauRee ||'), 'Pauree');
  assert.equal(plainRoman('DhuN'), 'Dhun');
  assert.equal(plainRoman('a^Mdhar'), 'Amdhar');
  assert.equal(plainRoman('jo jo jap tis kee gat hoi; ||'), 'Jo jo jap tis kee gat hoi');
  assert.equal(plainRoman('vaahiguroo jee kaa khaalasaa, vaahiguroo jee kee fateh ||'), 'Vaahiguroo jee kaa khaalasaa, vaahiguroo jee kee fateh');
  assert.equal(plainRoman("raag Toddee (baanee bhagataa(n) kee)"), 'Raag toddee (baanee bhagataan kee)');
  assert.equal(plainTitle("tavai prasaadh sava'ye"), "Tavai Prasaadh Sava'ye");
  // Gurmukhi letters and vowel signs are never changed (only the verse marks would go).
  assert.equal(plainRoman('ਬਾਂਟੇ ਟ ਤ'), 'ਬਾਂਟੇ ਟ ਤ');
});
test('the reader\'s own transliteration lines keep BaniDB\'s spelling (they help pronounce)', () => {
  const src = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
  assert.match(src('../../app/pothi/shabad.tsx'), /\{l\.roman\}<\/Text>/, 'Kirtan Pothi reader line');
  assert.match(src('../../app/hukamnama.tsx'), /<Reader /, 'the Hukamnama, its audio day too, is in that reader');
  for (const f of ['../../src/Reader.tsx', '../../app/hukamnama.tsx', '../../app/sggs.tsx']) {
    let text = ''; try { text = src(f); } catch { continue; }
    assert.ok(!/plainRoman|plainTitle/.test(text), `${f} shows BaniDB's spelling as it is`);
  }
  assert.match(src('../../app/favorites.tsx'), /kind === 'shabad' && [^\n]*plainRoman\(kept\)/, 'Saved: a Shabad saved by an older version reads as plain words');
});

test('Paath audio screen: while recordings load or fail, no tile says "0 recordings"', () => {
  const all = baniFolders([], { 4: 3 });
  assert.ok(all.some((f) => f.baniId === 2 && f.count === 0), 'once the answer is in, an empty Nitnem bani is listed (truthfully 0)');
  assert.deepEqual(shownFolders(all, false).map((f) => f.baniId), [4], 'before then, only banis that already have recordings');
  assert.equal(shownFolders(all, true).length, all.length);
});

test('the reader and the "not added yet" note use the same tracks (offline copies included)', () => {
  const online = parseBaniTracks([{ id: 'a', title: 'Jaap Sahib', artist: 'R', audioUrl: 'https://sikhlive.com/a.mp3', credit: 'C', timed: false }]);
  const saved = [{ ...online[0], id: 's', file: 'file:///s.mp3', savedAt: 1, words: 'file:///s.json', bani: 4, size: 1 },
    { ...online[0], id: 'n', file: 'file:///n.mp3', savedAt: 1, words: '', bani: 4, size: 1 }];
  assert.deepEqual(readerBaniTracks('ready', online, saved, 4).map((t) => t.id), ['a']);
  assert.deepEqual(readerBaniTracks('offline', online, saved, 4).map((t) => t.id), ['s'], 'without internet: the saved copy with timings');
  assert.deepEqual(readerBaniTracks('offline', online, saved, 2), []);
  assert.deepEqual(Object.keys(savedBanis(saved)), ['4']);
  assert.deepEqual(savedBanis(saved)[4].map((t) => t.id), ['s']);
});

test('a part or a sung recording plays but is not followed by its length', () => {
  const [whole, part] = parseBaniTracks([
    { id: 'a', title: 'Sukhmani Sahib', audioUrl: 'https://sikhlive.com/a.mp3', timed: false },
    { id: 'b', title: 'Sukhmani Sahib Part 2', audioUrl: 'https://sikhlive.com/b.mp3', timed: false, follow: false },
  ]);
  assert.ok(!('follow' in whole) && part.follow === false);
  assert.deepEqual(Object.keys(parseLibraryBanis({ banis: [{ baniId: 31, tracks: [{ id: 'a', title: 'T', audioUrl: 'https://sikhlive.com/a.mp3' }] }, { baniId: 2, tracks: [] }] })), ['31']);
  assert.match(read('../library/ReaderAudio.tsx'), /followsByLength\(track, /);
  assert.match(read('../readaudio/logic.ts'), /t\.timed === false && t\.follow !== false/);
  assert.match(read('../library/ReaderAudio.tsx'), /readerBaniTracks\(load, online, saved/);
  // The note under the bar says so: it does not promise the text moves along by the recording's length.
  assert.match(read('../library/ReaderAudio.tsx'), /track\.follow === false \? PLAY_ONLY_NOTE : ROUGH_NOTE/);
});

test('wiring: load state, Try again, and the Library as a source with Bani audio fix alone', () => {
  const c = read('./components.tsx');
  assert.match(c, /on\('library'\) \|\| on\('bani_audio_fix'\)/);
  assert.match(c, /useLibraryBanis\(source\)/);
  assert.match(c, /onAction=\{rec\.reload\}/);
  const index = read('../../app/paath/index.tsx'), folder = read('../../app/paath/bani.tsx');
  for (const screen of [index, folder]) assert.match(screen, /<RecordingsState rec=\{rec\} lang=\{lang\} \/>/);
  assert.match(index, /const empty = settled && /);
  assert.match(index, /shownFolders\(/);
  assert.match(folder, /rec\.load === 'ready' && \(!folder \|\| !folder\.count\)/);
  // the server serves the bani list with Bani audio fix alone (backend/test.js checks it live)
  assert.match(read('../../backend/server.js'), /parts\.length === 3 && parts\[2\] === 'banis'/);
});

test('the reciter drop-downs find a name typed in Gurmukhi, Hindi or English letters', () => {
  const all = ['All', 'Giani Ram Singh', 'Baba Baljeet Singh (Dadu Sahib Wale)', 'Bhai Tarlochan Singh', 'Harbans Singh (Jagadhari Wale)'].map((label) => ({ value: label, label, keywords: label }));
  const names = (q) => findReciters(all, q).map((c) => c.label);
  for (const q of ['baljeet', 'Baljit', 'ਬਲਜੀਤ', 'बलजीत']) assert.deepEqual(names(q), ['Baba Baljeet Singh (Dadu Sahib Wale)'], q);
  assert.deepEqual(names('ਤਰਲੋਚਨ'), ['Bhai Tarlochan Singh']);
  assert.deepEqual(names('qqqq'), []);
  assert.equal(names('').length, 5);
  const src = read('./components.tsx');
  assert.equal(src.match(/filter=\{findReciters\}/g).length, 2, 'both drop-downs');
});

test('Follow along: the speed stands together, whole, on a line that wraps', () => {
  const c = read('./components.tsx'), bar = c.slice(c.indexOf('export function FollowBar'));
  assert.match(bar, /label=\{narrow \? '' : tr\('restart', L\)\} accessibilityLabel=\{tr\('restart', L\)\}/, 'on a phone the speed stands on the first row, not half under the player');
  assert.match(bar, /flexWrap: 'wrap'[^\n]*\n\s*\{fa\.started/);
  assert.doesNotMatch(bar.slice(0, bar.indexOf('fa.timedItems')), /<ScrollRow/);
});

let failed = 0;
for (const [name, fn] of tests) {
  try { fn(); console.log('ok  :', name); } catch (e) { failed++; console.error('FAIL:', name, '\n', e.message); }
}
if (failed) { console.error(`\n${failed} failed`); process.exit(1); }
console.log(`\n${tests.length} paath audio tests passed`);
