// Tests for the Kirtan library screen's logic (src/kirtanlibrary/logic.ts). Run: npm run test:kirtan-library
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { albumToSay, twinTitles, ORDERS, orderLabel, recordingCount, KARAOKE_ROUTE, LABELS, LANGS, RAGAS, UNKNOWN, angRange, buttonLabel, cleanPage, creditNames, entryDetail, filterKey, hasKaraoke, singId, pageUrl, ragaGroups, ragaName, ragiName, tapAction, toPlayerItem } from './logic.ts';
import { linesIdOf } from '../library/kirtansync.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

const raw = {
  ragas: [{ id: 'asa', count: 2 }, { id: 'gauri', count: 1 }], unknownRaga: 3,
  ragis: [{ name: 'Ragi A', gurmukhi: 'ਰਾਗੀ ਏ', count: 3, ragas: 2 }, { name: '', gurmukhi: '', count: 1, ragas: 0 }, null],
  total: 60, offset: 0, limit: 50,
  items: [
    { id: 'library:t1', from: 'library', title: 'Asa shabad', ragi: 'Ragi A', ragiGurmukhi: 'ਰਾਗੀ ਏ', raga: 'asa', via: 'ang', ang: 360, shabadId: 1500, source: 'SikhLive.com', credit: 'Source: SikhLive.com', url: 'https://sikhlive.com/t1.htm', opens: 'in-app player', audio: 'https://sikhlive.com/t1.mp3', trackId: 't1' },
    { id: 'list:arch', from: 'list', title: 'SGPC Kirtan portal', ragi: 'Hazoori ragis', raga: '', via: '', source: 'SGPC', credit: 'SGPC', url: 'https://kirtan.sgpc.net/', opens: 'official page' },
    { id: 'list:bad', from: 'list', title: 'Not https', url: 'http://example.org/', opens: 'official page' },
    { id: 'list:nameless', from: 'list', title: '', url: 'https://example.org/' },
    { id: 'list:odd', from: 'list', title: 'Odd raga', raga: 'yaman', url: 'https://example.org/o', audio: 'ftp://x', opens: 'in-app player' },
    'junk',
  ],
};

