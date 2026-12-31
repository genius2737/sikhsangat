// Saved recordings: what is kept when a recording, a video or a station is saved, and how it plays again from Saved.
// The key is the recording's own address ("rec:https://...", "video:https://..."), so its row on any page and the player
// show the same heart, and one that lost its other details (an older phone, a copy put back) still plays. A Library
// track, a station and a Hukamnama keep the keys they always had. Our own files are kept without the server's address
// ("rec:/api/kirtan-local/..."), so they play from whatever server the app talks to.
// Pure (no React, no storage), tested in recordings.test.mjs.
import { embedFor, resolveMedia } from '../links/embed.ts';
import { siteName } from '../links/logic.ts';
import { plainName } from '../links/videoWords.ts';
import { KINDS as LISTEN_KINDS, type ListenItem, type ListenKind } from '../listen/logic.ts';
import { recordingsPage } from '../pageaudio/logic.ts';
import { LIMITS, cleanAddress, cleanPlay, kindOf, type Meta, type Play } from './logic.ts';

export type SavedItem = { key: string } & Meta;

const bare = (s: string) => s.replace(/\/+$/, '');
// An address of the app's own server without the server in front; '' for one that must not be kept (a sign-in in it, a file on this phone).
export function placeOf(url: string, server = ''): string {
  const u = String(url || '').trim(), own = bare(server);
  const at = own && u.startsWith(`${own}/`) ? u.slice(own.length) : u;
  // One of our own recordings, whatever address its row was saved with (as in src/officiallinks/logic.ts).
  const mine = /^https?:\/\/[^/]+(\/api\/kirtan-local\/[0-9a-f]{16})$/i.exec(at);
  return cleanAddress(mine ? mine[1] : at);
}
export const fullOf = (place: string, server = ''): string => (place.startsWith('/') ? (server ? bare(server) + place : '') : place);

// One address for one thing: youtu.be, watch and embed addresses of a video are the same video.
export function sameAddress(url: string): string {
  const page = recordingsPage(url);
  if (page) return page;
  const e = embedFor(url);
  if (!e || e.kind === 'map') return url;
  if (e.provider !== 'YouTube') return e.provider === 'Spotify' ? e.url.replace('/embed/', '/') : e.page || url;
  const u = new URL(e.url), of = ['list', 'channel'].find((k) => u.searchParams.get(k));
  return `${u.origin}${u.pathname}${of ? `?${of}=${u.searchParams.get(of)}` : ''}`;
}
const isVideo = (url: string) => { const r = resolveMedia(url); return r.kind === 'native-video' || (r.kind === 'official-embed' && r.media === 'video'); };
// A single recording's page on SikhNet Play; its other pages (an artist, an album) are lists of recordings.
export const isTrackPage = (url: string) => /^https:\/\/play\.sikhnet\.com\/track\//.test(recordingsPage(url));

// Two different numbers from the same letters (FNV-1a and a plain sum): for the few addresses too long to be a key.
function short(s: string): string {
  let a = 0x811c9dc5, b = 7;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = (Math.imul(b, 31) + c) | 0; }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
export function addressKey(kind: 'rec' | 'video', place: string): string {
  const key = `${kind}:${place}`;
  return key.length <= LIMITS.key ? key : `${kind}:#${short(place)}`;
}
const tooLong = (key: string) => /^(rec|video):#/.test(key);

// A row that is a link: a YouTube or SoundCloud recording, a SikhNet track, an artist's page. null when it cannot be kept.
export function saveLink(url: string, title: string, sub = '', opts: { video?: boolean; server?: string } = {}): SavedItem | null {
  const place = placeOf(url, opts.server), name = String(title || '').trim();
  if (!place || !name) return null;
  const at = sameAddress(place), key = addressKey(isVideo(at) || (opts.video && !embedFor(at)) ? 'video' : 'rec', at);
  const who = plainName(sub); // the channel's or the folder's name, never the word YouTube
  return { key, title: name, ...(who ? { sub: who } : {}), ...(tooLong(key) ? { play: { url: at } } : {}) };
}

