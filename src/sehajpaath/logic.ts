// Sehaj Paath - Giani Mehnga Singh (feat_sehaj): pure helpers for the entries in src/data/seed/sehaj_mehnga.json.
// The title shown is the Angs a recording reads ("Ang 1 to 13", M11); original_name is the source's own name for it, kept
// as it is and never shown as a title; file is the audio file's exact name in the owner's folder, which our server
// plays from (backend/sehaj.js, docs/SEHAJ-PAATH.md). No audio is in the app or in git.
// Plain TypeScript with no React Native imports, so `npm run test:sehaj-paath` can load it in Node.
import { resolveMedia } from '../links/embed.ts';
import type { ListenItem } from '../listen/logic.ts';
import { isAng } from '../sggs/ang.ts';

export const TITLE_WORDS = 'Sehaj Paath - {name}'; // drawn with ct and RECITER, so the name stays as the source gives it
export const TITLE = 'Sehaj Paath - Giani Mehnga Singh';
export const RECITER = 'Giani Mehnga Singh';
export const SOURCE_FOLDER = 'GurmatVeechar.com folder Gurbani_Ucharan/Bhai_Mehnga_Singh';
export const LICENCE = "Shared with the owner's confirmation; source GurmatVeechar.com"; // the folder itself shows with ?debug=1 only
// Which recordings light their words depends on the server's timing files, so the row says where to look.
export const TIMING = 'timing: shown in the player when verified';

export const TEXT = {
  checking: 'Looking for the recordings…',
  none: 'These recordings are not here yet. You can read every Ang in Guru Granth Sahib.',
  some: 'Only the recordings that are ready to play are shown.',
  failed: 'Could not find out which recordings are ready. Check your connection and try again.',
  retry: 'Try again',
  read: 'Read Guru Granth Sahib',
  intro: 'The whole of Sri Guru Granth Sahib Ji, Ang 1 to 1430, read by {name}. Play an entry, or tap its name to read its Angs.',
  introSome: 'Sri Guru Granth Sahib Ji, read by {name}. Play an entry, or tap its name to read its Angs.',
  off: 'Sehaj Paath is not switched on in this version of the app.',
} as const;

export type Track = { no: number; original_name: string; file: string; angFrom: number; angTo: number; duration: string; corrected?: string; timing: string };
// The length of what is played: with feat_sehaj_speed_fix on the server plays the corrected copy of a recording
// that ran too fast or too slow (six of them).
export const lengthOf = (t: Pick<Track, 'duration' | 'corrected'>, speedFix: boolean) => (speedFix && t.corrected) || t.duration;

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
    out.push({ no: Number(r.no), original_name: name, file, angFrom: r.angFrom, angTo: r.angTo, duration: String(r.duration || ''), ...(r.corrected ? { corrected: String(r.corrected) } : {}), timing: TIMING });
  }
  return out;
}

// The server's answer to "which recordings do you have" (GET /api/sehaj/tracks): their numbers, or null for a bad answer.
export function parseHave(raw: unknown): number[] | null {
  const have = raw && typeof raw === 'object' ? (raw as { have?: unknown }).have : null;
  return Array.isArray(have) ? [...new Set(have.filter((n): n is number => Number.isInteger(n) && n > 0))] : null;
}

// An older server has no such answer (404). Asking again cannot help and the connection is not at fault, so it counts as
// "none here yet", which offers the reading, and not as a failed ask. Null: a real failure.
export const haveFromError = (e: unknown): number[] | null => ((e as { status?: unknown } | null)?.status === 404 ? [] : null);

// Only the recordings the server has are ever shown: a row that cannot play is not a row (C3). Unknown is not "there".
export const onServer = (tracks: Track[], have: readonly number[] | null) => (have ? tracks.filter((t) => have.includes(t.no)) : []);

// Every recording that reads this Ang. A boundary Ang is in two: the one that ends on it comes first.
export const tracksForAng = (tracks: Track[], ang: number) => tracks.filter((t) => ang >= t.angFrom && ang <= t.angTo);

// The Angs of a recording that another recording also reads.
export function sharedAngs(tracks: Track[], t: Track): number[] {
  const ends = [t.angFrom, t.angTo].filter((a) => tracksForAng(tracks, a).length > 1);
  return [...new Set(ends)];
}

// Drawn with ct(...angWords(t)) on a screen; angLabel is the same in English, for the player and the lock screen.
export const angWords = (t: Pick<Track, 'angFrom' | 'angTo'>): [string, Record<string, number>] =>
  (t.angFrom === t.angTo ? ['Ang {n}', { n: t.angFrom }] : ['Ang {from} to {to}', { from: t.angFrom, to: t.angTo }]);
export const angLabel = (t: Pick<Track, 'angFrom' | 'angTo'>) => (t.angFrom === t.angTo ? `Ang ${t.angFrom}` : `Ang ${t.angFrom} to ${t.angTo}`);
export const angHref = (t: Track) => `/sggs?ang=${t.angFrom}` as const;

// The id the timing run knows a track by (scripts/timing/sehaj.py); its word timings are served under it.
export const wordsId = (t: Track) => `mehnga-${String(t.no).padStart(3, '0')}`;

export const audioUrl = (server: string, t: Track) => (server ? `${server}/api/sehaj/audio/${encodeURIComponent(t.file)}` : '');

// What our own player plays, or null when there is no server (or the address is not one the one resolver plays).
export function listenItem(server: string, t: Track): ListenItem | null {
  const url = audioUrl(server, t);
  if (!url || resolveMedia(url).kind !== 'native-audio') return null;
  const id = wordsId(t);
  return { key: `sehaj:${id}`, id, kind: 'sehaj', title: angLabel(t), artist: RECITER, theme: 'Sehaj Paath', note: '', url, license: LICENCE, credit: LICENCE };
}
