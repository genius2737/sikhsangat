// Recordings on a SikhNet Play or SikhLive.com page, played in the app's own player (owner request, 19 Dec 2026: every
// link plays or opens inside Sangat Saathi; the owner reports he has the permissions). The server reads the page
// (GET /api/page-audio, backend/pageaudio.js); this file holds the rules and words the screen uses. Plain TypeScript
// with no React Native imports, so logic.test.mjs runs it under Node.
import { readableTitle, type ListenItem } from '../listen/logic.ts';
import { resolveMedia } from '../links/embed.ts';

export type Lang = 'en' | 'pa' | 'hi';
export type Track = { title: string; artist: string; album: string; duration: string; audio: string; page: string; kind: 'audio' | 'video' | 'embed' };
export type Folder = { title: string; url: string };
// oldPlayer 'flash': the page's only player is the old Flash player, which nothing plays any more (backend/pageaudio.js).
export type Answer = { url: string; site: string; title: string; tracks: Track[]; folders: Folder[]; readAt: string; oldPlayer: '' | 'flash' };

const SIKHNET = 'play.sikhnet.com';
const SIKHLIVE = 'sikhlive.com';
const SIKHNET_PAGE = /^\/(track|album|playlist|collection|artist)\/[^\s?#\\/]+(\/tracks|\/albums)?\/?$/;
const PAGE = /(\/|\.html?)$/i;
const bare = (h: string) => h.toLowerCase().replace(/^www\./, '');

// The same rule as readable() in backend/pageaudio.js (logic.test.mjs checks they agree): the page address the
// server reads, or '' when the link is not such a page.
export function recordingsPage(raw: string): string {
  let u: URL;
  try { u = new URL(String(raw || '')); } catch { return ''; }
  if (!/^https?:$/.test(u.protocol) || (u.port && u.port !== '443' && u.port !== '80') || u.username || u.password) return '';
  const host = bare(u.hostname);
  if (host === SIKHNET && u.protocol === 'https:' && SIKHNET_PAGE.test(u.pathname)) return `https://${SIKHNET}${u.pathname.replace(/\/$/, '')}`;
  if (host === SIKHLIVE && (PAGE.test(u.pathname) || !/\.[a-z0-9]{2,5}$/i.test(u.pathname))) return `https://${SIKHLIVE}${u.pathname}`;
  return '';
}
export const opensAsRecordings = (url: string) => !!recordingsPage(url);
export const siteLabel = (site: string) => (site === SIKHNET ? 'SikhNet Play' : site === SIKHLIVE ? 'SikhLive.com' : site);

const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const https = (v: unknown) => { const s = str(v, 2000); return /^https:\/\/[^\s]+$/i.test(s) ? s : ''; };
// A YouTube player on a SikhLive.com page is often written as http://www.youtube.com/embed/<id>. It is kept, as its https
// address, only when the one resolver (backend/mediaresolve.js) says it is an official player; any other http stays out.
const playerAddress = (v: unknown) => {
  const s = str(v, 2000);
  if (!/^http:\/\/[^\s]+$/i.test(s)) return https(s);
  const up = `https://${s.slice('http://'.length)}`;
  return resolveMedia(up).kind === 'official-embed' && resolveMedia(s).kind === 'official-embed' ? up : '';
};
// The server's answer, checked: https addresses only, folders only to pages this screen reads, a name on everything.
export function cleanAnswer(raw: unknown): Answer | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const url = recordingsPage(str(r.url, 2000));
  if (!url) return null;
  const tracks: Track[] = [];
  const seen = new Set<string>();
  for (const x of Array.isArray(r.tracks) ? r.tracks : []) {
    if (!x || typeof x !== 'object') continue;
    const t = x as Record<string, unknown>;
    const kind = t.kind === 'video' || t.kind === 'embed' ? t.kind : 'audio';
    const audio = kind === 'embed' ? playerAddress(t.audio) : https(t.audio), title = readableTitle(str(t.title));
    if (!audio || !title || seen.has(audio)) continue;
    seen.add(audio);
    tracks.push({ title, artist: str(t.artist), album: str(t.album), duration: str(t.duration, 12), audio, page: https(t.page) || url, kind });
  }
  const folders: Folder[] = [];
  const fseen = new Set<string>([url]);
  for (const x of Array.isArray(r.folders) ? r.folders : []) {
    if (!x || typeof x !== 'object') continue;
    const f = x as Record<string, unknown>;
    const fu = recordingsPage(str(f.url, 2000)), title = readableTitle(str(f.title));
    if (!fu || !title || fseen.has(fu)) continue;
    fseen.add(fu);
    folders.push({ title, url: fu });
  }
  return { url, site: str(r.site, 40), title: str(r.title), tracks, folders, readAt: str(r.readAt, 40), oldPlayer: r.oldPlayer === 'flash' ? 'flash' : '' };
}

