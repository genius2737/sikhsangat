// Repeating one shabad a number of times (Sankat Mochan Shabad, feat_rakhya; owner, 29 Dec 2026: "directly repeat 108 times").
// A round is the shabad once through. A shabad that runs over from one Ang to the next is two pieces, played one after the other.
// from and to are thousandths of the recording, for a recording of which only a part is wanted.
// Pure, no React: run by src/listen/rounds.test.mjs. The player that uses it: src/listen/PlayerProvider.tsx (playRounds).
import type { ListenItem } from './logic.ts';

// paath: a reading, not a kirtan (Sankat Mochan Shabad), which goes faster gently (wordSpeed).
// sings: the recording is the line sung this many times, evenly and without a break; every time counts as one round.
export type Piece = { item: ListenItem; from: number; to: number; paath?: boolean; sings?: number };
export type Rounds = { tag: string; total: number; done: number; at: number; pieces: Piece[]; speed: number; sung?: number };
// No limit a person would meet (owner, 29 Dec 2026: a long jaap is 1,25,000 and more). NON_STOP: on and on, day and night, until Stop.
export const MAX_ROUNDS = 999999999;
export const NON_STOP = Infinity;
// A long repeat goes on by itself after the internet or the server was away: how long to wait before each new try, in ms.
export const roundsWait = (tries: number) => Math.min(60000, 5000 * 2 ** Math.min(tries, 4));

// Faster for a long count: the voice keeps its pitch (the owner, 29 Dec 2026: "keep the shabad much faster").
// The phone's player goes no faster than 2 (expo-audio holds it there), which only a kirtan reaches; a browser plays up to 3.
export const SPEEDS = [1, 1.25, 1.5, 2, 2.5, 3];
export const speedsFor = (web: boolean, paath = false) => SPEEDS.filter((v) => web || paath || v <= 2);
export const cleanSpeed = (v: unknown) => (SPEEDS.includes(v as number) ? (v as number) : 1);

export function newRounds(tag: string, pieces: Piece[], total: number, speed = 1): Rounds | null {
  const ok = pieces.filter((p) => p.item && p.to > p.from);
  const n = total === NON_STOP ? NON_STOP : Math.min(MAX_ROUNDS, Math.floor(total));
  return ok.length && n >= 1 ? { tag, total: n, done: 0, at: 0, pieces: ok, speed: cleanSpeed(speed) } : null;
}

// Where a piece begins and ends, in seconds, once the length of its recording is known. end null: play to the end of it.
export function bounds(p: Piece, duration: number): { start: number; end: number | null } {
  if (!(duration > 0)) return { start: 0, end: null };
  const start = p.from <= 0 ? 0 : Math.max(0, (p.from / 1000) * duration);
  const end = p.to >= 1000 ? null : Math.min(duration, (p.to / 1000) * duration);
  return { start, end: end !== null && end >= duration - 0.5 ? null : end };
}

// A paath with every word still clear (the owner, 29 Dec 2026, by ear): at the full speed the words were lost, and with the silences
// cut it sounded awkward. So one even speed all through, gentler than the button says.
const PAATH: Record<number, number> = { 1.25: 1.1, 1.5: 1.2, 2: 1.4, 2.5: 1.55, 3: 1.7 };
export const wordSpeed = (p: Pick<Piece, 'paath'> | undefined, speed: number) => (p?.paath ? PAATH[speed] ?? 1 : speed);

// About how many minutes the whole count takes. secs: the length of each piece's recording.
export function secondsFor(pieces: Piece[], secs: number[], times: number, speed: number): number {
  const once = pieces.reduce((t, p, i) => { const b = bounds(p, secs[i]); return t + ((b.end ?? secs[i]) - b.start) / (p.sings || 1) / wordSpeed(p, speed); }, 0);
  return Math.round(once * times);
}
export const minutesFor = (pieces: Piece[], secs: number[], times: number, speed: number) => Math.max(1, Math.round(secondsFor(pieces, secs, times, speed) / 60));

// What comes after a piece has been heard: the next piece, the first one again (a round is done), or nothing more.
export function afterPiece(r: Rounds): { next: Rounds; round: boolean; over: boolean } {
  if (r.at + 1 < r.pieces.length) return { next: { ...r, at: r.at + 1 }, round: false, over: false };
  const done = r.done + 1;
  return { next: { ...r, at: 0, done }, round: true, over: done >= r.total };
}

// Inside a recording that sings the line many times (sings): how many have been heard by now, and whether that was all that was asked
// for. counted: the new ones. A listener who moves along the recording (moved) or goes back has not heard what lies between.
export function afterLines(r: Rounds, time: number, duration: number, ended: boolean, moved = false): { next: Rounds; counted: number; over: boolean } {
  const n = r.pieces[r.at]?.sings || 0, had = r.sung || 0;
  if (n < 2 || !(duration > 0)) return { next: r, counted: 0, over: false };
  const heard = ended ? n : Math.min(n - 1, Math.max(0, Math.floor((time * n) / duration)));
  const counted = moved || heard < had ? 0 : Math.min(heard - had, r.total - r.done);
  const next = { ...r, done: r.done + counted, sung: ended ? 0 : heard };
  return { next, counted, over: next.done >= r.total };
}

// Started in the middle: the lines before that place were heard already, and are not counted again.
export const placedAt = (r: Rounds, time: number, duration: number): Rounds => {
  const n = r.pieces[r.at]?.sings || 0;
  return n > 1 && duration > 0 ? { ...r, sung: Math.min(n - 1, Math.max(0, Math.floor((time * n) / duration))) } : r;
};

// Chosen while it plays: another voice, speed or number. What has been done stays done and what is left goes on; another voice begins
// at its own beginning. A smaller number never cuts a paath short: the one being read is the last. null: nothing in it to play.
export function changed(r: Rounds, to: { pieces?: Piece[]; speed?: number; total?: number }): Rounds | null {
  const n = to.total === undefined ? r.total : newRounds(r.tag, r.pieces, Math.max(r.done + 1, to.total))?.total;
  if (!n) return null;
  const next = { ...r, total: n, speed: to.speed === undefined ? r.speed : cleanSpeed(to.speed) };
  if (!to.pieces) return next;
  const fresh = newRounds(r.tag, to.pieces, 1);
  if (!fresh) return null;
  const same = fresh.pieces.length === r.pieces.length && fresh.pieces.every((p, i) => p.item.key === r.pieces[i].item.key && p.item.url === r.pieces[i].item.url);
  return same ? next : { ...next, pieces: fresh.pieces, at: 0, sung: 0 };
}
// How many a repeat is for when the number for the day is times: what is still to do today, or, when that is done, all of it again.
// While it plays (done): as if the number had been chosen before it began.
export function totalFor(times: number, today: number, done = 0): number {
  const before = Math.max(0, today - done);
  return Math.max(done + (done ? 1 : 0), before < times ? times - before : times);
}
// The voice that is really heard: the page shows this one while a repeat plays, also after it was left and opened again.
export const voiceOf = (r: Pick<Rounds, 'pieces'>): 'paath' | 'kirtan' => (r.pieces[0]?.paath ? 'paath' : 'kirtan');

export const ofRounds = (r: Rounds | null, key: string) => !!r && r.pieces.some((p) => p.item.key === key);
