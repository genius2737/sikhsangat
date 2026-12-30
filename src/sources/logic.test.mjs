// Tests for src/sources/logic.ts (Granths and Banis, feat_sources): parsing BaniDB lines, folders built from the /banis
// list (completeness and order), versions, sections, targets, search, errors, Follow along pacing and offline copies.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/sources/logic.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  API_BANI_COUNT, CHANDI_DI_VAAR, DASAM_FEATURED, DASAM_IDS, DASAM_REVIEW_IDS, DASAM_STARTS, MIN_LINE_MS, NITNEM_IDS, PAGES, SEARCH_SOURCES,
  SHABAD_RUNS, SOURCES, aidsOf, buildFolders, chapterText, completeness, inPages, lengthChoices, lineMs, pageOf, parseLine, parseReaderKey,
  parseSearch, parseTarget, problemOf, readerKey, savedTitle, searchPath, sectionsOf, shabadPage, targetParams, touchKey, baniVerses,
  NANDLAL_STARTS, hitTarget, isKabit, chapters, cleanLast, lastHref, lastPlace, unitOf,
} from './logic.ts';
import { NITNEM } from '../data/nitnem.ts';
import { S, unitName } from './strings.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const sample = (f) => JSON.parse(readFileSync(fileURLToPath(new URL(`../../scripts/samples/${f}`, import.meta.url)), 'utf8'));
const BANIS = sample('banis-all.json').items;

// A line in BaniDB's shape (trimmed from GET /v2/angs/1/D, checked 2026-11-20). The English is a placeholder of ours.
const dLine = {
  verseId: 74212, shabadId: 7402, verse: { unicode: 'ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥' }, larivaar: { unicode: 'ੴਸਤਿਗੁਰਪ੍ਰਸਾਦਿ॥' },
  translation: { en: { bdb: 'English placeholder' }, pu: { ss: { unicode: '' }, ft: { unicode: '' }, bdb: { unicode: 'ਪੰਜਾਬੀ ਅਰਥ' } }, hi: {} },
  transliteration: { en: 'ikOankaar satigur prasaadh ||', hi: 'ੴ सतिगुर प्रसादि ॥' }, pageNo: 1, lineNo: 74212, source: { sourceId: 'D' },
};

test('a D line: Gurmukhi, English, Punjabi meaning, Hindi transliteration, no invented Hindi meaning', () => {
  const v = parseLine(dLine);
  assert.equal(v.gurmukhi, 'ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥');
  assert.equal(v.english, 'English placeholder');
  assert.equal(v.punjabi, 'ਪੰਜਾਬੀ ਅਰਥ');
  assert.equal(v.hindiTranslit, 'ੴ सतिगुर प्रसादि ॥');
  assert.equal(v.hindi, undefined);
  assert.equal(v.source, 'D');
  assert.equal(v.ang, 1);
});
test('Hindi transliteration that is only Gurmukhi is not shown as one', () => {
  const v = parseLine({ ...dLine, transliteration: { en: 'x', hi: 'ਸਤਿਗੁਰ' } });
  assert.equal(v.hindiTranslit, undefined);
});
test('a G line from the real sample keeps its Hindi meaning; lines without Gurmukhi are dropped', () => {
  const g = sample('angs-1-G.json');
  const verses = pageOf(g).verses;
  assert.ok(verses.length > 0);
  assert.equal(parseLine({ verseId: 1 }), null);
  const a = aidsOf(verses);
  assert.equal(a.english, true);
});
test('aids are offered only where some verse has them', () => {
  const a = aidsOf([parseLine(dLine)]);
  assert.deepEqual(a, { english: true, translit: true, punjabi: true, hindi: false, hindiTranslit: true });
});

