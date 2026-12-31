// Tests for src/pothi/logic.ts (Kirtan Pothi): first-letter search, BaniDB parsing, track matching and picking,
// list ordering and storage. Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/pothi/logic.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  EMPTY, clearRecent, putBack, restoreRecent, FAV_ID, FAV_NAME, KEYBOARD_ROWS, MAX_ITEMS, MAX_LISTS, MAX_RECENT, listFull, listsFull, RAAGS, SPEEDS, SPEED_NAMES,
  addToList, angOf, cleanLetters, cleanPrefs, cleanState, cleanWords, createList, credits, deleteList, firstLetters, inList, keptIds,
  letterOf, lineAt, listById, listsWith, matchLines, matchesLetters, move, moveItem, moveList, newListId, parseAngShabads, parseSavedShabad,
  parseSearch, parseShabad, parseTracks, pickTrack, pushRecent, refOf, removeFromList, renameList, searchSaved, shareText, stepInList,
  titleLine, wordsMode, wordsQuery, SOURCES, parseKirtanList, filterKirtan, letterQuery, addLetter, dropLetter,
  scriptRuns,
} from './logic.ts';
import { S } from './strings.ts';
import { matchVerses, readerFocus } from '../library/wordsync.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

// A line in BaniDB's shape (trimmed from GET /v2/shabads/1233, checked 2026-10-26). Placeholder English is ours.
const line = (verseId, gurmukhi, extra = {}) => ({
  verseId, shabadId: 1233, verse: { unicode: gurmukhi }, larivaar: { unicode: gurmukhi.replace(/ /g, '') },
  transliteration: { en: `roman ${verseId}` }, translation: { en: { bdb: '', ssk: `English ${verseId}`, ms: 'other' }, pu: { ss: { unicode: `ਪੰਜਾਬੀ ${verseId}` } } },
  pageNo: 319, lineNo: verseId - 10, ...extra,
});
const raw = {
  shabadInfo: { shabadId: 1233, pageNo: 319, raag: { raagId: 7, unicode: 'ਰਾਗੁ ਗਉੜੀ', english: 'Raag Gauree' }, writer: { english: 'Guru Arjan Dev Ji' } },
  navigation: { previous: 1232, next: 1234 },
  verses: [line(11, 'ਗਉੜੀ ਮਹਲਾ ੫ ॥'), line(12, 'ਸਚੁ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਏਹ ਰਤਨਾ ਖਾਣੀ ॥'), line(13, 'ਮਨਿ ਮਾਨਿਐ ਅੰਮ੍ਰਿਤ ਰਸੁ ਪੀਜੈ ॥੧॥ ਰਹਾਉ ॥'), { verseId: 99 }, line(14, 'ਹੋਰ ਸ਼ਬਦ ॥', { shabadId: 7 })],
};

test('first letters of a line: one per word, vowels as their carrier, dotted letters plain, ॥ and Rahao ignored', () => {
  assert.equal(firstLetters('ਸਚੁ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ॥'), 'ਸਨਕਪ');
  assert.equal(firstLetters('ਆਦਿ ਸਚੁ ਜੁਗਾਦਿ ਸਚੁ ॥'), 'ਅਸਜਸ');
  assert.equal(firstLetters('ਇਕੁ ਊਚਾ ਏਕੋ ਓਹੁ ਐਸਾ'), 'ੲੳੲੳਅ');
  assert.equal(firstLetters('ਸ਼ਬਦੁ ਖ਼ਾਲਸ ੜਾੜਾ'), 'ਸਖੜ');
  assert.equal(firstLetters('ਮਨਿ ਮਾਨਿਐ ਪੀਜੈ ॥੧॥ ਰਹਾਉ ॥'), 'ਮਮਪ');
  assert.equal(letterOf('ਾ'), '');
});

test('typed letters are cleaned to letters only, and matched at the start or anywhere', () => {
  assert.equal(cleanLetters(' ਸ ਨ-ਕ1ਪa '), 'ਸਨਕਪ');
  assert.equal(cleanLetters('ਆਸ਼'), 'ਅਸ');
  assert.ok(matchesLetters('ਸਚੁ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ', 'ਸਨਕ'));
  assert.ok(!matchesLetters('ਸਚੁ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ', 'ਨਕਪ'));
  assert.ok(matchesLetters('ਸਚੁ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ', 'ਨਕਪ', true));
  assert.ok(!matchesLetters('ਸਚੁ ਨਾਮੁ', ''));
});