test('the answer is cleaned: every raga in SGGS order with its count, bad entries left out', () => {
  const p = cleanPage(raw);
  assert.equal(p.ragas.length, 31);
  assert.deepEqual(p.ragas.filter((r) => r.count).map((r) => [r.id, r.count]), [['gauri', 1], ['asa', 2]]);
  assert.deepEqual(p.items.map((x) => x.id), ['library:t1', 'list:arch', 'list:odd']);
  assert.equal(p.items[2].raga, '', 'an unknown raga id is dropped');
  assert.equal(p.items[2].audio, undefined, 'only an https link may play');
  assert.equal(p.ragis.length, 2);
  assert.equal(cleanPage(null), null); assert.equal(cleanPage('x'), null);
});
test('the page address carries the filters and the content version', () => {
  assert.equal(pageUrl('https://s.example', { raga: 'asa', ragi: 'Ragi A', q: '  x ', offset: 50 }, 7), 'https://s.example/api/kirtan-library?raga=asa&ragi=Ragi+A&q=x&offset=50&limit=50&v=7');
  assert.equal(pageUrl('https://s.example', {}), 'https://s.example/api/kirtan-library?limit=50&v=0');
  assert.match(pageUrl('https://s.example', {}, 0, true), /[?&]web=1(&|$)/, 'the website asks for only what it can show');
});
test('names and lines in Punjabi, English and Hindi', () => {
  assert.deepEqual(LANGS.map((l) => l.id), ['pa', 'en', 'hi']);
  assert.equal(ragaName('asa', 'pa'), 'ਰਾਗੁ ਆਸਾ'); assert.equal(ragaName('asa', 'hi'), 'राग आसा'); assert.equal(ragaName('asa', 'en'), 'Asa');
  assert.equal(ragaName(UNKNOWN, 'en'), LABELS.en.unknownRaga);
  assert.equal(angRange(RAGAS[3], 'en'), 'Angs 347–488'); assert.equal(angRange(RAGAS[30], 'pa'), 'ਅੰਗ 1352–1353');
  const p = cleanPage(raw);
  assert.equal(entryDetail(p.items[0], 'en'), 'Ragi A · Asa · Ang 360');
  assert.equal(entryDetail(p.items[0], 'pa'), 'ਰਾਗੀ ਏ · ਰਾਗੁ ਆਸਾ · ਅੰਗ 360');
  assert.equal(entryDetail(p.items[1], 'hi'), 'Hazoori ragis');
  assert.equal(ragiName({ ragi: 'A' }, 'pa'), 'A', 'roman when there is no Gurmukhi spelling');
});
test('a source is named once, as it asks to be; the page and the player do not repeat it (Credits page)', () => {
  const p = cleanPage(raw);
  assert.deepEqual(creditNames(p.items.slice(0, 2)), ['SikhLive.com', 'SGPC']);
  // The credit as the source asks for it, not the short name; a copy of ours still names where it came from; none: its source.
  assert.deepEqual(creditNames([{ source: 'SikhNet', credit: 'SikhNet Play (play.sikhnet.com)' }, { source: 'Our library', credit: 'Source: SikhLive.com' },
    { source: 'SikhLive.com', credit: 'Source: SikhLive.com' }, { source: 'Our library', credit: 'Our own copy of this recording.' }, { source: 'example.org', credit: '' }, { source: '', credit: '' }]),
  ['SikhNet Play (play.sikhnet.com)', 'SikhLive.com', 'Our own copy of this recording', 'example.org']);
  // Every starter row, whichever of them are on screen.
  const seed = JSON.parse(readFileSync(new URL('../data/seed/kirtan.json', import.meta.url), 'utf8'));
  for (const r of seed) assert.ok(r.credit && creditNames([r])[0] === r.credit.replace(/\.$/, ''), r.id);
  const view = readFileSync(new URL('./KirtanLibraryView.tsx', import.meta.url), 'utf8');
  assert.equal(view.match(/\.map\(entry\)/g).length, 3);
  assert.doesNotMatch(view, /<Credit>|creditNames/);
});
test('a tap plays a Library track or a licensed stream from its own link, and opens every other source\'s own page', () => {
  const p = cleanPage(raw);
  assert.equal(tapAction(p.items[0]), 'play');
  assert.equal(tapAction(p.items[1]), 'open');
  assert.equal(tapAction(p.items[2]), 'open', 'no https audio link: open the page');
  const it = toPlayerItem(p.items[0]);
  assert.deepEqual([it.key, it.kind, it.url, it.page, it.credit], ['library:t1', 'library', 'https://sikhlive.com/t1.mp3', 'https://sikhlive.com/t1.htm', 'Source: SikhLive.com'], 'the same key as the Library, so it is one track in the player');
});
test('"By raga": the ragas that have recordings, in order with their Ang ranges, then "not known yet" (critique H15)', () => {
  const g = ragaGroups(cleanPage(raw), 'en');
  assert.deepEqual(g.map((x) => [x.id, x.detail, x.count]), [['gauri', 'Angs 151–346', 1], ['asa', 'Angs 347–488', 2], [UNKNOWN, '', 3]]);
  assert.equal(ragaGroups(cleanPage({ ...raw, ragas: RAGAS.map((r) => ({ id: r.id, count: 1 })) }), 'en').length, 32);
  assert.deepEqual(ragaGroups(null, 'en'), []);
});
test('the screen: on by default, no live feeds, nothing downloaded or looped, 44px touch targets', () => {
  // More > Kirtan library and Listen > Kirtan share one view (KirtanLibraryView.tsx): check the screen and the view.
  const screen = readFileSync(new URL('../../app/kirtan-library.tsx', import.meta.url), 'utf8') + readFileSync(new URL('./KirtanLibraryView.tsx', import.meta.url), 'utf8');
  const content = readFileSync(new URL('../content.tsx', import.meta.url), 'utf8');
  assert.match(content, /feat_kirtan_library: 'on'/);
  assert.match(screen, /on\('kirtan_library'\)/);
  assert.match(screen, /MIN_TOUCH/);
  assert.doesNotMatch(screen, /downloadAsync|FileSystem|isLooping|autoplay/i);
  const more = readFileSync(new URL('../../app/(tabs)/more.tsx', import.meta.url), 'utf8');
  assert.match(more, /on\('kirtan_library'\) && API_URL \? <ArchTile[^>]*href="\/kirtan-library"/);
});

