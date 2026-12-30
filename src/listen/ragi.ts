// Next Ragi / Previous Ragi and the ragi picker in the player. Pure (no React, no native modules), so it runs under
// plain Node tests (src/listen/ragi.test.mjs).
//
// A ragi (or jatha, reader, speaker) is a Library artist. The list is every named artist in the playing track's Library
// heading (GET /api/library/artists?heading=), not only the page loaded on screen. Unknown artist is left out: it is
// not one ragi. Track skipping (Previous / Next Shabad) and seeking (Back / Forward) are separate controls.
//   Next Ragi:     the next ragi in the list's order, wrapping round; with Shuffle on, a random different ragi
//                  (not one of the last few heard, while others are left).
//   Previous Ragi: back through the ragis heard; with none heard before, the list's previous one (wrapping), and
//                  with Shuffle on, nothing. Going back from the list (not the history) leaves only that ragi in the
//                  history (prevFromList), so pressing it again keeps walking back through the list: c, b, a.
// Starting a ragi plays that ragi's recordings in this heading as the queue: from the first, or (Shuffle) a random one.
// Chosen from a ragi's own page, the page follows (ragiAddress) and the queue is exactly what it then lists.
// A dead link is skipped by the player's own bounded rule (at most MAX_SKIPS in a row, src/listen/queue.ts).
//
// Spelling variants: the backend groups tracks by the exact (tidied) artist name. Names are merged here only when
// certain: the same letters after case, spaces and punctuation (sameName). Possible variants (honorifics, a letter or
// two apart) are never merged; doubtfulPairs lists them for the owner (scripts/ragis/variants.mjs).
import type { Collection } from './queue';

// ids: every artist id merged into this ragi (the first is id), so a track under any of them is found, and all their
// recordings are fetched.
export type Ragi = { id: string; name: string; count: number; ids?: string[] };
export const isRagi = (r: Ragi, id: string | null) => !!id && (r.id === id || !!r.ids?.includes(id));

export const normName = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export const sameName = (a: string, b: string) => !!normName(a) && normName(a) === normName(b);
const HONORIFICS = /\b(bhai|sahib|saheb|ji|giani|gyani|dr|prof|sant|baba|bibi|ragi|jatha|and|party|wale|wala|vale|veerji|veer)\b/g;
export const looseName = (s: string) => normName(s).replace(HONORIFICS, ' ').replace(/\s+/g, '');

// The artists answer: named artists only, one row per certain name (every id kept, counts added), in its order.
export function ragiList(raw: unknown): Ragi[] {
  const rows = raw && typeof raw === 'object' && Array.isArray((raw as any).artists) ? (raw as any).artists : [];
  const out: Ragi[] = [];
  for (const a of rows) {
    if (!a || typeof a.id !== 'string' || typeof a.name !== 'string' || !a.name.trim() || !a.id) continue;
    const count = typeof a.count === 'number' && a.count > 0 ? Math.floor(a.count) : 0;
    if (!count) continue;
    const same = out.find((r) => sameName(r.name, a.name));
    if (same) { same.count += count; same.ids = [...(same.ids ?? [same.id]), a.id]; } else out.push({ id: a.id, name: a.name.trim(), count });
  }
  return out;
}

// What the buttons can do now. A reason is given whenever they are off, so a missing button is never a mystery.
export function ragiState(list: Ragi[], word = 'ragi'): { on: boolean; reason: string } {
  if (list.length < 2) return { on: false, reason: list.length ? `Only one ${word} in this collection, so there is no other to move to.` : `No ${word} list for this recording.` };
  return { on: true, reason: '' };
}

// Next (dir 1) or Previous (dir -1) ragi. history: ragi ids heard, oldest first, the current one last.
export function ragiStep(list: Ragi[], currentId: string | null, dir: 1 | -1, opts: { shuffle?: boolean; history?: string[]; rand?: () => number } = {}): Ragi | null {
  if (list.length < 2) return null;
  const i = currentId ? list.findIndex((r) => isRagi(r, currentId)) : -1;
  const cur = i >= 0 ? list[i] : null;
  const r = Math.min(0.999999, Math.max(0, (opts.rand ?? Math.random)()));
  if (dir === -1) {
    const h = opts.history ?? [];
    for (let k = h.length - 1; k >= 0; k--) {
      const hit = list.find((x) => isRagi(x, h[k]));
      if (hit && hit !== cur) return hit;
    }
    if (opts.shuffle) return null;
    return list[i < 0 ? list.length - 1 : (i - 1 + list.length) % list.length];
  }
  if (opts.shuffle) {
    const others = list.filter((x) => x !== cur);
    const n = Math.min(5, others.length - 1);
    const recent = (opts.history ?? []).filter((k) => !(cur && isRagi(cur, k))).slice(-n);
    const pool = others.filter((x) => !recent.some((k) => isRagi(x, k)));
    const from = pool.length ? pool : others;
    return from[Math.floor(r * from.length)];
  }
  return list[i < 0 ? 0 : (i + 1) % list.length];
}

