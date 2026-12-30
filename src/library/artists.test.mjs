// Tests for the artist and author parts of src/library/logic.ts and the player line in src/listen/logic.ts.
// Run: npm run test:artists (Node 22.18+). Placeholder paths on the real host; nothing is fetched.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  UNKNOWN_ARTIST, UNKNOWN_ARTIST_ID, artistLine, artistName, artistSpoken, authorLine, filterArtists, parseArtists, parseBaniTracks,
  parseSavedTracks, parseTrack, toListenItem,
} from './logic.ts';
import { subtitle } from '../listen/logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const raw = (extra = {}) => ({ id: 'aaaaaaaaaaaa', title: 'Tati Vao Na Lagai', url: 'https://sikhlive.com/a.mp3', artist: 'Bhai Harjinder Singh Ji', artistId: 'bhai-harjinder-singh-ji',
  artistGurmukhi: 'ਭਾਈ ਹਰਜਿੰਦਰ ਸਿੰਘ ਜੀ', artistSource: 'Set in the dashboard', author: 'Guru Arjan Dev Ji', album: 'A', heading: 'Kirtan and Shabads', page: '', credit: 'Source: SikhLive.com', license: '', ...extra });

test('a track carries artist, Gurmukhi spelling, source note and author; the credit stays', () => {
  const t = parseTrack(raw());
  assert.equal(t.artist, 'Bhai Harjinder Singh Ji');
  assert.equal(t.artistGurmukhi, 'ਭਾਈ ਹਰਜਿੰਦਰ ਸਿੰਘ ਜੀ');
  assert.equal(t.artistSource, 'Set in the dashboard');
  assert.equal(t.author, 'Guru Arjan Dev Ji');
  assert.equal(t.credit, 'Source: SikhLive.com');
});

test('an older server (no new fields) and a missing artist still give a playable track', () => {
  const old = parseTrack({ id: 'b', title: 'T', url: 'https://sikhlive.com/b.mp3', artist: 'Ragi' });
  assert.equal(old.artistGurmukhi, '');
  assert.equal(old.author, '');
  const none = parseTrack(raw({ artist: '', artistId: UNKNOWN_ARTIST_ID }));
  assert.ok(none, 'a track with no artist is never dropped');
  assert.equal(none.artist, '');
  assert.equal(none.artistGurmukhi, '', 'no Gurmukhi spelling without a name');
  assert.equal(parseBaniTracks([{ id: 'c', title: 'Japji', artist: '', audioUrl: 'https://sikhlive.com/c.mp3', credit: 'Source: SikhLive.com' }]).length, 1);
});

test('lines: artist under the title, Unknown artist when missing, Bani line for an author', () => {
  assert.equal(artistLine(parseTrack(raw())), 'Bhai Harjinder Singh Ji · ਭਾਈ ਹਰਜਿੰਦਰ ਸਿੰਘ ਜੀ');
  assert.equal(artistLine(parseTrack(raw({ artistGurmukhi: '' }))), 'Bhai Harjinder Singh Ji');
  assert.equal(artistLine(parseTrack(raw({ artist: '' }))), UNKNOWN_ARTIST);
  assert.equal(artistName(''), 'Unknown artist');
  assert.equal(artistSpoken('Bhai Harjinder Singh Ji'), 'by Bhai Harjinder Singh Ji');
  assert.equal(artistSpoken(''), 'artist not known');
  assert.equal(authorLine('Guru Arjan Dev Ji'), 'Bani: Guru Arjan Dev Ji');
  assert.equal(authorLine(''), '');
});

test('artists list keeps Unknown artist (by its id) and the Gurmukhi spelling', () => {
  const list = parseArtists({ artists: [
    { id: 'harjinder-singh', name: 'Harjinder Singh', gurmukhi: 'ਹਰਜਿੰਦਰ ਸਿੰਘ', count: 3, albums: 2 },
    { id: UNKNOWN_ARTIST_ID, name: '', count: 5, albums: 1 },
    { id: 'other', name: '', count: 1, albums: 1 },
  ] });
  assert.deepEqual(list.map((a) => a.id), ['harjinder-singh', UNKNOWN_ARTIST_ID]);
  assert.equal(list[0].gurmukhi, 'ਹਰਜਿੰਦਰ ਸਿੰਘ');
  assert.deepEqual(filterArtists(list, 'unknown').map((a) => a.id), [UNKNOWN_ARTIST_ID]);
  assert.deepEqual(filterArtists(list, 'ਹਰਜਿੰਦਰ').map((a) => a.id), ['harjinder-singh']);
  // On a Punjabi or Hindi page "Unknown artist" is said in that language, in the list and on a row (30 Dec 2026: English, and "Unknown ragi" on rows).
  const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
  assert.match(read('../../app/library/artists.tsx'), /const name = a\.name \? tt\('ragi', a\.id, a\.name\) : ct\(UNKNOWN_ARTIST\);/);
  assert.match(read('./components.tsx'), /const nobody = ct\(UNKNOWN_ARTIST\);/);
  assert.match(read('./components.tsx'), /parseName\(performer\)\.unknown \? ct\(UNKNOWN_ARTIST\)/, 'no English "Unknown ragi" on a Punjabi or Hindi page');
  assert.doesNotMatch(read('./components.tsx'), /cleanName\(''\)/);
  // A name kept only in English letters is found from Gurmukhi and Hindi too, and by its sound (30 Dec 2026).
  const plain = parseArtists({ artists: [{ id: 'j', name: 'Kavishr Jarnail Singh Sabhrawa', count: 2 }, { id: 't', name: 'Giani Thakur Singh Ji', count: 1 }] });
  for (const q of ['jarnail', 'jarnel', 'ਜਰਨੈਲ', 'जरनैल']) assert.deepEqual(filterArtists(plain, q).map((a) => a.id), ['j'], q);
});

test('player: library line says Unknown artist quietly; Gurmukhi and author ride along', () => {
  const it = toListenItem(parseTrack(raw()));
  assert.equal(subtitle(it), 'Bhai Harjinder Singh Ji · A');
  assert.equal(it.artistGurmukhi, 'ਭਾਈ ਹਰਜਿੰਦਰ ਸਿੰਘ ਜੀ');
  assert.equal(it.author, 'Guru Arjan Dev Ji');
  const none = toListenItem(parseTrack(raw({ artist: '', author: '' })));
  assert.equal(subtitle(none), 'Unknown artist · A');
  assert.ok(!('author' in none) && !('artistGurmukhi' in none));
  assert.equal(subtitle({ key: 'kirtan:1', id: '1', kind: 'kirtan', title: 'T', artist: '', theme: '', note: '', url: 'https://x', license: '' }), 'Kirtan', 'the Kirtan list is unchanged');
});

test('saved for offline keeps the artist fields', () => {
  const saved = parseSavedTracks(JSON.stringify([{ ...raw(), file: 'file:///a.mp3', savedAt: 1, words: '' }]));
  assert.equal(saved[0].artist, 'Bhai Harjinder Singh Ji');
  assert.equal(saved[0].author, 'Guru Arjan Dev Ji');
});

console.log(`\n${n} artist tests passed`);
