// Pure helpers for the Library (SikhLive.com audio). No React, no native modules, so they run under plain Node tests.
// The app keeps text only (title, artist, album, links) and streams each https link. A track is stored on the phone
// only when the person taps "Save for offline".
import { isRemovedTrack } from '../../backend/removed.js';
import { filterRows } from '../../backend/searchkey.js';
import type { ListenItem } from '../listen/logic';

// Two headings of the Library have a place of their own (owner, 29 Dec 2026), so the Library does not list them again: kirtan is
// the Kirtan library, and the paths are the "Nitnem and Paths" tile beside Paath audio in More (src/more/sections.ts).
export const KIRTAN = 'Kirtan and Shabads';
export const NITNEM_PATHS = 'Nitnem and Paths';
export const MIN_SEARCH = 2;
export const PAGE_SIZE = 50; // the backend's maximum
export const DEFAULT_CREDIT = 'Source: SikhLive.com';
// The backend's artist id for tracks with no known artist (backend/artists.js). They are listed, never hidden.
export const UNKNOWN_ARTIST_ID = 'unknown-artist';
export const UNKNOWN_ARTIST = 'Unknown artist';

import { nameParts } from '../paath/parts.ts';

export type LibraryHeading = { name: string; count: number };
export type LibraryArtist = { id: string; name: string; gurmukhi: string; count: number; albums: number };
export type LibraryAlbum = { name: string; count: number };
export type LibraryTrack = {
  id: string; title: string; artist: string; artistId: string; album: string; heading: string;
  url: string; page: string; credit: string; license: string;
  // Who sang or read it ('' when not known), its optional Gurmukhi spelling, where the name came from, and whose bani
  // it is (single Shabads only, set by the app owner; '' otherwise).
  artistGurmukhi: string; artistSource: string; author: string;
  // Karaoke the server has for it (by the rules of /track/:id/lines and /words): kirtan line timing, word timing, none.
  karaoke: Karaoke;
  // false: found by name or attached by the owner, no word timings (the reader keeps auto-scroll). Absent: as before.
  timed?: boolean;
  // false: a part of the bani or a sung one (backend/baniaudio.js matchTitle): it plays, but the reader does not move the
  // text along by how far it has played. Absent: a whole reading.
  follow?: false;
};
export type Karaoke = '' | 'lines' | 'words';
export type TrackPage = { total: number; offset: number; tracks: LibraryTrack[] };

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim());
const num = (v: unknown) => (typeof v === 'number' && isFinite(v) && v >= 0 ? Math.floor(v) : 0);
const list = (v: unknown): any[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const obj = (v: unknown): any => (v && typeof v === 'object' ? v : {});
// Only https links are played or opened. The backend checks the host too; this is a second guard.
export const isHttps = (u: string) => /^https:\/\/\S+$/i.test(u);

// The backend's answers are checked here, so a bad or old response can never crash a screen.
export const parseHeadings = (raw: unknown): LibraryHeading[] =>
  list(obj(raw).headings).map((h) => ({ name: str(h.name), count: num(h.count) })).filter((h) => h.name && h.count);

export const parseArtists = (raw: unknown): LibraryArtist[] =>
  list(obj(raw).artists).map((a) => ({ id: str(a.id), name: str(a.name), gurmukhi: str(a.gurmukhi), count: num(a.count), albums: num(a.albums) }))
    .filter((a) => a.id && (a.name || a.id === UNKNOWN_ARTIST_ID));

export const parseAlbums = (raw: unknown): LibraryAlbum[] =>
  list(obj(raw).albums).map((a) => ({ name: str(a.name), count: num(a.count) })).filter((a) => a.count);

export function parseTrack(t: any): LibraryTrack | null {
  if (!t || typeof t !== 'object') return null;
  const url = str(t.url), title = str(t.title).replace(/^\((.+)\)$/, '$1'), id = str(t.id); // "(Anand sahib)" is Anand sahib
  if (!id || !title || !isHttps(url)) return null;
  const page = str(t.page);
  return {
    id, title, url, artist: str(t.artist), artistId: str(t.artistId), album: str(t.album), heading: str(t.heading),
    page: isHttps(page) ? page : '', credit: str(t.credit) || DEFAULT_CREDIT, license: str(t.license),
    artistGurmukhi: str(t.artist) ? str(t.artistGurmukhi) : '', artistSource: str(t.artistSource), author: str(t.author),
    karaoke: t.karaoke === 'lines' || t.karaoke === 'words' ? t.karaoke : '',
    ...(t.timed === false ? { timed: false } : {}),
    ...(t.follow === false ? { follow: false } : {}),
  };
}

export function parseTracks(raw: unknown): TrackPage {
  const r = obj(raw);
  return { total: num(r.total), offset: num(r.offset), tracks: list(r.tracks).map(parseTrack).filter((x): x is LibraryTrack => !!x) };
}

// /api/library/bani/:baniId/tracks: [{ id, title, artist, audioUrl, credit }], the tracks with word timings for one bani.
// server: the app's own address (API_URL). Our own recordings (backend/kirtanlocal.js) arrive with the address the PC had when it
// answered, which changes at every restart; they are played from the app's own address instead, which stays.
const OWN = /^https:\/\/[a-z0-9.-]+(?::\d{1,5})?(\/api\/kirtan-local\/[0-9a-f]{16})$/i;
export const steadyAddress = (u: string, server: string) => { const m = OWN.exec(u); return m && isHttps(server) ? server.replace(/\/+$/, '') + m[1] : u; };
export const parseBaniTracks = (raw: unknown, server = ''): LibraryTrack[] =>
  nameParts(list(raw).map((t) => parseTrack({ ...t, url: steadyAddress(str(t?.audioUrl), server) })).filter((x): x is LibraryTrack => !!x));

// /api/library/banis: the same tracks for every bani that has any, by BaniDB bani id (Paath audio).
export const parseLibraryBanis = (raw: unknown, server = ''): Record<number, LibraryTrack[]> =>
  Object.fromEntries(list(obj(raw).banis).map((b) => [num(b.baniId), parseBaniTracks(b.tracks, server)] as const).filter(([id, tracks]) => id && tracks.length));

// Adds a fetched page to what is shown. Pages can overlap if the library changed in between; ids stay unique.
export function appendPage(shown: LibraryTrack[], page: TrackPage): LibraryTrack[] {
  const have = new Set(shown.map((t) => t.id));
  return [...shown, ...page.tracks.filter((t) => !have.has(t.id))];
}
export const hasMore = (shown: number, total: number) => shown < total;

// Query string for /api/library/tracks. album '' is a real album name (tracks without an album), so it is sent.
export function tracksQuery(p: { heading?: string; artist?: string; album?: string | null; q?: string; offset?: number; limit?: number }) {
  const parts: string[] = [];
  const add = (k: string, v: string | number) => parts.push(`${k}=${encodeURIComponent(String(v))}`);
  if (p.heading) add('heading', p.heading);
  if (p.artist) add('artist', p.artist);
  if (p.album != null) add('album', p.album);
  if (p.q && p.q.trim()) add('q', p.q.trim());
  add('offset', p.offset ?? 0);
  add('limit', p.limit ?? PAGE_SIZE);
  return parts.join('&');
}

// Artists whose name (or Gurmukhi spelling, or "Unknown artist") holds every typed word, by its sound, in any of the three scripts (ਜਰਨੈਲ and जरनैल find "Kavishr Jarnail Singh Sabhrawa").
export const filterArtists = (artists: LibraryArtist[], query: string) => filterRows(artists, query, (a: LibraryArtist) => `${artistName(a.name)} ${a.gurmukhi}`);

// ---------- artist and author ----------
export const artistName = (name: string) => name || UNKNOWN_ARTIST;
// The line under a track's title: "Bhai Harjinder Singh Ji · ਭਾਈ ਹਰਜਿੰਦਰ ਸਿੰਘ ਜੀ", or "Unknown artist".
export const artistLine = (t: { artist: string; artistGurmukhi?: string }) => (t.artist ? [t.artist, t.artistGurmukhi].filter(Boolean).join(' · ') : UNKNOWN_ARTIST);
// For screen readers: "by Bhai Harjinder Singh Ji", or "artist not known".
// `tr` is useChrome()'s: the words around the name in the app language.
export const artistSpoken = (artist: string, tr?: (en: string, v?: Record<string, string>) => string) => (!tr ? (artist ? `by ${artist}` : 'artist not known') : artist ? tr('by {artist}', { artist }) : tr('artist not known'));
export const authorLine = (author: string) => (author ? `Bani: ${author}` : '');

// The player's item for a track. With a saved copy, the local file plays (works offline, uses no data).
export const toListenItem = (t: LibraryTrack, localUri?: string | null): ListenItem => ({
  key: `library:${t.id}`, id: t.id, kind: 'library', title: t.title, artist: t.artist, theme: t.album, note: '',
  url: localUri || t.url, license: t.license, page: t.page, credit: t.credit,
  ...(t.artistGurmukhi ? { artistGurmukhi: t.artistGurmukhi } : {}), ...(t.author ? { author: t.author } : {}),
});

// The Sing karaoke button on a Library track, and what it opens: only shown when the server has timings for it, and it
// says which kind, so line timing never reads as word-by-word karaoke.
export const KARAOKE_SCREEN = '/library/karaoke';
export const karaokeDetail = (k: Karaoke) => (k === 'lines' ? 'lines light up as they are sung' : k === 'words' ? 'words light up as they are read' : '');
export const albumLabel = (name: string) => name || 'Singles';
// The line under an album's title: who it is by, and how many tracks once they are counted. Either part can be missing
// (a page opened with no name must not start with a dash).
export const albumSubtitle = (name: string, count: number | null) =>
  [String(name || '').trim(), count === null ? '' : plural(count, 'track')].filter(Boolean).join(' - ');
// What a screen shows while it waits for something to load: a page with nothing to ask for (no artist in the address)
// is never "loading", or it would spin for ever.
export const loadingFor = (path: string | null, cached: boolean): 'loading' | 'ready' => (!path || cached ? 'ready' : 'loading');
// The credit line in the app language: "Source: SikhLive.com" is our own word and the name of the site; a credit the word table has is said whole.
export const creditIn = (credit: string, ct: (en: string, v?: Record<string, string>) => string) => (credit.startsWith('Source: ') ? ct('Source: {credit}', { credit: ct(credit.slice(8)) }) : credit && ct(credit));
export const plural = (n: number, one: string, many = one + 's') => `${n.toLocaleString()} ${n === 1 ? one : many}`;
export const artistDetail = (a: LibraryArtist) => `${plural(a.count, 'track')}${a.albums > 1 ? ` - ${plural(a.albums, 'album')}` : ''}`;

// ---------- saved for offline ----------
// file: the audio. words: its word timings (the JSON from /api/library/track/:id/words), '' when the track has none.
// lines: its kirtan line timings (the JSON from .../lines), '' when there are none. bani: the BaniDB bani those word timings follow, so the reader's audio bar can offer the track without internet.
export type SavedTrack = LibraryTrack & { file: string; savedAt: number; words: string; lines: string; bani: number | null; size: number };

const localUri = (v: unknown) => { const s = str(v); return /^file:\/\/\S+$/i.test(s) ? s : ''; };
const baniNum = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v > 0 && v < 10000 ? v : null);

