// Types for backend/mediaresolve.js, the one media resolver the app, the website, the TV page and the dashboard share.
export type MediaKind = 'native-audio' | 'native-video' | 'official-embed' | 'blocked';
export type Provider = 'YouTube' | 'SoundCloud' | 'Apple Music' | 'Spotify';
export type Resolved = {
  kind: MediaKind;
  // What our player or frame loads ('' when blocked).
  url: string;
  provider: string;
  // The address as given (for the credit line; never opened outside the app).
  page: string;
  https: boolean;
  // Why it is blocked, or a note (a plain http stream).
  reason: string;
  media?: 'video' | 'audio';
  alt?: { label: string; url: string };
};
export type ResolveOpts = { stream?: boolean | 'any'; video?: boolean; live?: boolean };
export type EmbedHit = { url: string; provider: Provider; kind: 'video' | 'audio'; page: string; alt?: { label: string; url: string } };
export type MapHit = { url: string; provider: 'OpenStreetMap'; kind: 'map'; page: string; alt?: undefined };

export const EMBED_ALLOWLIST: { origin: string; path: string; provider: Provider }[];
export const EMBED_ORIGINS: string[];
export const MAP_ORIGIN: string;
export const REASON: Record<string, string>;
export const YOUTUBE_CHANNELS: Record<string, string>;
export const FRAME_SANDBOX: string;
export const FRAME_REFERRER: string;
export const CSP_FRAME_SRC: string;
export const CSP_MEDIA_SRC: string;

export function resolveMedia(url: string, opts?: ResolveOpts): Resolved;
export function officialEmbed(url: string, opts?: { live?: boolean }): EmbedHit | { reason: string; url?: undefined } | null;
export function isAllowedEmbed(url: string): boolean;
export function isMapEmbed(url: string): boolean;
export function playsOn(result: Resolved, where: 'web-https' | 'web-http' | 'phone' | 'tv', cleartextHosts?: string[]): boolean;
export function embedMayLoad(playerUrl: string, url: string, isTopFrame?: boolean): boolean;
export function mapEmbed(lat: number, lon: number, d?: number): string;
export function mapPage(lat: number, lon: number): string;
export function mapFor(url: string): MapHit | null;
export function youtubeLive(channelId: string): string;
export function youtubeUploads(channelId: string): string;
export function youtubeVideo(id: string): string;
export function isYoutubeEmbed(url: string): boolean;
export function playNow(url: string): string;
export const YT_LISTEN: string[];
export function youtubeCannotPlay(data: unknown): boolean;
// Google's own map frame (feat_gurdwara_google_map): '' when a point or a name is missing.
type MapPoint = { lat: number; lon: number };
export const GOOGLE_MAP_SRC: string;
export const googleMap: {
  place(p: MapPoint, name?: string): string; near(place: string): string; area(p: MapPoint): string;
  route(from: string | MapPoint, to: MapPoint, by?: 'd' | 'w' | 'r'): string;
};
export function isGoogleMapEmbed(url: string): boolean;
export function googleMapMayLoad(url: string): boolean;