test('completeness: every bani BaniDB lists is in a folder', () => {
  assert.equal(BANIS.length, API_BANI_COUNT);
  const f = buildFolders(BANIS);
  const c = completeness(BANIS, f);
  assert.deepEqual(c.missing, []);
  assert.equal(c.shown, API_BANI_COUNT);
  assert.ok(BANIS.some((b) => b.ID === 36), 'Dukh Bhanjani Sahib (36) is listed');
});
test('a bani BaniDB adds later lands in Other banis, marked to be confirmed', () => {
  const f = buildFolders([...BANIS, { ID: 999, token: 'new', gurmukhiUni: 'ਨਵੀਂ' }]);
  const other = f.find((x) => x.id === 'other');
  assert.ok(other.banis.some((b) => b.id === 999 && b.needsReview));
  assert.deepEqual(completeness([...BANIS, { ID: 999 }], f).missing, []);
});
test('Nitnem folder: the seven banis in their daily order, same as the Nitnem screen', () => {
  const f = buildFolders(BANIS);
  assert.equal(f[0].id, 'nitnem');
  assert.deepEqual(f[0].banis.map((b) => b.id), NITNEM.map((b) => b.id));
  assert.deepEqual(NITNEM_IDS, NITNEM.map((b) => b.id));
  assert.equal(f[0].needsReview, false);
});
test('M12: plain names on the Granths tiles: no source letters, and Bhai Nand Lal Ji is not called Vaaran', () => {
  for (const lang of ['en', 'pa', 'hi']) {
    for (const k of ['dasamDetail', 'bhaiGurdasDetail', 'bhaiGurdasSinghDetail', 'rehitDetail', 'nandLal']) assert.doesNotMatch(S[lang][k], /BaniDB/, `${lang} ${k}`);
    assert.doesNotMatch(S[lang].nandLal, /Vaaran|ਵਾਰਾਂ|वारां/);
  }
  assert.doesNotMatch(SOURCES.N.en + SOURCES.N.pa, /Vaaran|ਵਾਰਾਂ/);
});

test('folders in order: Nitnem, Sukhmani, Dasam, Vaaran, Baarah Maha, then the rest by BaniDB position', () => {
  const ids = buildFolders(BANIS).map((x) => x.id);
  assert.deepEqual(ids.slice(0, 5), ['nitnem', 'sukhmani', 'dasam', 'vaaran', 'baarahmaha']);
  assert.deepEqual(ids.slice(5), ['other', 'saloks', 'raags', 'savaiye']);
});
test('inside every folder banis keep BaniDB order (never re-sorted alphabetically)', () => {
  const pos = new Map(BANIS.map((b, i) => [b.ID, i]));
  for (const f of buildFolders(BANIS).filter((x) => x.id !== 'nitnem')) {
    const p = f.banis.map((b) => pos.get(b.id));
    assert.deepEqual(p, [...p].sort((a, b) => a - b), f.id);
  }
});
test('Dasam Bani folder: the banis BaniDB gives source D, with Shabad Hazare Patshahi 10 (5) marked to be confirmed', () => {
  const d = buildFolders(BANIS).find((x) => x.id === 'dasam');
  for (const id of [...DASAM_IDS, ...DASAM_REVIEW_IDS, ...DASAM_FEATURED]) assert.ok(d.banis.some((b) => b.id === id), `bani ${id}`);
  assert.ok(d.banis.filter((b) => b.needsReview).every((b) => DASAM_REVIEW_IDS.includes(b.id)));
  // Shabad Hazare (3) is Gurbani of Sri Guru Granth Sahib Ji (Angs 96, 660, 721, 730, 795): never under Dasam Bani.
  assert.deepEqual(buildFolders(BANIS).filter((x) => x.banis.some((b) => b.id === 3)).map((x) => x.id), ['other']);
  assert.equal(CHANDI_DI_VAAR, 13);
});
test('Sukhmani Sahib has its own folder; placements BaniDB does not give are marked', () => {
  const f = buildFolders(BANIS);
  assert.deepEqual(f.find((x) => x.id === 'sukhmani').banis.map((b) => b.id), [31]);
  assert.ok(f.find((x) => x.id === 'vaaran').banis.every((b) => b.needsReview));
});