test('karaoke: the badge only on Library tracks graded A or B; it plays the track and opens the existing karaoke view', () => {
  const page = cleanPage({ karaoke: 2, items: [
    { id: 'library:k1', from: 'library', title: 'Sung', url: 'https://sikhlive.com/k1.htm', audio: 'https://sikhlive.com/k1.mp3', trackId: 'k1', opens: 'in-app player', karaoke: 'A' },
    { id: 'library:k2', from: 'library', title: 'Graded C', url: 'https://sikhlive.com/k2.htm', audio: 'https://sikhlive.com/k2.mp3', trackId: 'k2', opens: 'in-app player', karaoke: 'C' },
    { id: 'list:k3', from: 'list', title: 'List row', url: 'https://example.org/k3', opens: 'official page', karaoke: 'A' },
  ] });
  assert.equal(page.karaoke, 2);
  assert.deepEqual(page.items.map((e) => e.karaoke ?? ''), ['A', '', ''], 'grade C and list rows: no badge');
  assert.deepEqual(page.items.map(hasKaraoke), [true, false, false]);
  const it = toPlayerItem(page.items[0]);
  assert.ok(it.kind === 'library' && it.id === 'k1', 'plays as a Library track, so KirtanLines loads its lines');
  assert.equal(KARAOKE_ROUTE, '/kirtan-karaoke', 'the karaoke screen: the player card with the lines, without the Library screen');
  const karaokeScreen = readFileSync(new URL('../../app/kirtan-karaoke.tsx', import.meta.url), 'utf8');
  assert.match(karaokeScreen, /<NowPlaying words \/>/); assert.match(karaokeScreen, /on\('kirtan_library'\)/);
  const lines = readFileSync(new URL('../library/KirtanLines.tsx', import.meta.url), 'utf8');
  assert.match(lines, /on\('library'\) \|\| on\('kirtan_library'\)/, 'the lines load while only the Kirtan library is on');
  assert.equal(cleanPage({ items: [] }).karaoke, 0);
  assert.match(pageUrl('https://x', { karaoke: true }), /[?&]karaoke=1(&|$)/);
  assert.doesNotMatch(pageUrl('https://x', {}), /karaoke/);
  // More > Kirtan library and Listen > Kirtan share one view (KirtanLibraryView.tsx): check the screen and the view.
  const screen = readFileSync(new URL('../../app/kirtan-library.tsx', import.meta.url), 'utf8') + readFileSync(new URL('./KirtanLibraryView.tsx', import.meta.url), 'utf8');
  assert.match(screen, /hasKaraoke\(e\)/); assert.match(screen, /router\.navigate\(KARAOKE_ROUTE\)/); assert.match(screen, /karaokeOnly/);
  const own = readFileSync(new URL('../../app/player.tsx', import.meta.url), 'utf8');
  assert.match(own, /<NowPlaying \/>/, 'the player has its own page, with the kirtan lines under More');
});

