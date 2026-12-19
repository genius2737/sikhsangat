// Play inside our page (feat_inpage_play, off by default; job 209, 14 Dec 2026). A row whose source has an official
// embedded player (the allowlist in backend/mediaresolve.js: YouTube, SoundCloud, Spotify, Apple Music) gets a Play
// button; the player loads on the same page only after the press. A source with no official player (SikhNet Play:
// checked 14 Dec, no embed or oEmbed address) keeps its in-app viewer link with words that say so. The raw audio file
// is never fetched or streamed. Plain TypeScript so `npm run test:inpage-play` runs it under Node.
import { embedFor, type Embed } from '../links/embed.ts';
import { siteName } from '../links/logic.ts';
import { isSikhnetTrack } from '../sikhnetplay/logic.ts';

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
  outside: { en: 'No player available. {s}’s website is linked on the next screen', pa: 'ਪਲੇਅਰ ਨਹੀਂ ਹੈ। {s} ਦੀ ਵੈੱਬਸਾਈਟ ਦਾ ਲਿੰਕ ਅਗਲੀ ਸਕ੍ਰੀਨ ਉੱਤੇ ਹੈ', hi: 'प्लेयर उपलब्ध नहीं। {s} की वेबसाइट का लिंक अगली स्क्रीन पर है' } as L3,
  cannot: { en: 'No player available. {s}’s page cannot be shown on the website', pa: 'ਪਲੇਅਰ ਨਹੀਂ ਹੈ। {s} ਦਾ ਪੰਨਾ ਵੈੱਬਸਾਈਟ ਉੱਤੇ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾ ਸਕਦਾ', hi: 'प्लेयर उपलब्ध नहीं। {s} का पेज वेबसाइट पर नहीं दिखाया जा सकता' } as L3,
  close: { en: 'Close player', pa: 'ਪਲੇਅਰ ਬੰਦ ਕਰੋ', hi: 'प्लेयर बंद करें' } as L3,
  notOurs: { en: 'We are not affiliated with {s}.', pa: 'ਸਾਡਾ {s} ਨਾਲ ਕੋਈ ਸੰਬੰਧ ਨਹੀਂ ਹੈ।', hi: 'हमारा {s} से कोई संबंध नहीं है।' } as L3,
};
export const playLabel = (title: string, lang: string) => pick(TEXT.play, lang).replace('{t}', title);
export const playsHereText = (lang: string) => pick(TEXT.playShort, lang);
export const closeLabel = (lang: string) => pick(TEXT.close, lang);
export const notAffiliated = (provider: string, lang: string) => pick(TEXT.notOurs, lang).replace('{s}', provider);

// The website frames one kind of SikhNet page only (app/view.tsx): a track, while feat_sikhnet_links is on and the
// job 99 player screen (which says "cannot" on the web) has not taken the link.
export const framedOnWeb = (url: string, o: { sikhnetLinks: boolean; ownPlayerScreen: boolean }) =>
  o.sikhnetLinks && !o.ownPlayerScreen && isSikhnetTrack(url);

// What a tap on a row without a player really does, in words. framed: the website can show this page;
// external: the card it shows instead has the "Open the website" button (feat_inapp_links).
export function noPlayerNote(url: string, o: { platform: string; framed: boolean; external: boolean }, lang: string): string {
  const x = o.platform !== 'web' || o.framed ? TEXT.inside : o.external ? TEXT.outside : TEXT.cannot;
  return pick(x, lang).replace('{s}', siteName(url));
}

// Website only (feat_web_hide_pages, off by default): a row the website can neither play nor show ends on a card that
// says the page cannot be shown (about 190 rows in Katha, Videos, Speeches, Dhadi and the Kirtan library, review of
// 14 Dec 2026). With the switch on, such rows are left out of the website's lists and one line counts them; the phone
// app lists them all and opens each inside its own viewer. Nothing ever opens outside the app.
export function webDeadEnd(platform: string, url: string, o: { plays: boolean; framed: boolean }): boolean {
  return platform === 'web' && !o.plays && !rowPlay(url) && !o.framed;
}
const ON_PHONE = {
  en: '{n} more pages open inside the Sangat Saathi phone app. The website cannot show them.',
  pa: '{n} ਹੋਰ ਪੰਨੇ Sangat Saathi ਫ਼ੋਨ ਐਪ ਦੇ ਅੰਦਰ ਖੁੱਲ੍ਹਦੇ ਹਨ। ਵੈੱਬਸਾਈਟ ਉਹਨਾਂ ਨੂੰ ਨਹੀਂ ਦਿਖਾ ਸਕਦੀ।',
  hi: '{n} और पेज Sangat Saathi फ़ोन ऐप के अंदर खुलते हैं। वेबसाइट उन्हें नहीं दिखा सकती।',
} as L3;
export const onPhoneNote = (n: number, lang: string) => (n > 0 ? pick(ON_PHONE, lang).replace('{n}', n.toLocaleString('en-US')) : '');
