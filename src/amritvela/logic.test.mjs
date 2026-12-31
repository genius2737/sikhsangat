// Tests for Amritvela Trust (src/amritvela/logic.ts, Player*.tsx and app/amritvela.tsx). Run: npm run test:amritvela
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CHANNEL_HANDLE, CHANNEL_ID, CHANNEL_NAME, CHANNEL_URL, IFRAME_API_URL, isPlayerAddress, LIVE_EMBED_URL, MARKET_URL,
  MESSAGE_SOURCE, modeText, nextMode, PACKAGE, PLAY_URL, playerBaseUrl, playerHtml,
  RADIO_GROUP, readMessage, SCREEN_HREF, TEXT, UPLOADS_EMBED_URL, UPLOADS_ID,
  SOUNDCLOUD_PROFILE, SOUNDCLOUD_USER_ID, SOUNDCLOUD_WIDGET_URL, SOUNDCLOUD_API_URL, SOUND_TEXT, OUTSIDE_LINKS,
  soundcloudHtml, readSoundMessage, nextSoundMode, isSoundPlayerAddress, readWidgetMessage, widgetListen, isSoundCloudFrame, SC_ORIGIN,
} from './logic.ts';
import { TEXT as LINKS } from '../officiallinks/logic.ts';
import { cleanLocal, filterLocal, listenItem as localItem, audioUrl as localUrl, LOCAL_TEXT } from './local.ts';

let n = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const noComments = (src) => src.replace(/^\s*\/\/.*$/gm, '');
const SOURCES = ['./logic.ts', './Player.tsx', './Player.web.tsx', './SoundPlayer.tsx', './SoundPlayer.web.tsx', '../../app/amritvela.tsx'];

