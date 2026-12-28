// Tests for src/library/logic.ts and the library parts of src/listen/logic.ts.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/library/logic.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  DEFAULT_CREDIT, KARAOKE_SCREEN, PAGE_SIZE, albumLabel, karaokeDetail, appendPage, artistDetail, filterArtists, hasMore, parseAlbums, parseArtists, parseBaniTracks, parseHeadings,
  baniTag, canDownload, nextWaiting, parseWaiting, WAIT_MAX, formatBytes, parseWifiOnly, totalBytes, packSavedTracks, parseSavedTracks, parseTrack, parseTracks, savedBaniTracks, savedFileName, savedWordsName, albumSubtitle, loadingFor, toListenItem, tracksQuery, withSaved, withoutSaved,
} from './logic.ts';
import { friendlyError, isRecording, parseSaved, queueStep, subtitle } from '../listen/logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

// Placeholder paths on the real host; nothing is fetched.
const track = (id, extra = {}) => ({ id, title: `Track ${id}`, url: `https://sikhlive.com/${id}.mp3`, artist: 'Ravinder Singh', artistId: 'ravinder-singh', album: 'Album A', heading: 'Kirtan and Shabads', page: 'https://sikhlive.com/a.htm', credit: 'Source: SikhLive.com', license: 'Permission given', ...extra });

test('headings, artists and albums parsers keep only well-formed rows', () => {
  assert.deepEqual(parseHeadings({ headings: [{ name: 'Kirtan and Shabads', count: 2 }, { name: 'Empty', count: 0 }, { count: 4 }, null] }), [{ name: 'Kirtan and Shabads', count: 2 }]);
  assert.deepEqual(parseArtists({ artists: [{ id: 'a', name: 'A', count: 3, albums: 1 }, { id: '', name: 'No id' }, 'junk'] }).map((a) => a.id), ['a']);
  assert.deepEqual(parseAlbums({ albums: [{ name: '', count: 2 }, { name: 'X', count: 0 }] }), [{ name: '', count: 2 }]);
  assert.deepEqual(parseHeadings(null), []);
  assert.deepEqual(parseArtists({ artists: 'x' }), []);
});

test('tracks need an https link; source page must be https; credit defaults to SikhLive.com', () => {
  const p = parseTracks({ total: 120, offset: 50, tracks: [track('a1'), track('a2', { url: 'http://sikhlive.com/a2.mp3' }), track('a3', { title: '' }), track('a4', { url: 'javascript:alert(1)' }), track('a5', { page: 'javascript:x', credit: '' })] });
  assert.equal(p.total, 120);
  assert.equal(p.offset, 50);
  assert.deepEqual(p.tracks.map((x) => x.id), ['a1', 'a5']);
  assert.equal(p.tracks[1].page, '');
  assert.equal(p.tracks[1].credit, DEFAULT_CREDIT);
  assert.deepEqual(parseTracks(undefined), { total: 0, offset: 0, tracks: [] });
  assert.equal(parseTrack(null), null);
});

test('bani tracks for the reader: audioUrl must be https, credit defaults to SikhLive.com', () => {
  const ok1 = { id: 'b1', title: 'Japji Sahib', artist: 'Bhai Ji', audioUrl: 'https://sikhlive.com/b1.mp3', credit: 'Source: SikhLive.com' };
  const list = parseBaniTracks([ok1, { ...ok1, id: 'b2', audioUrl: 'http://sikhlive.com/b2.mp3' }, { ...ok1, id: 'b3', credit: '' }, null, 'x']);
  assert.deepEqual(list.map((x) => [x.id, x.url, x.credit]), [['b1', 'https://sikhlive.com/b1.mp3', 'Source: SikhLive.com'], ['b3', 'https://sikhlive.com/b1.mp3', DEFAULT_CREDIT]]);
  assert.equal(toListenItem(list[0]).key, 'library:b1');
  assert.deepEqual(parseBaniTracks({ error: 'off' }), []);
  // Our own recording: played from the app's fixed address, not the one the PC had for the day. Any other link stays as it is.
  const own = { id: 'local:x', title: 'Japji Sahib', artist: 'R', audioUrl: `https://some-day.trycloudflare.com/api/kirtan-local/${'a'.repeat(16)}` };
  assert.equal(parseBaniTracks([own], 'https://app.example/')[0].url, `https://app.example/api/kirtan-local/${'a'.repeat(16)}`);
  assert.equal(parseBaniTracks([own], 'http://192.168.1.5:4000')[0].url, own.audioUrl);
  assert.equal(parseBaniTracks([ok1], 'https://app.example')[0].url, ok1.url || ok1.audioUrl);
});

