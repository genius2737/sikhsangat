// Tests for Radio (src/radio/logic.ts and app/radio.tsx). Run: npm run test:radio
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { radioVolumeMode, withJsApi, youtubeVolumeMessage } from './logic.ts';
import { cleanRecent, favouriteRows, pushRecent, RECENT_MAX, recentRows, regionGroups, stationKind } from './logic.ts';
import { aboutStation, qualityWords, creditText, GURDWARA_CHANNELS, IN_APP_TEXT, loadedQuality, mergeStationQualities, pickedQuality, playsHere, stationFavKey, stationIds, rowAction, SIKHNET_CHANNELS, stationGroups, stationItem, TEXT, visibleGroups } from './logic.ts';
import { embedFor } from '../links/embed.ts';
import { filterRows } from '../search/logic.ts';
import { TEXT_OF } from '../search/scopes.ts';
import { PLAY_TEXT, linkItems, linkToItem } from '../listen/logic.ts';
import { RADIO_GROUP as AMRITVELA_GROUP, SCREEN_HREF } from '../amritvela/logic.ts';

// The same parts app/radio.tsx hands in.
const A = { group: AMRITVELA_GROUP, href: SCREEN_HREF };
const GROUPS = visibleGroups(A, true);

let n = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const byId = (id) => GROUPS.find((g) => g.id === id);

// ---------- the built-in names (used only while the dashboard has no rows of a kind) ----------
// Owner, 30 Nov 2026: a station is listed only when it plays inside the app. The built-in SikhNet and Gurdwara names
// carry no stream, so with no dashboard rows only the Amritvela row (which opens the in-app Amritvela screen) is shown.
test('with no dashboard rows, only the Amritvela group shows; the built-in names are not listed (no stream)', () => {
  assert.deepEqual(GROUPS.map((g) => g.title), ['Amritvela']);
  assert.equal(SIKHNET_CHANNELS.length, 10);
  assert.equal(GURDWARA_CHANNELS.length, 31);
});
test('the Amritvela group reuses the ready-made group from src/amritvela', () => {
  const g = byId('amritvela');
  assert.equal(g.rows.length, 1);
  const [row] = g.rows;
  const [src] = AMRITVELA_GROUP.rows;
  assert.equal(row.label, 'Amritvela live kirtan');
  assert.equal(row.detail, 'Opens the Amritvela screen');
  assert.equal(row.target, 'amritvela');
  assert.equal(row.about, 'Amritvela', 'the kind of station, for the search box');
  assert.deepEqual({ ...row, about: undefined, target: undefined }, { ...src, about: undefined, target: undefined });
});
test('the Amritvela group also follows feat_amritvela', () => {
  assert.deepEqual(visibleGroups(A, true).map((g) => g.id), ['amritvela']);
  assert.deepEqual(visibleGroups(A, false).map((g) => g.id), []);
});
test('the Amritvela row opens the in-app Amritvela screen', () => {
  assert.deepEqual(rowAction(byId('amritvela').rows[0], A), { screen: '/amritvela' });
});

// ---------- words ----------
test('the credit and notes are as agreed', () => {
  assert.equal(TEXT.credit, 'Radio is provided by SikhNet and Amritvela Trust. We are not affiliated with them.');
  assert.ok(TEXT.intro.length < 200, 'the intro is short');
  assert.match(TEXT.intro, /plays inside this app/);
});

