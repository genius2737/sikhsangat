// Sehaj Paath - Giani Mehnga Singh (feat_sehaj): pure helpers for the entries in src/data/seed/sehaj_mehnga.json.
// original_name is the SikhNet track name, kept exactly. We hold no audio file: SikhNet's track pages offer no download
// (docs/SEHAJ-PAATH.md), so each entry is a link row decided by the one media resolver (backend/mediaresolve.js).
// Plain TypeScript with no React Native imports, so `npm run test:sehaj-paath` can load it in Node.
import { resolveMedia } from '../links/embed.ts';
import { isAng } from '../sggs/ang.ts';

export const TITLE = 'Sehaj Paath - Giani Mehnga Singh';
export const LICENCE = "Shared with the owner's confirmation; source SikhNet";
export const TIMING = 'timing: not aligned yet';

export const TEXT = {
  opens: 'Read the page here',
  plays: 'Plays here',
  cannot: 'Cannot play inside',
  intro: 'The whole of Sri Guru Granth Sahib Ji, Ang 1 to 1430, read by Giani Mehnga Singh and listed as on SikhNet. Tap an entry to read its Angs. The audio is on SikhNet: it cannot play inside the app.',
  off: 'Sehaj Paath is not switched on in this version of the app.',
} as const;

export type Track = { no: number; original_name: string; angFrom: number; angTo: number; duration: string; page: string; timing: string };

// Rows without a name, a sound Ang range or an https page are left out, as are repeats.
export function cleanTracks(raw: unknown): Track[] {
  const list = raw && typeof raw === 'object' ? (raw as { tracks?: unknown }).tracks : null;
  const out: Track[] = [];
  const seen = new Set<string>();
  for (const x of Array.isArray(list) ? list : []) {
    const r = (x || {}) as Partial<Track>;
    const name = String(r.original_name || '');
    if (!name || seen.has(name) || !isAng(r.angFrom) || !isAng(r.angTo) || r.angTo < r.angFrom || !/^https:\/\/\S+$/.test(String(r.page || ''))) continue;
    seen.add(name);
    out.push({ no: Number(r.no), original_name: name, angFrom: r.angFrom, angTo: r.angTo, duration: String(r.duration || ''), page: String(r.page), timing: TIMING });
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

// An allowed official player plays inside the app; any other page is read inside it and never called Play.
export const actionOf = (t: Track): 'embed' | 'open' => (resolveMedia(t.page).kind === 'official-embed' ? 'embed' : 'open');
export const buttonText = (t: Track) => (actionOf(t) === 'embed' ? TEXT.plays : TEXT.opens);