test('pages are appended without duplicates; more pages until the total is reached', () => {
  const first = parseTracks({ total: 3, tracks: [track('a'), track('b')] }).tracks;
  const all = appendPage(first, parseTracks({ total: 3, tracks: [track('b'), track('c')] }));
  assert.deepEqual(all.map((x) => x.id), ['a', 'b', 'c']);
  assert.ok(hasMore(2, 3));
  assert.ok(!hasMore(3, 3));
  assert.equal(PAGE_SIZE, 50);
});

test('tracks query encodes filters and always sends offset and limit', () => {
  assert.equal(tracksQuery({ heading: 'Kirtan and Shabads', artist: 'ravinder-singh', album: 'Album A', offset: 50 }), 'heading=Kirtan%20and%20Shabads&artist=ravinder-singh&album=Album%20A&offset=50&limit=50');
  assert.equal(tracksQuery({ album: '', q: '  jap ji ' }), 'album=&q=jap%20ji&offset=0&limit=50');
  assert.equal(tracksQuery({ album: null }), 'offset=0&limit=50');
});

test('artist filter matches every typed word', () => {
  const artists = parseArtists({ artists: [{ id: 'r', name: 'Ravinder Singh (Hazoori Ragi)', count: 2, albums: 1 }, { id: 'g', name: 'Giani Thakur Singh Ji', count: 1, albums: 3 }] });
  assert.deepEqual(filterArtists(artists, 'singh ravinder').map((a) => a.id), ['r']);
  assert.equal(filterArtists(artists, '').length, 2);
  assert.equal(filterArtists(artists, 'nobody').length, 0);
  assert.equal(artistDetail(artists[0]), '2 tracks');
  assert.equal(artistDetail(artists[1]), '1 track - 3 albums');
  assert.equal(albumLabel(''), 'Singles');
});

test('Sing karaoke only for the karaoke kinds the server names; it says which kind', () => {
  assert.equal(parseTrack(track('k1', { karaoke: 'lines' })).karaoke, 'lines');
  assert.equal(parseTrack(track('k2', { karaoke: 'words' })).karaoke, 'words');
  for (const bad of [undefined, '', 'A', true, 'LINES']) assert.equal(parseTrack(track('k3', { karaoke: bad })).karaoke, '');
  assert.match(karaokeDetail('lines'), /lines/);
  assert.match(karaokeDetail('words'), /words/);
  assert.equal(karaokeDetail(''), '');
  assert.equal(KARAOKE_SCREEN, '/library/karaoke');
});

test('a track becomes a seekable library item; a saved copy plays from the phone', () => {
  const t = parseTrack(track('c1'));
  const it = toListenItem(t);
  assert.equal(it.key, 'library:c1');
  assert.equal(it.kind, 'library');
  assert.equal(it.url, 'https://sikhlive.com/c1.mp3');
  assert.equal(it.page, 'https://sikhlive.com/a.htm');
  assert.equal(it.credit, 'Source: SikhLive.com');
  assert.ok(isRecording(it.kind) && !isRecording('radio'));
  assert.equal(subtitle(it), 'Ravinder Singh · Album A');
  assert.equal(toListenItem(t, 'file:///data/library-audio/c1.mp3').url, 'file:///data/library-audio/c1.mp3');
  assert.equal(toListenItem(t, 'file:///x.mp3').key, it.key);
});

test('next and previous step through the album queue', () => {
  const q = ['a', 'b', 'c'].map((id) => toListenItem(parseTrack(track(id))));
  assert.equal(queueStep(q, 'library:a', 1).id, 'b');
  assert.equal(queueStep(q, 'library:c', 1), null);
  assert.equal(queueStep(q, 'library:b', -1).id, 'a');
  assert.equal(queueStep(q, 'library:a', -1), null);
  assert.equal(queueStep(q, 'library:zz', 1), null);
  assert.equal(queueStep([], null, 1), null);
});

test('dead links say the track is not available; connection problems say so', () => {
  assert.match(friendlyError('HTTP 404', 'library'), /This track is not available/);
  assert.match(friendlyError('timeout', 'library'), /This track is not responding/);
  assert.match(friendlyError('Unable to resolve host', 'library'), /offline/);
  assert.doesNotMatch(friendlyError('HTTP 404', 'kirtan'), /This track/);
});

