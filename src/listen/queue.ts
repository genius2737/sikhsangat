// What the player does when a recording ends, and how Next and Previous choose. Pure (no React, no native modules), so
// it runs under plain Node tests (src/listen/queue.test.mjs).
//
// One setting, four choices, so the relationship is plain (it is shown in these words in the player):
//   next    - play the next one in the list's own order; stop at the end of the list
//   shuffle - play another one from the list at random, never one of the last few played while others are left
//   repeat  - play this same one again, until the setting is changed
//   stop    - stop when it ends
// Next and Previous are the listener's own choice and always move: in shuffle, Next is a random pick and Previous goes
// back through what was played; otherwise they follow the list's order. Repeat and Stop affect only what happens at
// the end of a recording. Skipping a track is never the same as seeking inside one (that is seekBy / seekTo).
import type { ListenItem } from './logic';

export type EndMode = 'next' | 'shuffle' | 'repeat' | 'all' | 'stop';
export const END_MODES: EndMode[] = ['next', 'shuffle', 'repeat', 'stop'];
// With feat_repeat_all on, the list can also loop: after its last one the first plays again.
export const END_MODES_ALL: EndMode[] = ['next', 'shuffle', 'repeat', 'all', 'stop'];
// Repeat all only exists while feat_repeat_all is on; a saved or stale 'all' plays as Play next otherwise.
export const effectiveMode = (m: EndMode, allowAll: boolean): EndMode => (m === 'all' && !allowAll ? 'next' : m);
// Shuffle is off until the listener turns it on (critique M17), so Next is the next one in the list shown. Paath keeps
// its passage order. Katha, vyakhya and
// anything else keep the order they were listed in. Karaoke (a Shabad picked to sing along with, review 14 Dec 2026)
// plays the one chosen and stops, unless the person chooses Play next, Shuffle or Repeat; that choice is kept for karaoke.
export type Collection = 'kirtan' | 'paath' | 'karaoke' | 'other';
export const DEFAULT_END: Record<Collection, EndMode> = { kirtan: 'next', paath: 'next', karaoke: 'stop', other: 'next' };

// What turning Repeat (or Shuffle) off goes back to: Play next, or for karaoke its own rule. Never "Stop" for the whole
// collection, which made every later kirtan stop after one track (critique H29). The same for "Stop" on a recording that
// was started on its own: with no list, nothing follows it anyway.
export const modeOff = (c: Collection): EndMode => DEFAULT_END[c];

export const END_TEXT: Record<EndMode, { label: string; note: string }> = {
  next: { label: 'Play next', note: 'When this ends, the next one in the list plays. The list stops at its end.' },
  shuffle: { label: 'Shuffle', note: 'When this ends, another one from the list plays at random. Recent ones are not picked again.' },
  repeat: { label: 'Repeat this', note: 'This one plays again each time it ends, until you change this.' },
  all: { label: 'Repeat all', note: 'When this ends, the next one in the list plays. After the last one the list starts again.' },
  stop: { label: 'Stop', note: 'It stops when this one ends.' },
};

// Shuffle avoids the last RECENT played (fewer when the list is short), so a short list still moves on.
export const RECENT = 20;
// A track that will not play is skipped, at most MAX_SKIPS in a row; then playback stops and says why.
export const MAX_SKIPS = 3;

// The collection a Library heading belongs to.
export function collectionOf(heading: string | null | undefined): Collection {
  const h = (heading || '').toLowerCase();
  if (h.startsWith('kirtan')) return 'kirtan';
  if (h.startsWith('nitnem') || h.includes('path') || h.includes('paath')) return 'paath';
  return 'other';
}

type Pick = { queue: ListenItem[]; current: ListenItem | null; history?: string[]; failed?: ReadonlySet<string>; rand?: () => number };

const usable = (q: ListenItem[], failed?: ReadonlySet<string>) => q.filter((x) => !failed || !failed.has(x.key));