test('versions: offered only where they differ, never empty ones', () => {
  const items = [{ existsSGPC: 1, existsMedium: 1, existsTaksal: 1, existsBuddhaDal: 1 }, { existsSGPC: 0, existsMedium: 1, existsTaksal: 1, existsBuddhaDal: 1 }, { existsSGPC: 0, existsMedium: 0, existsTaksal: 0, existsBuddhaDal: 1 }];
  assert.deepEqual(lengthChoices(items), ['s', 'm', 'xt']);
  assert.deepEqual(lengthChoices([{ existsSGPC: 1, existsMedium: 1, existsTaksal: 1, existsBuddhaDal: 1 }]), ['s']);
});
test('a bani in one version from the real sample', () => {
  const v = baniVerses(sample('banis-2.json'), 's');
  assert.ok(v.length > 0 && v.every((x) => x.gurmukhi));
});
test('sections: a bani\'s header-2 lines, and each pauri of a Bhai Gurdas Ji Vaar', () => {
  const b = [{ gurmukhi: 'ਸਲੋਕੁ ॥', header: 2 }, { gurmukhi: 'x' }, { gurmukhi: 'ਅਸਟਪਦੀ ॥', header: 2 }].map((x, i) => ({ id: String(i), english: '', translit: '', ...x }));
  assert.deepEqual(sectionsOf(b), [{ label: 'ਸਲੋਕੁ', index: 0 }, { label: 'ਅਸਟਪਦੀ', index: 2 }]);
  const v = ['ਪਉੜੀ ੧ (ਮੰਗਲਾਚਰਣ)', 'x', 'ਪਉੜੀ ੨'].map((g, i) => ({ id: String(i), gurmukhi: g, english: '', translit: '' }));
  assert.equal(sectionsOf(v, 'B').length, 2);
  assert.deepEqual(sectionsOf(v, 'D'), []);
});

test('pages: D 1 to 1428 (Bachittar Natak and Zafarnama inside), B 1 to 40 (its page 0 is not shown), S 1 to 28', () => {
  assert.deepEqual([PAGES.D.first, PAGES.D.last, PAGES.B.first, PAGES.B.last, PAGES.S.last], [1, 1428, 1, 40, 28]);
  assert.ok(!inPages('B', 0), 'BaniDB\'s page 0 is two lines of two Kabits, not an opening of the Vaaran');
  assert.ok(DASAM_STARTS.every((s) => inPages('D', s.page)));
  assert.ok(!inPages('D', 1429) && !inPages('A', 1));
});
test('N and R shabads: ids only, no repeats, every run named by its writer', () => {
  for (const src of ['N', 'R']) {
    const all = SHABAD_RUNS[src].flatMap((r) => r.ids);
    assert.equal(new Set(all).size, all.length, src);
    assert.ok(SHABAD_RUNS[src].every((r) => r.writer && r.ids[0] === r.from));
  }
  assert.equal(SHABAD_RUNS.N.flatMap((r) => r.ids).length, 591);
  assert.equal(SHABAD_RUNS.R.flatMap((r) => r.ids).length, 37);
});
test('a shabad page: verses and BaniDB\'s links', () => {
  const p = shabadPage({ shabadInfo: { source: { sourceId: 'N' }, writer: { english: 'Bhai Nand Lal Ji' } }, navigation: { previous: 30000, next: 30002 }, verses: [dLine] });
  assert.deepEqual(p.nav, { previous: 30000, next: 30002 });
  assert.equal(p.source, 'N');
  assert.equal(p.writer, 'Bhai Nand Lal Ji');
});

test('targets: route params and reader keys round-trip; bad ones are refused', () => {
  const ts = [{ kind: 'page', src: 'D', n: 39 }, { kind: 'page', src: 'B', n: 1 }, { kind: 'shabad', src: 'B', n: 41150 }, { kind: 'shabad', src: 'N', n: 30001 }, { kind: 'bani', n: 13, len: 'm' }, { kind: 'keertan', n: 816 }];
  for (const t of ts) {
    assert.deepEqual(parseReaderKey(readerKey(t)), t);
    assert.deepEqual(parseTarget(targetParams(t)), t);
  }
  assert.equal(parseTarget({ kind: 'page', src: 'D', n: '1429' }), null);
  assert.equal(parseTarget({ kind: 'shabad', src: 'G', n: '5' }), null);
  assert.equal(parseTarget({ kind: 'bani', n: 'x' }), null);
  assert.equal(parseTarget({ kind: 'bani', n: '2', len: 'zz' }).len, 's');
  assert.equal(parseReaderKey('ang:5'), null);
  assert.equal(savedTitle({ kind: 'page', src: 'B', n: 3 }), 'Bhai Gurdas Ji Vaaran, Vaar 3');
});