// The player's list: the page's audio, in its order. Videos open their own player on this screen instead.
export function playerItems(a: Answer, fallbackTitle = ''): ListenItem[] {
  const credit = `Source: ${siteLabel(a.site)}`;
  // Open player and Continue listening come back to this page (src/listen/home.ts).
  const home = `/view?url=${encodeURIComponent(a.url)}&title=${encodeURIComponent(a.title || fallbackTitle)}`;
  return a.tracks.filter((t) => t.kind === 'audio').map((t) => ({
    key: `page:${t.audio}`, id: t.audio, kind: 'kirtan', title: t.title, artist: t.artist, theme: t.album || a.title || fallbackTitle, note: '',
    url: t.audio, license: '', page: t.page, credit, home,
  }));
}

export const detailOf = (t: Track) => [t.artist, t.album, t.duration].filter(Boolean).join(' · ');

// Words. Punjabi and Hindi are NOT checked by a native reader yet (same note as the other new screens).
type L3 = Record<Lang, string>;
const W = {
  loading: { en: 'Finding the recordings on this page…', pa: 'ਇਸ ਪੰਨੇ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਲੱਭੀਆਂ ਜਾ ਰਹੀਆਂ ਹਨ…', hi: 'इस पेज की रिकॉर्डिंग ढूँढी जा रही हैं…' },
  playAll: { en: 'Play all', pa: 'ਸਾਰੇ ਚਲਾਓ', hi: 'सभी चलाएँ' },
  recordings: { en: 'Recordings', pa: 'ਰਿਕਾਰਡਿੰਗਾਂ', hi: 'रिकॉर्डिंग' },
  videos: { en: 'Videos', pa: 'ਵੀਡੀਓ', hi: 'वीडियो' },
  more: { en: 'More on this page', pa: 'ਇਸ ਪੰਨੇ ਉੱਤੇ ਹੋਰ', hi: 'इस पेज पर और' },
  playsHere: { en: 'Plays in the app’s player', pa: 'ਐਪ ਦੇ ਪਲੇਅਰ ਵਿੱਚ ਚੱਲਦਾ ਹੈ', hi: 'ऐप के प्लेयर में चलता है' },
  videoHere: { en: 'Plays on this screen', pa: 'ਇਸੇ ਸਕ੍ਰੀਨ ਉੱਤੇ ਚੱਲਦਾ ਹੈ', hi: 'इसी स्क्रीन पर चलता है' },
  opens: { en: 'Opens its recordings here', pa: 'ਇਸ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਇੱਥੇ ਖੁੱਲ੍ਹਦੀਆਂ ਹਨ', hi: 'इसकी रिकॉर्डिंग यहीं खुलती हैं' },
  failed: { en: 'The recordings on this page could not be read just now.', pa: 'ਇਸ ਪੰਨੇ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਹੁਣੇ ਪੜ੍ਹੀਆਂ ਨਹੀਂ ਜਾ ਸਕੀਆਂ।', hi: 'इस पेज की रिकॉर्डिंग अभी पढ़ी नहीं जा सकीं।' },
  busy: { en: 'Many pages are being read just now. Try again in a few minutes.', pa: 'ਇਸ ਵੇਲੇ ਬਹੁਤ ਪੰਨੇ ਪੜ੍ਹੇ ਜਾ ਰਹੇ ਹਨ। ਕੁਝ ਮਿੰਟਾਂ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'अभी बहुत से पेज पढ़े जा रहे हैं। कुछ मिनट बाद फिर से कोशिश करें।' },
  offline: { en: 'You seem to be offline. The recordings need the internet.', pa: 'ਲੱਗਦਾ ਹੈ ਇੰਟਰਨੈੱਟ ਬੰਦ ਹੈ। ਰਿਕਾਰਡਿੰਗਾਂ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ।', hi: 'लगता है इंटरनेट बंद है। रिकॉर्डिंग के लिए इंटरनेट चाहिए।' },
  gone: { en: 'This page is no longer on the website, so there is nothing here to play.', pa: 'ਇਹ ਪੰਨਾ ਹੁਣ ਵੈੱਬਸਾਈਟ ਉੱਤੇ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਇੱਥੇ ਚਲਾਉਣ ਲਈ ਕੁਝ ਨਹੀਂ।', hi: 'यह पेज अब वेबसाइट पर नहीं है, इसलिए यहाँ चलाने को कुछ नहीं है।' },
  noServer: { en: 'This version of the app has no server to read the page.', pa: 'ਐਪ ਦੇ ਇਸ ਸੰਸਕਰਣ ਕੋਲ ਪੰਨਾ ਪੜ੍ਹਨ ਲਈ ਸਰਵਰ ਨਹੀਂ ਹੈ।', hi: 'ऐप के इस संस्करण के पास पेज पढ़ने के लिए सर्वर नहीं है।' },
  flash: { en: 'This video cannot play here. {s} made it for the old Flash player, which no browser or phone can play any more, so it does not play on {s} either. Nothing is copied or changed to make it play.', pa: 'ਇਹ ਵੀਡੀਓ ਇੱਥੇ ਨਹੀਂ ਚੱਲ ਸਕਦੀ। {s} ਨੇ ਇਸ ਨੂੰ ਪੁਰਾਣੇ Flash ਪਲੇਅਰ ਲਈ ਬਣਾਇਆ ਸੀ, ਜਿਸ ਨੂੰ ਹੁਣ ਕੋਈ ਬ੍ਰਾਊਜ਼ਰ ਜਾਂ ਫ਼ੋਨ ਨਹੀਂ ਚਲਾ ਸਕਦਾ, ਇਸ ਲਈ ਇਹ {s} ਉੱਤੇ ਵੀ ਨਹੀਂ ਚੱਲਦੀ। ਇਸ ਨੂੰ ਚਲਾਉਣ ਲਈ ਕੁਝ ਕਾਪੀ ਜਾਂ ਬਦਲਿਆ ਨਹੀਂ ਜਾਂਦਾ।', hi: 'यह वीडियो यहाँ नहीं चल सकता। {s} ने इसे पुराने Flash प्लेयर के लिए बनाया था, जिसे अब कोई ब्राउज़र या फ़ोन नहीं चला सकता, इसलिए यह {s} पर भी नहीं चलता। इसे चलाने के लिए कुछ कॉपी या बदला नहीं जाता।' },
  empty: { en: 'This page has no recordings the app can play.', pa: 'ਇਸ ਪੰਨੇ ਉੱਤੇ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ ਜੋ ਐਪ ਚਲਾ ਸਕੇ।', hi: 'इस पेज पर कोई रिकॉर्डिंग नहीं जिसे ऐप चला सके।' },
  retry: { en: 'Try again', pa: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'फिर से कोशिश करें' },
  showPage: { en: 'Show the page in the app', pa: 'ਪੰਨਾ ਐਪ ਵਿੱਚ ਦਿਖਾਓ', hi: 'पेज ऐप में दिखाएँ' },
  search: { en: 'Search the app for “{t}”', pa: 'ਐਪ ਵਿੱਚ “{t}” ਖੋਜੋ', hi: 'ऐप में “{t}” खोजें' },
  close: { en: 'Close the video', pa: 'ਵੀਡੀਓ ਬੰਦ ਕਰੋ', hi: 'वीडियो बंद करें' },
  credit: { en: 'From {s}. Streamed from {s} in Sangat Saathi’s own player; nothing is copied to the app.', pa: '{s} ਤੋਂ। Sangat Saathi ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਵਿੱਚ {s} ਤੋਂ ਚੱਲਦਾ ਹੈ; ਐਪ ਵਿੱਚ ਕੁਝ ਕਾਪੀ ਨਹੀਂ ਹੁੰਦਾ।', hi: '{s} से। Sangat Saathi के अपने प्लेयर में {s} से चलता है; ऐप में कुछ कॉपी नहीं होता।' },
} satisfies Record<string, L3>;
export type Word = keyof typeof W;
export const words = (k: Word, lang: string, vars: Record<string, string> = {}) =>
  Object.entries(vars).reduce((s, [k2, v]) => s.split(`{${k2}}`).join(v), (W[k] as L3)[lang as Lang] || W[k].en);