test('saved copies survive an app update: names are kept, and the path is made for today (critique M50)', () => {
  const now = (name) => `file:///var/new-folder/Documents/library-audio/${name}`;
  const track1 = { ...parseTrack(track('aaaaaaaaaaaa')), file: 'file:///var/old-folder/Documents/library-audio/aaaaaaaaaaaa.mp3', words: 'file:///var/old-folder/Documents/library-audio/aaaaaaaaaaaa.words.json', bani: 2, savedAt: 1, size: 9 };
  // A list written before the rule holds the old full paths.
  const [old] = parseSavedTracks(JSON.stringify([track1]), now);
  assert.equal(old.file, now('aaaaaaaaaaaa.mp3'));
  assert.equal(old.words, now('aaaaaaaaaaaa.words.json'));
  // What is written from now on has no path in it, and reads back the same.
  const packed = packSavedTracks([old]);
  assert.doesNotMatch(packed, /file:|Documents/);
  assert.deepEqual(parseSavedTracks(packed, now), [old]);
  assert.equal(parseSavedTracks(JSON.stringify([{ ...track1, file: '../../x' }]), now).length, 0, 'only a saved file name is ever placed');
  const src = readFileSync(new URL('./offline.ts', import.meta.url), 'utf8');
  assert.match(src, /setItem\(KEY, packSavedTracks\(state\.saved\)\)/);
  assert.match(src, /parseSavedTracks\(raw, place\)/);
});
test('saved-for-offline list: parse, add (newest first, once), remove, safe file names', () => {
  const a = { ...parseTrack(track('aaaaaaaaaaaa')), file: 'file:///doc/library-audio/aaaaaaaaaaaa.mp3', savedAt: 1 };
  const raw = JSON.stringify([a, { ...a, id: 'bbbbbbbbbbbb', file: 'https://not-local/x.mp3' }, { junk: 1 }]);
  assert.deepEqual(parseSavedTracks(raw).map((s) => s.id), ['aaaaaaaaaaaa']);
  // a recording the owner removed (backend/removed.js) is not listed again, even if this phone saved it
  assert.deepEqual(parseSavedTracks(JSON.stringify([{ ...a, id: 'c01b4fcb7999' }, a])).map((s) => s.id), ['aaaaaaaaaaaa']);
  assert.deepEqual(parseSavedTracks('not json'), []);
  assert.deepEqual(parseSavedTracks(null), []);
  const b = { ...a, id: 'bbbbbbbbbbbb', savedAt: 2 };
  assert.deepEqual(withSaved(withSaved([a], b), a).map((s) => s.id), ['aaaaaaaaaaaa', 'bbbbbbbbbbbb']);
  assert.deepEqual(withoutSaved([a, b], 'aaaaaaaaaaaa').map((s) => s.id), ['bbbbbbbbbbbb']);
  assert.equal(savedFileName('0123456789ab'), '0123456789ab.mp3');
  assert.equal(savedFileName('../../etc'), 'ec.mp3'); // no path separators can get through
});

test('saved-for-offline word timings: kept beside the audio, listed with it, safe names, gone with the track', () => {
  const dir = 'file:///doc/library-audio/';
  const a = { ...parseTrack(track('aaaaaaaaaaaa')), file: dir + 'aaaaaaaaaaaa.mp3', savedAt: 1, words: dir + 'aaaaaaaaaaaa.words.json', bani: 4 };
  const old = { ...parseTrack(track('cccccccccccc')), file: dir + 'cccccccccccc.mp3', savedAt: 3 }; // saved before timings were kept
  const raw = JSON.stringify([
    a, old,
    { ...a, id: 'bbbbbbbbbbbb', words: 'https://elsewhere/b.json', bani: 4 }, // timings must be a local file
    { ...a, id: 'dddddddddddd', bani: 'x' },
  ]);
  const list = parseSavedTracks(raw);
  assert.deepEqual(list.map((s) => [s.id, s.words, s.bani]), [
    ['aaaaaaaaaaaa', dir + 'aaaaaaaaaaaa.words.json', 4], ['cccccccccccc', '', null], ['bbbbbbbbbbbb', '', null], ['dddddddddddd', dir + 'aaaaaaaaaaaa.words.json', null],
  ]);
  assert.equal(savedWordsName('0123456789ab'), '0123456789ab.words.json');
  assert.equal(savedWordsName('../../etc'), 'ec.words.json'); // same rule as the audio: no path separators
  assert.equal(savedWordsName('aaaaaaaaaaaa').replace('.words.json', ''), savedFileName('aaaaaaaaaaaa').replace('.mp3', '')); // same stem
  // The reader's bar without internet: saved tracks that have timings for that bani, nothing else.
  assert.deepEqual(savedBaniTracks(list, 4).map((s) => s.id), ['aaaaaaaaaaaa']);
  assert.deepEqual(savedBaniTracks(list, 2), []);
  assert.deepEqual(savedBaniTracks(withoutSaved(list, 'aaaaaaaaaaaa'), 4), []); // deleting the track takes its timings off the list
  assert.equal(toListenItem(list[0], list[0].file).url, list[0].file);
});

test('baniTag: the bani a timings file follows, from the alignment job tag only', () => {
  assert.equal(baniTag({ bani_or_shabad: 'Jaap Sahib (jaap saahib) [BaniDB bani 4]' }), 4);
  assert.equal(baniTag({ bani_or_shabad: 'Shabad 747 [BaniDB shabad 747]' }), null);
  assert.equal(baniTag({ bani_or_shabad: 'Anand Sahib' }), null);
  assert.equal(baniTag({ bani_or_shabad: 'x [BaniDB bani 0]' }), null);
  assert.equal(baniTag(null), null);
});