// The list's next one after the current, skipping failed ones; null at the end of the list.
function inOrder(queue: ListenItem[], current: ListenItem | null, failed: ReadonlySet<string> | undefined, step: 1 | -1) {
  const i = current ? queue.findIndex((x) => x.key === current.key) : -1;
  if (i < 0) return null;
  for (let j = i + step; j >= 0 && j < queue.length; j += step) if (!failed || !failed.has(queue[j].key)) return queue[j];
  return null;
}

// Repeat all: past the end (or before the start) the list wraps round; null only when nothing usable is left.
function wrapped(queue: ListenItem[], current: ListenItem | null, failed: ReadonlySet<string> | undefined, step: 1 | -1) {
  const hit = inOrder(queue, current, failed, step);
  if (hit) return hit;
  const ok = usable(queue, failed);
  return ok.length ? (step === 1 ? ok[0] : ok[ok.length - 1]) : null;
}

function shuffled({ queue, current, history = [], failed, rand = Math.random }: Pick) {
  const cands = usable(queue, failed).filter((x) => !current || x.key !== current.key);
  if (!cands.length) return null; // only this one (or nothing) left: never pick the same one again in shuffle
  const n = Math.min(RECENT, cands.length - 1);
  // The last n others played (the current one is never a candidate anyway), so one choice is always left.
  const others = history.filter((k) => !current || k !== current.key);
  const avoid = new Set(n > 0 ? others.slice(-n) : []);
  const pool = cands.filter((x) => !avoid.has(x.key));
  const from = pool.length ? pool : cands;
  const r = Math.min(0.999999, Math.max(0, rand()));
  return from[Math.floor(r * from.length)];
}

// A long list comes page by page (50 at a time). Without the rest, Next, Shuffle and Repeat all stayed inside the first
// page for good. A list given with a QueueMore gets its next page when it nears its end, with Shuffle at every recording.
export const MORE_AT = 5;
export type QueueMore = () => Promise<{ items: ListenItem[]; done: boolean }>;
export const nearEnd = (mode: EndMode, at: number, size: number): boolean => at >= 0 && (mode === 'shuffle' || at >= size - MORE_AT);
// The pages after `next`. A list that began in the middle (start, a random page of a ragi) goes on with its beginning after
// its end. count: how many rows the server sent, also the ones that cannot play. A page that fails is asked for again.
export function pagesAfter(load: (offset: number) => Promise<{ items: ListenItem[]; count: number; total: number }>, next: number, start = 0): QueueMore {
  let at = next, round = next < start;
  return async () => {
    const p = await load(at);
    at += p.count;
    if (!round && start > 0 && (at >= p.total || !p.count)) { at = 0; round = true; return { items: p.items, done: false }; }
    return { items: p.items, done: !p.count || at >= (round ? start : p.total) };
  };
}
export function joined(queue: ListenItem[], items: ListenItem[]): ListenItem[] {
  const have = new Set(queue.map((x) => x.key));
  const add = items.filter((x) => !have.has(x.key));
  return add.length ? [...queue, ...add] : queue;
}

// What plays when the current one ends by itself.
export function onEnd(mode: EndMode, p: Pick): ListenItem | null {
  if (mode === 'stop') return null;
  if (mode === 'repeat') return p.current && !(p.failed && p.failed.has(p.current.key)) ? p.current : null;
  if (mode === 'all') return wrapped(p.queue, p.current, p.failed, 1);
  if (mode === 'shuffle') return shuffled(p);
  return inOrder(p.queue, p.current, p.failed, 1);
}

// The Next button.
export function nextOf(mode: EndMode, p: Pick): ListenItem | null {
  if (mode === 'all') return wrapped(p.queue, p.current, p.failed, 1);
  return mode === 'shuffle' ? shuffled(p) : inOrder(p.queue, p.current, p.failed, 1);
}

// The Previous button: in shuffle, the one played before this (from the history); otherwise the list's previous one.
export function prevOf(mode: EndMode, p: Pick): ListenItem | null {
  if (mode === 'all') return wrapped(p.queue, p.current, p.failed, -1);
  if (mode !== 'shuffle') return inOrder(p.queue, p.current, p.failed, -1);
  const inQueue = new Map(p.queue.map((x) => [x.key, x]));
  const h = p.history || [];
  for (let i = h.length - 1; i >= 0; i--) {
    const k = h[i];
    if (p.current && k === p.current.key) continue;
    if (p.failed && p.failed.has(k)) continue;
    const it = inQueue.get(k);
    if (it) return it;
  }
  return null;
}