test('the on-screen keyboard has all 35 letters once', () => {
  const keys = KEYBOARD_ROWS.flat();
  assert.equal(keys.length, 35);
  assert.equal(new Set(keys).size, 35);
  assert.ok(keys.every((k) => cleanLetters(k) === k));
});

test('offline first-letter search finds Shabads kept on the phone by any of their lines', () => {
  const s = parseShabad(raw);
  assert.deepEqual(searchSaved([s], 'ਮਮਅ').map((r) => r.id), [1233]);
  assert.deepEqual(searchSaved([s], 'ਅਰ'), []);
  assert.deepEqual(searchSaved([s], 'ਅਰ', true).map((r) => r.id), [1233]);
  assert.deepEqual(searchSaved([s], 'ਸ'), [], 'one letter is too few');
});

test('a Shabad from BaniDB: lines of this Shabad only, translations with who wrote them, larivaar, place', () => {
  const s = parseShabad(raw);
  assert.equal(s.id, 1233);
  assert.equal(s.lines.length, 3, 'a line without text and a line of another Shabad are dropped');
  assert.equal(s.lines[1].english, 'English 12');
  assert.equal(s.lines[1].englishBy, 'Dr. Sant Singh Khalsa', 'bdb is empty, so the next one in the Reader order is used');
  assert.equal(s.lines[1].punjabiBy, 'Prof. Sahib Singh');
  assert.equal(s.lines[1].larivaar, 'ਸਚੁਨਾਮੁਕਰਤਾਪੁਰਖੁਏਹਰਤਨਾਖਾਣੀ॥');
  assert.equal(s.ang, 319);
  assert.equal(s.raag, 'Raag Gauree');
  assert.equal(s.next, 1234);
  assert.equal(parseShabad({ shabadInfo: {}, verses: [] }), null);
  assert.equal(parseShabad(null), null);
});

test('the title line skips headings; a saved copy is read back the same', () => {
  const s = parseShabad(raw);
  assert.equal(titleLine(s.lines).gurmukhi, 'ਸਚੁ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਏਹ ਰਤਨਾ ਖਾਣੀ ॥');
  assert.deepEqual(refOf(s), { id: 1233, first: 'ਸਚੁ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਏਹ ਰਤਨਾ ਖਾਣੀ ॥', roman: 'roman 12', ang: 319, raag: 'Raag Gauree' });
  assert.deepEqual(parseSavedShabad(JSON.stringify(s)), s);
  assert.equal(parseSavedShabad('{oops'), null);
  assert.equal(parseSavedShabad(JSON.stringify({ ...s, lines: [] })), null);
});

test('an Ang page is grouped into its Shabads in page order; search hits open their Shabad', () => {
  const page = [line(1, 'ਗਉੜੀ ਮਹਲਾ ੫ ॥', { shabadId: 5 }), line(2, 'ਪਹਿਲੀ ਲਾਈਨ ਇਥੇ ਹੈ ॥', { shabadId: 5 }), line(3, 'ਦੂਜਾ ਸ਼ਬਦ ਇਥੇ ਸ਼ੁਰੂ ॥', { shabadId: 6 })];
  assert.deepEqual(parseAngShabads({ page }).map((r) => [r.id, r.first]), [[5, 'ਪਹਿਲੀ ਲਾਈਨ ਇਥੇ ਹੈ ॥'], [6, 'ਦੂਜਾ ਸ਼ਬਦ ਇਥੇ ਸ਼ੁਰੂ ॥']]);
  const r = parseSearch({ resultsInfo: { totalResults: 41, pages: { totalPages: 3 } }, verses: [{ ...line(12, 'ਸਚੁ ਨਾਮੁ'), raag: { english: 'Raag Gauree' } }, {}] });
  assert.equal(r.total, 41);
  assert.equal(r.pages, 3);
  assert.deepEqual(r.hits.map((h) => [h.id, h.raag]), [[1233, 'Raag Gauree']]);
});