// The history kept for Previous Ragi: the last 50 ids, the newest last, no immediate repeats. Going back drops what
// came after, so pressing Previous Ragi again goes further back.
export function pushRagi(h: string[], id: string): string[] {
  if (h[h.length - 1] === id) return h;
  const out = [...h, id];
  return out.length > 50 ? out.slice(out.length - 50) : out;
}
// Did Previous Ragi find this ragi in the history (true), or fall back to the list (false)?
export function prevFromHistory(list: Ragi[], currentId: string | null, h: string[], target: Ragi): boolean {
  const cur = list.find((r) => isRagi(r, currentId)) ?? null;
  for (let k = h.length - 1; k >= 0; k--) { const hit = list.find((x) => isRagi(x, h[k])); if (hit && hit !== cur) return hit === target; }
  return false;
}
export function backToRagi(h: string[], id: string): string[] {
  const at = h.lastIndexOf(id);
  return at >= 0 ? h.slice(0, at + 1) : pushRagi(h, id);
}

// Which recording of the new ragi starts: the first, or with Shuffle a random one of those loaded.
export function startIndex(n: number, shuffle: boolean, rand: () => number = Math.random): number {
  if (n <= 0) return -1;
  return shuffle ? Math.floor(Math.min(0.999999, Math.max(0, rand())) * n) : 0;
}

// The chosen ragi's recordings, to queue. Away from a ragi's page: every id merged into the ragi, and with Shuffle a
// random page of each. From a ragi's page (list): what the new page will list, so the two never differ: one artist id,
// from its first track, the album of the same name when the ragi has one (album, in the answer), else all of theirs.
export type RagiPageOf<T> = (artist: string, album: string | null, offset: number) => Promise<{ tracks: T[]; total: number }>;
export async function ragiRecordings<T>(r: Ragi, load: RagiPageOf<T>, opts: { list?: { album: string | null }; shuffle?: boolean; rand?: () => number } = {}): Promise<{ tracks: T[]; artistId: string; album: string | null; rest?: { artist: string; album: string | null; next: number; start: number } }> {
  const ids = r.ids ?? [r.id];
  if (opts.list) {
    const want = opts.list.album;
    for (const album of want == null ? [null] : [want, null]) {
      for (const id of ids) {
        const page = await load(id, album, 0);
        if (page.tracks.length) return { tracks: page.tracks, artistId: id, album, ...(page.total > page.tracks.length ? { rest: { artist: id, album, next: page.tracks.length, start: 0 } } : {}) };
      }
    }
    return { tracks: [], artistId: r.id, album: null };
  }
  const tracks: T[] = [];
  // rest: where the recordings not loaded yet begin (of the last id that has any), for the player's list (queue.ts pagesAfter).
  let rest: { artist: string; album: string | null; next: number; start: number } | undefined;
  for (const id of ids) {
    let page = await load(id, null, 0);
    // Shuffle over a ragi with more than one page: a random page, so any of their recordings can start.
    if (opts.shuffle && page.total > page.tracks.length) {
      const size = page.tracks.length;
      const at = Math.floor((opts.rand ?? Math.random)() * Math.ceil(page.total / size)) * size;
      if (at > 0) page = await load(id, null, at);
      rest = { artist: id, album: null, next: at + page.tracks.length >= page.total ? 0 : at + page.tracks.length, start: at };
    } else if (page.total > page.tracks.length) rest = { artist: id, album: null, next: page.tracks.length, start: 0 };
    tracks.push(...page.tracks);
  }
  return { tracks, artistId: r.id, album: null, ...(rest ? { rest } : {}) };
}

// The address of the page that shows the new ragi: their tracks (an album, or all of them) or their albums.
export type RagiShown = { artistId: string; name: string; heading: string; album: string | null };
export function ragiAddress(screen: 'album' | 'artist', g: RagiShown) {
  const params = { artist: g.artistId, name: g.name, heading: g.heading };
  if (screen === 'artist') return { pathname: '/library/artist' as const, params };
  return { pathname: '/library/album' as const, params: g.album == null ? { ...params, all: '1' } : { ...params, album: g.album } };
}

// The word on the buttons: ragi for kirtan, reader for paath, artist otherwise.
export function ragiWord(c: Collection): { one: string; cap: string } {
  return c === 'kirtan' || c === 'karaoke' ? { one: 'ragi', cap: 'Ragi' } : c === 'paath' ? { one: 'reader', cap: 'Reader' } : { one: 'artist', cap: 'Artist' };
}

// The picker's search: every word typed must start a word of the name (case and punctuation ignored).
export function filterRagis(list: Ragi[], q: string): Ragi[] {
  const words = normName(q).split(' ').filter(Boolean);
  if (!words.length) return list;
  return list.filter((r) => { const name = normName(r.name).split(' '); return words.every((w) => name.some((n) => n.startsWith(w))); });
}

// Possible spelling variants for the owner to check (never merged by the app): the same name without honorifics, or
// one or two letters apart in a name longer than 6 letters.
export function lev(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
export function doubtfulPairs(list: Ragi[]): [Ragi, Ragi, string][] {
  const out: [Ragi, Ragi, string][] = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const x = looseName(list[i].name), y = looseName(list[j].name);
    if (!x || !y) continue;
    if (x === y) out.push([list[i], list[j], 'same name without honorifics']);
    else if (Math.min(x.length, y.length) > 6 && lev(x, y) <= 2) out.push([list[i], list[j], `${lev(x, y)} letter(s) apart`]);
  }
  return out;
}
