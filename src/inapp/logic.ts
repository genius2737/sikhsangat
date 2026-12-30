// In-app player for outside audio (feat_inapp_external_player, always on since 19 Dec 2026; job 99, 13 Dec 2026).
// SoundCloud links (Amritvela and every other SoundCloud row) play in SoundCloud's own official widget, inside our
// screen, with our own title, credit line, Back, Previous, Play/Pause and Next around it. SikhNet Play pages are not
// handled here: their recordings play in the app's own player (src/pageaudio, app/view.tsx). Owner, 19 Dec 2026:
// nothing opens the other site or its app, so a track that cannot play offers Try again and a search of the app, never
// a way out. Nothing is downloaded, copied or proxied; nothing autoplays.
// Plain TypeScript (no React Native imports) so `npm run test:inapp-player` runs it under Node.
import { embedFor } from '../links/embed.ts';

export const FLAG = 'inapp_external_player';
export type Lang = 'en' | 'pa' | 'hi';
export type Platform = 'web' | 'ios' | 'android' | string;

export const SC_ORIGIN = 'https://w.soundcloud.com';
export const WAIT_MS = 12000;

export type Plan =
  | { kind: 'soundcloud'; provider: 'SoundCloud'; widgetUrl: string }
  // SoundCloud has no widget for this page (an automatic station, say): the screen says so, with no way out.
  | { kind: 'cannot'; provider: 'SoundCloud' };

const parse = (url: string): URL | null => { try { return new URL(url); } catch { return null; } };
const bare = (h: string) => h.toLowerCase().replace(/^(www\.|m\.)/, '');

// What our player does with a link; null means "not ours" (the ordinary viewer or the Recordings screen handles it).
export function playerPlan(url: string, _platform?: Platform): Plan | null {
  const u = parse(String(url || ''));
  if (!u || u.protocol !== 'https:') return null;
  const host = bare(u.hostname);
  if (host === 'soundcloud.com' || host === 'api.soundcloud.com' || (host === 'w.soundcloud.com' && u.pathname.startsWith('/player'))) {
    const e = embedFor(url);
    if (e && e.kind !== 'map' && e.provider === 'SoundCloud') return { kind: 'soundcloud', provider: 'SoundCloud', widgetUrl: e.url };
    return { kind: 'cannot', provider: 'SoundCloud' };
  }
  return null;
}

// Screen state. 'loading' until the widget says ready; 'cannot' on its error or when it stays silent.
export type Mode = 'loading' | 'ready' | 'playing' | 'paused' | 'cannot';
export type WidgetEvent = 'ready' | 'play' | 'pause' | 'finish' | 'error';
export function nextMode(m: Mode, e: WidgetEvent): Mode {
  if (m === 'cannot') return m;
  if (e === 'error') return 'cannot';
  if (m === 'loading') return e === 'ready' ? 'ready' : m;
  if (e === 'play') return 'playing';
  if (e === 'pause' || e === 'finish') return 'paused';
  return m;
}
// The silence timer only counts while loading.
export const timedOut = (m: Mode): Mode => (m === 'loading' ? 'cannot' : m);

// ---- SoundCloud widget protocol (documented Widget API: postMessage of { method, value }) ----
export type Command = 'play' | 'pause' | 'next' | 'prev' | 'playpause';
export const widgetCommand = (c: Exclude<Command, 'playpause'>) => JSON.stringify({ method: c });
export const widgetListen = (e: WidgetEvent) => JSON.stringify({ method: 'addEventListener', value: e });
export const widgetAskTitle = () => JSON.stringify({ method: 'getCurrentSound' });
export const LISTEN_EVENTS: WidgetEvent[] = ['ready', 'play', 'pause', 'finish', 'error'];