test('"waheguru" in English letters finds Waheguru; a leading w is read as v (audit M6)', () => {
  for (const w of ['waheguru', 'Waheguru', 'vaheguru', 'vaahiguroo']) assert.deepEqual(wordsQuery(cleanWords(w), false), { kind: 'gurmukhi', q: 'ਵਾਹਿਗੁਰੂ' }, w);
  assert.deepEqual(wordsQuery('waheguru waheguru', false), { kind: 'gurmukhi', q: 'ਵਾਹਿਗੁਰੂ ਵਾਹਿਗੁਰੂ' });
  assert.deepEqual(wordsQuery('mere man', false), { kind: 'roman', q: 'mere man' });
  assert.deepEqual(wordsQuery('waho waho', false), { kind: 'roman', q: 'vaho vaho' });
  assert.deepEqual(wordsQuery('waheguru', true), { kind: 'english', q: 'waheguru' }, 'English meaning search is left as typed');
  assert.deepEqual(wordsQuery('ਮੇਰੇ ਮਨ', false), { kind: 'gurmukhi', q: 'ਮੇਰੇ ਮਨ' });
});

test('words search mode, Ang numbers (also in Gurmukhi digits) and the raag list', () => {
  assert.equal(wordsMode('ਮੇਰੇ ਮਨ', false), 'gurmukhi');
  assert.equal(wordsMode('mere man', false), 'roman');
  assert.equal(wordsMode('peace', true), 'english');
  assert.equal(cleanWords('  mere, man!! '), 'mere man');
  assert.equal(angOf('319'), 319);
  assert.equal(angOf('੩੧੯'), 319);
  assert.equal(angOf('0'), null);
  assert.equal(angOf('1431'), null);
  assert.equal(angOf('12a'), null);
  assert.equal(RAAGS.length, 31);
  assert.ok(RAAGS.every((r, i) => r.from <= r.to && (i === 0 || r.from >= RAAGS[i - 1].from)));
});

test('play along: attached tracks first, suggestions after, https only, each once', () => {
  const tk = (id, extra = {}) => ({ id: id.padEnd(12, '0'), title: `T ${id}`, artist: 'A', audioUrl: `https://sikhlive.com/${id}.mp3`, credit: 'Source: SikhLive.com', words: false, ...extra });
  const list = parseTracks({ attached: [tk('a1'), tk('a2', { audioUrl: 'http://x/a.mp3' })], suggested: [tk('b1', { score: 0.8, words: true }), tk('a1'), { id: 'bad' }] });
  assert.deepEqual(list.map((t) => [t.id.slice(0, 2), t.attached]), [['a1', true], ['b1', false]]);
  assert.equal(list[1].score, 0.8);
  assert.equal(list[1].words, true);
  assert.equal(pickTrack(list, null, null).id, list[0].id, 'the best match plays: attached first');
  assert.equal(pickTrack(list, list[1].id, null).id, list[1].id, 'the person\'s pick wins');
  assert.equal(pickTrack(list, null, `library:${list[1].id}`).id, list[1].id, 'else the one already playing');
  assert.equal(pickTrack([], null, null), null);
  assert.deepEqual(parseTracks(null), []);
});

test('lines sent for suggestions: the first real line and the Rahao line', () => {
  assert.deepEqual(matchLines(parseShabad(raw)), ['roman 12', 'roman 13']);
});

test('word timings follow a Shabad line by line (the Reader\'s matcher, same Ang and line)', () => {
  const s = parseShabad(raw);
  const words = (g, start) => g.split(' ').map((w, i) => ({ w, start: start + i, end: start + i + 0.9, sung: true }));
  const tm = { id: 'x', text: '', starts: [], at: [], lines: [] };
  [[s.lines[1], 10], [s.lines[2], 30], [s.lines[1], 50]].forEach(([l, t0]) => {
    const ws = words(l.gurmukhi, t0);
    ws.forEach((w, wi) => { tm.starts.push(w.start); tm.at.push([tm.lines.length, wi]); });
    tm.lines.push({ ang: l.ang, line: l.line, words: ws, start: ws[0].start, end: ws[ws.length - 1].end });
  });
  const m = matchVerses(tm, s.lines);
  assert.equal(readerFocus(tm, m, 12), 1);
  assert.equal(readerFocus(tm, m, 31), 2);
});