test('Play only where an official direct audio address exists; otherwise the button says Opens official player', () => {
  const p = cleanPage({ play: { bar: 1, official: 2, none: 0 }, sources: [{ name: 'SikhLive.com', count: 1 }, { name: 'SGPC', count: 2 }, { name: '' }, null], items: [
    { id: 'library:t1', from: 'library', title: 'Track', url: 'https://sikhlive.com/t1.htm', audio: 'https://sikhlive.com/t1.mp3', trackId: 't1', play: 'bar', opens: 'in-app player' },
    { id: 'list:p', from: 'list', title: 'Portal', url: 'https://kirtan.sgpc.net/', play: 'official', opens: 'official page' },
    { id: 'list:x', from: 'list', title: 'Says official but has audio', url: 'https://example.org/x', audio: 'https://example.org/x.mp3', play: 'official' },
    { id: 'list:h', from: 'list', title: 'http audio', url: 'https://example.org/h', audio: 'http://example.org/h.mp3', play: 'bar' },
  ], portals: [{ id: 'list:p', from: 'list', title: 'Portal', url: 'https://kirtan.sgpc.net/', play: 'official' }, { id: 'bad', title: 'No link' }] });
  assert.deepEqual(p.items.map((e) => e.play), ['bar', 'official', 'official', 'official'], 'never a claim of in-app play without an https audio address');
  assert.deepEqual(p.items.map(tapAction), ['play', 'open', 'open', 'open']);
  assert.deepEqual(p.items.map((e) => buttonLabel(e, 'en')), ['Play', 'Opens official player', 'Opens official player', 'Opens official player']);
  assert.equal(buttonLabel(p.items[1], 'pa'), LABELS.pa.opensPlayer);
  assert.equal(p.items[2].audio, undefined);
  assert.deepEqual(p.play, { bar: 1, official: 2, none: 0 });
  assert.deepEqual(p.sources, [{ name: 'SikhLive.com', count: 1 }, { name: 'SGPC', count: 2 }]);
  assert.deepEqual(p.portals.map((e) => e.id), ['list:p'], 'the Portals section, cleaned');
  assert.deepEqual(cleanPage({}).portals, []);
  assert.match(pageUrl('https://x', { source: 'SGPC' }), /[?&]source=SGPC(&|$)/);
});
test('the screen: Portals at the top, filters by raga, ragi and source, pages of 50 (never one long list)', () => {
  // More > Kirtan library and Listen > Kirtan share one view (KirtanLibraryView.tsx): check the screen and the view.
  const screen = readFileSync(new URL('../../app/kirtan-library.tsx', import.meta.url), 'utf8') + readFileSync(new URL('./KirtanLibraryView.tsx', import.meta.url), 'utf8');
  assert.match(screen, /L\.portals/); assert.match(screen, /L\.bySource/); assert.match(screen, /buttonLabel\(e, lang\)/);
  assert.match(screen, /loadMore/); assert.doesNotMatch(screen, /limit=\d{3,}/);
  assert.match(screen, /useListen\(\)/, 'the same player as Radio');
});

test('rows are shown only for the filters they answered, never under another ragi or source', () => {
  const a = { raga: '', ragi: 'Bhai A', source: '', q: '' };
  assert.equal(filterKey(a), filterKey({ ...a, karaoke: false, q: ' ' }));
  for (const other of [{ ragi: 'Bhai B' }, { source: 'S' }, { raga: 'asa' }, { q: 'x' }, { karaoke: true }]) assert.notEqual(filterKey({ ...a, ...other }), filterKey(a));
});

