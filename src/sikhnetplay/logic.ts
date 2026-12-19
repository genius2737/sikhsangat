// SikhNet Play (feat_sikhnet_links, always on since 19 Dec 2026): the list of SikhNet's track pages. A row opens the
// track as our Recordings screen, where it plays in the app's own player (src/pageaudio); nothing is saved or stored. Data: src/data/seed/sikhnet_play_links.json,
// made by scripts/sikhnet-play-links/build-seed.mjs. Plain TypeScript, so logic.test.mjs can load it in Node.
// Punjabi and Hindi words below are new: they need a native reader's check.
import type { Lang } from '../kirtanlibrary/logic';

export const TRACK_BASE = 'https://play.sikhnet.com/track/';
export const PAGE = 50;

// One track: [title, artist number, duration ('' when not shown), page name after TRACK_BASE, category numbers]
export type TrackRow = [string, number, string, string, number[]];
export type Catalogue = { readDate: string; categories: string[]; artists: string[]; tracks: TrackRow[] };

// A track title as a person reads it: no file extension, underscores as spaces, one space between words. Never changes the data.
export const readableTitle = (title: string): string => title.replace(/\.(mp3|m4a|wav|ogg|aac)\s*$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
export const trackUrl = (t: TrackRow) => TRACK_BASE + t[3];
// The only pages the web viewer may frame besides the official players: one SikhNet Play track page.
export const isSikhnetTrack = (url: string) => /^https:\/\/play\.sikhnet\.com\/track\/[^\s?#\\/]+$/.test(url);

export type Pick = { category?: number; artist?: number; query?: string };
const fold = (s: string) => s.normalize('NFC').toLocaleLowerCase();
export function filterTracks(c: Catalogue, { category, artist, query }: Pick): TrackRow[] {
  const words = fold(query || '').split(/\s+/).filter(Boolean);
  return c.tracks.filter((t) => (category == null || t[4].includes(category)) && (artist == null || t[1] === artist)
    && (!words.length || words.every((w) => fold(t[0]).includes(w))));
}

// Categories or artists that have tracks, with how many: [number, name, count].
export type Group = [number, string, number];
export function groups(c: Catalogue, by: 'category' | 'artist', query = ''): Group[] {
  const names = by === 'category' ? c.categories : c.artists;
  const count = new Array<number>(names.length).fill(0);
  for (const t of c.tracks) for (const i of by === 'category' ? t[4] : [t[1]]) count[i]++;
  const q = fold(query.trim());
  const list = names.map((n, i): Group => [i, n, count[i]]).filter(([, n, k]) => k > 0 && n && fold(n).includes(q));
  return by === 'artist' ? list.sort((a, b) => a[1].localeCompare(b[1])) : list;
}

export const CREDIT = 'From SikhNet Play. Audio belongs to its owners and streams from SikhNet in the app’s own player.';
export const TITLE = 'SikhNet Play';

export const LABELS: Record<Lang, {
  intro: string; categories: string; artists: string; searchTracks: string; searchArtists: string; tracks: string; open: string;
  back: string; more: string; loading: string; failed: string; retry: string; empty: string; noResults: string; offline: string;
  off: string; credit: string; read: string;
}> = {
  en: {
    intro: 'Find a track here and play it in this app’s own player.', categories: 'Categories', artists: 'Artists',
    searchTracks: 'Search track titles', searchArtists: 'Search artists', tracks: 'Tracks', open: 'Plays in the app’s player', back: 'Back',
    more: 'Show more', loading: 'Loading the list…', failed: 'The list did not load.', retry: 'Try again', empty: 'There are no tracks in the list yet.',
    noResults: 'Nothing matches.', offline: 'You seem to be offline. The list is here; playing a track needs the internet.',
    off: 'SikhNet Play is not switched on.', credit: CREDIT, read: 'List read on',
  },
  pa: {
    intro: 'ਇੱਥੇ ਟਰੈਕ ਲੱਭੋ ਅਤੇ ਇਸੇ ਐਪ ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਵਿੱਚ ਚਲਾਓ।', categories: 'ਸ਼੍ਰੇਣੀਆਂ', artists: 'ਕਲਾਕਾਰ',
    searchTracks: 'ਟਰੈਕ ਦਾ ਨਾਂ ਖੋਜੋ', searchArtists: 'ਕਲਾਕਾਰ ਖੋਜੋ', tracks: 'ਟਰੈਕ', open: 'ਐਪ ਦੇ ਪਲੇਅਰ ਵਿੱਚ ਚੱਲਦਾ ਹੈ', back: 'ਪਿੱਛੇ',
    more: 'ਹੋਰ ਦਿਖਾਓ', loading: 'ਸੂਚੀ ਲੋਡ ਹੋ ਰਹੀ ਹੈ…', failed: 'ਸੂਚੀ ਲੋਡ ਨਹੀਂ ਹੋਈ।', retry: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', empty: 'ਸੂਚੀ ਵਿੱਚ ਹਾਲੇ ਕੋਈ ਟਰੈਕ ਨਹੀਂ।',
    noResults: 'ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ।', offline: 'ਲੱਗਦਾ ਹੈ ਇੰਟਰਨੈੱਟ ਬੰਦ ਹੈ। ਸੂਚੀ ਇੱਥੇ ਹੈ; ਟਰੈਕ ਚਲਾਉਣ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ।',
    off: 'SikhNet Play ਲਿੰਕ ਚਾਲੂ ਨਹੀਂ ਹਨ।', credit: 'SikhNet Play ਤੋਂ। ਆਡੀਓ ਉਸ ਦੇ ਮਾਲਕਾਂ ਦੀ ਹੈ ਅਤੇ ਐਪ ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਵਿੱਚ SikhNet ਤੋਂ ਚੱਲਦੀ ਹੈ।', read: 'ਸੂਚੀ ਪੜ੍ਹਨ ਦੀ ਤਾਰੀਖ਼',
  },
  hi: {
    intro: 'यहाँ ट्रैक खोजें और इसी ऐप के अपने प्लेयर में चलाएँ।', categories: 'श्रेणियाँ', artists: 'कलाकार',
    searchTracks: 'ट्रैक का नाम खोजें', searchArtists: 'कलाकार खोजें', tracks: 'ट्रैक', open: 'ऐप के प्लेयर में चलता है', back: 'वापस',
    more: 'और दिखाएँ', loading: 'सूची लोड हो रही है…', failed: 'सूची लोड नहीं हुई।', retry: 'फिर कोशिश करें', empty: 'सूची में अभी कोई ट्रैक नहीं है।',
    noResults: 'कुछ नहीं मिला।', offline: 'लगता है इंटरनेट बंद है। सूची यहाँ है; ट्रैक चलाने के लिए इंटरनेट चाहिए।',
    off: 'SikhNet Play लिंक चालू नहीं हैं।', credit: 'SikhNet Play से। ऑडियो उसके मालिकों का है और ऐप के अपने प्लेयर में SikhNet से चलता है।', read: 'सूची पढ़ने की तारीख',
  },
};
