// Tests for src/listen/logic.ts. Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/listen/logic.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { ALL, isDarbarSahib, plainNote, readableTitle, facet, failReason, filterKirtan, formatRemaining, friendlyError, linkItems, linkPlay, linkSubtitle, linkToItem, parseSaved, phaseOf, PLAY_TEXT, resolveLast, sourceLine, subtitle, toItems, reportOf } from './logic.ts';
import { stationGroups } from '../radio/logic.ts';

const { LISTS } = createRequire(import.meta.url)('../../backend/listenfail.js');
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
  assert.deepEqual(toItems('radio', radio), [], 'no starter row is a licensed in-app stream (they play their official stream only through linkPlay)');
  assert.deepEqual(toItems('kirtan', kirtanSeed), []);
  const links = linkItems('radio', radio);
  assert.equal(links.reduce((s, l) => s + (l.qualities ? l.qualities.length : 1), 0), radio.filter((r) => r.status === 'shown').length, 'every shown station is a row or a quality inside one');
  assert.equal(links.length, 16, 'Radio keeps only 24/7 stations shown; the three SGPC sound qualities are one row');
  const all = radio.map((r) => (r.status === 'hidden' ? { ...r, status: 'shown' } : r)); // every hidden one shown again
  assert.equal(new Set(links.flatMap((l) => (l.qualities || [l]).map((q) => q.url))).size, 18, 'each source once');
  const k = linkItems('kirtan', kirtanSeed);
  assert.equal(k.length, kirtanSeed.length);
  assert.equal(k[0].url, 'https://kirtan.sgpc.net/');
  assert.ok(!k.some((l) => /youtube\.com|live-kirtan/.test(l.url)), 'live feeds are Radio stations, not Kirtan library rows');
  assert.match(linkSubtitle(k[0]), /Opens kirtan\.sgpc\.net/);
  assert.ok(linkItems('radio', all).find((l) => l.amritvela), 'the Amritvela row (hidden: not 24/7) is marked, so once shown it opens the Amritvela screen');
  assert.equal(new Set(linkItems('radio', all).map((l) => l.url)).size, linkItems('radio', all).length, 'each source once, all shown too');
  const dup = [...kirtanSeed, { ...kirtanSeed[0], id: 'again' }, { ...kirtanSeed[1], status: 'hidden', id: 'h', title: 'Hidden one', url: 'https://example.org/h' }];
  assert.equal(linkItems('kirtan', dup).length, kirtanSeed.length, 'a repeated row shows once and a hidden one not at all');
  assert.deepEqual(toItems('kirtan', [{ id: 'x', title: 'Hidden', url: 'https://example.org/x.mp3', status: 'hidden' }]), []);
  assert.deepEqual(linkItems('kirtan', [{ id: 'y', title: 'Stream', url: 'https://example.org/y.mp3' }]), [], 'a licensed stream stays a player item');
});

test('Sri Harmandir Sahib is first on Listen as on the Radio screen, and the rest are in the same order (critique M19)', () => {
  const radio = JSON.parse(readFileSync(new URL('../data/seed/radio.json', import.meta.url), 'utf8'));
  const here = linkItems('radio', radio).filter((l) => linkPlay(l, true) !== 'page').map((l) => l.id);
  const there = stationGroups(radio, { group: { title: 'Amritvela', rows: [] }, href: '/amritvela' }, false).flatMap((g) => g.rows).map((r) => r.id);
  assert.match(here[0], /^sgpc-live-kirtan/);
  assert.deepEqual(here, there);
});