// A recording of the app's own player. stationKey: the key a station's heart uses (src/radio/logic.ts stationFavKey).
export function saveListen(it: ListenItem, server = '', stationKey = ''): SavedItem | null {
  const title = String(it.title || '').trim();
  if (!title) return null;
  const sub = it.artist || '', named = { title, ...(sub ? { sub } : {}) };
  // The day's shabad and its katha: the page of that day, which plays them. Their audio address is the same every day.
  if (it.kind === 'hukamnama') { const d = /(\d{4}-\d{2}-\d{2})$/.exec(it.id); return d ? { key: `hukamnama:${d[1]}`, title } : null; }
  if (it.key.startsWith('private:')) return { key: `rec:${it.key}`, ...named, play: { kind: 'kirtan', key: it.key } };
  const place = placeOf(it.url, server);
  const play = (url: string): Play => cleanPlay({ url, key: it.key, id: it.id === it.url ? '' : it.id, kind: it.kind, page: it.page === it.url ? '' : it.page, home: it.home, credit: it.credit }) ?? {};
  if (it.kind === 'library') return { key: `track:${it.id}`, ...named, ...(place.startsWith('/') ? { play: play(place) } : {}) };
  if (it.kind === 'radio') return { key: stationKey || `radio:${it.id}`, title, ...(place ? { play: play(place) } : {}) };
  if (!place) return null;
  // A SikhNet recording is known by its page, which is all its row in a list has.
  const at = it.page && isTrackPage(it.page) ? recordingsPage(it.page) : sameAddress(place);
  return { key: addressKey(isVideo(at) ? 'video' : 'rec', at), ...named, play: play(place) };
}

// What pressing a saved row does.
//   audio   the app's player has all it needs
//   track   a Library track: the Library is asked for its address (own: our own copy to fall back on)
//   find    a SikhNet track saved from a list: its page is read for the recording
//   film    a video file: the video opens under the row
//   embed   YouTube, SoundCloud, Spotify, Apple Music: the provider's player at the foot of the page
//   page    a page of recordings, opened in the app
//   private the owner's private library, after the sign-in there
export type SavedPlay =
  | { how: 'audio'; item: ListenItem } | { how: 'track'; id: string; own?: ListenItem } | { how: 'find'; url: string }
  | { how: 'inline' | 'embed' | 'page'; url: string } | { how: 'private'; id: string };

export function playerItem(meta: Meta | undefined, place: string, server = ''): ListenItem | null {
  const p = meta?.play ?? {}, url = fullOf(p.url || place, server);
  if (!url) return null;
  const kind = (LISTEN_KINDS as readonly string[]).includes(p.kind ?? '') ? (p.kind as ListenKind) : 'kirtan';
  return {
    key: p.key || `link:${url}`, id: p.id || url, kind, title: meta?.title || siteName(url), artist: meta?.sub || '', theme: '', note: '', url, license: '',
    page: p.page || (place.startsWith('/') ? '' : place), credit: p.credit || '', ...(p.home ? { home: p.home } : {}),
  };
}
export function playOf(key: string, meta: Meta | undefined, server = ''): SavedPlay | null {
  const kind = kindOf(key), v = key.slice(key.indexOf(':') + 1);
  if (kind === 'track') { const own = meta?.play?.url ? playerItem(meta, '', server) : null; return v ? { how: 'track', id: v, ...(own ? { own } : {}) } : null; }
  if (kind !== 'rec' && kind !== 'video') return null;
  if (v.startsWith('private:')) return { how: 'private', id: v.slice(8) };
  const place = tooLong(key) ? meta?.play?.url ?? '' : cleanAddress(v);
  if (!place) return null;
  const r = resolveMedia(place);
  if (r.kind === 'native-video') return { how: 'inline', url: fullOf(place, server) };
  if (r.kind === 'official-embed') return { how: 'embed', url: place };
  if (meta?.play?.url || place.startsWith('/') || r.kind === 'native-audio') { const item = playerItem(meta, place, server); return item ? { how: 'audio', item } : null; }
  return { how: isTrackPage(place) ? 'find' : 'page', url: place };
}

// The headings of the Saved list, in order. Everything that is not heard or watched is under the last one.
export const PARTS = ['sankat', 'recordings', 'videos', 'radio', 'rest'] as const;
export type Part = (typeof PARTS)[number];
export const partOf = (key: string): Part => { const k = kindOf(key); return k === 'rec' || k === 'track' ? 'recordings' : k === 'video' ? 'videos' : k === 'radio' ? 'radio' : k === 'rakhya' ? 'sankat' : 'rest'; };
// Lists with nothing to hear or watch in them stay as they were, one list with no heading.
export function partsOf<T extends { key: string }>(list: T[]): { part: Part; list: T[] }[] {
  const out = PARTS.map((part) => ({ part, list: list.filter((x) => partOf(x.key) === part) })).filter((p) => p.list.length);
  return out.length === 1 && out[0].part === 'rest' ? [] : out;
}
