// Amritvela Trust (feat_amritvela): watch the trust's own YouTube channel, AMRITVELA TRUST LIVE
// (https://youtube.com/@amritvelatrustlive), inside Sangat Saathi, through YouTube's official embedded
// player only. The owner has Amritvela Trust's permission and wants no wording about it on the screens (24 Dec 2026).
// We copy no text, photos, logo, video or audio from Amritvela, YouTube or the Play Store, and use no
// stream address: YouTube's own player plays the video. Nothing is scraped, downloaded, stored or
// proxied. Nothing loads until the person taps Watch, and nothing plays until they press YouTube's own
// play button: the player never autoplays. Nothing on the screen opens another app or website (30 Nov 2026).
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

// YouTube's official embedded players, from the allowlist only (owner v5: youtube-nocookie.com/embed; the rule is in
// backend/mediaresolve.js). autoplay=0: nothing starts until the person presses play.
// playsinline=1 keeps it in the page on iPhone, rel=0 keeps suggestions to this channel.
const EMBED = 'https://www.youtube-nocookie.com/embed';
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
  failedDetail: 'Check the connection and try again, or try "Latest videos" under More from the trust.',
  retry: 'Try again',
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
// 'offair': only from a page made for one live stream with nothing to fall back on (a Radio station, playerHtml(live)).
export type LiveReport = PlayerReport | 'offair';

