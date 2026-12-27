// The one rule for "is there a recording of what is on this page": for a bani, a pothi shabad, an entry of a gutka, an Ang or
// a page of a Granth, every recording the server already lists and may show, and nothing else.
//   1. the Library's recordings of the bani (the server's list: approved, licensed, not hidden), with words where timed;
//   2. the Sehaj Paath recordings that read the page's own Angs (only those our server has);
//   3. official pages that open inside the app: Paath audio rows the owner approved, and our Paath list (./links.ts);
//   4. Vaaran and Granth audio: recordings of a Vaar, a page of Dasam Bani or a work of Bhai Nand Lal Ji, approved too (./granth.ts).
// 1 and 2 play in the reader's own player; 3 and 4 are links. Nothing is attached by a guess: a text with none says so.
// Pure functions, no React: run by src/readaudio/logic.test.mjs.
import type { ListenItem } from '../listen/logic.ts';
import type { LibraryTrack } from '../library/logic.ts';
import type { WordTimings } from '../library/wordsync.ts';
import { RECITER, listenItem, tracksForAng, wordsId, angLabel, type Track } from '../sehajpaath/logic.ts';
export { gutkaIds, gutkaParam } from './gutka.ts';
import { ANG_AUDIO, BANI_LINKS, DASAM_AUDIO } from './links.ts';

// What is being read. `granth` is BaniDB's source letter (G Sri Guru Granth Sahib, D Dasam, B and S Bhai Gurdas Ji, N Bhai
// Nand Lal Ji, R Rehatname); null: mixed or not known, so nothing is said by page. `ang` is one page of it;
// `shabad` BaniDB's number of the text on the page, for N and R, which have no pages.
// `quiet`: only the player; the screen has audio of its own to speak of. `part`: the page shows only a part of the bani (the
// month's pauri on Sangrand), so how far a recording of the whole bani has played says nothing about the place in the text.
export type Place = { baniId?: number | null; granth?: string | null; ang?: number | null; shabad?: number | null; quiet?: boolean; part?: boolean };
// The text keeps up with a recording without word timings by its length: only when both are the whole bani.
export const followsByLength = (t: Pick<LibraryTrack, 'timed' | 'follow'> | null, place: Place) => !!t && t.timed === false && t.follow !== false && !place.part;
export type Span = [number, number];

// The Angs of a text of Sri Guru Granth Sahib that reads on without a gap (a bani, a shabad, an Ang). A text gathered from
// many places (Rehras, Dukh Bhanjani) has none: a recording of the Granth in order is not a recording of it.
export function angSpan(verses: readonly { ang?: number | null }[] | null | undefined, granth: string | null | undefined): Span | null {
  if (granth !== 'G' || !verses?.length) return null;
  let first = 0, last = 0;
  for (const v of verses) {
    const a = v.ang;
    if (a == null) continue;
    if (!Number.isInteger(a) || a < 1 || a > 1430) return null;
    if (!first) { first = last = a; continue; }
    if (a < last || a > last + 1) return null;
    last = a;
  }
  return first ? [first, last] : null;
}

// The Sehaj Paath recordings that read any of these Angs, the one the text begins in first.
export const sehajFor = (tracks: Track[], span: Span | null): Track[] => {
  if (!span) return [];
  const out: Track[] = [];
  for (let a = span[0]; a <= span[1]; a++) for (const t of tracksForAng(tracks, a)) if (!out.includes(t)) out.push(t);
  return out;
};

// A recording as the reader's player takes it: a Library track, or a Sehaj Paath one with what the player plays.
export type ReaderTrack = LibraryTrack & { sehaj?: Track; item?: ListenItem };
export const trackKey = (t: ReaderTrack) => t.item?.key ?? `library:${t.id}`;
export function sehajTrack(server: string, t: Track): ReaderTrack | null {
  const item = listenItem(server, t);
  if (!item) return null;
  return {
    id: wordsId(t), title: angLabel(t), artist: RECITER, artistId: '', album: 'Sehaj Paath', heading: '', url: item.url, page: '', credit: item.credit ?? '', license: item.license ?? '',
    artistGurmukhi: '', artistSource: '', author: '', karaoke: '', timed: false, follow: false, sehaj: t, item,
  };
}

// The timings of only the Angs on the page: a Sehaj Paath recording reads several, and the page's lines are found among its
// own Ang's lines. null when none of them is in it.
export function timingsOf(tm: WordTimings, span: Span): WordTimings | null {
  const lines = tm.lines.filter((l) => l.ang != null && l.ang >= span[0] && l.ang <= span[1]);
  const starts: number[] = [], at: [number, number][] = [];
  lines.forEach((l, i) => l.words.forEach((w, k) => { if (w.sung) { starts.push(w.start); at.push([i, k]); } }));
  return starts.length ? { ...tm, lines, starts, at } : null;
}
// Where these verses begin and end in it, by the lines that were matched to them; null when none was.
export function pageTimes(tm: WordTimings, verseOf: readonly number[]): Span | null {
  const mine = tm.lines.filter((_, j) => verseOf[j] >= 0);
  return mine.length ? [mine[0].start, mine[mine.length - 1].end] : null;
}
// Whether the recording is at this page now (half a second before its first word to two after its last).
export const onPage = (at: Span, t: number) => t >= at[0] - 0.5 && t <= at[1] + 2;

// The official pages of our Paath list for this place. `whole`: they are recordings of whole Dasam banis, not of this page.
export function linksFor(p: Place): { ids: string[]; whole: boolean } {
  if (p.baniId && BANI_LINKS[p.baniId]) return { ids: BANI_LINKS[p.baniId], whole: false };
  if (p.granth === 'D') return { ids: DASAM_AUDIO, whole: true };
  const ang = p.granth === 'G' && !p.baniId ? p.ang : null;
  if (!ang) return { ids: [], whole: false };
  const hit = ANG_AUDIO.filter((r) => ang >= r.first && ang <= r.last);
  return { ids: [...new Set(hit.flatMap((r) => (r.bani ? BANI_LINKS[r.bani] : r.ids) ?? []))], whole: false };
}

// ---------- playing on inside a gutka ----------
// What plays, bani after bani: the recording chosen here, then for each other bani of the gutka one by the same reciter if
// there is one, else its first whole reading, else its first. A bani with no recording is passed over.
export function gutkaQueue(ids: readonly number[], byBani: Record<number, LibraryTrack[]>, here: number, chosen: LibraryTrack): { baniId: number; track: LibraryTrack }[] {
  const who = (t: LibraryTrack) => t.artist.trim().toLowerCase();
  const out: { baniId: number; track: LibraryTrack }[] = [];
  for (const id of ids.includes(here) ? ids : [here, ...ids]) {
    const list = byBani[id] ?? [];
    const track = id === here ? chosen : list.find((t) => t.follow !== false && who(t) && who(t) === who(chosen)) ?? list.find((t) => t.follow !== false) ?? list[0];
    if (track && !out.some((x) => x.track.id === track.id)) out.push({ baniId: id, track });
  }
  return out;
}
// Which bani of the gutka a recording in the player belongs to (null: none of them), and the next one that has a recording.
export const baniOfTrack = (ids: readonly number[], byBani: Record<number, LibraryTrack[]>, key: string): number | null =>
  ids.find((id) => byBani[id]?.some((t) => `library:${t.id}` === key)) ?? null;
export const nextWithAudio = (ids: readonly number[], byBani: Record<number, LibraryTrack[]>, here: number): number | null =>
  ids.slice(ids.indexOf(here) + 1).find((id) => byBani[id]?.length) ?? null;