test('last played library track survives a restart', () => {
  const saved = parseSaved(JSON.stringify({ last: { key: 'library:c1', kind: 'library', title: 'Jap Ji Sahib', subtitle: 'Path Sahib', at: 1 }, tab: 'kirtan' }));
  assert.equal(saved.last.kind, 'library');
  assert.equal(parseSaved(JSON.stringify({ tab: 'library' })).tab, null);
});

test('an album page with no name does not start with a dash; a page with no count shows only the name', () => {
  assert.equal(albumSubtitle('', 190), '190 tracks');
  assert.equal(albumSubtitle('   ', 1), '1 track');
  assert.equal(albumSubtitle('Ravinder Singh', 190), 'Ravinder Singh - 190 tracks');
  assert.equal(albumSubtitle('Ravinder Singh', null), 'Ravinder Singh');
  assert.equal(albumSubtitle('', null), '');
  assert.doesNotMatch(albumSubtitle('', 5), /^s*-/);
});

test('a page with nothing to ask for (an artist page with no artist) never waits for ever', () => {
  assert.equal(loadingFor(null, false), 'ready');
  assert.equal(loadingFor('albums?artist=a', false), 'loading');
  assert.equal(loadingFor('albums?artist=a', true), 'ready');
  const hooks = readFileSync(new URL('./hooks.ts', import.meta.url), 'utf8');
  assert.ok(hooks.includes('loadingFor(path, '), 'the shared loader uses it, both at the start and when the address changes');
  assert.ok(hooks.includes('artist ? `albums?artist='), 'no artist in the address: nothing is requested');
});

test('download manager: sizes, storage total and the Wi-Fi only rule', () => {
  assert.equal(formatBytes(0), '0 KB');
  assert.equal(formatBytes(512), '1 KB');
  assert.equal(formatBytes(300 * 1024), '300 KB');
  assert.equal(formatBytes(5.5 * 1024 * 1024), '5.5 MB');
  assert.equal(formatBytes(42 * 1024 * 1024), '42 MB');
  assert.equal(formatBytes(2 * 1024 * 1024 * 1024), '2.0 GB');
  assert.equal(totalBytes([{ size: 100 }, { size: 0 }, { size: 50 }]), 150);
  assert.equal(canDownload(false, 'other'), true);
  assert.equal(canDownload(true, 'wifi'), true);
  assert.equal(canDownload(true, 'other'), false);
  assert.equal(canDownload(true, 'unknown'), false);
  assert.equal(parseWifiOnly('true'), true);
  assert.equal(parseWifiOnly(null), false);
  const a = parseSavedTracks(JSON.stringify([{ ...parseTrack(track('aaaaaaaaaaaa')), file: 'file:///d/a.mp3', savedAt: 1, size: 2048 }, { ...parseTrack(track('bbbbbbbbbbbb')), file: 'file:///d/b.mp3', savedAt: 1 }]));
  assert.deepEqual(a.map((x) => x.size), [2048, 0]);
});

console.log(`${n} library tests passed`);

test('download manager: downloads waiting for Wi-Fi are kept and start one at a time', () => {
  const tr = (id) => ({ id, title: `T ${id}`, artist: '', artistId: '', album: '', heading: 'Kirtan', url: `https://www.sikhlive.com/${id}.mp3`, page: '', credit: '', license: '' });
  const w = parseWaiting(JSON.stringify([tr('a'), tr('b'), tr('a'), { id: 'x' }, null]));
  assert.deepEqual(w.map((t) => t.id), ['a', 'b'], 'each once, damaged dropped');
  assert.deepEqual(parseWaiting('{oops'), []);
  assert.equal(parseWaiting(JSON.stringify(Array.from({ length: WAIT_MAX + 5 }, (_, i) => tr(`t${i}`)))).length, WAIT_MAX);
  assert.equal(nextWaiting(w, [], {}).id, 'a');
  assert.equal(nextWaiting(w, [{ id: 'a' }], {}).id, 'b', 'already saved: skipped');
  assert.equal(nextWaiting(w, [], { a: true }).id, 'b', 'already downloading: skipped');
  assert.equal(nextWaiting(w, [{ id: 'a' }, { id: 'b' }], {}), null);
  const src = readFileSync(new URL('./offline.ts', import.meta.url), 'utf8');
  assert.match(src, /addNetworkStateListener/, 'starts by itself on Wi-Fi');
  assert.match(src, /if \(!on\) startWaiting\(\)/, 'starts at once when the Wi-Fi rule is switched off');
});