// Reads a message from the player page. Anything else (other frames, other shapes) gives null.
export function readMessage(data: unknown): LiveReport | null {
  let m: unknown = data;
  if (typeof data === 'string') {
    try { m = JSON.parse(data); } catch { return null; }
  }
  if (!m || typeof m !== 'object') return null;
  const { source, mode } = m as { source?: unknown; mode?: unknown };
  if (source !== MESSAGE_SOURCE) return null;
  return mode === 'live' || mode === 'recent' || mode === 'failed' || mode === 'offair' ? mode : null;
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
// live: another official YouTube live embed (an allowed address, checked by the caller) with no recent videos behind it.
// When YouTube says it is not live, or that the video is unavailable, that page reports "offair".
export function playerHtml(live = ''): string {
  const cfg = JSON.stringify({ live: live || LIVE_EMBED_URL, recent: live ? '' : UPLOADS_EMBED_URL, api: IFRAME_API_URL, source: MESSAGE_SOURCE, wait: LIVE_WAIT_MS });
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0}</style>
</head><body>
<iframe id="yt" title="YouTube video player" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation"></iframe>
<script>
(function () {
  var C = ${cfg};
  var frame = document.getElementById('yt');
  var mode = 'live', player = null, timer = null, sent = '', attempt = 0;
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
    var mine = attempt;
    player = new window.YT.Player(frame, { host: 'https://www.youtube-nocookie.com', events: {
      onReady: function () { if (mine === attempt) ready(); },
      onError: function () { if (mine === attempt) notLive(); } } });
  }
  // Each attempt has a frame of its own, and an earlier player's late events are ignored: YouTube's live embed says
  // "ready" and then also reports an error, which used to be counted against the recent videos.
  function show(url) {
    player = null;
    attempt += 1;
    if (attempt > 1) {
      var next = frame.cloneNode(false);
      next.id = 'yt' + attempt;
      frame.parentNode.replaceChild(next, frame);
      frame = next;
    }
    frame.src = url + origin;
    arm();
    bind();
  }
  // YouTube answered, and there is no live video. With recent videos to show, they come next.
  function notLive() {
    if (C.recent) { fail(); return; }
    clearTimeout(timer);
    if (mode === 'live' && sent !== 'live') { mode = 'offair'; send('offair'); }
  }
  function fail() {
    clearTimeout(timer);
    if (mode === 'live' && !C.recent) { if (sent !== 'live') { mode = 'failed'; send('failed'); } return; }
    if (mode === 'live') { mode = 'recent'; show(C.recent); }
    else if (mode === 'recent') { mode = 'failed'; send('failed'); }
  }
  // The app's Volume, through YouTube's own player API: setVolume 0-100, and for the app's Mute (0) YouTube's own
  // mute, which iPhone also obeys (it ignores levels). The page takes back only a mute it made itself (byApp): a mute
  // the person pressed in YouTube's player stays. It never starts playback. Set from the app by ssSetVolume (phone:
  // injected) or a { ssVolume } message from the page that holds this one (web).
  var vol = 100, byApp = false;
  function applyVol() {
    try {
      if (!player || !player.setVolume) return;
      if (vol === 0) { if (!player.isMuted()) { player.mute(); byApp = true; } return; }
      player.setVolume(vol);
      if (byApp) { byApp = false; player['unMute'](); }
    } catch (e) {}
  }
  window.ssSetVolume = function (v) { vol = Math.max(0, Math.min(100, Math.round(Number(v) || 0))); applyVol(); };
  window.addEventListener('message', function (e) {
    if (e.source === window.parent && e.data && typeof e.data.ssVolume === 'number') window.ssSetVolume(e.data.ssVolume);
  });
  function ready() {
    clearTimeout(timer);
    applyVol();
    if (mode === 'recent') { send('recent'); return; }
    if (mode !== 'live') return;
    var d = {};
    try { d = (player && player.getVideoData && player.getVideoData()) || {}; } catch (e) {}
    if (d.video_id && d.isLive === true) send('live');
    // One station: off air only when YouTube says "not live" (or reports an error, above). No word about it is not a no: the
    // station would leave everybody's list while it plays.
    else if (C.recent || d.isLive === false) notLive();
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
// Removed 30 Nov 2026 (owner: nothing may send the person out of the app): the "Open on YouTube", "Open on SoundCloud"
// and "Open the Amritvela app" (app store) buttons. PACKAGE, MARKET_URL and PLAY_URL stay only as the record of which
// store listing the SoundCloud profile names as official; the app never opens them.

// ---------- SoundCloud: the trust's audio, in SoundCloud's official widget ----------
// Checked on 2026-11-29 with SoundCloud's public oEmbed endpoint (soundcloud.com/oembed): the profile
// https://soundcloud.com/amritvelatrustofficial is user 695814632, "Bhai Gurpreet Singh (Rinku Veerji) Amritvela
// Trust", and its own description lists as official the same YouTube channel (CHANNEL_ID above) and the same
// Play Store app (PACKAGE above) this screen already used. oEmbed returned the official widget, so embedding is
// allowed. The widget plays from SoundCloud; nothing is downloaded, cached, copied or re-hosted by this app.
export const SOUNDCLOUD_PROFILE = 'https://soundcloud.com/amritvelatrustofficial';
export const SOUNDCLOUD_USER_ID = '695814632';
const SC_PLAYER = 'https://w.soundcloud.com/player/';
// auto_play=false (nothing starts until the person presses play), download=false, buying=false, sharing=false.
export const SOUNDCLOUD_WIDGET_URL = `${SC_PLAYER}?url=${encodeURIComponent(`https://api.soundcloud.com/users/${SOUNDCLOUD_USER_ID}`)}`
  + '&auto_play=false&download=false&buying=false&sharing=false&show_comments=false&show_reposts=false&visual=false&color=%23f2b134';
export const SOUNDCLOUD_API_URL = 'https://w.soundcloud.com/player/api.js';
export const SC_MESSAGE_SOURCE = 'amritvela-soundcloud';
export const SC_WAIT_MS = 12000;
export type SoundReport = 'ready' | 'failed';
export type SoundMode = 'idle' | 'loading' | 'ready' | 'failed';

// SoundCloud's automatic "artist station" for the same user (owner's link). It is made by SoundCloud and may mix in
// other artists, so it is offered only as an outside link and never called the trust's library. Checked 2026-11-29:
// the page opens (HTTP 200); oEmbed does not embed it (404), so it is not embedded.
export const SOUNDCLOUD_STATION = `https://soundcloud.com/discover/sets/artist-stations:${SOUNDCLOUD_USER_ID}`;

export const SOUND_TEXT = {
  heading: 'Listen: kirtan on SoundCloud',
  note: 'Recordings from the trust’s own SoundCloud account, in SoundCloud’s player. The player loads when you tap Listen. Nothing plays until you press play.',
  listen: 'Listen',
  listenHint: 'Loads SoundCloud’s player for the Amritvela Trust account. Nothing plays until you press play.',
  loading: 'Loading the SoundCloud player',
  failed: 'The SoundCloud player could not be shown here',
  failedDetail: 'Check the connection and try again.',
  credit: 'Audio plays from SoundCloud, from the Amritvela Trust account.',
} as const;

// The small page that holds SoundCloud's official widget and uses its Widget API only to hear READY or ERROR.
// It never calls play(): nothing starts until the person presses the widget's own play button.
export function soundcloudHtml(): string {
  const cfg = JSON.stringify({ api: SOUNDCLOUD_API_URL, source: SC_MESSAGE_SOURCE, wait: SC_WAIT_MS });
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:#fff;overflow:hidden}iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0}</style>
</head><body>
<iframe id="sc" title="SoundCloud player" allow="encrypted-media" scrolling="no" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation" src="${SOUNDCLOUD_WIDGET_URL}"></iframe>
<script>
(function () {
  var C = ${cfg};
  var sent = '';
  function send(m) {
    if (sent) return;
    sent = m;
    var s = JSON.stringify({ source: C.source, mode: m });
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s);
    else if (window.parent && window.parent !== window) window.parent.postMessage(s, '*');
  }
  var timer = setTimeout(function () { send('failed'); }, C.wait);
  var api = document.createElement('script');
  api.src = C.api;
  api.onerror = function () { clearTimeout(timer); send('failed'); };
  // The app's Volume, through SoundCloud's own widget API (setVolume 0-100). Set from the app by ssSetVolume (phone:
  // injected) or a { ssVolume } message from the page that holds this one.
  var w = null, vol = 100, isReady = false;
  function applyVol() { try { if (w && isReady) w.setVolume(vol); } catch (e) {} }
  window.ssSetVolume = function (v) { vol = Math.max(0, Math.min(100, Math.round(Number(v) || 0))); applyVol(); };
  window.addEventListener('message', function (e) {
    if (e.source === window.parent && e.data && typeof e.data.ssVolume === 'number') window.ssSetVolume(e.data.ssVolume);
  });
  api.onload = function () {
    try {
      w = window.SC.Widget(document.getElementById('sc'));
      w.bind(window.SC.Widget.Events.READY, function () { clearTimeout(timer); isReady = true; applyVol(); send('ready'); });
      w.bind(window.SC.Widget.Events.ERROR, function () { clearTimeout(timer); send('failed'); });
    } catch (e) { clearTimeout(timer); send('failed'); }
  };
  document.head.appendChild(api);
})();
</script>
</body></html>`;
}

export function readSoundMessage(data: unknown): SoundReport | null {
  let m: unknown = data;
  if (typeof data === 'string') { try { m = JSON.parse(data); } catch { return null; } }
  if (!m || typeof m !== 'object') return null;
  const { source, mode } = m as { source?: unknown; mode?: unknown };
  if (source !== SC_MESSAGE_SOURCE) return null;
  return mode === 'ready' || mode === 'failed' ? mode : null;
}
// On the web the widget's own (cross-origin) frame is embedded directly, so no SoundCloud script runs with the app's
// origin: the app speaks the widget's message protocol (ask for 'ready' and 'error' events, never play).
export const SC_ORIGIN = 'https://w.soundcloud.com';
export const widgetListen = (event: 'ready' | 'error') => JSON.stringify({ method: 'addEventListener', value: event });
export function readWidgetMessage(data: unknown, origin: string): SoundReport | null {
  if (origin !== SC_ORIGIN) return null;
  let m: unknown = data;
  if (typeof data === 'string') { try { m = JSON.parse(data); } catch { return null; } }
  const method = m && typeof m === 'object' ? (m as { method?: unknown }).method : null;
  return method === 'ready' ? 'ready' : method === 'error' ? 'failed' : null;
}
// Reports count only while loading; failed stays until Try again.
export function nextSoundMode(current: SoundMode, r: SoundReport): SoundMode {
  return current === 'loading' || (current === 'ready' && r === 'failed') ? r : current;
}
// A frame inside the player may be SoundCloud's own only (https, soundcloud.com or a subdomain), or about:blank.
export function isSoundCloudFrame(url: string): boolean {
  if (url === 'about:blank' || url === 'about:srcdoc') return true;
  return /^https:\/\/([a-z0-9-]+\.)*soundcloud\.com(\/|$|\?)/i.test(url);
}
// On phones: the player page and SoundCloud's widget stay inside the WebView; anything else opens outside.
export function isSoundPlayerAddress(url: string, baseUrl: string): boolean {
  if (url === 'about:blank' || url === baseUrl || url === `${baseUrl}/`) return true;
  return url.startsWith(SC_PLAYER);
}

// ---------- other official places (plain outside links) ----------
// Each checked on 2026-11-29. YouTube: the channels the trust's SoundCloud profile names as official. Apple Music:
// artist 1731451338 (Apple's lookup API for the albums gives this artist, every release credited and (P) to
// "Bhai Gurpreet Singh Rinku Veerji Amritvela Trust").
export type OutsideLink = { id: string; label: string; detail: string; url: string };
// Each plays inside the app in its provider's official player (src/links/embed.ts), on phones and on the web.
// SoundCloud's automatic "artist station" (SOUNDCLOUD_STATION) is no longer listed: SoundCloud offers no player for it
// (oEmbed 404), and the owner's rule of 30 Nov 2026 is that nothing may leave the app.
export const OUTSIDE_LINKS: OutsideLink[] = [
  { id: 'youtube-live', label: 'YouTube: AMRITVELA TRUST LIVE', detail: 'Latest videos, or Live now', url: CHANNEL_URL },
  { id: 'youtube-tv', label: 'YouTube: Amritvela TV (24x7)', detail: 'The trust’s round-the-clock channel', url: 'https://www.youtube.com/channel/UC2AHnxSbmtaKrk74noBMv-Q' },
  { id: 'soundcloud', label: 'SoundCloud: Amritvela Trust', detail: 'The trust’s own account', url: SOUNDCLOUD_PROFILE },
  { id: 'apple-music', label: 'Apple Music: Bhai Gurpreet Singh Rinku Veerji Amritvela Trust', detail: 'Albums, in Apple Music’s player (previews unless signed in to Apple Music)', url: 'https://music.apple.com/in/artist/bhai-saheb-gurpreet-singh-rinku-veerji-amritvela-trust/1731451338' },
];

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

// The app's Volume for an official embedded player, 0 to 100 (YouTube's and SoundCloud's setVolume). Mute is 0. Where
// the browser ignores levels (iPhone / iPad web) only Mute is sent: full or 0.
export function embedVolume(o: { level: number; muted: boolean; support: 'full' | 'mute-only' }) {
  if (o.muted) return 0;
  if (o.support !== 'full') return 100;
  return Math.round(Math.max(0, Math.min(1, Number.isFinite(o.level) ? o.level : 1)) * 100);
}
// SoundCloud's widget message for setVolume (the web embeds the widget frame directly).
export const widgetSetVolume = (v: number) => JSON.stringify({ method: 'setVolume', value: v });
