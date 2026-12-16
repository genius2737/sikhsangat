// Sehaj Paath - Giani Mehnga Singh (feat_sehaj): pure helpers for the entries in src/data/seed/sehaj_mehnga.json.
// original_name is the track's title; file is the audio file's exact name in the owner's folder, which our server
// plays from (backend/sehaj.js, docs/SEHAJ-PAATH.md). No audio is in the app or in git.
// Plain TypeScript with no React Native imports, so `npm run test:sehaj-paath` can load it in Node.
import { resolveMedia } from '../links/embed.ts';
import type { ListenItem } from '../listen/logic.ts';
import { isAng } from '../sggs/ang.ts';

export const TITLE = 'Sehaj Paath - Giani Mehnga Singh';
export const RECITER = 'Giani Mehnga Singh';
export const SOURCE_FOLDER = 'GurmatVeechar.com folder Gurbani_Ucharan/Bhai_Mehnga_Singh';
export const LICENCE = "Shared with the owner's confirmation; source GurmatVeechar.com"; // the folder itself shows with ?debug=1 only
// Which recordings light their words depends on the server's timing files, so the row says where to look.
export const TIMING = 'timing: shown in the player when verified';

export const TEXT = {
  play: 'Play',
  pause: 'Pause',
  noServer: 'Playing needs the app server',
  intro: 'The whole of Sri Guru Granth Sahib Ji, Ang 1 to 1430, read by Giani Mehnga Singh. Play an entry, or tap its name to read its Angs.',
  off: 'Sehaj Paath is not switched on in this version of the app.',
} as const;

export type Track = { no: number; original_name: string; file: string; angFrom: number; angTo: number; duration: string; timing: string };

// Rows without a title, a sound Ang range or a plain .mp3 file name are left out, as are repeats.
export function cleanTracks(raw: unknown): Track[] {
  const list = raw && typeof raw === 'object' ? (raw as { tracks?: unknown }).tracks : null;
  const out: Track[] = [];
  const seen = new Set<string>();
  for (const x of Array.isArray(list) ? list : []) {
    const r = (x || {}) as Partial<Track>;
    const name = String(r.original_name || ''), file = String(r.file || '');
    if (!name || seen.has(name) || !isAng(r.angFrom) || !isAng(r.angTo) || r.angTo < r.angFrom || !/^[^/\\]+\.mp3$/.test(file)) continue;
    seen.add(name);
    out.push({ no: Number(r.no), original_name: name, file, angFrom: r.angFrom, angTo: r.angTo, duration: String(r.duration || ''), timing: TIMING });
  }
  return out;
}

// Every recording that reads this Ang. A boundary Ang is in two: the one that ends on it comes first.
export const tracksForAng = (tracks: Track[], ang: number) => tracks.filter((t) => ang >= t.angFrom && ang <= t.angTo);

// The Angs of a recording that another recording also reads.
export function sharedAngs(tracks: Track[], t: Track): number[] {
  const ends = [t.angFrom, t.angTo].filter((a) => tracksForAng(tracks, a).length > 1);
  return [...new Set(ends)];
}

export const angLabel = (t: Track) => `Ang ${t.angFrom} to ${t.angTo}`;
export const angHref = (t: Track) => `/sggs?ang=${t.angFrom}` as const;

// The id the timing run knows a track by (scripts/timing/sehaj.py); its word timings are served under it.
export const wordsId = (t: Track) => `mehnga-${String(t.no).padStart(3, '0')}`;

export const audioUrl = (server: string, t: Track) => (server ? `${server}/api/sehaj/audio/${encodeURIComponent(t.file)}` : '');

// What our own player plays, or null when there is no server (or the address is not one the one resolver plays).
export function listenItem(server: string, t: Track): ListenItem | null {
  const url = audioUrl(server, t);
  if (!url || resolveMedia(url).kind !== 'native-audio') return null;
  const id = wordsId(t);
  return { key: `sehaj:${id}`, id, kind: 'sehaj', title: t.original_name, artist: RECITER, theme: angLabel(t), note: '', url, license: LICENCE, credit: LICENCE };
}