test('search: one box across all, a source filter, the source kept on every hit', () => {
  assert.deepEqual(SEARCH_SOURCES, ['all', 'G', 'A', 'B', 'S', 'D', 'N', 'R']);
  assert.equal(searchPath('hgm', 'all'), '/search/hgm?searchtype=1&results=20&page=1');
  assert.equal(searchPath('ਹਗਮ', 'D', 2), `/search/${encodeURIComponent('ਹਗਮ')}?searchtype=1&source=D&results=20&page=2`);
  const r = parseSearch({ resultsInfo: { totalResults: 1, pages: { totalPages: 1 } }, verses: [dLine, { ...dLine, verseId: 2, source: undefined }] });
  assert.equal(r.hits[0].source, 'D');
  assert.equal(r.hits[1].source, null);
});
test('errors: busy, missing and offline each get a polite message in all three languages', () => {
  assert.equal(problemOf({ status: 429 }), 'busy');
  assert.equal(problemOf({ status: 404 }), 'missing');
  assert.equal(problemOf(new Error('x')), 'offline');
  for (const l of ['en', 'pa', 'hi']) for (const p of ['busy', 'missing', 'offline', 'slow']) assert.ok(S[l].problems[p]);
});
test('every label exists in Punjabi, English and Hindi', () => {
  const keys = (o) => Object.keys(o).sort();
  assert.deepEqual(keys(S.pa), keys(S.en));
  assert.deepEqual(keys(S.hi), keys(S.en));
  for (const l of ['pa', 'hi']) for (const k of Object.keys(S.en)) assert.ok(S[l][k] != null && S[l][k] !== '', `${l}.${k}`);
});
test('labels stay neutral: BaniDB\'s own source names, no opinion words', () => {
  assert.equal(SOURCES.D.en, 'Dasam Bani');
  const all = JSON.stringify(S).toLowerCase();
  for (const w of ['authentic', 'disputed', 'controvers', 'apocryph', 'doubtful', 'fake']) assert.ok(!all.includes(w), w);
});

test('Follow along: reading time grows with words, never under the minimum; marks and numbers are not words', () => {
  assert.equal(lineMs('ਸਤਿ ॥੧॥', 60), MIN_LINE_MS);
  assert.equal(lineMs('ਇਕ ਦੋ ਤਿੰਨ ਚਾਰ ਪੰਜ ॥', 60), 5000);
  assert.ok(lineMs('ਇਕ ਦੋ ਤਿੰਨ ਚਾਰ ਪੰਜ', 40) > lineMs('ਇਕ ਦੋ ਤਿੰਨ ਚਾਰ ਪੰਜ', 90));
});
test('offline copies: most recent first, oldest dropped past the limit', () => {
  assert.deepEqual(touchKey(['a', 'b'], 'b'), { order: ['b', 'a'], dropped: [] });
  assert.deepEqual(touchKey(['a', 'b', 'c'], 'd', 3), { order: ['d', 'a', 'b'], dropped: ['c'] });
});
test('Rehat chapters become plain paragraphs', () => {
  assert.deepEqual(chapterText('<i><b>Article I</b></i><br>\nAny one &amp; all<br><b>i.</b> One').map((x) => x.text), ['Article I', 'Any one & all', 'i. One']);
  // As BaniDB sent them on 30 Dec 2026: a heading with no break after it, a line of the file that ends in the middle of a sentence, list rows, a name with &amp;.
  assert.deepEqual(chapterText('<h3><strong>ਸਿੱਖ ਦੀ ਤਾਰੀ</strong></h3>ਜੋ ਇਸਤਰੀ ਜਾਂ ਪੁਰਸ਼<br><br><p>ਸਿੱਖ</p><strong><h3>ਨਾਮ ਬਾਣੀ</h3></strong><p >  1. ਸਿੱਖ</p>'),
    [{ text: 'ਸਿੱਖ ਦੀ ਤਾਰੀ', head: true }, { text: 'ਜੋ ਇਸਤਰੀ ਜਾਂ ਪੁਰਸ਼' }, { text: 'ਸਿੱਖ' }, { text: 'ਨਾਮ ਬਾਣੀ', head: true }, { text: '1. ਸਿੱਖ' }]);
  assert.deepEqual(chapterText('does not owe allegiance to any\nother religion, is a Sikh.\n<ul>\n<li>An Ardas</li>\n<li>Water</li></ul>').map((x) => x.text), ['does not owe allegiance to any other religion, is a Sikh.', '\u2022 An Ardas', '\u2022 Water']);
  assert.deepEqual(chapters({ chapters: [{ chapterID: 36, chapterName: 'Akhand Paath &amp; Sehaj Paath' }] }), [{ id: 36, name: 'Akhand Paath & Sehaj Paath' }]);
});

