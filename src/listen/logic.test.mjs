// Tests for src/listen/logic.ts. Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/listen/logic.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALL, facet, filterKirtan, formatRemaining, friendlyError, linkItems, linkSubtitle, parseSaved, phaseOf, resolveLast, subtitle, toItems } from './logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

// Placeholder hosts only (example.org is reserved); real links are added by the owner in the admin dashboard.
const kirtan = toItems('kirtan', [
  { id: 'a', title: 'Morning Asa', theme: 'Asa', artist: 'Ragi A', url: 'https://example.org/a.mp3' },
  { id: 'b', title: 'Evening Shabad', theme: 'Rehras', artist: 'Ragi B', url: 'https://example.org/b.mp3' },
  { id: 'c', title: 'asa di vaar part 2', theme: 'Asa', artist: 'Ragi B', url: 'https://example.org/c.mp3' },
  { id: 'd', title: 'No link', url: '' },
  { id: 'e', title: 'Bad scheme', url: 'ftp://example.org/e.mp3' },
  null,
]);

test('only rows with a title and an http(s) URL become items', () => {
  assert.deepEqual(kirtan.map((k) => k.key), ['kirtan:a', 'kirtan:b', 'kirtan:c']);
  const radio = toItems('radio', [{ id: 'r', name: ' Station ', url: 'https://example.org/live', note: 'Live', license: 'Permission letter' }]);
  assert.equal(radio[0].title, 'Station');
  assert.equal(radio[0].license, 'Permission letter');
  assert.equal(subtitle(radio[0]), 'Live');
  assert.deepEqual(toItems('radio', undefined), []);
});

test('rows set to open the official page are links, never audio; hidden and needs-review rows are left out', () => {
  const seed = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));
  const radio = seed('radio'), kirtanSeed = seed('kirtan');
  assert.deepEqual(toItems('radio', radio), [], 'no starter row reaches the audio player');
  assert.deepEqual(toItems('kirtan', kirtanSeed), []);
  const links = linkItems('radio', radio);
  assert.equal(links.length, radio.length);
  assert.equal(new Set(links.map((l) => l.url)).size, links.length, 'each source once');
  const k = linkItems('kirtan', kirtanSeed);
  assert.equal(k.length, kirtanSeed.length);
  assert.equal(k[0].url, 'https://kirtan.sgpc.net/');
  assert.ok(!k.some((l) => /youtube\.com|live-kirtan/.test(l.url)), 'live feeds are Radio stations, not Kirtan library rows');
  assert.match(linkSubtitle(k[0]), /SGPC.*Opens kirtan\.sgpc\.net/);
  assert.ok(links.find((l) => l.amritvela), 'the Amritvela row is marked, so it opens the Amritvela screen');
  const dup = [...kirtanSeed, { ...kirtanSeed[0], id: 'again' }, { ...kirtanSeed[1], status: 'hidden', id: 'h', title: 'Hidden one', url: 'https://example.org/h' }];
  assert.equal(linkItems('kirtan', dup).length, kirtanSeed.length, 'a repeated row shows once and a hidden one not at all');
  assert.deepEqual(toItems('kirtan', [{ id: 'x', title: 'Hidden', url: 'https://example.org/x.mp3', status: 'hidden' }]), []);
  assert.deepEqual(linkItems('kirtan', [{ id: 'y', title: 'Stream', url: 'https://example.org/y.mp3' }]), [], 'a licensed stream stays a player item');
});

test('facets are distinct and sorted', () => {
  assert.deepEqual(facet(kirtan, 'theme'), ['Asa', 'Rehras']);
  assert.deepEqual(facet(kirtan, 'artist'), ['Ragi A', 'Ragi B']);
});

test('filter by theme, artist and title search', () => {
  assert.equal(filterKirtan(kirtan, {}).length, 3);
  assert.deepEqual(filterKirtan(kirtan, { theme: 'Asa' }).map((k) => k.id), ['a', 'c']);
  assert.deepEqual(filterKirtan(kirtan, { theme: 'Asa', artist: 'Ragi B' }).map((k) => k.id), ['c']);
  assert.deepEqual(filterKirtan(kirtan, { query: '  ASA ' }).map((k) => k.id), ['a', 'c']);
  assert.deepEqual(filterKirtan(kirtan, { query: 'zzz', theme: ALL }), []);
  assert.equal(subtitle(kirtan[0]), 'Ragi A · Asa');
});

test('player phase', () => {
  const base = { hasItem: true, error: null, want: true, playing: false, isLoaded: false, isBuffering: false };
  assert.equal(phaseOf({ ...base, hasItem: false }), 'idle');
  assert.equal(phaseOf(base), 'loading');
  assert.equal(phaseOf({ ...base, isLoaded: true, isBuffering: true }), 'buffering');
  assert.equal(phaseOf({ ...base, isLoaded: true, playing: true }), 'playing');
  assert.equal(phaseOf({ ...base, isLoaded: true, want: false }), 'paused');
  assert.equal(phaseOf({ ...base, error: 'x', playing: true }), 'error');
});

test('error messages are plain', () => {
  assert.match(friendlyError('timeout', 'radio'), /^This stream didn't start/);
  assert.match(friendlyError('Response code: 404', 'kirtan'), /not found/);
  assert.match(friendlyError('Unable to connect to host', 'radio'), /internet/);
  assert.match(friendlyError(null, 'kirtan'), /^This recording couldn't be played/);
});

test('sleep timer text', () => {
  assert.equal(formatRemaining(15 * 60000), '15:00');
  assert.equal(formatRemaining(61000), '1:01');
  assert.equal(formatRemaining(-5), '0:00');
});

test('saved state survives bad data and only resolves current items', () => {
  assert.deepEqual(parseSaved(null), { last: null, tab: null });
  assert.deepEqual(parseSaved('{oops'), { last: null, tab: null });
  assert.deepEqual(parseSaved('{"last":{"key":1},"tab":"tv"}'), { last: null, tab: null });
  const s = parseSaved(JSON.stringify({ last: { key: 'kirtan:b', kind: 'kirtan', title: 'Evening Shabad', subtitle: '', at: 5 }, tab: 'kirtan' }));
  assert.equal(s.tab, 'kirtan');
  assert.equal(resolveLast(s, kirtan)?.id, 'b');
  assert.equal(resolveLast(s, kirtan.filter((k) => k.id !== 'b')), null);
});

console.log(`${n} tests passed`);