test('without timings the highlight follows the line a third of the way down', () => {
  const boxes = [{ y: 0, h: 100 }, { y: 100, h: 100 }, undefined, { y: 300, h: 100 }];
  assert.equal(lineAt(boxes, 0, 300), 0);
  assert.equal(lineAt(boxes, 50, 300), 1);
  assert.equal(lineAt(boxes, 250, 300), 3);
  assert.equal(SPEEDS.length, SPEED_NAMES.length);
});

test('copy and share text: what is shown, where it is, and the credit with the translator', () => {
  const s = parseShabad(raw);
  const txt = shareText(s, { larivaar: false, roman: true, english: true, punjabi: false });
  assert.ok(txt.startsWith('ਗਉੜੀ ਮਹਲਾ ੫ ॥\nroman 11\nEnglish 11\n\n'));
  assert.ok(txt.includes('Sri Guru Granth Sahib Ji, Ang 319 · Raag Gauree · Guru Arjan Dev Ji'));
  assert.ok(txt.endsWith('English translation: Dr. Sant Singh Khalsa.'));
  assert.ok(!txt.includes('ਪੰਜਾਬੀ'));
  const lv = shareText(s, { larivaar: true, roman: false, english: false, punjabi: true });
  assert.ok(lv.startsWith('ਗਉੜੀਮਹਲਾ੫॥\nਪੰਜਾਬੀ 11'));
  assert.ok(credits(s, { english: false, punjabi: true }).includes('Punjabi translation: Prof. Sahib Singh'));
});

const ref = (id, first = `ਲਾਈਨ ${id}`) => ({ id, first, roman: '', ang: 1, raag: '' });

test('lists: create, rename, delete; Favourites always there, first, and cannot be renamed or deleted', () => {
  let s = EMPTY;
  const id = newListId(s, 7);
  s = createList(s, '  Sukhmani  evening ', id);
  assert.equal(listById(s, id).name, 'Sukhmani evening');
  assert.equal(createList(s, '   ', 'x2'), null);
  assert.equal(createList(s, 'Dup', id), null, 'ids are unique');
  assert.notEqual(newListId(s, 7), id);
  s = renameList(s, id, 'Morning');
  assert.equal(listById(s, id).name, 'Morning');
  assert.equal(renameList(s, FAV_ID, 'X'), null);
  assert.equal(deleteList(s, FAV_ID), s);
  s = deleteList(s, id);
  assert.deepEqual(s.lists.map((l) => l.id), [FAV_ID]);
});

test('lists: add once, remove, saved shabads, next and previous Shabad', () => {
  let s = createList(EMPTY, 'Kirtan', 'k1');
  for (const i of [1, 2, 3]) s = addToList(s, 'k1', ref(i));
  s = addToList(s, 'k1', ref(2));
  assert.deepEqual(listById(s, 'k1').items.map((x) => x.id), [1, 2, 3]);
  assert.equal(stepInList(s, 'k1', 2).id, 3);
  assert.equal(stepInList(s, 'k1', 2, -1).id, 1);
  assert.equal(stepInList(s, 'k1', 3), null, 'nothing after the last');
  assert.equal(stepInList(s, 'k1', 9), null);
  s = removeFromList(s, 'k1', 2);
  assert.deepEqual(listById(s, 'k1').items.map((x) => x.id), [1, 3]);
  s = addToList(s, FAV_ID, ref(3));
  assert.ok(inList(s, FAV_ID, 3));
  assert.deepEqual(listsWith(s, 3), [FAV_ID, 'k1']);
  assert.deepEqual([...keptIds(s)].sort(), [1, 3]);
  s = removeFromList(s, FAV_ID, ref(3).id);
  assert.ok(!inList(s, FAV_ID, 3));
  assert.equal(addToList(s, 'nope', ref(5)), s);
  assert.equal(addToList(s, 'k1', { id: 0, first: 'x' }), s, 'a bad Shabad is not added');
});