// ---------- check of 30 Dec 2026, part 14 ----------
const code = (f) => readFileSync(fileURLToPath(new URL(`../../${f}`, import.meta.url)), 'utf8');
test('Continue on a tile leads somewhere: the place is kept, opens again, and is named in the language of the page', () => {
  const vaar = cleanLast(JSON.parse(JSON.stringify({ target: { kind: 'page', src: 'B', n: 5 } })));
  assert.deepEqual(lastPlace(vaar), { unit: 'vaar', n: 5 });
  assert.deepEqual(lastHref(vaar), { pathname: '/granths/read', params: { kind: 'page', src: 'B', n: '5' } });
  assert.deepEqual(lastPlace(cleanLast({ target: { kind: 'page', src: 'D', n: 39 } })), { unit: 'page', n: 39 });
  assert.deepEqual(lastPlace(cleanLast({ target: { kind: 'shabad', src: 'N', n: 32001 } })), { section: 65 });
  const chapter = cleanLast({ rehat: 1, ch: 7 });
  assert.equal(lastPlace(chapter), null);
  assert.deepEqual(lastHref(chapter), { pathname: '/granths/rehat', params: { id: '1', ch: '7' } });
  for (const bad of [null, undefined, {}, 'x', { target: { kind: 'page', src: 'D', n: 5000 } }, { rehat: 1 }]) assert.equal(cleanLast(bad), null);
  assert.match(code('app/granths/index.tsx'), /return at\?\.to \? L\.continueAt/, 'an entry without its place is not promised');
  assert.match(code('app/granths/source.tsx'), /<ContinueRow src=\{src\} \/>/);
  assert.equal((code('app/granths/read.tsx').match(/setLast\([^;]*\{ target \}\);/g) || []).length, 4);
});
test('a line of Guru Granth Sahib found here opens in its own reader; a Vaar is called a Vaar', () => {
  const s = code('src/sources/components.tsx');
  assert.match(s, /to\.src === 'G' \? router\.push\(\{ pathname: '\/sggs', params: \{ ang: String\(to\.n\), line \} \}\)/);
  assert.match(s, /onPress=\{to \? \(\) => openHit\(to, h\.id\)/);
  assert.equal(unitOf('B'), 'vaar'); assert.equal(unitOf('S'), 'pauri'); assert.equal(unitOf('D'), 'page'); assert.equal(unitOf('N'), null);
  assert.match(s, /unitName\(unitOf\(h\.source\), h\.ang, L\)/);
  // Bhai Gurdas Singh Ji wrote one Vaar: BaniDB's 28 pages of it are its pauris.
  assert.deepEqual([['vaar', 5], ['pauri', 28], ['page', 39]].map(([u, n]) => unitName(u, n, S.en)), ['Vaar 5', 'Pauri 28', 'Page 39']);
  assert.equal(savedTitle({ kind: 'page', src: 'S', n: 28 }), 'Bhai Gurdas Singh Ji Vaaran, pauri 28');
  assert.equal(savedTitle({ kind: 'page', src: 'D', n: 39 }), 'Dasam Bani, page 39');
  assert.equal(savedTitle({ kind: 'shabad', src: 'N', n: 32001 }), 'Bhai Nand Lal Ji, section 65', 'the number its own page gives it, not BaniDB\'s');
});
test('a page language put back to the app\'s own follows the app again', () => {
  assert.match(code('src/sources/api.ts'), /picked: lang !== app/);
  assert.match(code('src/sources/components.tsx'), /setLang\(l, app\)/);
});
test('one line is not "1 lines"', () => { assert.equal(S.en.results(1), '1 line'); assert.equal(S.pa.results(1), '1 ਪੰਕਤੀ'); assert.equal(S.hi.results(1), '1 पंक्ति'); });
test('the works of Bhai Nand Lal Ji that name themselves are listed where they begin', () => {
  const ids = SHABAD_RUNS.N.flatMap((r) => r.ids);
  assert.deepEqual(NANDLAL_STARTS.map((s) => [s.en, ids.indexOf(s.id) + 1]), [['Rubaiyan', 64], ['Zindagi Nama', 65], ['Ganj Nama', 575], ['Joti Bigas', 591]]);
  assert.match(code('app/granths/source.tsx'), /NANDLAL_STARTS\.map/);
});
test('591 sections of Bhai Nand Lal Ji are a number to type and folded fifties, numbered as the reader numbers them', () => {
  const s = code('app/granths/source.tsx');
  assert.match(s, /run\.ids\.length <= FIFTY \?/);
  assert.match(s, /nth\.get\(id\)/);
  assert.doesNotMatch(s, /k \+= 1|\+\+k/, 'a hidden group must not shift the numbers');
});

test('the small player never lies over the end of a page: each page leaves room for it', () => {
  for (const f of ['app/sggs.tsx', ...['banis', 'folder', 'index', 'keertan', 'rehat', 'sidhgosht', 'source'].map((x) => `app/granths/${x}.tsx`)]) {
    const s = code(f);
    assert.match(s, /const extra = useMiniPlayerSpace\(\);/, f);
    assert.doesNotMatch(s, /paddingBottom: (48|56) }/, f);
  }
});

