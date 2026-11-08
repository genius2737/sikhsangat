// Tests for Amritvela Trust (src/amritvela/logic.ts, Player*.tsx and app/amritvela.tsx). Run: npm run test:amritvela
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CHANNEL_HANDLE, CHANNEL_ID, CHANNEL_NAME, CHANNEL_URL, IFRAME_API_URL, isPlayerAddress, LIVE_EMBED_URL, MARKET_URL,
  MESSAGE_SOURCE, modeText, nextMode, openAmritvela, openYouTube, PACKAGE, PLAY_URL, playerBaseUrl, playerHtml,
  RADIO_GROUP, readMessage, SCREEN_HREF, storeLinks, TEXT, UPLOADS_EMBED_URL, UPLOADS_ID,
} from './logic.ts';

let n = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const noComments = (src) => src.replace(/^\s*\/\/.*$/gm, '');
const SOURCES = ['./logic.ts', './Player.tsx', './Player.web.tsx', '../../app/amritvela.tsx'];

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
test('only YouTube official embeds are used, and none autoplays', () => {
  assert.ok(LIVE_EMBED_URL.startsWith(`https://www.youtube.com/embed/live_stream?channel=${CHANNEL_ID}&`), LIVE_EMBED_URL);
  assert.ok(UPLOADS_EMBED_URL.startsWith(`https://www.youtube.com/embed/videoseries?list=${UPLOADS_ID}&`), UPLOADS_EMBED_URL);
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
  assert.ok(HTML.includes(JSON.stringify(LIVE_EMBED_URL).slice(1, -1)));
  assert.ok(HTML.includes(JSON.stringify(UPLOADS_EMBED_URL).slice(1, -1)));
  assert.match(HTML, /show\(C\.live\)/);
  assert.match(HTML, /mode = 'recent'; show\(C\.recent\)/);
  assert.match(HTML, /onError: fail/);
});
test('the player page only reports live when YouTube says the video is live', () => {
  assert.match(HTML, /d\.video_id && d\.isLive === true\) send\('live'\); else fail\(\)/);
});
test('the player page never starts playback and holds no other address', () => {
  assert.doesNotMatch(HTML, /playVideo|unMute|autoplay=1|\.m3u8|\.mp4|googlevideo|fetch\(|XMLHttpRequest|localStorage|indexedDB/);
  const urls = HTML.match(/https?:\/\/[^\s'"`)\\]+/g) ?? [];
  assert.ok(urls.length > 0);
  assert.ok(urls.every((u) => u.startsWith('https://www.youtube.com/embed/') || u === IFRAME_API_URL), urls.join());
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
  assert.match(modeText('failed').detail, /YouTube/);
});
test('the phone player says it is served from https://<app id>, and keeps only YouTube embeds inside', () => {
  assert.equal(playerBaseUrl('com.yourname.sangatsaathi'), 'https://com.yourname.sangatsaathi');
  assert.equal(playerBaseUrl('Com.Example App'), 'https://com.exampleapp');
  assert.equal(playerBaseUrl(undefined), 'https://sangatsaathi');
  const base = playerBaseUrl('com.yourname.sangatsaathi');
  assert.ok(isPlayerAddress(base, base) && isPlayerAddress(`${base}/`, base) && isPlayerAddress('about:blank', base));
  assert.ok(isPlayerAddress(LIVE_EMBED_URL, base) && isPlayerAddress(UPLOADS_EMBED_URL, base));
  for (const u of ['https://www.youtube.com/watch?v=abc', 'https://www.youtube.com/@amritvelatrustlive', 'https://example.com/', 'https://www.youtube.com.evil.test/embed/x']) {
    assert.equal(isPlayerAddress(u, base), false, u);
  }
});

// ---------- links ----------
test('Open on YouTube opens the channel page, and says so when it cannot', async () => {
  const tried = [];
  assert.equal(await openYouTube(async (u) => { tried.push(u); }), CHANNEL_URL);
  assert.deepEqual(tried, [CHANNEL_URL]);
  assert.equal(await openYouTube(async () => { throw new Error('x'); }), null);
});
test('the Amritvela app link still points at the Play Store, market:// first on Android', async () => {
  assert.equal(PACKAGE, 'in.codeaxis.www.amritvelatrust');
  assert.equal(MARKET_URL, 'market://details?id=in.codeaxis.www.amritvelatrust');
  assert.equal(PLAY_URL, 'https://play.google.com/store/apps/details?id=in.codeaxis.www.amritvelatrust');
  assert.deepEqual(storeLinks('android'), [MARKET_URL, PLAY_URL]);
  assert.deepEqual(storeLinks('ios'), [PLAY_URL]);
  assert.deepEqual(storeLinks('web'), [PLAY_URL]);
  const tried = [];
  assert.equal(await openAmritvela('android', async (u) => { tried.push(u); if (u.startsWith('market:')) throw new Error('no store'); }), PLAY_URL);
  assert.deepEqual(tried, [MARKET_URL, PLAY_URL]);
  assert.equal(await openAmritvela('android', async () => { throw new Error('x'); }), null);
});

// ---------- words ----------
test('title, buttons and credit are as agreed', () => {
  assert.equal(TEXT.title, 'Amritvela Trust');
  assert.equal(TEXT.subtitle, 'Bhai Sahib Gurpreet Singh Ji (Mumbai Waale)');
  assert.equal(TEXT.watch, 'Watch');
  assert.equal(TEXT.youtube, 'Open on YouTube');
  assert.equal(TEXT.button, 'Open the Amritvela app');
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
  assert.match(row.note, /YouTube/);
  assert.ok(row.accessibilityLabel.includes(row.label));
});

// ---------- official embed only, nothing copied or stored ----------
test('only YouTube embed addresses, the channel page and the store links appear in the code', () => {
  const ok = (u) => u.startsWith('https://www.youtube.com/embed') || u === 'https://www.youtube.com/iframe_api'
    || u.startsWith('https://www.youtube.com/@') || u.startsWith('https://${') || u === 'https://' || u === 'https://*' || u === 'about:*'
    || u.startsWith('market://details?id=') || u.startsWith('https://play.google.com/store/apps/details?id=');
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
  assert.match(src, /const showPlayer = mode === 'loading' \|\| mode === 'live' \|\| mode === 'recent'/);
  assert.doesNotMatch(src, /useEffect/, 'nothing loads on its own when the screen opens');
});
test('the screen says live or recent, keeps Open on YouTube and a small Amritvela app link, and credits', () => {
  const src = read('../../app/amritvela.tsx');
  assert.match(src, /modeText\(mode\)/);
  assert.match(src, /accessibilityLiveRegion="polite"/);
  assert.match(src, /title=\{TEXT\.youtube\}/);
  assert.match(src, /openYouTube\(/);
  assert.match(src, /openAmritvela\(Platform\.OS/);
  assert.match(src, /accessibilityRole="link"/);
  assert.match(src, /TEXT\.credit/);
  assert.match(src, /on\('amritvela'\)/);
});
test('every button is big and named for screen readers', () => {
  const src = read('../../app/amritvela.tsx');
  assert.equal((src.match(/minHeight: 56/g) ?? []).length, 3, 'Watch, Try again and Open on YouTube are 56 px');
  assert.match(src, /minHeight: 44/, 'the small app link is still a 44 px target');
  assert.match(src, /accessibilityLabel=\{`\$\{TEXT\.watch\}/);
  assert.match(src, /accessibilityLabel=\{`\$\{TEXT\.youtube\}/);
  assert.match(src, /accessibilityLabel=\{`\$\{TEXT\.button\}/);
  assert.match(read('./Player.tsx'), /accessibilityLabel=/);
  assert.match(read('./Player.web.tsx'), /title: `\$\{TEXT\.title\}: YouTube video player`/);
});

// ---------- the switch ----------
test('feat_amritvela is off by default and wired like the other switches', () => {
  assert.match(read('../content.tsx'), /feat_amritvela: 'off'/);
  const server = read('../../backend/server.js');
  assert.ok(server.includes("key: 'feat_amritvela'") && !/MVP_ON = \[[^\]]*feat_amritvela/.test(server));
  assert.match(read('../../backend/admin.html'), /feat_amritvela: '/);
  assert.match(read('../../app/(tabs)/more.tsx'), /on\('amritvela'\)[^\n]*href="\/amritvela"/);
  assert.match(read('../../app/_layout.tsx'), /name="amritvela"/);
});
test('the dashboard and follow-up notes describe the YouTube player, not a link only', () => {
  assert.match(read('../../backend/admin.html'), /feat_amritvela: '[^\n]*YouTube/);
  assert.match(read('../../docs/AUDIT-FOLLOWUP.md'), /owner is obtaining permission/i);
});

for (const [name, fn] of tests) { await fn(); n++; console.log('ok  :', name); }
console.log(`\n${n} amritvela tests passed`);
