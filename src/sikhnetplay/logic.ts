// SikhNet Play (feat_sikhnet_links, always on since 19 Dec 2026): the list of SikhNet's track pages. A row opens the
// track as our Recordings screen, where it plays in the app's own player (src/pageaudio); nothing is saved or stored. Data: src/data/seed/sikhnet_play_links.json,
// made by scripts/sikhnet-play-links/build-seed.mjs. Plain TypeScript, so logic.test.mjs can load it in Node.
// Punjabi and Hindi words below are new: they need a native reader's check.
import type { Lang } from '../kirtanlibrary/logic';
import { filterRows } from '../../backend/searchkey.js';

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
  // The artist is searched too (critique M21): every word is in the title or the artist's name, or the whole of what was
  // typed is an artist's name by its sound ("harjindar", ਹਰਜਿੰਦਰ).
  const named = words.length ? new Set(artistsBySound(c, query || '')) : null;
  const names = words.length ? c.artists.map(fold) : [];
  return c.tracks.filter((t) => (category == null || t[4].includes(category)) && (artist == null || t[1] === artist)
    && (!words.length || named!.has(t[1]) || (() => { const title = fold(t[0]), who = names[t[1]] || ''; return words.every((w) => title.includes(w) || who.includes(w)); })()));
}
const artistsBySound = (c: Catalogue, query: string) => filterRows(c.artists.map((name, i) => ({ name, i })).filter((x) => x.name), query, (x) => x.name).map((x) => x.i);

// SikhNet's own menu, which its site lists among the categories: not folders of recordings (critique M20).
const MENU_LEFTOVERS = [/^your \d{4} replay$/i, /^surprise me\b/i, /^mainstream$/i];
export const isMenuLeftover = (name: string) => MENU_LEFTOVERS.some((re) => re.test(name.trim()));

// Categories or artists that have tracks, with how many: [number, name, count].
export type Group = [number, string, number];
export function groups(c: Catalogue, by: 'category' | 'artist', query = ''): Group[] {
  const names = by === 'category' ? c.categories : c.artists;
  const count = new Array<number>(names.length).fill(0);
  for (const t of c.tracks) for (const i of by === 'category' ? t[4] : [t[1]]) count[i]++;
  const q = fold(query.trim());
  const list = names.map((n, i): Group => [i, n, count[i]]).filter(([, n, k]) => k > 0 && n && fold(n).includes(q) && !(by === 'category' && isMenuLeftover(n)));
  return by === 'artist' ? list.sort((a, b) => a[1].localeCompare(b[1])) : list;
}

export const CREDIT = 'From SikhNet Play. Audio belongs to its owners and streams from SikhNet in the app’s own player.';
export const TITLE = 'SikhNet Play';

export const LABELS: Record<Lang, {
  intro: string; categories: string; artists: string; searchTracks: string; searchArtists: string; tracks: string; open: string;
  back: string; more: string; loading: string; failed: string; retry: string; empty: string; noResults: string; offline: string;
  off: string; credit: string;
}> = {
  en: {
    intro: 'Find a track here and play it in this app’s own player.', categories: 'Categories', artists: 'Artists',
    searchTracks: 'Search tracks or artists', searchArtists: 'Search artists', tracks: 'Tracks', open: 'Plays in the app’s player', back: 'Back',
    more: 'Show more', loading: 'Loading the list…', failed: 'The list did not load.', retry: 'Try again', empty: 'There are no tracks in the list yet.',
    noResults: 'Nothing matches.', offline: 'You seem to be offline. The list is here; playing a track needs the internet.',
    off: 'SikhNet Play is not switched on.', credit: CREDIT,
  },
  pa: {
    intro: 'ਇੱਥੇ ਟਰੈਕ ਲੱਭੋ ਅਤੇ ਇਸੇ ਐਪ ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਵਿੱਚ ਚਲਾਓ।', categories: 'ਸ਼੍ਰੇਣੀਆਂ', artists: 'ਕਲਾਕਾਰ',
    searchTracks: 'ਟਰੈਕ ਜਾਂ ਕਲਾਕਾਰ ਖੋਜੋ', searchArtists: 'ਕਲਾਕਾਰ ਖੋਜੋ', tracks: 'ਟਰੈਕ', open: 'ਐਪ ਦੇ ਪਲੇਅਰ ਵਿੱਚ ਚੱਲਦਾ ਹੈ', back: 'ਪਿੱਛੇ',
    more: 'ਹੋਰ ਦਿਖਾਓ', loading: 'ਸੂਚੀ ਲੋਡ ਹੋ ਰਹੀ ਹੈ…', failed: 'ਸੂਚੀ ਲੋਡ ਨਹੀਂ ਹੋਈ।', retry: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', empty: 'ਸੂਚੀ ਵਿੱਚ ਹਾਲੇ ਕੋਈ ਟਰੈਕ ਨਹੀਂ।',
    noResults: 'ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ।', offline: 'ਲੱਗਦਾ ਹੈ ਇੰਟਰਨੈੱਟ ਬੰਦ ਹੈ। ਸੂਚੀ ਇੱਥੇ ਹੈ; ਟਰੈਕ ਚਲਾਉਣ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ।',
    off: 'SikhNet Play ਲਿੰਕ ਚਾਲੂ ਨਹੀਂ ਹਨ।', credit: 'SikhNet Play ਤੋਂ। ਆਡੀਓ ਉਸ ਦੇ ਮਾਲਕਾਂ ਦੀ ਹੈ ਅਤੇ ਐਪ ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਵਿੱਚ SikhNet ਤੋਂ ਚੱਲਦੀ ਹੈ।',
  },
  hi: {
    intro: 'यहाँ ट्रैक खोजें और इसी ऐप के अपने प्लेयर में चलाएँ।', categories: 'श्रेणियाँ', artists: 'कलाकार',
    searchTracks: 'ट्रैक या कलाकार खोजें', searchArtists: 'कलाकार खोजें', tracks: 'ट्रैक', open: 'ऐप के प्लेयर में चलता है', back: 'वापस',
    more: 'और दिखाएँ', loading: 'सूची लोड हो रही है…', failed: 'सूची लोड नहीं हुई।', retry: 'फिर कोशिश करें', empty: 'सूची में अभी कोई ट्रैक नहीं है।',
    noResults: 'कुछ नहीं मिला।', offline: 'लगता है इंटरनेट बंद है। सूची यहाँ है; ट्रैक चलाने के लिए इंटरनेट चाहिए।',
    off: 'SikhNet Play लिंक चालू नहीं हैं।', credit: 'SikhNet Play से। ऑडियो उसके मालिकों का है और ऐप के अपने प्लेयर में SikhNet से चलता है।',
  },
};