test('a line of a Kabit of Bhai Gurdas Ji is called that and opens; it has no page, and was a dead result', () => {
  // BaniDB, 30 Dec 2026: /search with source B gives these with pageNo null, or 0 for shabads 41065 and 41531.
  const [kabit, zero, vaar] = parseSearch({ verses: [
    { verseId: 208250, shabadId: 41150, pageNo: null, verse: { unicode: 'ਤੁਸ' }, source: { sourceId: 'B' } },
    { verseId: 207910, shabadId: 41065, pageNo: 0, verse: { unicode: 'ਨਿਰਗੁਨ' }, source: { sourceId: 'B' } },
    { verseId: 200949, shabadId: 40111, pageNo: 5, verse: { unicode: 'ੴ' }, source: { sourceId: 'B' } }] }).hits;
  assert.deepEqual([kabit, zero, vaar].map(isKabit), [true, true, false]);
  assert.deepEqual([kabit, zero, vaar].map(hitTarget), [{ kind: 'shabad', src: 'B', n: 41150 }, { kind: 'shabad', src: 'B', n: 41065 }, { kind: 'page', src: 'B', n: 5 }]);
  assert.match(savedTitle(hitTarget(kabit)), /Kabit Savaiye/);
  assert.deepEqual([41027, 41028, 41711, 41712].map((n) => !!parseTarget({ kind: 'shabad', src: 'B', n })), [false, true, true, false], 'the shabads beside them are another work, or none');
  assert.match(code('src/sources/components.tsx'), /own=\{kabit\}/);
});
test('one name for the Rehitnamas: on the tile, their page, the search list and a result', () => {
  for (const l of ['en', 'pa', 'hi']) assert.equal(SOURCES.R[l], S[l].rehit);
});

test('the two recordings of Sidh Gosht are told apart by a screen reader too', () => assert.match(code('app/granths/sidhgosht.tsx'), /a11y=\{`\$\{w\('title'\)\}\. \$\{r\.group\}`\}/));

test('the search hint in Hindi has Gurmukhi letters in it, and is drawn with both faces', () => assert.match(code('src/sources/components.tsx'), /mixedFace\(L\.searchHelp\)/));

console.log(`\nsources: ${n} passed`);