// After a track fails to play: skip to another one, or stop. Only when it was reached by playing on (not a tap on that
// track), only in a list of more than one, and at most MAX_SKIPS in a row, so broken links never cause an endless loop.
export function afterFailure(o: { auto: boolean; queueSize: number; skipsInARow: number }): 'skip' | 'stop' {
  return o.auto && o.queueSize > 1 && o.skipsInARow < MAX_SKIPS ? 'skip' : 'stop';
}

// The history kept for shuffle and Previous: the last 100 keys, the newest last, no immediate duplicates.
export function pushHistory(h: string[], key: string): string[] {
  if (h[h.length - 1] === key) return h;
  const out = [...h, key];
  return out.length > 100 ? out.slice(out.length - 100) : out;
}

// Previous steps back through the history: what came after the one returned to is dropped, so pressing Previous again
// goes further back instead of to the track just left.
export function backTo(h: string[], key: string): string[] {
  const at = h.lastIndexOf(key);
  return at >= 0 ? h.slice(0, at + 1) : h;
}

// Previous: back to the start of a recording that has played a few seconds, and pressed again, the one before it. `at`: how
// far it has played; `restartedAgo`: ms since Previous last sent this same recording to its start, or null. The place comes
// from the player a moment later, on a slow or locked phone more than a moment: without restartedAgo a second press can still
// see the old place and start the same recording once more (27 December 2026).
export const RESTART_AFTER_S = 3;
export function previousRestarts(at: number, restartedAgo: number | null): boolean {
  if (restartedAgo !== null && restartedAgo >= 0 && restartedAgo < RESTART_AFTER_S * 1000) return false;
  return at > RESTART_AFTER_S;
}

// Saved choices per collection, checked on read (bad data falls back to the defaults).
export type EndModes = Record<Collection, EndMode>;
export function parseModes(raw: string | null | undefined, allowAll = false): EndModes {
  const out: EndModes = { ...DEFAULT_END };
  try {
    const v = raw ? JSON.parse(raw) : null;
    if (v && typeof v === 'object') {
      for (const c of Object.keys(DEFAULT_END) as Collection[]) if ((allowAll ? END_MODES_ALL : END_MODES).includes(v[c])) out[c] = v[c];
    }
  } catch {}
  return out;
}

// Where Repeat and a practised part restart. Not 0: expo-audio's web player reports "not playing" whenever the position
// is exactly 0 (AudioUtils.web.js: currentTime > 0), which showed Paused for a moment while it was playing.
export const RESTART_AT = 0.05;

// Where a seek lands: never before the start, and with a known length just short of the end (so it does not count as
// finished). With no length known (0 or NaN, e.g. before the browser has read it) only the start is a limit: clamping
// to "length - 1" there sent Forward 10 s back to 0:00.
export function seekTarget(to: number, duration: number): number {
  const t = Number.isFinite(to) ? Math.max(0, to) : 0;
  return Number.isFinite(duration) && duration > 0 ? Math.min(Math.max(0, duration - 1), t) : t;
}

// The seek step of the player's Back and Forward buttons, and their words.
export const SEEK_STEP = 10;
export const SEEK_TEXT = {
  back: `Back ${SEEK_STEP} sec`,
  forward: `Forward ${SEEK_STEP} sec`,
  backLabel: `Back ${SEEK_STEP} seconds in this recording`,
  forwardLabel: `Forward ${SEEK_STEP} seconds in this recording`,
};

// "Skipped 2 recordings that would not play" / the stop message after MAX_SKIPS.
export const skipNote = (n: number) => `Skipped ${n === 1 ? 'a recording' : `${n} recordings`} that would not play.`;
export const STOP_AFTER_SKIPS = `${MAX_SKIPS} recordings in a row would not play, so it stopped. Check your internet, or pick another one.`;
export const END_OF_LIST = 'End of the list.';