test('ordering: move an item, move lists (Favourites stays first)', () => {
  assert.deepEqual(move([1, 2, 3, 4], 0, 2), [2, 3, 1, 4]);
  assert.deepEqual(move([1, 2, 3, 4], 3, 0), [4, 1, 2, 3]);
  assert.deepEqual(move([1, 2, 3], 1, 9), [1, 3, 2], 'clamped to the end');
  const same = [1, 2];
  assert.equal(move(same, 5, 0), same);
  let s = createList(EMPTY, 'K', 'k1');
  for (const i of [1, 2, 3]) s = addToList(s, 'k1', ref(i));
  s = moveItem(s, 'k1', 2, 0);
  assert.deepEqual(listById(s, 'k1').items.map((x) => x.id), [3, 1, 2]);
  s = createList(createList(s, 'A', 'a1'), 'B', 'b1');
  s = moveList(s, 3, 1);
  assert.deepEqual(s.lists.map((l) => l.id), [FAV_ID, 'b1', 'k1', 'a1']);
  assert.equal(moveList(s, 2, 0), s, 'nothing moves above Favourites');
});

test('recent: newest first, each once, capped', () => {
  let s = EMPTY;
  for (let i = 1; i <= MAX_RECENT + 5; i++) s = pushRecent(s, ref(i));
  s = pushRecent(s, ref(10));
  assert.equal(s.recent.length, MAX_RECENT);
  assert.equal(s.recent[0].id, 10);
  assert.equal(s.recent.filter((x) => x.id === 10).length, 1);
});

test('undo: Clear and Remove can be taken back, and what was done since stays', () => {
  let s = createList(EMPTY, 'K', 'k1');
  for (const i of [1, 2, 3]) s = pushRecent(addToList(s, 'k1', ref(i)), ref(i));
  const cleared = pushRecent(clearRecent(s), ref(9));
  assert.deepEqual(restoreRecent(cleared, s.recent).recent.map((x) => x.id), [9, 3, 2, 1]);
  const without = addToList(removeFromList(s, 'k1', 2), 'k1', ref(4));
  assert.deepEqual(listById(putBack(without, 'k1', ref(2), 1), 'k1').items.map((x) => x.id), [1, 2, 3, 4]);
  assert.equal(putBack(s, 'k1', ref(2), 0), s, 'never twice');
});
test('Ang: Go always answers, and the hint for a new list fits its box (L16, L3)', () => {
  assert.equal(angOf(''), null);
  assert.equal(S.angBad, 'Type an Ang from 1 to 1430.');
  const screen = readFileSync(new URL('../../app/pothi/index.tsx', import.meta.url), 'utf8');
  assert.match(screen, /!angOf\(angText\) && \(angText \|\| askedAng\)/, 'an empty box is answered after Go');
  assert.ok(S.newListHint.length <= 18, S.newListHint);
});

test('storage: saved data round-trips; damaged data never crashes and keeps Favourites', () => {
  let s = createList(EMPTY, 'K', 'k1');
  s = addToList(addToList(s, FAV_ID, ref(4)), 'k1', ref(5));
  s = { ...pushRecent(s, ref(6)), prefs: { ...s.prefs, size: 30, night: true } };
  assert.deepEqual(cleanState(JSON.stringify(s)), s);
  for (const bad of [null, '', '{oops', '[]', '{"lists":"x"}', JSON.stringify({ lists: [{ id: 'BAD ID', name: 'x' }, { id: 'k1', items: [{ id: -1, first: 'x' }, ref(2), ref(2)] }], prefs: { size: 999, speed: 9, night: 'yes' } })]) {
    const c = cleanState(bad);
    assert.equal(c.lists[0].id, FAV_ID);
    assert.equal(c.lists[0].name, FAV_NAME);
    assert.ok(c.prefs.size <= 48 && c.prefs.size >= 16 && c.prefs.speed < SPEEDS.length && typeof c.prefs.night === 'boolean');
  }
  const c = cleanState(JSON.stringify({ lists: [{ id: 'k1', name: '', items: [ref(2), ref(2), { id: 3 }] }] }));
  assert.deepEqual(c.lists.map((l) => l.id), [FAV_ID, 'k1'], 'Favourites is added back, first');
  assert.equal(c.lists[1].name, 'My list');
  assert.deepEqual(c.lists[1].items.map((x) => x.id), [2]);
  const many = { lists: [{ id: 'k1', name: 'K', items: Array.from({ length: MAX_ITEMS + 10 }, (_, i) => ref(i + 1)) }] };
  assert.equal(cleanState(JSON.stringify(many)).lists[1].items.length, MAX_ITEMS);
  assert.equal(cleanPrefs({ size: 27 }).size, 28, 'text size snaps to the 2-point steps');
});