export type Heard = { event: WidgetEvent } | { title: string };
const clip = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, 120);
// Only messages from SoundCloud's own origin count; anything else is ignored.
export function readWidget(data: unknown, origin: string): Heard | null {
  if (origin !== SC_ORIGIN) return null;
  let m: unknown = data;
  if (typeof data === 'string') { try { m = JSON.parse(data); } catch { return null; } }
  if (!m || typeof m !== 'object') return null;
  const { method, value } = m as { method?: unknown; value?: unknown };
  if (typeof method !== 'string') return null;
  if (method === 'getCurrentSound') {
    const t = value && typeof value === 'object' ? (value as { title?: unknown }).title : null;
    return typeof t === 'string' && clip(t) ? { title: clip(t) } : null;
  }
  return (LISTEN_EVENTS as string[]).includes(method) ? { event: method as WidgetEvent } : null;
}

// Phone: our small page holds the widget and reports events with the Widget API (never calls play by itself).
export const MSG_SOURCE = 'inapp-soundcloud';
export function playerPage(widgetUrl: string): string {
  const cfg = JSON.stringify({ api: 'https://w.soundcloud.com/player/api.js', source: MSG_SOURCE, wait: WAIT_MS });
  const src = widgetUrl.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:#fff;overflow:hidden}iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0}</style>
</head><body>
<iframe id="sc" title="SoundCloud player" allow="encrypted-media" scrolling="no" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation" src="${src}"></iframe>
<script>
(function () {
  var C = ${cfg}, w = null, done = false;
  function post(o) { o.source = C.source; var s = JSON.stringify(o); if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s); }
  var timer = setTimeout(function () { post({ event: 'error' }); }, C.wait);
  function title() { try { w.getCurrentSound(function (s) { if (s && s.title) post({ title: String(s.title) }); }); } catch (e) {} }
  window.ssCmd = function (c) { try { if (!w) return; if (c === 'playpause') w.toggle(); else if (c === 'next' || c === 'prev' || c === 'play' || c === 'pause') w[c](); } catch (e) {} };
  var api = document.createElement('script');
  api.src = C.api;
  api.onerror = function () { clearTimeout(timer); post({ event: 'error' }); };
  api.onload = function () {
    try {
      w = window.SC.Widget(document.getElementById('sc'));
      var E = window.SC.Widget.Events;
      w.bind(E.READY, function () { clearTimeout(timer); post({ event: 'ready' }); title(); });
      w.bind(E.PLAY, function () { post({ event: 'play' }); title(); });
      w.bind(E.PAUSE, function () { post({ event: 'pause' }); });
      w.bind(E.FINISH, function () { post({ event: 'finish' }); });
      w.bind(E.ERROR, function () { clearTimeout(timer); post({ event: 'error' }); });
    } catch (e) { clearTimeout(timer); post({ event: 'error' }); }
  };
  document.head.appendChild(api);
})();
</script>
</body></html>`;
}
export function readPage(data: unknown): Heard | null {
  let m: unknown = data;
  if (typeof data === 'string') { try { m = JSON.parse(data); } catch { return null; } }
  if (!m || typeof m !== 'object') return null;
  const { source, event, title } = m as { source?: unknown; event?: unknown; title?: unknown };
  if (source !== MSG_SOURCE) return null;
  if (typeof title === 'string' && clip(title)) return { title: clip(title) };
  return (LISTEN_EVENTS as string[]).includes(event as string) ? { event: event as WidgetEvent } : null;
}
// Inside the phone player page and its widget, only SoundCloud's own frames may load; anything else is refused.
export function pageMayLoad(url: string, isTopFrame: boolean | undefined): boolean {
  if (url === 'about:blank' || url === 'about:srcdoc') return true;
  const u = parse(url);
  if (!u || u.protocol !== 'https:') return false;
  if (isTopFrame === false) return /(^|\.)soundcloud\.com$/i.test(u.hostname);
  return u.hostname === 'w.soundcloud.com' && u.pathname.startsWith('/player');
}
// ---- words: English, Punjabi, Hindi (the Punjabi and Hindi lines are NOT checked by a native reader: docs/INAPP-PLAYER.md) ----
type L3 = Record<Lang, string>;
export const TEXT = {
  back: { en: 'Back', pa: 'ਪਿੱਛੇ', hi: 'वापस' } as L3,
  previous: { en: 'Previous recording', pa: 'ਪਿਛਲੀ ਰਿਕਾਰਡਿੰਗ', hi: 'पिछली रिकॉर्डिंग' } as L3,
  next: { en: 'Next recording', pa: 'ਅਗਲੀ ਰਿਕਾਰਡਿੰਗ', hi: 'अगली रिकॉर्डिंग' } as L3,
  play: { en: 'Play', pa: 'ਚਲਾਓ', hi: 'चलाएँ' } as L3,
  pause: { en: 'Pause', pa: 'ਰੋਕੋ', hi: 'रोकें' } as L3,
  loading: { en: 'Loading the player…', pa: 'ਪਲੇਅਰ ਆ ਰਿਹਾ ਹੈ…', hi: 'प्लेयर आ रहा है…' } as L3,
  hint: { en: 'Nothing plays until you press Play.', pa: 'ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਚਲਾਓ ਨਹੀਂ ਦਬਾਉਂਦੇ, ਕੁਝ ਨਹੀਂ ਚੱਲਦਾ।', hi: 'जब तक आप चलाएँ नहीं दबाते, कुछ नहीं चलता।' } as L3,
  playing: { en: 'Playing', pa: 'ਚੱਲ ਰਿਹਾ ਹੈ', hi: 'चल रहा है' } as L3,
  paused: { en: 'Paused', pa: 'ਰੁਕਿਆ ਹੈ', hi: 'रुका है' } as L3,
  cannot: { en: 'This track cannot play inside the app', pa: 'ਇਹ ਟਰੈਕ ਐਪ ਦੇ ਅੰਦਰ ਨਹੀਂ ਚੱਲ ਸਕਦਾ', hi: 'यह ट्रैक ऐप के अंदर नहीं चल सकता' } as L3,
  cannotWhy: { en: 'The provider does not allow it to be played here, or the connection failed.', pa: 'ਪ੍ਰਦਾਤਾ ਇਸਨੂੰ ਇੱਥੇ ਚਲਾਉਣ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਦਿੰਦਾ, ਜਾਂ ਕਨੈਕਸ਼ਨ ਟੁੱਟ ਗਿਆ।', hi: 'प्रदाता इसे यहाँ चलाने की अनुमति नहीं देता, या कनेक्शन टूट गया।' } as L3,
  retry: { en: 'Try again', pa: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'फिर से कोशिश करें' } as L3,
  search: { en: 'Search the app for this', pa: 'ਇਸ ਨੂੰ ਐਪ ਵਿੱਚ ਖੋਜੋ', hi: 'इसे ऐप में खोजें' } as L3,
  credit: { en: 'Plays in SoundCloud’s own player. Not made by Sangat Saathi.', pa: 'ਸਾਊਂਡਕਲਾਊਡ ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਵਿੱਚ ਚੱਲਦਾ ਹੈ। ਸੰਗਤ ਸਾਥੀ ਨੇ ਨਹੀਂ ਬਣਾਇਆ।', hi: 'साउंडक्लाउड के अपने प्लेयर में चलता है। संगत साथी ने नहीं बनाया।' } as L3,
  trust: { en: 'Amritvela Trust', pa: 'ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ', hi: 'अमृतवेला ट्रस्ट' } as L3,
};
export const t3 = (x: L3, l: Lang) => x[l] || x.en;
export const isAmritvelaLink = (url: string) => /\/amritvela/i.test(String(url || ''));

// Capability limits shown to the owner (docs/INAPP-PLAYER.md). Kept here so a test fails if the doc and code drift.
export const LIMITS = [
  'Background play with the screen off is not promised inside a WebView or a frame: Android and iOS may pause it.',
  'No lock-screen or notification controls and no entry in the app queue: the widget is SoundCloud’s player, not ours.',
  'Our Previous and Next buttons work only on a SoundCloud playlist or profile; a single track has nothing to skip to.',
  'The track title comes from SoundCloud’s widget when it answers; otherwise the title of the link is shown.',
];