// ---------- SoundCloud (official widget) and outside links ----------
test('SoundCloud: the trust account, official widget only, auto play, download, buying and sharing off', () => {
  assert.equal(SOUNDCLOUD_PROFILE, 'https://soundcloud.com/amritvelatrustofficial');
  assert.equal(SOUNDCLOUD_USER_ID, '695814632');
  const u = new URL(SOUNDCLOUD_WIDGET_URL);
  assert.equal(u.origin + u.pathname, 'https://w.soundcloud.com/player/');
  assert.equal(u.searchParams.get('url'), 'https://api.soundcloud.com/users/695814632');
  for (const k of ['auto_play', 'download', 'buying', 'sharing']) assert.equal(u.searchParams.get(k), 'false', k);
  assert.equal(SOUNDCLOUD_API_URL, 'https://w.soundcloud.com/player/api.js');
});
test('SoundCloud page (phones): widget plus Widget API, READY and ERROR only, never play()', () => {
  const h = soundcloudHtml();
  assert.ok(h.includes(`src="${SOUNDCLOUD_WIDGET_URL}"`) && h.includes(SOUNDCLOUD_API_URL));
  assert.match(h, /Events\.READY/); assert.match(h, /Events\.ERROR/);
  assert.doesNotMatch(h, /\.play\(|auto_play=true/);
  const urls = h.match(/https:\/\/[^\s"'<>]+/g) || [];
  assert.ok(urls.every((x) => x.startsWith('https://w.soundcloud.com/player/')), urls.join(' '));
  const script = h.split('<script>')[1].split('</script>')[0];
  assert.doesNotThrow(() => new Function(script));
});
test('SoundCloud messages and modes; phone keeps only the widget inside', () => {
  assert.equal(readSoundMessage(JSON.stringify({ source: 'amritvela-soundcloud', mode: 'ready' })), 'ready');
  assert.equal(readSoundMessage({ source: 'amritvela-soundcloud', mode: 'failed' }), 'failed');
  assert.equal(readSoundMessage({ source: 'amritvela-player', mode: 'ready' }), null);
  assert.equal(readSoundMessage('{oops'), null);
  assert.equal(nextSoundMode('loading', 'ready'), 'ready');
  assert.equal(nextSoundMode('ready', 'failed'), 'failed');
  assert.equal(nextSoundMode('failed', 'ready'), 'failed');
  assert.equal(nextSoundMode('idle', 'ready'), 'idle');
  const base = playerBaseUrl('com.x');
  assert.ok(isSoundPlayerAddress(base, base) && isSoundPlayerAddress(SOUNDCLOUD_WIDGET_URL, base));
  assert.ok(!isSoundPlayerAddress('https://soundcloud.com/amritvelatrustofficial', base));
  assert.match(read('./SoundPlayer.tsx'), /mediaPlaybackRequiresUserAction/);
  assert.match(read('./SoundPlayer.tsx'), /incognito/);
  assert.match(read('./SoundPlayer.web.tsx'), /e\.source !== ref\.current\.contentWindow/);
});
test('More from the trust: https only, each with an official player inside the app, no SoundCloud station', async () => {
  const { embedFor } = await import('../links/embed.ts');
  assert.ok(OUTSIDE_LINKS.length === 4 && OUTSIDE_LINKS.every((l) => /^https:\/\//.test(l.url)));
  assert.ok(OUTSIDE_LINKS.some((l) => l.url === CHANNEL_URL));
  assert.ok(OUTSIDE_LINKS.some((l) => l.url.startsWith('https://music.apple.com/') && l.url.endsWith('/1731451338')));
  assert.ok(OUTSIDE_LINKS.every((l) => embedFor(l.url)), 'every row plays in its official player');
  assert.ok(!OUTSIDE_LINKS.some((l) => /discover\/sets/.test(l.url)), 'the automatic station has no player, so it is not listed');
  // The owner has the trust's permission and wants no wording about it (24 Dec 2026).
  for (const w of [...Object.values(SOUND_TEXT), ...Object.values(TEXT), LINKS.amritvelaIntro]) assert.doesNotMatch(w, /permission/i);
  const screen = read('../../app/amritvela.tsx');
  assert.match(screen, /OUTSIDE_LINKS\.map\(linkRow\)/);
  assert.match(screen, /minHeight: 44/);
  assert.match(screen, /setSound\('loading'\)/);
});

// ---------- the channel ----------
test('the channel is AMRITVELA TRUST LIVE, @amritvelatrustlive, with its UC id', () => {
  assert.equal(CHANNEL_HANDLE, 'amritvelatrustlive');
  assert.equal(CHANNEL_NAME, 'AMRITVELA TRUST LIVE');
  assert.equal(CHANNEL_ID, 'UCsWEj3uf31iAF_STEvO3A2A');
  assert.match(CHANNEL_ID, /^UC[\w-]{22}$/);
  assert.equal(CHANNEL_URL, 'https://www.youtube.com/@amritvelatrustlive');
});
test('the uploads playlist is the channel id with UU in place of UC', () => {
  assert.equal(UPLOADS_ID, 'UUsWEj3uf31iAF_STEvO3A2A');
});
test('only YouTube official embeds are used, and neither address autoplays by itself', () => {
  assert.ok(LIVE_EMBED_URL.startsWith(`https://www.youtube-nocookie.com/embed/live_stream?channel=${CHANNEL_ID}&`), LIVE_EMBED_URL);
  assert.ok(UPLOADS_EMBED_URL.startsWith(`https://www.youtube-nocookie.com/embed/videoseries?list=${UPLOADS_ID}&`), UPLOADS_EMBED_URL);
  for (const u of [LIVE_EMBED_URL, UPLOADS_EMBED_URL]) {
    assert.match(u, /[?&]autoplay=0(&|$)/);
    assert.doesNotMatch(u, /autoplay=1|mute=/);
    assert.match(u, /playsinline=1/);
  }
  assert.equal(IFRAME_API_URL, 'https://www.youtube.com/iframe_api');
});

// ---------- the player page ----------
const HTML = playerHtml();
test('the player page loads the live embed first, then the uploads embed as the fallback', () => {
  // Made only after the press on Watch or on a station, so both play from that press (owner, 31 Dec 2026); the rest of the address is the same.
  const playing = (u) => JSON.stringify(u.replace('autoplay=0', 'autoplay=1')).slice(1, -1);
  assert.ok(HTML.includes(playing(LIVE_EMBED_URL)));
  assert.ok(HTML.includes(playing(UPLOADS_EMBED_URL)));
  assert.match(HTML, /allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen/);
  for (const f of ['./Player.tsx', './Player.web.tsx']) assert.match(read(f), /mediaPlaybackRequiresUserAction=\{false\}|allow: 'autoplay; /, f);
  assert.match(HTML, /show\(C\.live\)/);
  assert.match(HTML, /mode = 'recent'; show\(C\.recent\)/);
  assert.match(HTML, /onError: function \(\) \{ if \(mine === attempt\) notLive\(\); \}/);
});
test('the player page only reports live when YouTube says the video is live', () => {
  assert.match(HTML, /d\.video_id && d\.isLive === true\) send\('live'\);/);
  assert.match(HTML, /else if \(C\.recent \|\| d\.isLive === false\) notLive\(\);/);
});
test('the player page starts nothing by script, never muted, and holds no other address', () => {
  // The one unmute allowed: taking back a mute the app's own Mute made (byApp), never one the person pressed.
  assert.equal((HTML.match(/unMute/g) || []).length, 1);
  assert.match(HTML, /if \(byApp\) \{ byApp = false; player\['unMute'\]\(\); \}/);
  assert.doesNotMatch(HTML.replace("if (byApp) { byApp = false; player['unMute'](); }", ''), /playVideo|unMute|mute=1|\.m3u8|\.mp4|googlevideo|fetch\(|XMLHttpRequest|localStorage|indexedDB/);
  const urls = HTML.match(/https?:\/\/[^\s'"`)\\]+/g) ?? [];
  assert.ok(urls.length > 0);
  assert.ok(urls.every((u) => u.startsWith('https://www.youtube-nocookie.com/embed/') || u === 'https://www.youtube-nocookie.com' || u === IFRAME_API_URL), urls.join());
});
test('the player page talks to the WebView or to its parent frame, with our source name', () => {
  assert.match(HTML, /window\.ReactNativeWebView\.postMessage/);
  assert.match(HTML, /window\.parent\.postMessage/);
  assert.ok(HTML.includes(MESSAGE_SOURCE));
});
test('the player page in a real JS engine: its script parses', () => {
  const script = HTML.match(/<script>([\s\S]*?)<\/script>/)[1];
  new Function(script);
});

// The page's script run against a stand-in for YouTube. Checked against YouTube's real player on 6 Dec 2026: a live
// embed that is not live says "ready" and then also reports error 150, after the page has moved on to recent videos.
function runPlayerPage(html = HTML) {
  const sent = [], players = [];
  const iframe = (id) => ({ id, src: '', cloneNode: () => iframe(id), parentNode: { replaceChild: (next) => { frame = next; } } });
  let frame = iframe('yt');
  const window = { parent: { postMessage: (m) => sent.push(JSON.parse(m).mode) }, addEventListener() {} };
  window.YT = { Player: function (el, opts) { const p = { el, events: opts.events, video: {}, getVideoData: () => p.video }; players.push(p); return p; } };
  const document = { getElementById: () => frame, createElement: () => ({}), head: { appendChild() {} } };
  new Function('window', 'document', 'location', 'setTimeout', 'clearTimeout', html.match(/<script>([\s\S]*?)<\/script>/)[1])(
    window, document, { origin: 'http://localhost' }, () => 1, () => {});
  window.onYouTubeIframeAPIReady();
  return { sent, players };
}
test('not live: the old live player’s late error does not count against the recent videos', () => {
  const { sent, players } = runPlayerPage();
  const live = players[0];
  live.video = { video_id: 'live_stream', isLive: false };
  live.events.onReady();
  live.events.onError({ data: 150 });
  assert.deepEqual(sent, [], 'nothing has failed yet');
  assert.equal(players.length, 2);
  assert.notEqual(players[1].el, live.el, 'the recent videos get a frame of their own');
  assert.ok(players[1].el.src.startsWith(UPLOADS_EMBED_URL.replace('autoplay=0', 'autoplay=1')));
  players[1].events.onReady();
  assert.deepEqual(sent, ['recent']);
});
test('failed only when the recent videos fail too', () => {
  const { sent, players } = runPlayerPage();
  players[0].events.onError({ data: 150 });
  players[1].events.onError({ data: 150 });
  assert.deepEqual(sent, ['failed']);
});

// ---------- messages and modes ----------
test('readMessage accepts only our player page messages', () => {
  assert.equal(readMessage(JSON.stringify({ source: MESSAGE_SOURCE, mode: 'live' })), 'live');
  assert.equal(readMessage({ source: MESSAGE_SOURCE, mode: 'recent' }), 'recent');
  assert.equal(readMessage(JSON.stringify({ source: MESSAGE_SOURCE, mode: 'failed' })), 'failed');
  assert.equal(readMessage(JSON.stringify({ source: 'other', mode: 'live' })), null);
  assert.equal(readMessage(JSON.stringify({ source: MESSAGE_SOURCE, mode: 'play' })), null);
  assert.equal(readMessage('{"event":"onReady"}'), null);
  assert.equal(readMessage('not json'), null);
  assert.equal(readMessage(null), null);
  assert.equal(readMessage(42), null);
});
test('one player at a time: YouTube, SoundCloud and the app each close the others (critique M24)', () => {
  const page = read('../../app/amritvela.tsx');
  assert.match(page, /const watch = \(\) => \{ setSound\('idle'\); setMode\('loading'\); \}/);
  assert.match(page, /const hear = \(\) => \{ setMode\('idle'\); setSound\('loading'\); \}/);
  assert.equal((page.match(/setSound\('loading'\)/g) || []).length, 1, 'SoundCloud opens in one place only');
  // Every other sound of the app, and another page opened over this one (src/listen/oneSound.test.mjs).
  assert.match(page, /useOwnPlayer\(mode !== 'idle' \|\| sound !== 'idle', \(\) => \{ setMode\('idle'\); setSound\('idle'\); \}\)/);
});
test('a live station with nothing behind it reports off air, or live, and never swaps to other videos (critique M18)', () => {
  const page = playerHtml('https://www.youtube-nocookie.com/embed/live_stream?channel=UCxxxxxxxxxxxxxxxxxxxxxx&enablejsapi=1');
  const off = runPlayerPage(page); off.players[0].video = { video_id: 'v', isLive: false }; off.players[0].events.onReady();
  assert.deepEqual(off.sent, ['offair']);
  const quiet = runPlayerPage(page); quiet.players[0].video = { video_id: 'v' }; quiet.players[0].events.onReady();
  assert.deepEqual(quiet.sent, [], 'YouTube does not say whether it is live: the station stays');
  quiet.players[0].events.onError(); assert.deepEqual(quiet.sent, ['offair'], 'until it reports that the video is unavailable');
  const gone = runPlayerPage(page); gone.players[0].events.onError();
  assert.deepEqual(gone.sent, ['offair'], 'This video is unavailable');
  const on = runPlayerPage(page); on.players[0].video = { video_id: 'v', isLive: true }; on.players[0].events.onReady(); on.players[0].events.onError();
  assert.deepEqual(on.sent, ['live']);
  assert.equal(readMessage({ source: MESSAGE_SOURCE, mode: 'offair' }), 'offair');
});
test('nextMode: loading becomes live, recent or failed; recent stays recent; idle and failed stay put', () => {
  assert.equal(nextMode('loading', 'live'), 'live');
  assert.equal(nextMode('loading', 'recent'), 'recent');
  assert.equal(nextMode('loading', 'failed'), 'failed');
  assert.equal(nextMode('live', 'recent'), 'recent');
  assert.equal(nextMode('recent', 'live'), 'recent');
  assert.equal(nextMode('recent', 'failed'), 'failed');
  assert.equal(nextMode('idle', 'live'), 'idle');
  assert.equal(nextMode('failed', 'live'), 'failed');
});
test('each mode says clearly whether this is live or a recent video', () => {
  assert.equal(modeText('idle'), null);
  assert.equal(modeText('live').heading, 'Watching live');
  assert.equal(modeText('recent').heading, 'Watching a recent video');
  assert.match(modeText('recent').detail, /not live/);
  assert.match(modeText('loading').detail, /live/);
  assert.match(modeText('failed').detail, /try again/);
});
test('the phone player says it is served from https://<app id>, and keeps only YouTube embeds inside', () => {
  assert.equal(playerBaseUrl('com.yourname.sangatsaathi'), 'https://com.yourname.sangatsaathi');
  assert.equal(playerBaseUrl('Com.Example App'), 'https://com.exampleapp');
  assert.equal(playerBaseUrl(undefined), 'https://sangatsaathi');
  const base = playerBaseUrl('com.yourname.sangatsaathi');
  assert.ok(isPlayerAddress(base, base) && isPlayerAddress(`${base}/`, base) && isPlayerAddress('about:blank', base));
  assert.ok(isPlayerAddress(LIVE_EMBED_URL, base) && isPlayerAddress(UPLOADS_EMBED_URL, base));
  for (const u of ['https://www.youtube.com/watch?v=abc', 'https://www.youtube.com/@amritvelatrustlive', 'https://example.com/', 'https://www.youtube.com.evil.test/embed/x', 'https://www.youtube.com/embed/x']) {
    assert.equal(isPlayerAddress(u, base), false, u);
  }
});

// ---------- links ----------
test('nothing on the screen leaves the app: no YouTube, SoundCloud or app-store button', () => {
  const screen = read('../../app/amritvela.tsx');
  assert.doesNotMatch(screen, /leaveApp|openYouTube|openAmritvela|Linking/);
  assert.equal(PACKAGE, 'in.codeaxis.www.amritvelatrust');
  assert.equal(MARKET_URL, 'market://details?id=in.codeaxis.www.amritvelatrust');
  assert.equal(PLAY_URL, 'https://play.google.com/store/apps/details?id=in.codeaxis.www.amritvelatrust');
  assert.ok(!('youtube' in TEXT) && !('button' in TEXT) && !('open' in SOUND_TEXT));
});

// ---------- words ----------
test('title, buttons and credit are as agreed', () => {
  assert.equal(TEXT.title, 'Amritvela Trust');
  assert.equal(TEXT.subtitle, 'Bhai Sahib Gurpreet Singh Ji (Mumbai Waale)');
  assert.equal(TEXT.watch, 'Watch');
  assert.equal(TEXT.credit, 'Amritvela is provided by Amritvela Trust. Videos play from YouTube. We are not affiliated with them.');
  assert.match(TEXT.about, /Sukhmani Sahib/);
  assert.match(TEXT.about, /live kirtan/);
  assert.ok(TEXT.about.length < 200, 'the description is short');
});
test('the Radio group is named Amritvela, with one row that opens this screen', () => {
  assert.equal(SCREEN_HREF, '/amritvela');
  assert.equal(RADIO_GROUP.title, 'Amritvela');
  assert.equal(RADIO_GROUP.rows.length, 1);
  const [row] = RADIO_GROUP.rows;
  assert.equal(row.label, 'Amritvela live kirtan');
  assert.equal(row.detail, 'Opens the Amritvela screen');
  assert.equal(row.note, 'Plays on the Amritvela screen in this app.');
  assert.doesNotMatch(row.note + row.accessibilityLabel + OUTSIDE_LINKS.map((l) => l.label + l.detail).join(), /YouTube/, 'the channel is named, not YouTube');
  assert.ok(row.accessibilityLabel.includes(row.label));
});

// ---------- official embed only, nothing copied or stored ----------
test('only the official embeds, the checked outside links and the store links appear in the code', () => {
  const OUTSIDE = ['https://soundcloud.com/amritvelatrustofficial', 'https://w.soundcloud.com/player/', 'https://w.soundcloud.com/player/api.js', 'https://w.soundcloud.com',
    'https://api.soundcloud.com/users/${SOUNDCLOUD_USER_ID}', 'https://soundcloud.com/discover/sets/artist-stations:${SOUNDCLOUD_USER_ID}',
    'https://www.youtube.com/channel/UC2AHnxSbmtaKrk74noBMv-Q', 'https://music.apple.com/in/artist/bhai-saheb-gurpreet-singh-rinku-veerji-amritvela-trust/1731451338'];
  const ok = (u) => u.startsWith('https://www.youtube-nocookie.com') || u === 'https://www.youtube.com/iframe_api'
    || u.startsWith('https://www.youtube.com/@') || u.startsWith('https://${') || u === 'https://' || u === 'https://*' || u === 'about:*'
    || u.startsWith('market://details?id=') || u.startsWith('https://play.google.com/store/apps/details?id=') || OUTSIDE.includes(u);
  for (const f of SOURCES) {
    const urls = noComments(read(f)).match(/[a-z]+:\/\/[^\s'"`)]+/gi) ?? [];
    assert.ok(urls.every(ok), `${f}: ${urls.join()}`);
  }
});
test('no stream address, download, storage, proxy or image in the Amritvela code', () => {
  for (const f of SOURCES) {
    const code = noComments(read(f));
    assert.doesNotMatch(code, /\.m3u8|\.mp3|\.mp4|rtmp|googlevideo|fetch\(|\bAPI_URL|expo-audio|expo-av|expo-file-system|AsyncStorage|localStorage|<Image|autoplay=1|playVideo/, f);
  }
});
test('SoundCloud on the web: the widget frame itself, no wrapper page, no autoplay; only its own messages count', () => {
  const web = read('./SoundPlayer.web.tsx');
  assert.match(web, /src: SOUNDCLOUD_WIDGET_URL/);
  assert.doesNotMatch(noComments(web), /srcDoc|soundcloudHtml|autoplay|\.play\(|method: 'play'/);
  assert.match(web, /e\.source !== ref\.current\.contentWindow/);
  assert.equal(readWidgetMessage('{"method":"ready"}', SC_ORIGIN), 'ready');
  assert.equal(readWidgetMessage('{"method":"error"}', SC_ORIGIN), 'failed');
  assert.equal(readWidgetMessage('{"method":"ready"}', 'https://evil.example'), null);
  assert.equal(readWidgetMessage('{"method":"play"}', SC_ORIGIN), null);
  assert.equal(readWidgetMessage('not json', SC_ORIGIN), null);
  assert.deepEqual(JSON.parse(widgetListen('ready')), { method: 'addEventListener', value: 'ready' });
  // Phones: sub-frames only SoundCloud's own.
  assert.ok(isSoundCloudFrame('https://w.soundcloud.com/player/?url=x') && isSoundCloudFrame('about:blank'));
  assert.ok(!isSoundCloudFrame('https://soundcloud.com.evil.example/') && !isSoundCloudFrame('http://w.soundcloud.com/') && !isSoundCloudFrame('https://ads.example/'));
  assert.match(read('./SoundPlayer.tsx'), /isTopFrame === false\) return isSoundCloudFrame/);
});
test('the player is an iframe on the web and a WebView on phones, and the phone one keeps nothing', () => {
  const web = read('./Player.web.tsx');
  assert.match(web, /createElement\('iframe'/);
  assert.match(web, /srcDoc: html/);
  assert.match(web, /e\.source !== ref\.current\.contentWindow/);
  const phone = read('./Player.tsx');
  assert.match(phone, /from 'react-native-webview'/);
  assert.match(phone, /mediaPlaybackRequiresUserAction/);
  assert.match(phone, /incognito/);
  assert.match(phone, /cacheEnabled=\{false\}/);
  assert.match(phone, /onShouldStartLoadWithRequest=\{allow\}/);
  assert.match(phone, /baseUrl: playerBaseUrl/);
  const pkg = JSON.parse(read('../../package.json'));
  assert.ok(pkg.dependencies['react-native-webview'], 'react-native-webview is a dependency');
  assert.match(pkg.dependencies.expo, /^\^57/, 'the Expo SDK is unchanged');
});
test('the screen shows a plain Watch button first and loads the player only after the tap', () => {
  const src = read('../../app/amritvela.tsx');
  assert.match(src, /useState<PlayerMode>\('idle'\)/);
  assert.match(src, /mode === 'idle' \? \(/);
  assert.ok(src.indexOf('TEXT.watch}') < src.indexOf('<AmritvelaPlayer'), 'Watch comes before the player');
  assert.match(src, /\{showPlayer \? <AmritvelaPlayer/);
  assert.match(src, /\{showPlayer \? <Button title=\{ct\('Close'\)\}[^\n]*setMode\('idle'\)/, 'and Close puts it away');
  assert.match(src, /const showPlayer = mode === 'loading' \|\| mode === 'live' \|\| mode === 'recent'/);
  assert.doesNotMatch(src, /useEffect/, 'nothing loads on its own when the screen opens');
});
test('the screen says live or recent', () => {
  const src = read('../../app/amritvela.tsx');
  assert.match(src, /modeText\(mode\)/);
  assert.match(src, /accessibilityLiveRegion="polite"/);
  assert.doesNotMatch(src, /TEXT\.credit/, 'the Trust is named on the Credits page');
  assert.match(src, /on\('amritvela'\)/);
});
test('every button is big and named for screen readers', () => {
  const src = read('../../app/amritvela.tsx');
  assert.equal((src.match(/minHeight: 56/g) ?? []).length, 4, 'Watch, Try again, Listen and its Try again are 56 px');
  assert.match(src, /minHeight: 44/, 'the More from the trust rows are 44 px targets');
  assert.match(src, /accessibilityLabel=\{`\$\{TEXT\.watch\}/);
  assert.match(read('./Player.tsx'), /accessibilityLabel=/);
  assert.match(read('./Player.web.tsx'), /const named = label \|\| ct\('\{title\}: video', \{ title: ct\(TEXT\.title\) \}\);[\s\S]*title: named,/);
});

// ---------- the switch ----------
test('feat_amritvela is on by default (owner reports permission, 29 Nov 2026) and wired like the other switches', () => {
  assert.match(read('../content.tsx'), /feat_amritvela: 'on'/);
  const server = read('../../backend/server.js');
  assert.ok(server.includes("key: 'feat_amritvela'") && /MVP_ON = \[[^\]]*feat_amritvela/.test(server));
  assert.match(read('../../docs/AMRITVELA.md'), /permission reported by the owner on 29 Nov 2026/i);
  assert.match(read('../../backend/admin.html'), /feat_amritvela: '/);
  assert.match(read('../../app/(tabs)/more.tsx'), /on\('amritvela'\)[^\n]*href="\/amritvela"/);
  assert.match(read('../../app/_layout.tsx'), /name="amritvela"/);
});
test('the dashboard and follow-up notes describe the YouTube player, not a link only', () => {
  assert.match(read('../../backend/admin.html'), /feat_amritvela: '[^\n]*YouTube/);
  assert.match(read('../../docs/AUDIT-FOLLOWUP.md'), /permission reported by the owner/i);
});

test('local recordings: a Not-approved or odd row never shows, and the switch is off by default', () => {
  const t = cleanLocal({ tracks: [{ file: 'a.mp3', title: 'A' }, { file: 'b.mp3', title: 'B', status: 'Not approved' }, { file: '../x.mp3' }, { file: 'dir/y.mp3' }, { file: 'z.exe' }, { title: 'none' }] });
  assert.deepEqual(t.map((x) => x.file), ['a.mp3']);
  assert.deepEqual(cleanLocal(null), []);
  assert.deepEqual(cleanLocal({ tracks: 'x' }), []);
  assert.match(read('../content.tsx'), /feat_amritvela_local: 'off'/);
  const server = read('../../backend/server.js');
  assert.ok(server.includes("key: 'feat_amritvela_local'") && !/MVP_ON = \[[^\]]*feat_amritvela_local/.test(server));
});
test('local recordings: the Trust credit, the player item, search and the fallback', () => {
  const [a] = cleanLocal({ tracks: [{ file: 'a b.mp3', title: 'Sukhmani', artist: '', date: '2026', durationSec: 125 }] });
  const it = localItem('https://x.test', a);
  assert.equal(it.url, 'https://x.test/api/amritvela/audio/a%20b.mp3');
  assert.equal(it.credit, 'Recording by Amritvela Trust.');
  assert.equal(localItem('', a), null);
  assert.equal(localUrl('', 'a.mp3'), '');
  assert.equal(filterLocal([a], 'sukh').length, 1);
  assert.equal(filterLocal([a], 'zzz').length, 0);
  assert.ok(LOCAL_TEXT.creditPa && LOCAL_TEXT.creditHi && LOCAL_TEXT.failed.includes('online'));
  assert.ok(read('./LocalRecordings.tsx').includes('LOCAL_TEXT') && read('../../app/amritvela.tsx').includes('<LocalRecordings />'));
});

for (const [name, fn] of tests) { await fn(); n++; console.log('ok  :', name); }
console.log(`\n${n} amritvela tests passed`);