// ---------- no address typed in, nothing downloaded or stored ----------
// Stream and embed addresses come only from the dashboard (content.radio). Playing goes through the app's one shared
// player (useListen) and the official-embed card; the Radio code itself fetches, stores and frames nothing.
test('no stream address typed in, no download, storage, proxy or frame in the Radio code', () => {
  for (const src of [read('./logic.ts'), read('../../app/radio.tsx')]) {
    const code = src.replace(/^\s*\/\/.*$/gm, '');
    const urls = code.match(/[a-z]+:\/\/[^\s'"`)]+/gi) ?? [];
    assert.ok(urls.every((u) => u === 'https://play.sikhnet.com/radio'), urls.join());
    assert.doesNotMatch(code, /\.m3u8|\.mp3|\.aac|\.pls|icecast|shoutcast|rtmp|WebView|iframe|fetch\(|API_URL|expo-audio|expo-av|expo-file-system|AsyncStorage|<Image|autoplay|setInterval/i);
  }
  assert.match(read('../../app/radio.tsx'), /useListen\(\)/, 'stations play in the shared player bar, which keeps playing on other screens');
  assert.doesNotMatch(read('../../app/radio.tsx'), /useEffect/, 'nothing starts by itself: only a tap plays');
  for (const f of ['./logic.ts', '../../app/radio.tsx']) assert.doesNotMatch(read(f), /in\.codeaxis|market:\/\/|play\.google|'\/amritvela'/, 'the Amritvela link and screen address are not retyped');
  assert.match(read('../../app/radio.tsx'), /import \{ RADIO_GROUP, SCREEN_HREF \} from '@\/amritvela\/logic'/);
});
test('the screen has big accessible rows, and opens no website', () => {
  const src = read('../../app/radio.tsx');
  assert.match(src, /on\('radio'\)/);
  assert.match(src, /stationGroups\(answering, AMRITVELA, on\('amritvela'\)\)/);
  assert.match(src, /const radioRows = useRadioRows\(\);/, 'the stations come from /api/radio (bundled starter list until it answers)');
  assert.match(src, /accessibilityLabel=\{row\.accessibilityLabel\}/);
  assert.match(src, /minHeight: 56/);
  assert.doesNotMatch(src, /openLink|openRow|Linking|setAsking/, 'no station opens a website (owner, 30 Nov 2026)');
  assert.doesNotMatch(src, /creditText\(groups\)/, 'the stations are named on the Credits page');
  // The Amritvela tap goes straight to the in-app Amritvela screen.
  assert.match(src, /const act = rowAction\(row, AMRITVELA\);/);
  assert.match(src, /if \('screen' in act\) router\.push\(act\.screen as never\);/);
});

// ---------- stations from the dashboard (content.radio; the starter list is src/data/seed/radio.json) ----------
// Radio keeps only 24/7 stations shown; the others are hidden in the file (never deleted, the owner can show them again).
// SEED_FILE is the file as shipped. SEED is the same 62 stations with every hidden one shown again (what the owner gets
// after pressing Show on each), so the grouping, notes and play tests below cover every station.
const SEED_FILE = JSON.parse(read('../data/seed/radio.json'));
const SEED = SEED_FILE.map((r) => (r.status === 'hidden' ? { ...r, status: 'shown' } : r));
const FROM = stationGroups(SEED, A, true);
const fromId = (id) => FROM.find((g) => g.id === id);
test('as shipped (24/7 only): 16 stations on the Radio screen, all playing here; Desi Radio and Baani.Net not listed', () => {
  const g = stationGroups(SEED_FILE, A, true);
  // SGPC Live Kirtan at 24, 48 and 128 kbps is one row with its three qualities inside (review, 14 Dec), plus SGPC on YouTube.
  assert.deepEqual(g.map((x) => [x.id, x.rows.length]), [['sgpc', 2], ['sikhnet', 9], ['gurdwara', 1], ['other', 2]]);
  assert.equal(g.flatMap((x) => x.rows).reduce((n, r) => n + (r.qualities ? r.qualities.length : 1), 0), 16, 'the same 16 streams');
  assert.ok(g.flatMap((x) => x.rows).every(playsHere), 'every listed station plays in the app');
  assert.deepEqual(g.find((x) => x.id === 'other').rows.map((r) => r.id), ['other-harman-radio', 'other-gurbani-kirtan-247']);
  // Since job 218 a station listed once per sound quality is one Listen row with its qualities inside (SGPC: 3 qualities).
  const plays = linkItems('radio', SEED_FILE).filter((l) => l.stream || l.embed);
  assert.equal(plays.reduce((n, l) => n + (l.qualities ? l.qualities.length : 1), 0), 16, 'the Listen tab plays the same 16');
  assert.equal(plays.length, 14, 'as 14 rows: the three SGPC qualities are one row');
  assert.ok(g.flatMap((x) => x.rows).every((r) => { const s = SEED_FILE.find((y) => y.id === r.id); return s.twentyFourSeven === true || s.id.startsWith('sgpc-'); }), 'every one is 24/7 (or SGPC, owner decision)');
  assert.ok(SEED_FILE.filter((r) => r.status === 'hidden').every((r) => r.twentyFourSeven === false && r.twentyFourSevenNote), 'hidden ones say why');
});
test('the starter list gives SGPC, SikhNet, Live Gurdwara, more stations and Amritvela groups', () => {
  assert.deepEqual(FROM.map((g) => g.title), ['SGPC Gurbani radio', 'SikhNet channels', 'Live Gurdwara channels', 'More stations', 'Amritvela']);
  assert.equal(fromId('other').rows.length, 7, '16 added, 2 in needs review, 7 with no stream or player that plays here');
  assert.equal(fromId('sgpc').rows.length, 2, 'SGPC Live Kirtan (three qualities in one row) and SGPC on YouTube');
  const yt = fromId('sgpc').rows.find((r) => r.url.includes('youtube.com'));
  assert.ok(yt && yt.embed === embedFor(yt.url, { live: true }).url && yt.embed.includes('live_stream?channel=UC'), 'SGPC live kirtan on YouTube plays the live stream in YouTube official player');
  const live = fromId('sgpc').rows.find((r) => r !== yt);
  assert.equal(live.label, 'SGPC Live Kirtan, Sri Harmandir Sahib', 'named once, without the quality');
  assert.deepEqual(live.qualities.map((q) => q.quality), ['128 kbps', '48 kbps', '24 kbps'], 'best first');
  assert.equal(live.id, live.qualities[0].id, 'it starts on the best quality');
  assert.ok(live.qualities.every((r) => r.detail === IN_APP_TEXT.playsHere && stationItem(r)), 'the three SGPC Live Kirtan streams play in the app');
  assert.deepEqual(fromId('sikhnet').rows.map((r) => r.label), [...SIKHNET_CHANNELS]);
  assert.equal(fromId('gurdwara').rows.length, 31);
});
test('no station is listed twice, and the ids match the built-in names', () => {
  const ids = FROM.flatMap((g) => g.rows.map((r) => r.id));
  assert.equal(new Set(ids).size, ids.length);
  const urls = FROM.flatMap((g) => g.rows.map((r) => r.url).filter(Boolean));
  assert.equal(new Set(urls).size, urls.length);
  assert.deepEqual(fromId('sikhnet').rows.map((r) => r.id), SIKHNET_CHANNELS.map((n) => `sikhnet-${n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`));
  // A copy of a station under another id, or the same link under another name, still shows once.
  const twice = stationGroups([...SEED, { ...SEED[0], id: 'copy' }, { ...SEED[1], id: 'copy2', name: 'Another name' }], A, true);
  assert.equal(twice.find((g) => g.id === 'sikhnet').rows.length, 10);
});
test('a dashboard row with no stream and no player is not listed (it would only open a website)', () => {
  const rows = [{ id: 'p', name: 'Page only', kind: 'Other', url: 'https://example.org/', opens: 'official page' },
    { id: 's', name: 'Stream', kind: 'Other', url: 'https://example.org/s', opens: 'official page', stream: 'https://example.org/live.mp3' },
    { id: 'h', name: 'Plain http', kind: 'Other', url: 'https://example.org/h', opens: 'official page', stream: 'http://example.org/live' }];
  assert.deepEqual(stationGroups(rows, A, false).flatMap((g) => g.rows.map((r) => r.id)), ['s'], 'an http stream never plays in the app (https only)');
});
test('each dashboard row keeps its own page and Gurmukhi name, and the credit names every provider', () => {
  const row = fromId('gurdwara').rows[0];
  assert.equal(row.url, 'https://play.sikhnet.com/radio/channel50');
  assert.equal(row.gurmukhi, 'ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ');
  assert.match(row.detail, /Amritsar/);
  const sgpc = fromId('sgpc').rows[0];
  assert.equal(sgpc.note, TEXT.sgpcNote);
  assert.match(sgpc.url, /^https:\/\/sgpc\.net\//);
  assert.match(creditText(FROM), /SikhNet, the SGPC \(Shiromani Gurdwara Parbandhak Committee\), Amritvela Trust and the stations named on each row/);
});
test('hidden and needs-review rows are left out; a group the owner emptied stays empty (no built-in fallback)', () => {
  const hideAll = SEED.map((r) => (r.kind === 'SikhNet channel' || r.kind === 'Amritvela' ? { ...r, status: 'hidden' } : r));
  assert.deepEqual(stationGroups(hideAll, A, true).map((x) => x.id), ['sgpc', 'gurdwara', 'other']);
  const one = SEED.map((r) => (r.id === 'gurdwara-fremont' ? { ...r, status: 'needs review' } : r));
  assert.equal(stationGroups(one, A, true).find((x) => x.id === 'gurdwara').rows.length, 30);
});
// ---------- in-app play (official streams and embed players from the dashboard) ----------
test('a row with an official https stream plays in the app; one with an embed player shows it', () => {
  const sikh = fromId('sikhnet').rows[0];
  assert.match(sikh.stream, /^https:\/\/radio\.sikhnet\.com\//);
  assert.equal(sikh.detail, IN_APP_TEXT.playsHere);
  const act = rowAction(sikh, A);
  assert.ok('play' in act && act.play.url === sikh.stream && act.play.page === sikh.url && act.play.kind === 'radio');
  assert.equal(act.play.credit, 'Source: SikhNet Radio (play.sikhnet.com)');
  assert.deepEqual(act.play.report, { list: 'radio', id: sikh.id });
  const other = fromId('other');
  assert.ok(!other.rows.some((r) => !r.stream && !r.embed), 'no listed station only opens a website');
  const yt = fromId('sgpc').rows.find((r) => r.url.includes('youtube.com'));
  assert.ok(!yt.stream && rowAction(yt, A).embed === yt.embed && yt.detail.endsWith(IN_APP_TEXT.embedHere), 'SGPC on YouTube shows the YouTube official player');
});
test('the Radio screen and the Listen tab play the same station under the same key, with the same words', () => {
  assert.deepEqual(IN_APP_TEXT, { playsHere: PLAY_TEXT.playsHere, embedHere: PLAY_TEXT.embedHere, opensSite: PLAY_TEXT.opensSite });
  const sikh = fromId('sikhnet').rows[0];
  const link = linkItems('radio', SEED).find((l) => l.id === sikh.id);
  const a = stationItem(sikh), b = linkToItem(link);
  assert.equal(a.key, b.key); assert.equal(a.url, b.url); assert.equal(a.page, b.page); assert.equal(a.credit, b.credit);
});
test('the starter list: 62 stations; all shown again: 51 with an official https stream, 1 YouTube live player', () => {
  assert.equal(SEED.length, 62);
  const streams = (list) => list.flatMap((r) => r.qualities || [r]);
  const shipped = streams(stationGroups(SEED_FILE, A, true).flatMap((g) => g.rows));
  assert.equal(shipped.filter((r) => r.stream).length, 15, 'as shipped (24/7 only): 15 play in our player');
  assert.equal(shipped.filter((r) => r.embed).length, 1, 'and SGPC on YouTube in the YouTube player');
  const rows = streams(FROM.flatMap((g) => g.rows));
  assert.equal(rows.filter((r) => r.stream).length, 51, 'Sikh Radio waits in needs review: its certificate chain is incomplete');
  assert.equal(rows.filter((r) => r.embed).length, 1);
  const added = SEED.filter((r) => r.id.startsWith('other-'));
  assert.ok(added.length === 16 && added.every((r) => r.kind === 'Other' && r.credit && r.url.startsWith('https://')));
});
test('the screen shows the player for a station it plays, and the embed card', () => {
  const src = read('../../app/radio.tsx');
  assert.match(src, /\{current\?\.report \? <NowPlaying \/> : null\}/);
  assert.match(src, /<EmbedCard/);
  assert.match(src, /else if \('play' in act\)/);
  assert.match(src, /else if \('embed' in act\) \{ setEmbedFor\(/);
  assert.match(src, /useOwnPlayer\(!!embedFor, \(\) => setEmbedFor\(null\)\)/, 'opening an embed stops every other sound, so two sounds never play (src/listen/oneSound.test.mjs)');
});
// PLAY_TEXT.embedFailed says "try again": the card gives a Try again that loads the station's player afresh, so the
// only way back is not closing the card and finding the station again (dead end, review 23 Dec 2026).
test('a station player that did not load offers Try again, which loads it afresh', () => {
  const src = read('../listen/EmbedCard.tsx');
  assert.match(PLAY_TEXT.embedFailed, /try again/i);
  assert.match(src, /<Button title=\{ct\('Try again'\)\}[^>]*onPress=\{\(\) => \{ setFailed\(false\); setTries\(\(n\) => n \+ 1\); \}\}/);
  assert.match(src, /<OfficialEmbed key=\{tries\}/, 'a new try is a new frame');
});
test('rows set to the in-app player, or with no kind, are not Radio screen rows', () => {
  const streams = [{ id: 's', name: 'Licensed stream', url: 'https://example.org/live', opens: 'in-app player', kind: 'Other' }, { id: 't', name: 'Old row', url: 'https://example.org/x' }];
  assert.deepEqual(stationGroups(streams, A, true).map((g) => g.id), ['amritvela']);
  assert.deepEqual(stationGroups(undefined, A, false).map((g) => g.id), []);
});

// ---------- the switch ----------
test('feat_radio is on by default and wired like the other switches', () => {
  assert.match(read('../content.tsx'), /feat_radio: 'on'/);
  const server = read('../../backend/server.js');
  assert.ok(server.includes("key: 'feat_radio'") && /MVP_ON = \[[^\]]*'feat_radio'/.test(server));
  assert.match(read('../../backend/admin.html'), /feat_radio: '/);
  assert.match(read('../../app/(tabs)/more.tsx'), /on\('radio'\)[^\n]*href="\/radio"/);
  assert.match(read('../../app/_layout.tsx'), /name="radio"/);
});
test('the dashboard script still parses', () => {
  const html = read('../../backend/admin.html');
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(scripts.length > 0);
  for (const s of scripts) new Function(s);
});


const YT = 'https://www.youtube-nocookie.com/embed/live_stream?channel=UC123';
test('radio volume: off by default, bar for streams, YouTube on the web only, own for other embeds', () => {
  assert.equal(radioVolumeMode(false, { stream: 'https://x.example/live' }, 'web'), 'none');
  assert.equal(radioVolumeMode(true, { stream: 'https://x.example/live' }, 'ios'), 'bar');
  assert.equal(radioVolumeMode(true, { embed: YT }, 'web'), 'youtube');
  assert.equal(radioVolumeMode(true, { embed: YT }, 'android'), 'own');
  assert.equal(radioVolumeMode(true, { embed: 'https://w.soundcloud.com/player/?url=x' }, 'web'), 'own');
  assert.equal(radioVolumeMode(true, {}, 'web'), 'none');
});
test('radio volume: YouTube messages are clamped and the API switch is added once', () => {
  assert.equal(JSON.parse(youtubeVolumeMessage(150)).args[0], 100);
  assert.equal(JSON.parse(youtubeVolumeMessage(-5)).args[0], 0);
  assert.equal(withJsApi(YT), YT + '&enablejsapi=1');
  assert.equal(withJsApi(withJsApi(YT)), YT + '&enablejsapi=1');
});
test('radio volume and dashboard volume are switches, off by default, and the screens only use them when on', () => {
  const content = readFileSync(new URL('../content.tsx', import.meta.url), 'utf8');
  const server = readFileSync(new URL('../../backend/server.js', import.meta.url), 'utf8');
  const admin = readFileSync(new URL('../../backend/admin.html', import.meta.url), 'utf8');
  assert.match(content, /feat_radio_volume: 'off'/); assert.match(content, /feat_admin_volume: 'off'/);
  for (const k of ['feat_radio_volume', 'feat_admin_volume']) { assert.ok(server.includes(`key: '${k}'`)); assert.ok(!/MVP_ON = \[[^\]]*feat_(radio|admin)_volume/.test(server)); }
  assert.ok(admin.includes("stats.config.feat_admin_volume === 'on'") && admin.includes('id="plVolume"'));
  assert.ok(readFileSync(new URL('../../app/radio.tsx', import.meta.url), 'utf8').includes("feat_radio_volume === 'on'"));
});

// ---------- regions, kinds, favourites, recently played (feat_radio_regions) ----------
const ROW = (id, name, region, extra = {}) => ({ id, name, kind: 'SikhNet channel', url: `https://play.sikhnet.com/${id}`, opens: 'official page', status: 'shown', stream: `https://radio.example.org/${id}`, ...(region ? { region } : {}), ...extra });
const RG = stationGroups([ROW('a', 'Kirtan Canada', 'Canada'), ROW('b', 'Gurbani Katha', 'India'), ROW('c', 'Simran', ''), ROW('d', 'Raag Live', 'India'), ROW('e', 'Moon', 'Mars')], A, true);
test('regionGroups: region order, Worldwide for blank or unknown region, Amritvela kept last', () => {
  const g = regionGroups(RG, [], 'all');
  assert.deepEqual(g.map((x) => x.title), ['India', 'Canada', 'Worldwide', 'Amritvela']);
  assert.deepEqual(g.find((x) => x.title === 'Worldwide').rows.map((r) => r.id).sort(), ['c', 'e']);
});
test('regionGroups: favourites first inside a region; kind filter', () => {
  assert.deepEqual(regionGroups(RG, ['d'], 'all')[0].rows.map((r) => r.id), ['d', 'b']);
  assert.deepEqual(regionGroups(RG, [], 'katha').map((x) => x.title), ['India']);
  assert.deepEqual(regionGroups(RG, [], 'simran')[0].rows.map((r) => r.id), ['c']);
  assert.equal(stationKind({ label: 'Gurbani Katha - Punjabi' }), 'katha');
  assert.equal(stationKind({ label: 'Classical Raag' }), 'kirtan');
});
test('favouriteRows and recentRows ignore stations that are no longer listed', () => {
  assert.deepEqual(favouriteRows(RG, ['a', 'gone']).map((r) => r.id), ['a']);
  assert.deepEqual(recentRows(RG, ['d', 'gone', 'a']).map((r) => r.id), ['d', 'a']);
});
test('recent list: newest first, no repeats, at most 10, junk dropped', () => {
  let l = [];
  for (let i = 0; i < 14; i++) l = pushRecent(l, `s${i}`);
  assert.equal(l.length, RECENT_MAX); assert.equal(l[0], 's13');
  assert.deepEqual(pushRecent(['x', 'y'], 'y'), ['y', 'x']);
  assert.deepEqual(cleanRecent([1, null, '', 'ok', 'ok']), ['ok']);
  assert.deepEqual(cleanRecent('nope'), []);
});
test('server: region is a validated select, the switch is on by default and the screen uses it only when on', () => {
  const seed = readFileSync(new URL('../../backend/listenseed.js', import.meta.url), 'utf8');
  assert.ok(seed.includes("key: 'region'") && seed.includes("RADIO_REGIONS = ['India', 'Canada', 'UK', 'USA', 'Australia']"));
  assert.match(readFileSync(new URL('../content.tsx', import.meta.url), 'utf8'), /feat_radio_regions: 'on'/);
  assert.ok(readFileSync(new URL('../../backend/server.js', import.meta.url), 'utf8').includes("key: 'feat_radio_regions'"));
  assert.ok(readFileSync(new URL('../../app/radio.tsx', import.meta.url), 'utf8').includes("feat_radio_regions === 'on'"));
});

test('one station at several sound qualities is one row; saved and recent ids of any quality still find it', () => {
  const mk = (id, label, extra = {}) => ({ id, label, detail: 'Plays here', note: '', target: 'web', accessibilityLabel: label, url: `https://example.org/${id}`, stream: `https://example.org/${id}.mp3`, ...extra });
  const rows = [mk('a64', 'Radio A 64k'), mk('b', 'Radio B'), mk('a128', 'Radio A (128 kbps)'), mk('c', 'Radio C (High quality)')];
  const out = mergeStationQualities(rows);
  assert.deepEqual(out.map((r) => r.label), ['Radio A', 'Radio B', 'Radio C (High quality)'], 'a quality that is the only one keeps its name');
  const a = out[0];
  assert.deepEqual(a.qualities.map((q) => q.id), ['a128', 'a64']);
  assert.equal(a.id, 'a128');
  assert.equal(out[2].qualities, undefined);
  assert.equal(pickedQuality(a, 'a64').id, 'a64');
  assert.equal(pickedQuality(a, 'gone').id, 'a128', 'a choice no longer listed falls back to the best');
  assert.deepEqual(stationIds(a), ['a128', 'a64']);
  const groups = [{ id: 'other', title: 'More', rows: out }];
  assert.deepEqual(favouriteRows(groups, ['a64']).map((r) => r.id), ['a128'], 'saved under an old quality id');
  assert.deepEqual(recentRows(groups, ['a64', 'a128', 'b']).map((r) => r.id), ['a128', 'b'], 'listed once');
});

test('a station saved under one quality shows as saved and is not saved twice; the loaded quality is found', () => {
  const mk = (id, label) => ({ id, label, detail: 'Plays here', note: '', target: 'web', accessibilityLabel: label, url: `https://example.org/${id}`, stream: `https://example.org/${id}.mp3` });
  const [a] = mergeStationQualities([mk('a24', 'Radio A (24 kbps)'), mk('a128', 'Radio A (128 kbps)')]);
  assert.equal(stationFavKey(a, []), 'radio:a128', 'not saved: the heart saves the station');
  assert.equal(stationFavKey(a, ['a24']), 'radio:a24', 'saved before the merge under 24 kbps: the heart reads that key');
  assert.equal(stationFavKey(a, ['x', 'a128']), 'radio:a128');
  assert.equal(loadedQuality(a, stationItem(a.qualities[1]).key), 'a24');
  assert.equal(loadedQuality(a, stationItem(a).key), 'a128');
  assert.equal(loadedQuality(a, 'radio-stream:other'), undefined);
  assert.equal(loadedQuality(a, undefined), undefined);
  // The screen: the heart uses that key; a chosen quality carries on while any quality of the station plays.
  const screen = read('../../app/radio.tsx');
  assert.match(screen, /<FavButton item=\{\{ key: stationFavKey\(st, favIds\)/);
  assert.match(screen, /if \(stationPlaying && next && next\.key !== current\?\.key\) play\(next\)/);
  assert.match(read('../../app/(tabs)/listen.tsx'), /if \(stationPlaying && next && next\.key !== current\?\.key\) play\(next\)/);
  assert.match(read('../../app/favorites.tsx'), /stationIds\(s\)\.includes\(v\)/, 'Saved names a station saved under any quality');
});

test('the search box meets a station by name, by place and by what kind it is; a hidden station is never found', () => {
  const seed = JSON.parse(read('../data/seed/radio.json'));
  const rows = stationGroups(seed, A, true).flatMap((g) => g.rows);
  const find = (q) => filterRows(rows, q, TEXT_OF.radio).map((r) => r.id);
  for (const r of rows) assert.ok(r.about, r.id);
  const sgpc = rows.filter((r) => /SGPC/.test(r.about));
  assert.ok(sgpc.length && sgpc.every((r) => find('sgpc').includes(r.id)));
  // The three stations with Nanak in their names are hidden rows (not live round the clock), so they stay out.
  const named = seed.filter((r) => /nanak/i.test(r.name));
  assert.ok(named.length && named.every((r) => r.status === 'hidden'));
  assert.ok(named.every((r) => !find('nanak').includes(r.id)));
  assert.equal(filterRows(stationGroups(named.map((r) => ({ ...r, status: 'shown' })), A, false).flatMap((g) => g.rows), 'nanak', TEXT_OF.radio).length, named.length);
});

// docs/DESIGN-RULES.md: 48 px touch targets. The Kind pills set their size on a line of their own, which the
// repo-wide check (scripts/test-design-rules.mjs, same line as Pressable only) does not see.
test('no control on the Radio screen sets a minimum size under 48', () => {
  const small = [...read('../../app/radio.tsx').matchAll(/min(?:Height|Width): (\d+)/g)].filter((m) => +m[1] < 48).map((m) => m[0]);
  assert.deepEqual(small, []);
});

test('the sound quality of a station in plain words, best first; the line under a name leaves out what the play mark says', () => {
  assert.deepEqual([0, 1, 2].map((i) => qualityWords(i, 3)), ['Best sound', 'Uses less internet', 'Uses the least internet']);
  assert.deepEqual([0, 1].map((i) => qualityWords(i, 2)), ['Best sound', 'Uses the least internet']);
  assert.equal(aboutStation('Surrey, BC, Canada · Plays here'), 'Surrey, BC, Canada');
  assert.equal(aboutStation('Plays here'), '');
});

test('a YouTube station opens where it can be seen: first on the page, and the page goes there', () => {
  const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  assert.match(read('../listen/EmbedCard.tsx'), /useScrollTop\(\);\s*useEffect\(\(\) => \{ toTop\(\); \}, \[\]\)/);
  for (const f of ['../../app/radio.tsx', '../../app/(tabs)/listen.tsx']) { const s = read(f); assert.ok(s.indexOf('<EmbedCard') > 0 && s.indexOf('<EmbedCard') < s.indexOf('<NowPlaying '), f); }
});
test('the heart, its sheet and the Saved page name a station as its row does, in the app language', () => {
  assert.match(readFileSync(new URL('../../app/radio.tsx', import.meta.url), 'utf8'), /<FavButton item=\{\{ key: stationFavKey\(st, favIds\), title: stName \}\} \/>/);
});
test('a search that finds no station says so once', () => {
  assert.match(readFileSync(new URL('../../app/radio.tsx', import.meta.url), 'utf8'), /shown\.length === 0 && groups\.length > 0 \?/);
});

for (const [name, fn] of tests) { await fn(); n++; console.log('ok  :', name); }
console.log(`\n${n} radio tests passed`);