test('sing along with our own recordings: the same mark, the same screen, each with the id of its own lines', () => {
  const S = 'http://192.168.1.5:4000', HEX = 'a000000000000001', url = `/api/kirtan-local/${HEX}`;
  const own = { id: `local:${HEX}`, from: 'local', title: 'Our copy', ragi: 'Ragi A', url, audio: url, play: 'bar', opens: 'in-app player', karaoke: 'A', tune: true };
  const p = cleanPage({ karaoke: 1, items: [own, { ...own, karaoke: 'C' }, { ...own, id: 'local:zz' }, { ...own, from: 'list', id: 'list:k1' }, { ...own, from: 'library', id: 'library:00000000000a', trackId: '00000000000a' }] }, S);
  assert.deepEqual(p.items.map((e) => e.karaoke ?? ''), ['A', '', '', '', 'A']);
  assert.deepEqual(p.items.map(hasKaraoke), [true, false, false, false, true]);
  assert.equal(singId(p.items[0]), HEX); assert.equal(singId(p.items[4]), '00000000000a', 'a Library track that plays our copy keeps its own lines'); assert.equal(singId(p.items[3]), '');
  const it = toPlayerItem(p.items[0]);
  assert.deepEqual([it.key, it.kind, linesIdOf(it)], [`kirtan:local:${HEX}`, 'kirtan', HEX]);
  const sing = readFileSync(new URL('../../app/sing/[id].tsx', import.meta.url), 'utf8');
  assert.ok(sing.includes('`kirtan:local:${trackId}`'), 'the Sing screen knows the player item by the same key');
  assert.match(readFileSync(new URL('../listen/NowPlaying.tsx', import.meta.url), 'utf8'), /linesIdOf\(item\) \? <KirtanLines \/>/);
});

test('our own kirtan copies play from our own server; any other path is left out', () => {
  const own = { from: 'local', title: 'Our copy', ragi: 'Ragi A', raga: 'asa', source: 'Our library', credit: 'c', url: '/api/kirtan-local/a000000000000001', audio: '/api/kirtan-local/a000000000000001', play: 'bar', opens: 'in-app player', id: 'local:a000000000000001' };
  const bad = { ...own, id: 'local:bad', url: '/api/admin/config', audio: '/api/admin/config' };
  const p = cleanPage({ items: [own, bad] }, 'http://192.168.1.5:4000/');
  assert.deepEqual(p.items.map((x) => x.id), ['local:a000000000000001']);
  assert.equal(p.items[0].audio, 'http://192.168.1.5:4000/api/kirtan-local/a000000000000001');
  assert.equal(tapAction(p.items[0]), 'play'); assert.equal(toPlayerItem(p.items[0]).url, p.items[0].audio);
  assert.deepEqual(cleanPage({ items: [own] }).items, [], 'with no server they cannot play, so they are left out');
  const sneaky = { ...own, id: 'local:x', url: 'http://192.168.1.5:4000/api/kirtan-local/../admin/config', audio: 'http://192.168.1.5:4000/api/kirtan-local/../admin/config' };
  assert.deepEqual(cleanPage({ items: [sneaky] }, 'http://192.168.1.5:4000').items, [], 'only our copy path itself');
  const again = cleanPage(JSON.parse(JSON.stringify(p)), 'http://192.168.1.5:4000');
  assert.equal(again.items[0].audio, p.items[0].audio, 'the saved first page still plays');
});

test('one recording is said in the singular, in the three languages', () => {
  assert.equal(recordingCount(1, 'en'), '1 recording');
  assert.equal(recordingCount(2, 'en'), '2 recordings');
  assert.equal(recordingCount(0, 'en'), '0 recordings');
  assert.equal(recordingCount(1, 'pa'), `1 ${LABELS.pa.recording}`);
  assert.notEqual(LABELS.pa.recording, LABELS.pa.recordings);
});

test('a list can be put A to Z or by ragi: the server knows each order, and rows are kept per order', () => {
  const K = createRequire(import.meta.url)('../../backend/kirtanlibrary.js');
  assert.equal(pageUrl('http://x', { raga: 'asa' }).includes('sort='), false);
  for (const o of ORDERS.filter(Boolean)) {
    const url = new URL(pageUrl('http://x', { raga: 'asa', sort: o }));
    assert.equal(url.searchParams.get('sort'), o);
    assert.equal(K.parseQuery(url.searchParams).opts.sort, o);
    assert.notEqual(filterKey({ raga: 'asa', sort: o }), filterKey({ raga: 'asa' }));
    for (const l of ['en', 'pa', 'hi']) assert.ok(orderLabel(o, l));
  }
});