test('Shabads with kirtan: parsing and the source filter (Dasam Bani never mixed with Guru Granth Sahib)', () => {
  const raw = { shabads: [
    { id: 2, first: 'ਪਹਿਲੀ', roman: 'pahili', ang: 9, source: 'G', tracks: 2 },
    { id: 3, first: 'ਦੂਜੀ', roman: 'duji', ang: null, source: 'D', tracks: 1 },
    { id: 4, first: 'ਤੀਜੀ', roman: '', source: 'A', tracks: 1 },
    { id: 5, first: '', roman: 'only roman', source: 'X', tracks: 1 },
    { id: 2, first: 'repeat', tracks: 1 }, { id: 0, first: 'bad', tracks: 1 }, { id: 6, first: 'no tracks', tracks: 0 }, null,
  ] };
  const l = parseKirtanList(raw);
  assert.deepEqual(l.shabads.map((s) => s.id), [2, 3, 4, 5], 'bad, repeated and empty rows are dropped');
  assert.equal(l.shabads[0].ang, 9); assert.equal(l.shabads[0].raag, ''); assert.equal(l.shabads[0].sourceLabel, 'Sri Guru Granth Sahib');
  assert.equal(l.shabads[1].sourceLabel, 'Dasam Bani');
  assert.equal(l.shabads[3].source, '', 'an unknown source is not shown as another one');
  assert.equal(l.shabads[3].first, 'only roman', 'roman is shown when there is no Gurmukhi');
  assert.deepEqual(l.sources.map((x) => `${x.code}:${x.count}`), ['G:1', 'A:1', 'D:1'], 'sources in BaniDB order, with counts');
  assert.deepEqual(filterKirtan(l.shabads, 'D').map((s) => s.id), [3]);
  assert.deepEqual(filterKirtan(l.shabads, 'G').map((s) => s.id), [2]);
  assert.equal(filterKirtan(l.shabads, null).length, 4);
  assert.equal(SOURCES.A, 'Amrit Keertan');
  assert.deepEqual(parseKirtanList(null), { sources: [], shabads: [] });
});

test('every source has its own label: Bhai Gurdas Ji (B) and Bhai Gurdas Singh Ji (S) are different works', () => {
  const labels = Object.values(SOURCES);
  assert.equal(new Set(labels).size, labels.length, `two sources share a label: ${labels.join(' | ')}`);
  assert.equal(SOURCES.B, 'Bhai Gurdas Ji Vaaran');
  assert.equal(SOURCES.S, 'Bhai Gurdas Singh Ji Vaaran');
  const backend = readFileSync(new URL('../../backend/pothi.js', import.meta.url), 'utf8');
  for (const l of labels) assert.ok(backend.includes(`'${l}'`), `backend/pothi.js lacks the label ${l}`);
});

test('first letters from any of the three keypads: Gurmukhi and Devanagari search Gurmukhi, English searches roman', () => {
  assert.deepEqual(letterQuery('ਸਨਕ'), { roman: false, q: 'ਸਨਕ', count: 3 });
  assert.deepEqual(letterQuery('स न क'), { roman: false, q: 'ਸਨਕ', count: 3 });
  assert.deepEqual(letterQuery('उअइ'), { roman: false, q: 'ੳਅੲ', count: 3 });
  assert.deepEqual(letterQuery('SnK, 1'), { roman: true, q: 's n k', count: 3 });
  assert.deepEqual(letterQuery('wg'), { roman: true, q: 'v g', count: 2 });
  assert.deepEqual(letterQuery(''), { roman: false, q: '', count: 0 });
});
test('a keypad key adds a letter; a letter of the other family starts again; Delete takes a dotted letter whole', () => {
  assert.equal(addLetter('ਸ', 'ਨ'), 'ਸਨ');
  assert.equal(addLetter('ਸ', 'क'), 'ਸक');
  assert.equal(addLetter('ਸਨ', 'k'), 'k');
  assert.equal(addLetter('sn', 'ਕ'), 'ਕ');
  assert.equal(dropLetter('क' + 'ड़'.normalize('NFC')), 'क');
  assert.equal(dropLetter('sn'), 's');
});
test('Devanagari digits open an Ang too', () => assert.equal(angOf('७००'), 700));

