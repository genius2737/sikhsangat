// Play inside our page (feat_inpage_play, always on since 19 Dec 2026; job 209, 14 Dec 2026). A row whose source has
// an official embedded player (the allowlist in backend/mediaresolve.js: YouTube, SoundCloud, Spotify, Apple Music)
// gets a Play button; the player loads on the same page only after the press. A SikhNet Play or SikhLive.com row opens
// our Recordings screen, where its recordings play in the app's own player (src/pageaudio). Any other page opens in
// the in-app viewer, with words that say so. Plain TypeScript so `npm run test:inpage-play` runs it under Node.
import { embedFor, resolveMedia, type Embed } from '../links/embed.ts';
import { siteName } from '../links/logic.ts';
import { opensAsRecordings } from '../pageaudio/logic.ts';

export type Lang = 'en' | 'pa' | 'hi';
type L3 = Record<Lang, string>;
const pick = (x: L3, l: string) => x[l as Lang] || x.en;

// The official player for a row, or null (a map is not a player).
export function rowPlay(url: string): Embed | null {
  const e = embedFor(String(url || ''));
  return e && e.kind !== 'map' ? e : null;
}

// Words: Punjabi and Hindi are NOT checked by a native reader.
const TEXT = {
  play: { en: 'Play {t}', pa: '{t} ਚਲਾਓ', hi: '{t} चलाएँ' } as L3,
  playShort: { en: 'Plays here', pa: 'ਇੱਥੇ ਚੱਲਦਾ ਹੈ', hi: 'यहीं चलता है' } as L3,
  inside: { en: 'Opens {s} inside the app (no player available)', pa: '{s} ਐਪ ਦੇ ਅੰਦਰ ਖੁੱਲ੍ਹਦਾ ਹੈ (ਪਲੇਅਰ ਨਹੀਂ ਹੈ)', hi: '{s} ऐप के अंदर खुलता है (प्लेयर उपलब्ध नहीं)' } as L3,
  recordings: { en: 'Plays in the app’s player', pa: 'ਐਪ ਦੇ ਪਲੇਅਰ ਵਿੱਚ ਚੱਲਦਾ ਹੈ', hi: 'ऐप के प्लेयर में चलता है' } as L3,
  cannot: { en: 'No player available. {s}’s page cannot be shown on the website', pa: 'ਪਲੇਅਰ ਨਹੀਂ ਹੈ। {s} ਦਾ ਪੰਨਾ ਵੈੱਬਸਾਈਟ ਉੱਤੇ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾ ਸਕਦਾ', hi: 'प्लेयर उपलब्ध नहीं। {s} का पेज वेबसाइट पर नहीं दिखाया जा सकता' } as L3,
  close: { en: 'Close player', pa: 'ਪਲੇਅਰ ਬੰਦ ਕਰੋ', hi: 'प्लेयर बंद करें' } as L3,
  notOurs: { en: 'We are not affiliated with {s}.', pa: 'ਸਾਡਾ {s} ਨਾਲ ਕੋਈ ਸੰਬੰਧ ਨਹੀਂ ਹੈ।', hi: 'हमारा {s} से कोई संबंध नहीं है।' } as L3,
};
export const playLabel = (title: string, lang: string) => pick(TEXT.play, lang).replace('{t}', title);
export const playsHereText = (lang: string) => pick(TEXT.playShort, lang);
export const closeLabel = (lang: string) => pick(TEXT.close, lang);
export const notAffiliated = (provider: string, lang: string) => pick(TEXT.notOurs, lang).replace('{s}', provider);

// A direct audio or video address: a tap plays it in the app's own player (openLink, src/links/plan.ts).
export const playsDirect = (url: string) => resolveMedia(String(url || '')).kind.startsWith('native-');
// What a tap on a row without an official player really does, in words: a SikhNet Play or SikhLive.com row plays in
// the app's own player (the Recordings screen), and so does a direct audio address; another page opens in the phone's in-app viewer, and on the website
// it cannot be shown (such rows are left out there by webDeadEnd).
export function noPlayerNote(url: string, o: { platform: string }, lang: string): string {
  const x = opensAsRecordings(url) || playsDirect(url) ? TEXT.recordings : o.platform !== 'web' ? TEXT.inside : TEXT.cannot;
  return pick(x, lang).replace('{s}', siteName(url));
}

// Website only (feat_web_hide_pages, always on since 19 Dec 2026): a row the website can neither play nor show would
// end on a card that says the page cannot be shown. Such rows are left out of the website's lists and one line counts
// them; the phone app lists them all and opens each inside its own viewer. SikhNet Play and SikhLive.com rows are not
// dead ends: their recordings play in the app's own player on the website too. Nothing ever opens outside the app.
// saved: the page has a saved copy (src/savedpages), which the app's own reader shows on the website too.
export function webDeadEnd(platform: string, url: string, o: { plays: boolean; saved?: boolean }): boolean {
  return platform === 'web' && !o.plays && !o.saved && !rowPlay(url) && !opensAsRecordings(url);
}
const ON_PHONE = {
  en: '{n} more pages open inside the Sangat Saathi phone app. The website cannot show them.',
  pa: '{n} ਹੋਰ ਪੰਨੇ ਸੰਗਤ ਸਾਥੀ ਫ਼ੋਨ ਐਪ ਦੇ ਅੰਦਰ ਖੁੱਲ੍ਹਦੇ ਹਨ। ਵੈੱਬਸਾਈਟ ਉਹਨਾਂ ਨੂੰ ਨਹੀਂ ਦਿਖਾ ਸਕਦੀ।',
  hi: '{n} और पेज संगत साथी फ़ोन ऐप के अंदर खुलते हैं। वेबसाइट उन्हें नहीं दिखा सकती।',
} as L3;
const ON_PHONE_ONE = {
  en: 'One more page opens inside the Sangat Saathi phone app. The website cannot show it.',
  pa: 'ਇੱਕ ਹੋਰ ਪੰਨਾ ਸੰਗਤ ਸਾਥੀ ਫ਼ੋਨ ਐਪ ਦੇ ਅੰਦਰ ਖੁੱਲ੍ਹਦਾ ਹੈ। ਵੈੱਬਸਾਈਟ ਉਸ ਨੂੰ ਨਹੀਂ ਦਿਖਾ ਸਕਦੀ।',
  hi: 'एक और पेज संगत साथी फ़ोन ऐप के अंदर खुलता है। वेबसाइट उसे नहीं दिखा सकती।',
} as L3;
export const onPhoneNote = (n: number, lang: string) => (n === 1 ? pick(ON_PHONE_ONE, lang) : n > 1 ? pick(ON_PHONE, lang).replace('{n}', n.toLocaleString('en-US')) : '');

// How tall a video may be in the docked player: as wide as the page on a phone; on a computer at most two thirds of the screen,
// so the list above stays in sight. A phone on its side gives it what is left under the page's title and its own two rows.
export const videoRoom = (screen: number) => Math.max(200, screen >= 700 ? Math.min(Math.round(screen * 0.66), screen - 56 - 120) : screen - 56 - 60);
// How tall the docked player of a recording is: 60% of the screen, at most 520. A phone on its side has little height, so there it takes
// what is left under the page's title: with less, a whole video could not be seen at all.
export const sheetHeight = (screen: number) => Math.min(520, Math.max(Math.round(screen * 0.6), Math.min(400, screen - 56)));