test('the player names the raga in the language of the page it was started from', () => {
  const e = { id: 'library:1', from: 'library', trackId: '1', title: 'A', ragi: 'B', raga: 'asa', url: 'https://x', audio: 'https://x', credit: '' };
  assert.deepEqual(['en', 'pa', 'hi'].map((l) => toPlayerItem(e, l).theme), ['Asa', 'ਰਾਗੁ ਆਸਾ', 'राग आसा']);
  assert.equal(toPlayerItem(e, 'pa').key, toPlayerItem(e).key);
  const view = readFileSync(new URL('./KirtanLibraryView.tsx', import.meta.url), 'utf8');
  assert.match(view, /const item = \(x: KirtanEntry\) => \(\{ \.\.\.toPlayerItem\(x, lang\), home \}\);/);
  assert.match(view, /playList\(playable\.map\(item\), at/);
});

test('a row called Part 02, or one of two with the same title, says its album too', () => {
  const e = (title, album, ragi = 'A Singh') => ({ title, album, ragi });
  assert.equal(albumToSay(e('Part 02', 'Divan 10')), 'Divan 10');
  assert.equal(albumToSay(e('Simran', 'Rakhwala')), '');
  const list = [e('Simran', 'Rakhwala'), e('simran', 'Sunho Mere Meeta'), e('Simran', 'X', 'B Singh')], twins = twinTitles(list);
  assert.deepEqual(list.map((x) => albumToSay(x, twins)), ['Rakhwala', 'Sunho Mere Meeta', '']);
  assert.equal(albumToSay(e('Track 01', 'track 01')), '');
});

test('Back goes up one level everywhere, Karaoke only with no match says so, and one source is no choice', () => {
  const view = readFileSync(new URL('./KirtanLibraryView.tsx', import.meta.url), 'utf8');
  // On its own page each level is an address (30 Dec 2026: the browser's Back left the whole library from inside a ragi).
  assert.match(view, /headerLeft: .*inside \? <StackBack onPress=\{up\} \/> : canGoBack \? <StackBack \/>/, 'the arrow in the top bar');
  assert.match(view, /routes\[s\.index - 1\]\.name === 'kirtan-library'\) router\.back\(\); else router\.replace\('\/kirtan-library'\)/, 'an address opened on its own goes up to the library');
  for (const x of ['open({ ragi: names, name: shown })', 'open({ raga: id })', 'open({ source: name })', "open({ list: 'all' })", "open({ list: 'sing' })"]) assert.ok(view.includes(x), x);
  for (const x of ["useState(given(at.raga))", "useState(given(at.ragi))", "useState(given(at.source))"]) assert.ok(view.includes(x), x);
  assert.match(view, /if \(!inside \|\| !embedded\) return;/, 'in Listen, Android Back goes one level up inside the tab');
  assert.match(view, /hardwareBackPress', \(\) => \{ if \(!navigation\.isFocused\(\)\) return false; backRef\.current\(\); return true;/, 'Android Back');
  assert.match(view, /inside && embedded \? <Pill label=\{L\.back\} icon="arrow-back" onPress=\{back\}/, 'the button on the page, only where the top bar has no arrow (the Kirtan tab of Listen)');
  assert.equal(view.split("pickMode('all')").length - 1, 1, 'one way to all the recordings');
  assert.doesNotMatch(view, /key: 'all'/, 'no tab that does the same as See all recordings');
  assert.match(view, /none=\{karaoke \? noKaraoke : undefined\}/);
  assert.match(view, /action=\{L\.showAllKirtan\} onAction=\{\(\) => pickSing\(false\)\}/);
  assert.match(view, /page\.sources\.length > 1/);
  assert.match(view, /const sings = fresh && page \? page\.sing : 0;/, 'the count of this list, not of the whole library');
  assert.match(view, /\{inside \|\| q\.trim\(\) \? null : <Tabs<Mode>/, 'no tabs that do nothing on a list of its own');
});

console.log(`\n${n} kirtan library screen tests passed`);
