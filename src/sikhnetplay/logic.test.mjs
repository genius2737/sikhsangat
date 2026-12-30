// SikhNet Play links (feat_sikhnet_links): the data file, the list rules and the crawler's page reading. Offline.
// Run: npm run test:sikhnet-play
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LABELS, filterTracks, groups, isSikhnetTrack, trackUrl } from './logic.ts';
import { fromCsv, readPage, toCsv } from '../../scripts/sikhnet-play-links/parse.mjs';

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const raw = read('../data/seed/sikhnet_play_links.json');
const data = JSON.parse(raw);

test('every row has a title and a track page on play.sikhnet.com, once each', () => {
  assert.ok(data.tracks.length > 0);
  const urls = data.tracks.map(trackUrl);
  for (const [i, t] of data.tracks.entries()) {
    assert.ok(t[0] && t[3], `row ${i} is empty`);
    assert.ok(isSikhnetTrack(urls[i]), urls[i]);
    assert.ok(data.artists[t[1]] !== undefined && t[4].every((c) => data.categories[c]), `row ${i} points nowhere`);
  }
  assert.equal(new Set(urls).size, urls.length);
});

test('no audio address anywhere', () => {
  assert.ok(!/gurbani\/audio|\.(mp3|m4a|aac|ogg|opus|wav|m3u8)\b/i.test(data.tracks.map((t) => t[3]).join('\n')));
  assert.ok(!raw.includes('/gurbani/audio/'));
});

test('only a track page may be framed', () => {
  for (const url of ['http://play.sikhnet.com/track/a', 'https://play.sikhnet.com/browse', 'https://play.sikhnet.com.evil.test/track/a',
    'https://sikhnet.com/gurbani/audio/play/1', 'https://play.sikhnet.com/track/a/b', 'https://play.sikhnet.com/track/a?x=1']) assert.ok(!isSikhnetTrack(url), url);
});

const small = { readDate: '2026-12-11', categories: ['Banis', 'Simran', 'Empty'], artists: ['Zed', 'Anu', ''],
  tracks: [['Japji Sahib', 0, '20:00', 'japji', [0]], ['Waheguru Simran', 1, '', 'simran', [1]], ['Jaap Sahib', 1, '15:00', 'jaap', []]] };

test('browse and search', () => {
  assert.deepEqual(filterTracks(small, { category: 0 }).map((t) => t[3]), ['japji']);
  assert.deepEqual(filterTracks(small, { artist: 1, query: 'SAHIB jaap' }).map((t) => t[3]), ['jaap']);
  assert.deepEqual(groups(small, 'category').map((g) => g[1]), ['Banis', 'Simran']);
  assert.deepEqual(groups(small, 'artist').map((g) => [g[1], g[2]]), [['Anu', 2], ['Zed', 1]]);
});