test('a full list, or as many lists as there can be, is said in the sheet and never answered with "Added"', () => {
  const full = { ...EMPTY, lists: [...EMPTY.lists, { id: 'a', name: 'A', items: Array.from({ length: MAX_ITEMS }, (_, i) => ({ id: i + 1, first: 'ਸ', roman: '', ang: 1, raag: '' })) }] };
  assert.equal(listFull(full, 'a'), true); assert.equal(listFull(full, FAV_ID), false); assert.equal(listFull(EMPTY, 'none'), false);
  assert.equal(listsFull(EMPTY), false); assert.equal(listsFull({ ...EMPTY, lists: Array.from({ length: MAX_LISTS }, (_, i) => ({ id: `l${i}`, name: 'x', items: [] })) }), true);
  const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  const sheet = read('../../app/pothi/shabad.tsx').split('function ListPicker')[1];
  assert.match(sheet, /if \(!has && listFull\(st, listId\)\) return say\(S\.listFull\);/); assert.match(sheet, /if \(listsFull\(st\)\) return say\(S\.listsFull\(MAX_LISTS\)\);/);
  assert.match(sheet, /const \[said, say\] = useState\(''\)/, 'the note stands in the sheet, not behind it');
  assert.match(read('../../app/pothi/gutka.tsx'), /full \? <Text[^>]*>\{S\.listsFull\(MAX_LISTS\)\}/);
});
test('deleting a list on a page opened by its address leads to My Gutka, never to Home', () => {
  assert.match(readFileSync(new URL('../../app/pothi/list.tsx', import.meta.url), 'utf8'), /deleteList\(s, list\.id\)\); router\.dismissTo\('\/pothi\/gutka' as never\);/);
});
test('the words box writes each language in its own letters', () => {
  assert.match(readFileSync(new URL('../../app/pothi/index.tsx', import.meta.url), 'utf8'), /typo\('body', words \|\| S\.wordsPlaceholder\)\.fontFamily/);
  assert.match(readFileSync(new URL('../../app/pothi/shabad.tsx', import.meta.url), 'utf8'), /hindi && l\.hindi \?[^\n]*fontFamily: fonts\.devanagari/, 'the Hindi meaning too');
});
test('a sentence with two scripts is drawn each in its own letters', () => {
  const r = scriptRuns('For "ਸਚੁ ਨਾਮੁ" tap स न क.');
  assert.equal(r.map((x) => x.text).join(''), 'For "ਸਚੁ ਨਾਮੁ" tap स न क.', 'nothing is lost');
  assert.deepEqual(r.filter((x) => x.hi).map((x) => x.text), ['स', 'न', 'क']); assert.deepEqual(r.filter((x) => x.pa).map((x) => x.text), ['ਸਚੁ', 'ਨਾਮੁ']);
  assert.ok(!scriptRuns('हाँ।')[1].hi, 'the danda goes with the sentence');
});

test('the recordings of a Shabad: long names go in the drop-down, whole; the line above the page follows Night (job G, 31 Dec 2026)', () => {
  const bar = readFileSync(new URL('./PlayAlong.tsx', import.meta.url), 'utf8');
  assert.match(bar, /shortLabel\(nameOf\(x\)\) !== nameOf\(x\)/); assert.match(bar, /tracks\.length > 1 && inBox \?/);
  assert.match(readFileSync(new URL('../../app/pothi/shabad.tsx', import.meta.url), 'utf8'), /usePageNight\(p\.night, t\.bg\)/);
});
test('a shared Shabad has its meanings as on the screen, without "~"', () => {
  const s = { id: 1, ang: 1, raag: '', writer: '', lines: [{ gurmukhi: 'ਸਤਿ ਨਾਮੁ ॥', larivaar: '', roman: '', hindiLetters: '', punjabi: 'ਸੱਚ ~ ਨਾਮ', hindi: 'सच ~ नाम', english: '' }] };
  const t = shareText(s, { larivaar: false, roman: false, english: false, punjabi: true, hindi: true });
  assert.ok(!t.includes('~') && t.includes('सच, नाम') && t.startsWith('ਸਤਿ ਨਾਮੁ ॥'), t);
});

console.log(`\n${n} tests passed`);
