// Amritvela Trust (feat_amritvela): watch the trust's own YouTube channel, AMRITVELA TRUST LIVE
// (https://youtube.com/@amritvelatrustlive), inside Sangat Saathi, through YouTube's official embedded
// player only. The owner is obtaining Amritvela Trust's permission (see docs/AUDIT-FOLLOWUP.md).
// We copy no text, photos, logo, video or audio from Amritvela, YouTube or the Play Store, and use no
// stream address: YouTube's own player plays the video. Nothing is scraped, downloaded, stored or
// proxied. Nothing loads until the person taps Watch, and nothing plays until they press YouTube's own
// play button: the player never autoplays. A small secondary link still opens the trust's own app.
// Plain TypeScript with no React Native imports, so `npm run test:amritvela` can load it in Node.

// ---------- the channel ----------
// Found by opening https://www.youtube.com/@amritvelatrustlive in headless Chromium (Playwright, run
// from a temp folder outside the repo): the page's canonical link, itemprop identifier and RSS link
// all name this id. A channel's uploads playlist id is the channel id with UC replaced by UU.
export const CHANNEL_HANDLE = 'amritvelatrustlive';
export const CHANNEL_NAME = 'AMRITVELA TRUST LIVE';
export const CHANNEL_ID = 'UCsWEj3uf31iAF_STEvO3A2A';
export const UPLOADS_ID = `UU${CHANNEL_ID.slice(2)}`;
export const CHANNEL_URL = `https://www.youtube.com/@${CHANNEL_HANDLE}`;

// YouTube's official embedded players. autoplay=0: nothing starts until the person presses play.
// playsinline=1 keeps it in the page on iPhone, rel=0 keeps suggestions to this channel.
const EMBED = 'https://www.youtube.com/embed';
const COMMON = 'autoplay=0&playsinline=1&rel=0&enablejsapi=1';
export const LIVE_EMBED_URL = `${EMBED}/live_stream?channel=${CHANNEL_ID}&${COMMON}`;
export const UPLOADS_EMBED_URL = `${EMBED}/videoseries?list=${UPLOADS_ID}&${COMMON}`;
// YouTube's own iframe player API, used only to hear "ready", "error" and "is this live".
export const IFRAME_API_URL = 'https://www.youtube.com/iframe_api';

// ---------- the Amritvela app (secondary link) ----------
export const PACKAGE = 'in.codeaxis.www.amritvelatrust';
export const MARKET_URL = `market://details?id=${PACKAGE}`;
export const PLAY_URL = `https://play.google.com/store/apps/details?id=${PACKAGE}`;

// All words are our own.
export const TEXT = {
  title: 'Amritvela Trust',
  subtitle: 'Bhai Sahib Gurpreet Singh Ji (Mumbai Waale)',
  about:
    'The trust streams every day on its YouTube channel, with Sukhmani Sahib path and live kirtan. Watch it here, with nothing to install.',
  watch: 'Watch',
  watchHint: 'Loads the YouTube player for the AMRITVELA TRUST LIVE channel. Nothing plays until you press play.',
  watchNote: 'The player loads when you tap Watch. Nothing plays until you press play.',
  loading: 'Loading the YouTube player',
  checking: 'Checking whether the channel is live now.',
  live: 'Watching live',
  liveDetail: 'This is the channel’s live stream right now.',
  recent: 'Watching a recent video',
  recentDetail: 'The channel is not live right now, so these are its latest videos.',
  failed: 'The video could not be shown here',
  failedDetail: 'You can watch it on YouTube instead.',
  retry: 'Try again',
  youtube: 'Open on YouTube',
  youtubeHint: 'Opens the AMRITVELA TRUST LIVE channel in YouTube.',
  youtubeFailed: 'YouTube could not be opened on this device. Please search for "AMRITVELA TRUST LIVE" on YouTube.',
  button: 'Open the Amritvela app',
  buttonHint: 'Opens the Amritvela app page in the app store. You can open or install it from there.',
  appFailed: 'The app store could not be opened on this device. Please search for "Amritvela" in your app store.',
  credit: 'Amritvela is provided by Amritvela Trust. Videos play from YouTube. We are not affiliated with them.',
  off: 'Amritvela Trust is not switched on in this version of the app.',
} as const;

// ---------- what the screen is showing ----------
// idle: only the Watch button. loading: the player is loading the live stream. live / recent: the
// player is showing the live stream / the latest uploads. failed: neither could be shown.
export type PlayerMode = 'idle' | 'loading' | 'live' | 'recent' | 'failed';

// Words for each mode: a heading above the player and a line under it. idle has none.
export function modeText(mode: PlayerMode): { heading: string; detail: string } | null {
  switch (mode) {
    case 'loading': return { heading: TEXT.loading, detail: TEXT.checking };
    case 'live': return { heading: TEXT.live, detail: TEXT.liveDetail };
    case 'recent': return { heading: TEXT.recent, detail: TEXT.recentDetail };
    case 'failed': return { heading: TEXT.failed, detail: TEXT.failedDetail };
    default: return null;
  }
}

// Messages the player page sends back to the screen.
export const MESSAGE_SOURCE = 'amritvela-player';
export type PlayerReport = 'live' | 'recent' | 'failed';

// Reads a message from the player page. Anything else (other frames, other shapes) gives null.
export function readMessage(data: unknown): PlayerReport | null {
  let m: unknown = data;
  if (typeof data === 'string') {
    try { m = JSON.parse(data); } catch { return null; }
  }
  if (!m || typeof m !== 'object') return null;
  const { source, mode } = m as { source?: unknown; mode?: unknown };
  if (source !== MESSAGE_SOURCE) return null;
  return mode === 'live' || mode === 'recent' || mode === 'failed' ? mode : null;
}