test('Radio on: official https streams play here, embed players show in a frame, the rest open their site', () => {
  const seed = JSON.parse(readFileSync(new URL('../data/seed/radio.json', import.meta.url), 'utf8'))
    .map((r) => (r.status === 'hidden' ? { ...r, status: 'shown' } : r)); // every station, the hidden (not 24/7) ones shown again
  const links = linkItems('radio', seed);
  const simran = links.find((l) => l.id === 'sikhnet-simran');
  assert.equal(linkPlay(simran, false), 'page', 'with Radio off every link opens its site, as before');
  assert.equal(linkPlay(simran, true), 'stream');
  assert.match(linkSubtitle(simran, true), /Plays here$/);
  assert.match(linkSubtitle(simran, false), /Opens play\.sikhnet\.com$/);
  const it = linkToItem(simran);
  assert.equal(it.url, simran.stream); assert.equal(it.page, simran.url); assert.equal(it.kind, 'radio');
  assert.equal(it.credit, sourceLine(simran.credit)); assert.match(it.credit, /^Source: SikhNet Radio/);
  assert.deepEqual(it.report, { list: 'radio', id: 'sikhnet-simran' });
  assert.notEqual(it.key, simran.key);
  const embed = links.find((l) => l.embed);
  assert.equal(linkPlay(embed, true), 'embed'); assert.equal(linkToItem(embed), null);
  const page = links.find((l) => l.id === 'other-amrit-bani');
  assert.equal(linkPlay(page, true), 'page'); assert.match(linkSubtitle(page, true), new RegExp(PLAY_TEXT.opensSite + '$'));
  assert.equal(linkPlay(links.find((l) => l.amritvela), true), 'amritvela');
  // https only: an http stream or embed player from an old row never plays here.
  const [old] = linkItems('radio', [{ id: 'o', name: 'Old', url: 'https://example.org/', opens: 'official page', stream: 'http://example.org/live', embed: 'http://example.org/p' }]);
  assert.equal(old.stream, ''); assert.equal(old.embed, ''); assert.equal(linkPlay(old, true), 'page');
  // A Kirtan library row with an official stream plays the same way.
  const [k] = linkItems('kirtan', [{ id: 'k', title: 'Asa di Vaar', url: 'https://example.org/page', opens: 'official page', stream: 'https://example.org/k.mp3', credit: 'Example' }]);
  assert.deepEqual(linkToItem(k).report, { list: 'kirtan', id: 'k' });
  assert.equal(linkToItem(k).kind, 'kirtan');
});
test('a failure is reported as one plain word', () => {
  assert.equal(failReason('timeout'), 'timeout');
  assert.equal(failReason('HTTP 403 Forbidden'), 'refused');
  assert.equal(failReason('Not Found'), 'notfound');
  assert.equal(failReason('MEDIA_ERR_SRC_NOT_SUPPORTED: format error'), 'format');
  assert.equal(failReason('Unable to resolve host'), 'network');
  assert.equal(failReason('SSL certificate problem'), 'network');
  assert.equal(failReason(''), 'other');
});
test('the player bar has a plain failure message for stations, and no button to their site (owner, 31 Dec 2026)', () => {
  const now = readFileSync(new URL('./NowPlaying.tsx', import.meta.url), 'utf8');
  assert.match(now, /const station = !!item\.report && !!item\.page;/);
  assert.ok(!('openOnSite' in PLAY_TEXT));
  assert.match(now, /station \? \(retrying \? PLAY_TEXT\.retrying : PLAY_TEXT\.failed\)/);
  assert.doesNotMatch(now, /Open original page|openOnSite|openLink/);
  const mini = readFileSync(new URL('./MiniPlayer.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(mini, /openOnSite|openLink/);
  const provider = readFileSync(new URL('./PlayerProvider.tsx', import.meta.url), 'utf8');
  assert.match(provider, /reportFailure\(reportOf\(item\), error\)/, 'a failure in any of the app\'s lists is counted for the dashboard');
  // Nothing plays by itself: a frame may start only with playNow (the person has just pressed that video) and only YouTube's;
  // the phone WebView waits for a tap otherwise. A video can fill the screen and none of YouTube's player is cut off.
  const webEmbed = readFileSync(new URL('./OfficialEmbed.web.tsx', import.meta.url), 'utf8').replace(/^\s*\/\/.*$/gm, ''), phoneEmbed = readFileSync(new URL('./OfficialEmbed.tsx', import.meta.url), 'utf8');
  assert.deepEqual(webEmbed.match(/.*autoplay.*/gi).map((l) => l.trim()), ["allow: `${playNow && video ? 'autoplay; ' : ''}encrypted-media; fullscreen; picture-in-picture`,"]);
  assert.match(phoneEmbed, /now = !!playNow && video;/);
  assert.match(phoneEmbed, /mediaPlaybackRequiresUserAction=\{!now\}/);
  assert.match(phoneEmbed, /allowsFullscreenVideo/);
  assert.match(webEmbed, /allowFullScreen: true/);
  for (const f of [webEmbed, phoneEmbed]) assert.doesNotMatch(/style=\{video \? (.*?) : \{/.exec(f)[1], /borderRadius|overflow/);
  // The report sends the list, id and one word only, and only to our own server.
  const rep = readFileSync(new URL('./report.ts', import.meta.url), 'utf8');
  assert.match(rep, /\$\{API_URL\}\/api\/listen\/failed/);
  assert.match(rep, /JSON\.stringify\(\{ list: report\.list, id: report\.id, reason: failReason\(raw\) \}\)/);
});

test('M58: a failure names its list and row in every list that plays; private and outside recordings are never named', () => {
  const of = (key, id, report) => reportOf({ key, id, report });
  assert.deepEqual(of('radio-stream:s1', 's1', { list: 'radio', id: 's1' }), { list: 'radio', id: 's1' });
  assert.deepEqual(of('sehaj:mehnga-001', 'mehnga-001'), { list: 'sehaj', id: 'mehnga-001' });
  assert.deepEqual(of('library:ab', 'ab'), { list: 'library', id: 'ab' });
  assert.deepEqual(of('daily-hukamnama:katha:2026-12-24', 'katha:2026-12-24'), { list: 'hukamnama', id: 'katha:2026-12-24' });
  for (const l of ['kirtan', 'amritvela', 'vyakhya', 'links']) assert.equal(of(`${l}:x`, 'x').list, l);
  for (const k of ['private:x', 'page:https://a/b.mp3', 'link:https://a/b.mp3', 'constructor:x', '']) assert.equal(of(k, 'x'), undefined);
  // The server takes exactly these lists.
  assert.deepEqual([...LISTS].sort(), ['amritvela', 'hukamnama', 'kirtan', 'library', 'links', 'radio', 'sehaj', 'vyakhya']);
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
  // The web player says playing before anything loads: still loading, so the watchdog can call a dead link an error.
  assert.equal(phaseOf({ ...base, playing: true }), 'loading');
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

test('a station listed once per sound quality is one row with the qualities inside', () => {
  const rows = [['Radio X 64k', 'https://x.org/a', 'https://s.org/a64'], ['Radio X 128k', 'https://x.org/b', 'https://s.org/a128'], ['Other', 'https://y.org/c', '']]
    .map(([name, url, stream], i) => ({ id: 'r' + i, name, url, stream, opens: 'official page', kind: 'Other' }));
  const out = linkItems('radio', rows);
  assert.equal(out.length, 2);
  assert.equal(out[0].title, 'Radio X');
  assert.deepEqual(out[0].qualities.map((q) => q.quality), ['128k', '64k']);
  assert.equal(out[1].qualities, undefined);
});

test('a station says its place and not its kbps; the live kirtan card is the station of Sri Harmandir Sahib with its own stream', () => {
  assert.equal(plainNote('Sri Amritsar (128 kbps on the SGPC website)'), 'Sri Amritsar');
  assert.equal(plainNote('Surrey, BC (Canada)'), 'Surrey, BC (Canada)');
  assert.equal(isDarbarSahib({ stream: 'https://x.test/a.mp3' }, 'SGPC Live Kirtan, Sri Harmandir Sahib'), true);
  assert.equal(isDarbarSahib({ stream: 'https://x.test/a.mp3' }, 'Sri Harimandir Sahib'), true);
  assert.equal(isDarbarSahib({}, 'SGPC Live Kirtan, Sri Harmandir Sahib (YouTube)'), false, 'a player of another site is not one press');
  assert.equal(isDarbarSahib({ stream: 'https://x.test/a.mp3' }, 'Dukh Nivaran Sahib (Surrey)'), false);
});

test('Continue listening reads as words, never as a file name, and on Listen a press on it plays', () => {
  assert.equal(readableTitle('Asa_di_Vaar 01.mp3'), 'Asa di Vaar 01');
  const src = readFileSync(new URL('./ContinueListening.tsx', import.meta.url), 'utf8');
  assert.match(src, /title = readableTitle\(stationTitle\(item, lang, ct\)\)/);
  assert.match(src, /onPress=\{resumeOnly \? start : \(\) => router\.navigate\(target\.href as never\)\}/);
});
