// Official embedded players for outside links (owner request, 30 Nov 2026: nothing may send the person out of the app;
// tightened by owner request v5, 2 Dec 2026). The rules live in ONE place, backend/mediaresolve.js, shared with the
// website, the TV page and the dashboard. This file gives the app its types and the player sizes.
// Allowed official players (nothing else): youtube-nocookie.com/embed, w.soundcloud.com/player, open.spotify.com/embed,
// embed.music.apple.com. Any other address that is not an audio or video file is blocked. OpenStreetMap's map (a map,
// not media) is the only other frame. Plain TypeScript (no React Native imports) so tests can load it in Node.
import * as R from '../../backend/mediaresolve.js';
import type { EmbedHit, MapHit, Resolved, ResolveOpts } from '../../backend/mediaresolve.js';
import { FRAME_PAGE_SOURCES } from './webFrame.ts';

export type { Resolved, ResolveOpts, MediaKind } from '../../backend/mediaresolve.js';
export type Embed = EmbedHit | MapHit;

export const { YOUTUBE_CHANNELS, EMBED_ALLOWLIST, EMBED_ORIGINS, FRAME_SANDBOX, FRAME_REFERRER, CSP_FRAME_SRC, CSP_MEDIA_SRC, REASON } = R;
// The website's Content-Security-Policy (csp.web.ts). Media is https only, except from the app's own server when that is
// plain http (the preview on this PC): without it the server's own recordings could not play there.
// Frames: the official players and the map (CSP_FRAME_SRC), then the pages of the sites whose own headers allow being
// shown inside another site (src/links/webFrame.ts, owner 24 Dec 2026). No other site can be framed. Google's own map
// (the Gurdwara map screen, owner 25 Dec 2026) by its two exact addresses, nothing else of Google's.
export function webCsp(apiUrl: string): string {
  const own = /^http:\/\/[a-z0-9.-]+(:\d+)?\/?$/i.test(apiUrl) ? ` ${apiUrl.replace(/\/$/, '')}` : '';
  const pages = FRAME_PAGE_SOURCES.length ? ` ${FRAME_PAGE_SOURCES.join(' ')}` : '';
  return `${CSP_FRAME_SRC} ${R.GOOGLE_MAP_SRC}${pages}; ${CSP_MEDIA_SRC}${own}`;
}

export const youtubeLive = R.youtubeLive;
export const youtubeUploads = R.youtubeUploads;
export const mapEmbed = R.mapEmbed;
export const mapPage = R.mapPage;
export const isAllowedEmbed = R.isAllowedEmbed;
export const isMapEmbed = R.isMapEmbed;
export const GOOGLE_MAP_SRC = R.GOOGLE_MAP_SRC;
export const googleMap = R.googleMap;
export const isGoogleMapEmbed = R.isGoogleMapEmbed;
export const googleMapMayLoad = R.googleMapMayLoad;
export const embedMayLoad = R.embedMayLoad;
export const playsOn = R.playsOn;
export const { isYoutubeEmbed, playNow, YT_LISTEN, youtubeCannotPlay } = R;

// Every media address goes through this: native-audio, native-video, official-embed or blocked.
export function resolveMedia(url: string, opts: ResolveOpts = {}): Resolved {
  return R.resolveMedia(url, opts);
}

// The official player (or the map) for a link, or null when there is none: then a media link is blocked and a reading
// page (news, history) goes to the in-app page viewer.
export function embedFor(url: string, opts: { live?: boolean } = {}): Embed | null {
  const hit = R.officialEmbed(url, opts);
  if (hit && hit.url) return hit as EmbedHit;
  return R.mapFor(url);
}

// How tall the player is: video 16:9 of the width (at most 720, never under YouTube's own least height of 200), audio and maps a fixed height.
export function embedHeight(e: Embed, width: number): number {
  if (e.kind === 'video') return Math.min(720, Math.max(200, Math.round(width * 9 / 16)));
  if (e.kind === 'map') return 360;
  if (e.provider === 'Spotify') return 352;
  return e.provider === 'Apple Music' ? 450 : 400;
}

// The player's size where it has `room` height left (0: not measured yet). A video keeps its shape and gets smaller, so its
// own play and time bar, at its bottom edge, are never cut off; it never gets lower than 200, where the page scrolls instead.
export function embedFit(e: Embed, width: number, room: number): { width: number; height: number } {
  const height = embedHeight(e, width);
  if (e.kind === 'video' && height === 720 && (!room || room >= 720)) return { width: Math.min(width, 1280), height };
  if (e.kind !== 'video' || !room || height <= room) return { width, height };
  const h = Math.min(height, Math.max(200, Math.floor(room)));
  return { width: Math.min(width, Math.round(h * 16 / 9)), height: h };
}