// The next mode after a report. Reports only count while the player is open (not idle). Once on
// recent videos, a late "live" is ignored; "failed" is final until the person taps Try again.
export function nextMode(current: PlayerMode, report: PlayerReport): PlayerMode {
  if (current === 'idle' || current === 'failed') return current;
  if (current === 'recent' && report === 'live') return 'recent';
  return report;
}

// The address the player page says it is served from on phones. YouTube asks apps that embed its
// player in a WebView to identify themselves, with https://<app id> as the referrer.
export function playerBaseUrl(appId: string | undefined | null): string {
  const id = (appId || '').toLowerCase().replace(/[^a-z0-9.-]/g, '');
  return `https://${id || 'sangatsaathi'}`;
}

// Which top-level addresses may load inside the phone's player: our own player page (its base
// address, or about:blank) and YouTube's official embeds. Anything else opens outside the app.
export function isPlayerAddress(url: string, baseUrl: string): boolean {
  if (url === 'about:blank' || url === baseUrl || url === `${baseUrl}/`) return true;
  return url.startsWith(`${EMBED}/`);
}

// The small page that holds YouTube's official player. It is our own page, built from the constants
// above, and shown in an iframe (web) or a WebView (phones) only after the person taps Watch.
// 1. It loads the live stream embed and YouTube's iframe API.
// 2. When the player is ready it asks the player whether it holds a live video. If so: "live".
// 3. If it does not, the embed reports an error, or nothing is ready after LIVE_WAIT_MS, it swaps to
//    the uploads embed (the channel's latest videos) and reports "recent".
// 4. If that fails too it reports "failed", and the screen offers Open on YouTube.
// It never calls playVideo, so nothing starts until the person presses YouTube's play button.
export const LIVE_WAIT_MS = 12000;
export function playerHtml(): string {
  const cfg = JSON.stringify({ live: LIVE_EMBED_URL, recent: UPLOADS_EMBED_URL, api: IFRAME_API_URL, source: MESSAGE_SOURCE, wait: LIVE_WAIT_MS });
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0}</style>
</head><body>
<iframe id="yt" title="YouTube video player" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
<script>
(function () {
  var C = ${cfg};
  var frame = document.getElementById('yt');
  var mode = 'live', player = null, timer = null, sent = '';
  var origin = /^https?:/.test(location.origin) ? '&origin=' + encodeURIComponent(location.origin) : '';
  function send(m) {
    if (m === sent) return;
    sent = m;
    var s = JSON.stringify({ source: C.source, mode: m });
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s);
    else if (window.parent && window.parent !== window) window.parent.postMessage(s, '*');
  }
  function arm() { clearTimeout(timer); timer = setTimeout(fail, C.wait); }
  function bind() {
    if (player || !window.YT || !window.YT.Player) return;
    player = new window.YT.Player(frame, { events: { onReady: ready, onError: fail } });
  }
  function show(url) {
    player = null;
    frame.src = url + origin;
    arm();
    bind();
  }
  function fail() {
    clearTimeout(timer);
    if (mode === 'live') { mode = 'recent'; show(C.recent); }
    else if (mode === 'recent') { mode = 'failed'; send('failed'); }
  }
  function ready() {
    clearTimeout(timer);
    if (mode === 'recent') { send('recent'); return; }
    if (mode !== 'live') return;
    var d = {};
    try { d = (player && player.getVideoData && player.getVideoData()) || {}; } catch (e) {}
    if (d.video_id && d.isLive === true) send('live'); else fail();
  }
  window.onYouTubeIframeAPIReady = bind;
  show(C.live);
  var api = document.createElement('script');
  api.src = C.api;
  api.onerror = function () { clearTimeout(timer); mode = 'failed'; send('failed'); };
  document.head.appendChild(api);
})();
</script>
</body></html>`;
}

// ---------- opening links ----------
// The Amritvela app links to try, in order. Android tries the Play Store app first, then the web page.
// iOS and web use the https link only.
export function storeLinks(os: string): string[] {
  return os === 'android' ? [MARKET_URL, PLAY_URL] : [PLAY_URL];
}

// Opens the first link that works. `open` is Linking.openURL in the app and a fake in the tests.
// Returns the link that opened, or null if none did (the screen then shows TEXT.appFailed).
export async function openAmritvela(os: string, open: (url: string) => Promise<unknown>): Promise<string | null> {
  for (const url of storeLinks(os)) {
    try {
      await open(url);
      return url;
    } catch {
      // try the next link
    }
  }
  return null;
}

// Opens the channel on YouTube (the YouTube app if it is installed, otherwise the browser).
export async function openYouTube(open: (url: string) => Promise<unknown>): Promise<string | null> {
  try {
    await open(CHANNEL_URL);
    return CHANNEL_URL;
  } catch {
    return null;
  }
}

// ---------- Radio ----------
// The Amritvela row on the Radio screen opens this screen, where the channel plays.
export const SCREEN_HREF = '/amritvela';
export type RadioLinkRow = { id: string; label: string; detail: string; note: string; accessibilityLabel: string };
export const RADIO_GROUP: { title: string; rows: RadioLinkRow[] } = {
  title: 'Amritvela',
  rows: [
    {
      id: 'amritvela-live',
      label: 'Amritvela live kirtan',
      detail: 'Opens the Amritvela screen',
      note: 'Plays from YouTube on the Amritvela screen in this app.',
      accessibilityLabel: 'Amritvela live kirtan. Opens the Amritvela screen, where it plays from YouTube.',
    },
  ],
};
