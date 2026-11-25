// Tests for Radio (src/radio/logic.ts and app/radio.tsx). Run: npm run test:radio
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { creditText, failedText, GURDWARA_CHANNELS, IN_APP_TEXT, openRow, rowAction, SIKHNET_CHANNELS, SIKHNET_RADIO_URL, stationGroups, stationItem, TEXT, visibleGroups } from './logic.ts';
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

// ---------- the groups ----------
test('three groups, in order: SikhNet, Live Gurdwara, Amritvela', () => {
  assert.deepEqual(GROUPS.map((g) => g.title), ['SikhNet channels', 'Live Gurdwara channels', 'Amritvela']);
});
test('the SikhNet group has the ten agreed channels, in order', () => {
  assert.deepEqual(byId('sikhnet').rows.map((r) => r.label), [
    'All Gurbani Styles', 'Western - Non Traditional', 'Classical Raag', 'Simran', 'Sri Akhand Paath Sahib',
    'Siri Guru Granth Sahib in English', 'The Classics', 'Gurbani Katha - Punjabi', 'Gurbani Katha - English', 'Stories',
  ]);
  assert.equal(SIKHNET_CHANNELS.length, 10);
});
test('the Live Gurdwara group has the 31 agreed channels, first and last as agreed', () => {
  const labels = byId('gurdwara').rows.map((r) => r.label);
  assert.equal(labels.length, 31);
  assert.deepEqual(labels, [...GURDWARA_CHANNELS]);
  assert.equal(labels[0], 'Sri Harimandir Sahib');
  assert.equal(labels[30], 'Sikh DharamSal of San Antonio');
  for (const name of ['Gurdwara Dukh Niwaran Sahib (Ludhiana)', 'Dukh Nivaran Sahib (Surrey)', 'Fremont', 'El Sobrante', 'Sri Guru Singh Sabha Malton']) {
    assert.ok(labels.includes(name), name);
  }
});
test('every row id is unique', () => {
  const ids = GROUPS.flatMap((g) => g.rows.map((r) => r.id));
  assert.equal(new Set(ids).size, ids.length);
});
test('SikhNet and Gurdwara rows carry the SikhNet note and an accessible label', () => {
  for (const g of [byId('sikhnet'), byId('gurdwara')]) {
    for (const r of g.rows) {
      assert.equal(r.target, 'sikhnet');
      assert.equal(r.note, 'Plays on the SikhNet website.');
      assert.ok(r.accessibilityLabel.startsWith(r.label) && r.accessibilityLabel.includes(r.note), r.id);
    }
  }
});
test('the Amritvela group reuses the ready-made group from src/amritvela', () => {
  const g = byId('amritvela');
  assert.equal(g.rows.length, 1);
  const [row] = g.rows;
  const [src] = AMRITVELA_GROUP.rows;
  assert.equal(row.label, 'Amritvela live kirtan');
  assert.equal(row.detail, 'Opens the Amritvela screen');
  assert.equal(row.target, 'amritvela');
  assert.deepEqual({ ...row, target: undefined }, { ...src, target: undefined });
});
test('the Amritvela group also follows feat_amritvela', () => {
  assert.deepEqual(visibleGroups(A, true).map((g) => g.id), ['sikhnet', 'gurdwara', 'amritvela']);
  assert.deepEqual(visibleGroups(A, false).map((g) => g.id), ['sikhnet', 'gurdwara']);
});

// ---------- opening ----------
test('a SikhNet or Gurdwara row opens the SikhNet radio page and nothing else', async () => {
  assert.equal(SIKHNET_RADIO_URL, 'https://play.sikhnet.com/radio');
  for (const os of ['android', 'ios', 'web']) {
    for (const row of [byId('sikhnet').rows[0], byId('gurdwara').rows[5]]) {
      const tried = [];
      assert.equal(await openRow(row, async (u) => { tried.push(u); }), SIKHNET_RADIO_URL);
      assert.deepEqual(tried, [SIKHNET_RADIO_URL]);
    }
  }
});
test('the Amritvela row opens the in-app Amritvela screen, with no note and no link', async () => {
  const row = byId('amritvela').rows[0];
  assert.deepEqual(rowAction(row, A), { screen: '/amritvela' });
  const tried = [];
  assert.equal(await openRow(row, async (u) => { tried.push(u); }), null);
  assert.deepEqual(tried, [], 'no link is opened for the Amritvela row');
});
test('SikhNet and Gurdwara rows show their note first', () => {
  for (const row of [byId('sikhnet').rows[0], byId('gurdwara').rows[3]]) assert.deepEqual(rowAction(row, A), { note: row.note });
});
test('when the SikhNet page does not open it returns null, and the screen has words for it', async () => {
  const fail = async () => { throw new Error('x'); };
  assert.equal(await openRow(byId('sikhnet').rows[0], fail), null);
  assert.match(failedText('sikhnet'), /play\.sikhnet\.com\/radio/);
});