// The list of saved tracks keeps file names only (critique M50): an iPhone gives the app a new folder path on every
// update, so a full path written before it points nowhere afterwards. `place` turns a name into today's full path. A
// list written before this rule holds full paths: their last part is the name, and the file has moved with the app.
const fileNameOf = (v: unknown) => { const n = str(v).split(/[?#]/)[0].split('/').pop() ?? ''; return /^[\w-]+(\.words|\.lines)?\.(mp3|json)$/.test(n) ? n : ''; };
export const packSavedTracks = (saved: SavedTrack[]) => JSON.stringify(saved.map((s) => ({ ...s, file: fileNameOf(s.file) || s.file, words: s.words ? fileNameOf(s.words) || s.words : '', lines: s.lines ? fileNameOf(s.lines) || s.lines : '' })));
export type Place = (name: string) => string;
const placed = (v: unknown, place?: Place) => { const n = place ? fileNameOf(v) : ''; return n ? place!(n) : v; };
export function parseSavedTracks(raw: string | null, place?: Place): SavedTrack[] {
  try {
    const v = raw ? JSON.parse(raw) : [];
    return list(v)
      .map((s): SavedTrack | null => {
        const t = parseTrack(s), file = localUri(placed(s.file, place)), words = localUri(placed(s.words, place)), lines = localUri(placed(s.lines, place));
        // A saved copy offers Sing karaoke only with timings that are kept beside it, so offline they are always there
        // (review finding 10, 2026-11-29).
        const karaoke: Karaoke = words ? 'words' : lines ? 'lines' : '';
        return t && file ? { ...t, karaoke, file, savedAt: num(s.savedAt), words, lines, bani: words ? baniNum(s.bani) : null, size: num(s.size) } : null;
      })
      // A copy saved before the owner removed the recording is dropped too, so it leaves no play button behind.
      .filter((x): x is SavedTrack => !!x && !isRemovedTrack(x.id));
  } catch {
    return [];
  }
}
// Newest first, one entry per track.
export function withSaved(saved: SavedTrack[], s: SavedTrack): SavedTrack[] {
  return [s, ...saved.filter((x) => x.id !== s.id)];
}
export const withoutSaved = (saved: SavedTrack[], id: string) => saved.filter((x) => x.id !== id);
// Local file names for a track: the id is 12 hex characters, so they are always safe names.
const safeId = (id: string) => id.replace(/[^0-9a-f]/gi, '');
export const savedFileName = (id: string) => `${safeId(id)}.mp3`;
export const savedWordsName = (id: string) => `${safeId(id)}.words.json`;
export const savedLinesName = (id: string) => `${safeId(id)}.lines.json`;
// The bani a timings file follows, from the alignment job's "[BaniDB bani N]" tag (shabads and untagged files: null).
export function baniTag(raw: unknown): number | null {
  const m = /\[BaniDB bani (\d{1,4})\]/i.exec(str(obj(raw).bani_or_shabad));
  return m ? baniNum(Number(m[1])) : null;
}
// Saved tracks with timings for one bani: the reader's audio bar uses them when the server can't be reached.
export const savedBaniTracks = (saved: SavedTrack[], baniId: number): LibraryTrack[] =>
  saved.filter((s) => s.words && s.bani === baniId);
// The tracks a bani page's audio bar has: the server's list, or without internet the copies saved for offline. One rule
// for the reader (ReaderAudio.tsx) and the "not added yet" note (src/paath/components.tsx), so they always agree.
export const readerBaniTracks = (load: string, online: LibraryTrack[], saved: SavedTrack[], baniId: number): LibraryTrack[] =>
  load === 'offline' && baniId > 0 ? savedBaniTracks(saved, baniId) : online;
// Every bani that has a copy saved for offline, with those copies (Paath audio without internet).
export function savedBanis(saved: SavedTrack[]): Record<number, LibraryTrack[]> {
  const out: Record<number, LibraryTrack[]> = {};
  for (const s of saved) if (s.words && s.bani) (out[s.bani] ??= []).push(s);
  return out;
}

// Download manager (feat_download_manager): sizes, the storage total and the Wi-Fi only rule. Pure, so it is tested
// without a phone. A size of 0 means "not known" (copies saved before sizes were kept).
export function formatBytes(n: number): string {
  if (!isFinite(n) || n <= 0) return '0 KB';
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  const mb = n / (1024 * 1024);
  return mb < 1024 ? `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB` : `${(mb / 1024).toFixed(1)} GB`;
}
export const totalBytes = (saved: { size: number }[]) => saved.reduce((sum, s) => sum + num(s.size), 0);
// Wi-Fi only: a download starts on Wi-Fi or a cable; on mobile data, or when the type is not known, it waits.
export const canDownload = (wifiOnly: boolean, network: 'wifi' | 'other' | 'unknown') => !wifiOnly || network === 'wifi';
export const parseWifiOnly = (raw: string | null) => raw === 'true';
// Downloads waiting for Wi-Fi, kept on the phone so they still start on Wi-Fi after the app was closed. At most
// WAIT_MAX tracks, each once, newest last; a damaged entry is dropped.
export const WAIT_MAX = 200;
export function parseWaiting(raw: string | null): LibraryTrack[] {
  try {
    const seen = new Set<string>();
    return list(raw ? JSON.parse(raw) : []).map(parseTrack).filter((t): t is LibraryTrack => !!t && !seen.has(t.id) && !!seen.add(t.id)).slice(-WAIT_MAX);
  } catch { return []; }
}
// What to start now: the waiting tracks that are not saved or busy, one at a time, oldest first.
export const nextWaiting = (waiting: LibraryTrack[], saved: { id: string }[], busy: Record<string, unknown>) =>
  waiting.find((t) => !busy[t.id] && !saved.some((s) => s.id === t.id)) ?? null;