test('an artist is found from the track search, in any script (critique M21)', () => {
  const c = { ...small, artists: ['Bhai Harjinder Singh Srinagar', 'Anu', ''] };
  assert.deepEqual(filterTracks(c, { query: 'harjinder' }).map((t) => t[3]), ['japji']);
  assert.deepEqual(filterTracks(c, { query: 'japji harjinder' }).map((t) => t[3]), ['japji'], 'one word of the title, one of the artist');
  for (const q of ['harjindar', 'ਹਰਜਿੰਦਰ', 'हरजिंदर']) assert.deepEqual(filterTracks(c, { query: q }).map((t) => t[3]), ['japji'], q);
  assert.ok(filterTracks(data, { query: 'harjinder' }).length > 500, 'in the real list');
  assert.deepEqual(filterTracks(c, { artist: 1, query: 'harjinder' }), [], 'never outside the artist chosen');
});
test('the menu of SikhNet is not shown as folders (critique M20), and no read date shows (L5)', () => {
  const names = groups(data, 'category').map((g) => g[1]);
  for (const n of ['Your 2025 Replay', 'Mainstream']) assert.ok(data.categories.includes(n) && !names.includes(n), n);
  assert.ok(!names.some((n) => /^Surprise Me/.test(n)));
  assert.ok(names.includes('Banis') && names.length >= 25);
  assert.ok(!/readDate/.test(read('../../app/sikhnet-play.tsx')));
});
test('the crawler reads names and page names, never the audio address', () => {
  const page = { pageData: { standardPage: { widgets: [{ rows: { items: [
    { title: 'A, "B"', subtitle: 'Anu', rightTitle: '7:33', action: { pathSlug: 'track/a-b', resource: 'https://sikhnet.com/gurbani/audio/play/1', trackInfo: { name: 'A, "B"', artistName: 'Anu', albumName: 'C', playbackTime: '7:33' } } },
    { title: 'Nitnem', action: { pathSlug: 'playlist/nitnem' } },
    { title: 'Someone', action: { pathSlug: 'artist/someone' } },
  ] } }] } } };
  const got = readPage(page);
  assert.deepEqual(got.tracks, [{ title: 'A, "B"', slug: 'track/a-b', artist: 'Anu', album: 'C', duration: '7:33' }]);
  assert.deepEqual(got.links, ['playlist/nitnem']);
  assert.ok(!JSON.stringify(got).includes('audio'));
  const row = { category: 'Banis', artist: 'Anu', album: '', title: 'A, "B"', duration: '7:33', url: 'https://play.sikhnet.com/track/a-b' };
  assert.deepEqual(fromCsv(toCsv([row])), [row]);
});

test('Punjabi, English and Hindi have the same words', () => {
  for (const l of ['pa', 'hi']) assert.deepEqual(Object.keys(LABELS[l]), Object.keys(LABELS.en));
  for (const l of Object.values(LABELS)) assert.ok(Object.values(l).every((v) => v.trim()));
});

test('track titles read as words, not file names', async () => {
  const { readableTitle } = await import('./logic.ts');
  assert.equal(readableTitle('Ang_1 Chakar_Chehun.mp3'), 'Ang 1 Chakar Chehun');
  assert.equal(readableTitle('Plain title'), 'Plain title');
});

test('an artist is found by a part of the name, by its words in any order and by its sound', () => {
  const c = { readDate: '', categories: [], artists: ['Bhai Harjinder Singh Srinagar', 'Bhai Ravinder Singh', 'Nobody'], tracks: [['a', 0, '', 'a', []], ['b', 1, '', 'b', []]] };
  const names = (q) => groups(c, 'artist', q).map((g) => g[1]);
  assert.deepEqual(names('harjind'), ['Bhai Harjinder Singh Srinagar']);
  assert.deepEqual(names('Srinagar Harjinder'), ['Bhai Harjinder Singh Srinagar']);
  assert.deepEqual(names('ਰਵਿੰਦਰ'), ['Bhai Ravinder Singh']);
  assert.deepEqual(names('nobody'), [], 'an artist with no recording is not listed');
  assert.deepEqual(names('zzz'), []);
  assert.deepEqual(filterTracks(c, { query: 'harjinder' }).map((t) => t[0]), ['a'], 'the recordings of an artist are found by the artist too');
});

test('every category shows how many recordings it has, however long the words are, and the page is named as on More', () => {
  const page = readFileSync(new URL('../../app/sikhnet-play.tsx', import.meta.url), 'utf8');
  assert.match(page, /<ArchTile key=\{i\}[^\n]*mark=\{n\.toLocaleString\(\)\}/); assert.match(page, /title: ct\(TITLE\)/);
});

test('a category or an artist opened by its address offers the way to the whole list, named after it', () => {
  const page = readFileSync(new URL('../../app/sikhnet-play.tsx', import.meta.url), 'utf8');
  assert.match(page, /\{fromList \? null : <Pill label=\{artist != null \? L\.artists : L\.categories\}/);
  assert.doesNotMatch(page, /canGoBack/, 'it is always true: Home stands under every page');
});