// ---------- words ----------
test('the credit and notes are as agreed', () => {
  assert.equal(TEXT.credit, 'Radio is provided by SikhNet and Amritvela Trust. We are not affiliated with them.');
  assert.equal(TEXT.sikhnetNote, 'Plays on the SikhNet website.');
  assert.ok(TEXT.intro.length < 200, 'the intro is short');
});

// ---------- no address typed in, nothing downloaded or stored ----------
// Stream and embed addresses come only from the dashboard (content.radio). Playing goes through the app's one shared
// player (useListen) and the official-embed card; the Radio code itself fetches, stores and frames nothing.
test('no stream address typed in, no download, storage, proxy or frame in the Radio code', () => {
  for (const src of [read('./logic.ts'), read('../../app/radio.tsx')]) {
    const code = src.replace(/^\s*\/\/.*$/gm, '');
    const urls = code.match(/[a-z]+:\/\/[^\s'"`)]+/gi) ?? [];
    assert.ok(urls.every((u) => u === SIKHNET_RADIO_URL), urls.join());
    assert.doesNotMatch(code, /\.m3u8|\.mp3|\.aac|\.pls|icecast|shoutcast|rtmp|WebView|iframe|fetch\(|API_URL|expo-audio|expo-av|expo-file-system|AsyncStorage|<Image|autoplay|setInterval/i);
  }
  assert.match(read('../../app/radio.tsx'), /useListen\(\)/, 'stations play in the shared player bar, which keeps playing on other screens');
  assert.doesNotMatch(read('../../app/radio.tsx'), /useEffect/, 'nothing starts by itself: only a tap plays');
  for (const f of ['./logic.ts', '../../app/radio.tsx']) assert.doesNotMatch(read(f), /in\.codeaxis|market:\/\/|play\.google|'\/amritvela'/, 'the Amritvela link and screen address are not retyped');
  assert.match(read('../../app/radio.tsx'), /import \{ RADIO_GROUP, SCREEN_HREF \} from '@\/amritvela\/logic'/);
});
test('the screen shows the note before opening, has big accessible rows and a credit', () => {
  const src = read('../../app/radio.tsx');
  assert.match(src, /on\('radio'\)/);
  assert.match(src, /stationGroups\(radioRows, AMRITVELA, on\('amritvela'\)\)/);
  assert.match(src, /const radioRows = useRadioRows\(\);/, 'the stations come from /api/radio (bundled starter list until it answers)');
  assert.match(src, /accessibilityLabel=\{row\.accessibilityLabel\}/);
  assert.match(src, /minHeight: 56/);
  assert.match(src, /Linking\.openURL/);
  assert.match(src, /creditText\(groups\)/);
  // A tap on a row with no stream or embed only sets `asking` (the note); openRow runs from the note's Continue button.
  // The Amritvela tap goes straight to the in-app Amritvela screen.
  assert.match(src, /const act = rowAction\(row, AMRITVELA\);/);
  assert.match(src, /if \('screen' in act\) router\.push\(act\.screen as never\);/);
  assert.match(src, /else setAsking\(row\);/);
  assert.ok(src.indexOf('asking?.note') < src.indexOf('onPress={go}'), 'the note comes before Continue');
});

// ---------- stations from the dashboard (content.radio; the starter list is src/data/seed/radio.json) ----------
// Radio keeps only 24/7 stations shown; the others are hidden in the file (never deleted, the owner can show them again).
// SEED_FILE is the file as shipped. SEED is the same 62 stations with every hidden one shown again (what the owner gets
// after pressing Show on each), so the grouping, notes and play tests below cover every station.
const SEED_FILE = JSON.parse(read('../data/seed/radio.json'));
const SEED = SEED_FILE.map((r) => (r.status === 'hidden' ? { ...r, status: 'shown' } : r));
const FROM = stationGroups(SEED, A, true);
const fromId = (id) => FROM.find((g) => g.id === id);
test('as shipped (24/7 only): 18 stations on the Radio screen, the SGPC live kirtan kept, no Amritvela row', () => {
  const g = stationGroups(SEED_FILE, A, true);
  assert.deepEqual(g.map((x) => [x.id, x.rows.length]), [['sgpc', 4], ['sikhnet', 9], ['gurdwara', 1], ['other', 4]]);
  assert.equal(linkItems('radio', SEED_FILE).length, 18, 'the Listen tab lists the same 18');
  assert.ok(g.flatMap((x) => x.rows).every((r) => { const s = SEED_FILE.find((y) => y.id === r.id); return s.twentyFourSeven === true || s.id.startsWith('sgpc-'); }), 'every one is 24/7 (or SGPC, owner decision)');
  assert.ok(SEED_FILE.filter((r) => r.status === 'hidden').every((r) => r.twentyFourSeven === false && r.twentyFourSevenNote), 'hidden ones say why');
});
test('the starter list gives SGPC, SikhNet, Live Gurdwara, more stations and Amritvela groups', () => {
  assert.deepEqual(FROM.map((g) => g.title), ['SGPC Gurbani radio', 'SikhNet channels', 'Live Gurdwara channels', 'More stations', 'Amritvela']);
  assert.equal(fromId('other').rows.length, 14, '16 added, 2 in needs review');
  assert.equal(fromId('sgpc').rows.length, 4);
  const yt = fromId('sgpc').rows.find((r) => r.url.includes('youtube.com'));
  assert.ok(yt && /YouTube/.test(yt.note) && /YouTube/.test(yt.detail), 'SGPC live kirtan on YouTube (moved here from the Kirtan library) says it opens YouTube');
  assert.ok(fromId('sgpc').rows.filter((r) => r !== yt).every((r) => r.detail === IN_APP_TEXT.playsHere), 'the three SGPC Live Kirtan streams play in the app');
  assert.deepEqual(fromId('sikhnet').rows.map((r) => r.label), [...SIKHNET_CHANNELS]);
  assert.deepEqual(fromId('gurdwara').rows.map((r) => r.label), [...GURDWARA_CHANNELS]);
});
test('no station is listed twice, and the ids match the built-in rows', () => {
  const ids = FROM.flatMap((g) => g.rows.map((r) => r.id));
  assert.equal(new Set(ids).size, ids.length);
  const urls = FROM.flatMap((g) => g.rows.map((r) => r.url).filter(Boolean));
  assert.equal(new Set(urls).size, urls.length);
  assert.deepEqual(fromId('sikhnet').rows.map((r) => r.id), byId('sikhnet').rows.map((r) => r.id));
  // A copy of a station under another id, or the same link under another name, still shows once.
  const twice = stationGroups([...SEED, { ...SEED[0], id: 'copy' }, { ...SEED[1], id: 'copy2', name: 'Another name' }], A, true);
  assert.equal(twice.find((g) => g.id === 'sikhnet').rows.length, 10);
});
test('each dashboard row opens its own page, with the SikhNet or SGPC note first', async () => {
  const row = fromId('gurdwara').rows[0];
  assert.equal(row.url, 'https://play.sikhnet.com/radio/channel50');
  assert.equal(row.gurmukhi, 'ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ');
  assert.match(row.detail, /Amritsar/);
  assert.deepEqual(rowAction({ ...row, stream: undefined }, A), { note: TEXT.sikhnetNote }, 'with no stream: the note, then the page');
  const tried = [];
  assert.equal(await openRow(row, async (u) => { tried.push(u); }), row.url);
  assert.deepEqual(tried, [row.url]);
  const sgpc = fromId('sgpc').rows[0];
  assert.equal(sgpc.note, TEXT.sgpcNote);
  assert.match(sgpc.url, /^https:\/\/sgpc\.net\//);
  assert.match(failedText(sgpc), /sgpc\.net\/live-kirtan/);
  assert.match(creditText(FROM), /SikhNet, the SGPC \(Shiromani Gurdwara Parbandhak Committee\), Amritvela Trust and the stations named on each row/);
  assert.equal(creditText(GROUPS), TEXT.credit);
});
test('hidden and needs-review rows are left out; a group the owner emptied stays empty (no built-in fallback)', () => {
  const hideAll = SEED.map((r) => (r.kind === 'SikhNet channel' || r.kind === 'Amritvela' ? { ...r, status: 'hidden' } : r));
  assert.deepEqual(stationGroups(hideAll, A, true).map((x) => x.id), ['sgpc', 'gurdwara', 'other']);
  const one = SEED.map((r) => (r.id === 'gurdwara-fremont' ? { ...r, status: 'needs review' } : r));
  assert.equal(stationGroups(one, A, true).find((x) => x.id === 'gurdwara').rows.length, 30);
});
// ---------- in-app play (official streams and embed players from the dashboard) ----------
test('a row with an official https stream plays in the app; one with an embed player shows it; others open the site', () => {
  const sikh = fromId('sikhnet').rows[0];
  assert.match(sikh.stream, /^https:\/\/radio\.sikhnet\.com\//);
  assert.equal(sikh.detail, IN_APP_TEXT.playsHere);
  const act = rowAction(sikh, A);
  assert.ok('play' in act && act.play.url === sikh.stream && act.play.page === sikh.url && act.play.kind === 'radio');
  assert.equal(act.play.credit, 'Source: SikhNet Radio (play.sikhnet.com)');
  assert.deepEqual(act.play.report, { list: 'radio', id: sikh.id });
  const other = fromId('other');
  const embed = other.rows.find((r) => r.embed);
  assert.ok(embed && !embed.stream && rowAction(embed, A).embed === embed.embed && embed.detail.endsWith(IN_APP_TEXT.embedHere));
  const page = other.rows.find((r) => !r.stream && !r.embed);
  assert.ok(page && 'note' in rowAction(page, A) && page.detail.endsWith(IN_APP_TEXT.opensSite), 'a station with no stream says Opens official site');
  const yt = fromId('sgpc').rows.find((r) => r.url.includes('youtube.com'));
  assert.ok(!yt.stream && 'note' in rowAction(yt, A), 'SGPC on YouTube still opens YouTube');
  // An http stream never plays in the app (https only), and the built-in rows have none.
  const http = stationGroups([{ id: 'h', name: 'Plain http', kind: 'Other', url: 'https://example.org/', opens: 'official page', stream: 'http://example.org/live' }], A, false);
  assert.ok(!http.find((g) => g.id === 'other').rows[0].stream);
  assert.ok(GROUPS.flatMap((g) => g.rows).every((r) => !r.stream && stationItem(r) === null));
});
test('the Radio screen and the Listen tab play the same station under the same key, with the same words', () => {
  assert.deepEqual(IN_APP_TEXT, { playsHere: PLAY_TEXT.playsHere, embedHere: PLAY_TEXT.embedHere, opensSite: PLAY_TEXT.opensSite });
  const sikh = fromId('sikhnet').rows[0];
  const link = linkItems('radio', SEED).find((l) => l.id === sikh.id);
  const a = stationItem(sikh), b = linkToItem(link);
  assert.equal(a.key, b.key); assert.equal(a.url, b.url); assert.equal(a.page, b.page); assert.equal(a.credit, b.credit);
});
test('the starter list: 62 stations; all shown again: 49 with an official https stream, 2 official embed players', () => {
  assert.equal(SEED.length, 62);
  const shipped = stationGroups(SEED_FILE, A, true).flatMap((g) => g.rows);
  assert.equal(shipped.filter((r) => r.stream).length, 14, 'as shipped (24/7 only): 14 play in the app');
  assert.equal(shipped.filter((r) => r.embed).length, 1);
  const rows = FROM.flatMap((g) => g.rows);
  assert.equal(rows.filter((r) => r.stream).length, 49, 'Sikh Radio waits in needs review: its certificate chain is incomplete');
  assert.equal(rows.filter((r) => r.embed).length, 2);
  const added = SEED.filter((r) => r.id.startsWith('other-'));
  assert.ok(added.length === 16 && added.every((r) => r.kind === 'Other' && r.credit && r.url.startsWith('https://')));
});
test('the screen shows the player for a station it plays, the embed card, and keeps the note for page rows', () => {
  const src = read('../../app/radio.tsx');
  assert.match(src, /\{current\?\.report \? <NowPlaying \/> : null\}/);
  assert.match(src, /<EmbedCard/);
  assert.match(src, /else if \('play' in act\)/);
  assert.match(src, /else if \('embed' in act\) \{ pause\(\);/, 'opening an embed pauses the player bar, so two sounds never play');
});
test('rows set to the in-app player, or with no kind, are not Radio screen rows; with none, the built-in names show', () => {
  const streams = [{ id: 's', name: 'Licensed stream', url: 'https://example.org/live', opens: 'in-app player', kind: 'Other' }, { id: 't', name: 'Old row', url: 'https://example.org/x' }];
  assert.deepEqual(stationGroups(streams, A, true).map((g) => g.id), ['sikhnet', 'gurdwara', 'amritvela']);
  assert.deepEqual(stationGroups(undefined, A, false).map((g) => g.id), ['sikhnet', 'gurdwara']);
});

// ---------- the switch ----------
test('feat_radio is off by default and wired like the other switches', () => {
  assert.match(read('../content.tsx'), /feat_radio: 'off'/);
  const server = read('../../backend/server.js');
  assert.ok(server.includes("key: 'feat_radio'") && !/MVP_ON = \[[^\]]*feat_radio/.test(server));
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

for (const [name, fn] of tests) { await fn(); n++; console.log('ok  :', name); }
console.log(`\n${n} radio tests passed`);
