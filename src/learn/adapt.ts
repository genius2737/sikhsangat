// The adaptive games: every Learn Gurmukhi / Punjabi game gets harder by itself when the learner does well and easier when
// they struggle. A mastery score is kept for each letter, vowel sign, word and sentence (the item) and for each game
// (the skill), from recent answers: right or not, and quick or not. Fluent items are marked mastered, the learner is
// asked before a batch of new items comes in (one more comes by itself after a solid round), and mastered items come back now and then so they are not forgotten.
// Pure functions only, like ./logic.ts and ./coach.ts: data comes in as arguments, so src/learn/adapt.test.mjs can
// run this file in Node. Rule-based and on this phone only: no network, no AI service.
import type { AgeGroup, Experience, GameId, Option, Question, Rand, Sentence, Tile, Word } from './logic';
import type { Letter, VowelSign } from '../data/gurmukhi';
import { asksGurbani, isGurbani } from './sacred.ts';

// ---------- difficulty tiers ----------
export const TOP = 4; // tiers 0 (gentle) to 4 (no help)
export const START_TIER = 1; // the usual game, as it was before it adapted
export type Tier = {
  name: string; about: string;
  bubbles: number; pairs: number; // added to the learner's usual number of choices
  hintMore: number | null; // added to the misses before a hint shows by itself (null: never)
  hints: boolean; floatMs: number; lookAlike: number; guide: number; easy: boolean;
};
export const TIERS: Tier[] = [
  { name: 'Gentle', about: 'fewer bubbles, slow and calm, with a hint after the first try', bubbles: -1, pairs: -1, hintMore: -9, hints: true, floatMs: 2200, lookAlike: 0, guide: 1, easy: true },
  { name: 'Steady', about: 'the usual game, with hints when you want them', bubbles: 0, pairs: 0, hintMore: 0, hints: true, floatMs: 1600, lookAlike: 0, guide: 1, easy: false },
  { name: 'Quicker', about: 'quicker bubbles, one more to choose from, and a look-alike among them', bubbles: 1, pairs: 1, hintMore: 1, hints: true, floatMs: 1250, lookAlike: 1, guide: 1, easy: false },
  { name: 'Tricky', about: 'more look-alikes, fewer hints, and a fainter shape to trace', bubbles: 1, pairs: 1, hintMore: 2, hints: true, floatMs: 1000, lookAlike: 2, guide: 0.5, easy: false },
  { name: 'Expert', about: 'the most bubbles, the trickiest look-alikes, and no help at all', bubbles: 2, pairs: 1, hintMore: null, hints: false, floatMs: 800, lookAlike: 2, guide: 0.2, easy: false },
];
const clampTier = (n: unknown) => (typeof n === 'number' && Number.isInteger(n) ? Math.min(TOP, Math.max(0, n)) : START_TIER);
const MAX_BUBBLES: Record<AgeGroup, number> = { little: 4, kids: 5, teens: 6, adults: 6, seniors: 5 };
const MAX_PAIRS = 6;

// The learner's usual experience, made gentler or harder for this tier. Reduced motion still always wins.
export function adaptExperience(x: Experience, tier: number): Experience {
  const t = TIERS[clampTier(tier)];
  return {
    ...x,
    easy: x.easy || t.easy,
    bubbles: Math.min(MAX_BUBBLES[x.age] ?? 6, Math.max(2, x.bubbles + t.bubbles)),
    pairs: Math.min(MAX_PAIRS, Math.max(2, x.pairs + t.pairs)),
    hintAfter: t.hintMore == null ? 99 : Math.max(1, x.hintAfter + t.hintMore),
    hints: t.hints,
    floatMs: t.floatMs,
    lookAlike: t.lookAlike,
    guide: t.guide,
  };
}

// ---------- quick or not ----------
// Generous on purpose: speed only helps a learner move up, it never counts against an answer.
export const QUICK_MS: Record<AgeGroup, number> = { little: 9000, kids: 7000, teens: 5000, adults: 6000, seniors: 15000 };
// Time for one step of the question: per pair in Match Pairs, per bubble in the build games.
export function stepMs(q: Question, ms: number): number {
  const steps = q.kind === 'match' ? q.pairs.length : q.kind === 'build' ? q.answer.length : 1;
  return ms / Math.max(1, steps);
}
export const isQuick = (age: AgeGroup, ms: number) => Number.isFinite(ms) && ms >= 0 && ms <= (QUICK_MS[age] ?? QUICK_MS.adults);

// ---------- saved state ----------
// One answer: [right 1/0, quick 1/0, the tier it was given at].
export type Try = [number, number, number];
export type ItemRec = { r: Try[]; m: boolean }; // the last ITEM_WINDOW answers, and whether it is mastered
export type Choice = 'go' | 'stay' | null;
export type Track = {
  tier: number;
  run: Try[]; // answers since the tier last changed (the last RUN_WINDOW)
  best: number; // highest tier reached
  rights: number; // questions right at the first try, ever
  intro: number; // how many items of the game's list are open (the first `intro`)
  movedAt: number; // mastered items when the learner last said Yes
  askAt: number; // ask again once `rights` reaches this (after Keep practising here)
  choice: Choice; // the learner's last answer to "shall we move on?"
};
export type AdaptState = { v: 1; items: Record<string, ItemRec>; tracks: Record<string, Track> };
export const EMPTY_ADAPT: AdaptState = { v: 1, items: {}, tracks: {} };

export const ITEM_WINDOW = 20; // answers kept per item
export const MASTER_AT = 0.9; // 90% or more right...
export const MASTER_MIN = 10; // ...over at least 10 (and up to the last 20) answers at the top tier
export const RUN_WINDOW = 8;
export const UP_RUN = 5; // 5 right in a row at this tier, at least UP_QUICK of them quick, moves up a tier
export const UP_QUICK = 4;
export const DOWN_MISSES = 2; // 2 misses in the last 3 moves down a tier
export const FORGET_MISSES = 2; // 2 misses in the last 4 and a mastered item goes back into practice
export const ASK_AGAIN = 10; // after Keep practising here, ask again after 10 more right answers
export const BATCH = 2; // new items that come in after Yes
export const MIX_BACK = 0.2; // about 1 question in 5 is a mastered item

export const newTrack = (intro = 0): Track => ({ tier: START_TIER, run: [], best: START_TIER, rights: 0, intro, movedAt: 0, askAt: 0, choice: null });
const bit = (v: unknown) => (v ? 1 : 0);
function parseTry(t: unknown): Try | null {
  return Array.isArray(t) && t.length === 3 ? [bit(t[0]), bit(t[1]), clampTier(t[2])] : null;
}
const nat = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
export function parseAdapt(raw: string | null | undefined): AdaptState {
  try {
    const o = JSON.parse(raw ?? '');
    if (!o || typeof o !== 'object') return EMPTY_ADAPT;
    const items: Record<string, ItemRec> = {};
    for (const [k, it] of Object.entries((o.items ?? {}) as Record<string, { r?: unknown[]; m?: unknown }>)) {
      if (!/^[a-z]+:./.test(k) || !it || !Array.isArray(it.r)) continue;
      const r = it.r.map(parseTry).filter((t): t is Try => !!t).slice(-ITEM_WINDOW);
      if (r.length) items[k] = { r, m: !!it.m };
    }
    const tracks: Record<string, Track> = {};
    for (const [k, t] of Object.entries((o.tracks ?? {}) as Record<string, Partial<Track>>)) {
      if (!/^[a-z-]+:./.test(k) || !t || typeof t !== 'object') continue;
      const tier = clampTier(t.tier);
      tracks[k] = {
        tier, run: (Array.isArray(t.run) ? t.run : []).map(parseTry).filter((y): y is Try => !!y).slice(-RUN_WINDOW),
        best: Math.max(tier, clampTier(t.best)), rights: nat(t.rights), intro: nat(t.intro), movedAt: nat(t.movedAt), askAt: nat(t.askAt),
        choice: t.choice === 'go' || t.choice === 'stay' ? t.choice : null,
      };
    }
    return { v: 1, items, tracks };
  } catch {
    return EMPTY_ADAPT;
  }
}

// ---------- the rules ----------
// The tier after one more answer, from the answers since it last changed.
export function nextTier(tier: number, run: Try[]): number {
  const last = run.slice(-UP_RUN);
  if (last.length >= UP_RUN && last.every((t) => t[0]) && last.filter((t) => t[1]).length >= UP_QUICK) return Math.min(TOP, tier + 1);
  if (run.slice(-3).filter((t) => !t[0]).length >= DOWN_MISSES) return Math.max(0, tier - 1);
  return tier;
}
// Fluent: at least MASTER_MIN of its last answers were at the top tier, and 90% of those were right.
export function fluent(rec: ItemRec | undefined): boolean {
  const top = (rec?.r ?? []).filter((t) => t[2] === TOP);
  return top.length >= MASTER_MIN && top.filter((t) => t[0]).length / top.length >= MASTER_AT;
}
export const slipped = (rec: ItemRec) => rec.r.slice(-4).filter((t) => !t[0]).length >= FORGET_MISSES;
// The item's mastery score, 0 to 1: right answers count for more at harder tiers and when they were quick.
export function itemScore(rec: ItemRec | undefined): number {
  const r = rec?.r ?? [];
  if (!r.length) return 0;
  return r.reduce((a, t) => a + (t[0] ? (0.5 + (0.5 * t[2]) / TOP) * (t[1] ? 1 : 0.85) : 0), 0) / r.length;
}
// The game's (the skill's) score: how far up the tiers it is, and how its recent answers went.
export function trackScore(t: Track | undefined): number {
  if (!t) return 0;
  const acc = t.run.length ? t.run.filter((y) => y[0]).length / t.run.length : 0.5;
  return Math.min(1, Math.max(0, (t.tier + acc) / (TOP + 1)));
}

// ---------- My progress: one card per game ----------
// Free play keeps its own track ('letter-pop:letters'); the same game played from the step-by-step course keeps
// 'course:letter-pop'. Both belong on the game's card, each counted once: `ids` are the tracks the card already
// shows, so the "Levels and steps" list leaves them out. Level rounds ('level:3') are not a game and stay there.
export type GameProgress = { free?: Track; course?: Track; played: boolean; tier: number; score: number; rights: number; ids: string[] };
export function gameProgress(tracks: Record<string, Track>, game: string, poolName: string): GameProgress {
  const freeId = `${game}:${poolName}`, courseId = `course:${game}`;
  const free = tracks[freeId], course = tracks[courseId];
  // The dots and the bar show free play's difficulty, which is what Play opens; course-only play shows the course's.
  const lead = free ?? course;
  return {
    free, course, played: !!lead, tier: lead?.tier ?? START_TIER, score: trackScore(lead),
    rights: (free?.rights ?? 0) + (course?.rights ?? 0), ids: [freeId, courseId],
  };
}
// The card's first sentence.
export function gameProgressText(p: GameProgress): string {
  if (!p.played) return 'Not played yet.';
  const right = p.rights === 1 ? '1 answer right at the first try' : `${p.rights} answers right at the first try`;
  if (p.free) {
    const also = p.course ? ` Also played in the step-by-step course (${TIERS[p.course.tier].name}).` : '';
    return `${TIERS[p.free.tier].name}: ${TIERS[p.free.tier].about}.${also} ${right}.`;
  }
  return `Played in the step-by-step course: ${TIERS[p.course!.tier].name}. Free play here starts at ${TIERS[START_TIER].name}. ${right}.`;
}
// Tracks left for the "Levels and steps" list: everything no game card shows.
export const otherTracks = (tracks: Record<string, Track>, shown: string[]) => {
  const on = new Set(shown);
  return Object.keys(tracks).filter((k) => !on.has(k)).sort();
};

export type Events = { up: boolean; down: boolean; tier: number; mastered: string[]; slipped: string[] };
// One scored question. `answers` holds one entry per item (a Match Pairs question has several); the game's tier
// moves on the question as a whole. `blocked` is the coach's list: an item it still has as missed is not mastered yet.
export function recordQuestion(
  s: AdaptState, trackId: string, answers: { key: string; correct: boolean }[], correct: boolean, quick: boolean,
  blocked: (key: string) => boolean = () => false, intro = 0,
): { state: AdaptState; events: Events } {
  const track = s.tracks[trackId] ?? newTrack(intro);
  const tier = track.tier;
  const items = { ...s.items };
  const mastered: string[] = [], back: string[] = [];
  for (const a of answers) {
    const was = items[a.key];
    const rec: ItemRec = { r: [...(was?.r ?? []), [bit(a.correct), bit(quick && a.correct), tier] as Try].slice(-ITEM_WINDOW), m: !!was?.m };
    if (!rec.m && fluent(rec) && !blocked(a.key)) { rec.m = true; mastered.push(a.key); }
    else if (rec.m && slipped(rec)) { rec.m = false; back.push(a.key); }
    items[a.key] = rec;
  }
  const run = [...track.run, [bit(correct), bit(quick && correct), tier] as Try].slice(-RUN_WINDOW);
  const next = nextTier(tier, run);
  const t: Track = { ...track, tier: next, run: next === tier ? run : [], best: Math.max(track.best, next), rights: track.rights + bit(correct) };
  return { state: { ...s, items, tracks: { ...s.tracks, [trackId]: t } }, events: { up: next > tier, down: next < tier, tier: next, mastered, slipped: back } };
}
export const tierOf = (s: AdaptState, trackId: string) => s.tracks[trackId]?.tier ?? START_TIER;

// ---------- moving on: one item after a solid round, a batch when the learner says Yes ----------
export const masteredIn = (s: AdaptState, keys: string[]) => keys.filter((k) => s.items[k]?.m).length;
const openKeys = (t: Track, pool: string[], start: number) => pool.slice(0, Math.max(1, Math.min(pool.length, t.intro || start)));
// True when there is more to bring in, another item has been mastered since the last Yes, and the learner did not
// just choose to keep practising (that waits for ASK_AGAIN more right answers).
export function offerDue(s: AdaptState, trackId: string, pool: string[], start: number): boolean {
  const t = s.tracks[trackId] ?? newTrack(start);
  const open = openKeys(t, pool, start);
  return open.length < pool.length && masteredIn(s, open) > t.movedAt && t.rights >= t.askAt;
}
// Yes: the next BATCH items open. Returns the new keys too, so the game can say what is new.
export function acceptOffer(s: AdaptState, trackId: string, pool: string[], start: number): { state: AdaptState; added: string[] } {
  const t = s.tracks[trackId] ?? newTrack(start);
  const open = openKeys(t, pool, start);
  const intro = Math.min(pool.length, open.length + BATCH);
  const track: Track = { ...t, intro, movedAt: masteredIn(s, open), askAt: 0, choice: 'go' };
  return { state: { ...s, tracks: { ...s.tracks, [trackId]: track } }, added: pool.slice(open.length, intro) };
}
// A solid round (four in five right at the first try) opens the next item by itself, so nobody stays on the first few.
// One at a time, and not while "Keep practising here" is still in force. Returns the new keys, for the message.
export const SOLID = 0.8;
export function afterRound(s: AdaptState, trackId: string, pool: string[], start: number, right: number, total: number): { state: AdaptState; added: string[] } {
  const t = s.tracks[trackId] ?? newTrack(start);
  const open = openKeys(t, pool, start).length;
  if (total < 2 || right / total < SOLID || open >= pool.length || t.rights < t.askAt) return { state: s, added: [] };
  return { state: { ...s, tracks: { ...s.tracks, [trackId]: { ...t, intro: open + 1 } } }, added: pool.slice(open, open + 1) };
}
// Keep practising here: remembered, and asked again after ASK_AGAIN more right answers.
export function declineOffer(s: AdaptState, trackId: string, start: number): AdaptState {
  const t = s.tracks[trackId] ?? newTrack(start);
  return { ...s, tracks: { ...s.tracks, [trackId]: { ...t, askAt: t.rights + ASK_AGAIN, choice: 'stay' } } };
}
export function startTrack(s: AdaptState, trackId: string, start: number): AdaptState {
  return s.tracks[trackId] ? s : { ...s, tracks: { ...s.tracks, [trackId]: newTrack(start) } };
}

// ---------- which items a round asks about ----------
function shuffle<T>(list: T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// n items from the open part of the list: the ones the coach saw missed first, then the weakest, with about one in
// five a mastered item mixed back in. `distinct` (Match Pairs) never repeats an item.
export function roundKeys(s: AdaptState, trackId: string, pool: string[], start: number, n: number, rand: Rand, missed: (key: string) => boolean = () => false, distinct = false): string[] {
  const t = s.tracks[trackId] ?? newTrack(start);
  const open = openKeys(t, pool, start);
  if (!open.length || n <= 0) return [];
  const learning = shuffle(open.filter((k) => !s.items[k]?.m), rand)
    .map((k) => ({ k, miss: missed(k) ? 0 : 1, score: itemScore(s.items[k]) }))
    .sort((a, b) => a.miss - b.miss || a.score - b.score)
    .map((y) => y.k);
  const done = shuffle(open.filter((k) => s.items[k]?.m), rand);
  let back = !done.length ? 0 : !learning.length ? n : Math.max(1, Math.round(n * MIX_BACK));
  if (distinct) back = Math.min(back, done.length);
  const take = (list: string[], count: number) => (distinct ? list.slice(0, count) : Array.from({ length: list.length ? count : 0 }, (_, i) => list[i % list.length]));
  const main = take(learning, Math.max(0, n - back));
  const extra = take(done, Math.min(back + (distinct ? Math.max(0, n - back - main.length) : 0), distinct ? done.length : n));
  // Mastered items go between the others, never first.
  const out = [...main];
  extra.forEach((k, i) => out.splice(Math.min(out.length, 1 + Math.floor(((i + 1) * out.length) / (extra.length + 1)) + i), 0, k));
  return out.slice(0, n);
}

// ---------- look-alike wrong answers ----------
export type AdaptData = {
  letters: Letter[]; vowels: VowelSign[]; words: Word[]; sentences: Sentence[]; base: Record<string, string>;
  partners: (unit: string) => string[]; // the coach's confusion table (coach.ts partnersOf)
  clusters: (word: string) => string[];
};
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const keyId = (key: string) => key.slice(key.indexOf(':') + 1);
// Swaps plain wrong answers for ones that are easy to mix up with the right one: `x.lookAlike` 1 swaps one,
// 2 swaps as many as there are. Never adds a second right answer (no two letters with one name or one sound).
export function lookAlike(q: Question, x: Experience, d: AdaptData, rand: Rand): Question {
  const count = x.lookAlike;
  if (count <= 0) return q;
  if (q.kind !== 'pick' && q.kind !== 'build') return q;
  // Gurbani words are never lent to a puzzle as wrong answers or spare bubbles (src/learn/sacred.ts).
  const safe = { ...d, words: d.words.filter((w) => !isGurbani(w.gurmukhi)), sentences: d.sentences.filter((s) => !isGurbani(s.gurmukhi)) };
  const out = q.kind === 'pick' ? pickLookAlike(q, count, safe, rand) : buildLookAlike(q, count, safe, rand);
  return asksGurbani(out) ? q : out;
}
function swap(q: Extract<Question, { kind: 'pick' }>, count: number, fresh: Option[], keep: string[] = []): Extract<Question, { kind: 'pick' }> {
  const wrong = q.options.map((o, i) => ({ o, i })).filter(({ o }) => o.id !== q.answer && !keep.includes(o.id));
  const options = [...q.options];
  fresh.slice(0, count === 1 ? 1 : wrong.length).forEach((f, j) => { if (wrong[j]) options[wrong[j].i] = f; });
  return { ...q, options };
}
function pickLookAlike(q: Extract<Question, { kind: 'pick' }>, count: number, d: AdaptData, rand: Rand): Question {
  const right = q.options.find((o) => o.id === q.answer);
  if (!right) return q;
  if (q.key.startsWith('letter:') && q.options.every((o) => d.letters.some((l) => l.glyph === o.id))) {
    const byGlyph = (g: string) => d.letters.find((l) => l.glyph === g);
    const names = right.text !== right.id; // "What is this letter called?" shows names
    const bySound = q.level === 1; // "Which letter says ...?": no two options may share a sound either
    const sound = (l: Letter) => plain(d.base[l.glyph] ?? l.roman);
    const clash = (a: Letter, b: Letter) => plain(a.name) === plain(b.name) || (bySound && sound(a) === sound(b));
    const fresh: Option[] = [];
    for (const p of shuffle(d.partners('L:' + q.answer), rand)) {
      const l = byGlyph(p.slice(2));
      if (!l || q.options.some((o) => o.id === l.glyph) || fresh.some((o) => o.id === l.glyph)) continue;
      if (![q.answer, ...fresh.map((o) => o.id)].some((g) => clash(byGlyph(g)!, l))) fresh.push({ id: l.glyph, text: names ? l.name : l.glyph, gurmukhi: !names });
    }
    // Swap them in one by one, keeping only swaps that do not clash with the options that stay.
    let out = q;
    const swapped: string[] = [];
    for (const f of fresh) {
      const next = swap(out, 1, [f], swapped);
      const ls = next.options.map((o) => byGlyph(o.id)!);
      if (next.options.some((o) => o.id === f.id) && ls.every((a, i) => ls.every((b, j) => i === j || !clash(a, b)))) { out = next; swapped.push(f.id); }
      if (count === 1 && swapped.length) break;
    }
    return out;
  }
  if (q.key.startsWith('vowel:') && q.answer !== 'mukta') {
    const v = d.vowels.find((y) => y.name === q.answer);
    if (!v || !right.text.endsWith(v.sign)) return q;
    const prefix = right.text.slice(0, right.text.length - v.sign.length); // the letter (Letter Pop) or ◌ (Sign Mixer)
    const fresh: Option[] = [];
    for (const p of shuffle(d.partners('V:' + q.answer), rand)) {
      const pv = d.vowels.find((y) => 'V:' + y.name === p);
      if (!pv || q.options.some((o) => o.id === pv.name)) continue;
      fresh.push(pv.name === 'mukta' ? (prefix === '◌' ? { id: pv.name, text: 'no sign', gurmukhi: false } : { id: pv.name, text: prefix, gurmukhi: true }) : { id: pv.name, text: prefix + pv.sign, gurmukhi: true });
    }
    return swap(q, count, fresh);
  }
  if (q.key.startsWith('word:')) {
    const w = d.words.find((y) => y.id === q.answer);
    if (!w) return q;
    // Words that look like the right one: the most letters in common, then the same length.
    const mine = d.clusters(w.gurmukhi);
    const near = d.words
      .filter((o) => o.id !== w.id && o.english !== w.english && o.gurmukhi !== w.gurmukhi && !q.options.some((p) => p.id === o.id))
      .map((o) => { const c = d.clusters(o.gurmukhi); return { o, same: c.filter((y) => mine.includes(y)).length, len: Math.abs(c.length - mine.length), r: rand() }; })
      .filter((y) => y.same > 0)
      .sort((a, b) => b.same - a.same || a.len - b.len || a.r - b.r)
      .map(({ o }) => ({ id: o.id, text: o.gurmukhi, gurmukhi: true }));
    return swap(q, count, near);
  }
  return q;
}
// Word Builder gets look-alike spare letter bubbles (ਟ for ਤ), Sentence Bubbles a spare word from another sentence.
function buildLookAlike(q: Extract<Question, { kind: 'build' }>, count: number, d: AdaptData, rand: Rand): Question {
  const have = new Set(q.tiles.map((t) => t.text.normalize('NFC')));
  const spare: string[] = [];
  if (q.joiner === '') {
    for (const c of shuffle(q.answer, rand)) {
      const first = Array.from(c)[0];
      for (const p of shuffle(d.partners('L:' + first), rand)) {
        const t = (p.slice(2) + c.slice(first.length)).normalize('NFC');
        if (p.startsWith('L:') && !have.has(t) && !spare.includes(t)) { spare.push(t); break; }
      }
      if (spare.length >= count) break;
    }
  } else {
    const words = shuffle(d.sentences.flatMap((s) => s.words), rand);
    for (const w of words) { const t = w.normalize('NFC'); if (!have.has(t) && !spare.includes(t)) spare.push(t); if (spare.length >= Math.min(count, 1)) break; }
  }
  if (!spare.length) return q;
  const tiles: Tile[] = [...q.tiles];
  spare.forEach((text, i) => tiles.splice(Math.floor(rand() * (tiles.length + 1)), 0, { id: `x${i}`, text }));
  return { ...q, tiles };
}

// ---------- what the learner is told ----------
export function levelUpMessage(tier: number): string {
  const t = TIERS[clampTier(tier)];
  return `Level up! You are on ${t.name} now: ${t.about}.`;
}
export function levelDownMessage(tier: number): string {
  const t = TIERS[clampTier(tier)];
  return `Let us make it a little easier for a while. ${t.name}: ${t.about}.`;
}
export const MOVE_ON = 'You are doing great, shall we move on to the next step?';
export function masteredMessage(labels: string[]): string {
  if (!labels.length) return '';
  return `${labels.join(', ')} ${labels.length === 1 ? 'is' : 'are'} mastered. Well done!`;
}
export function addedMessage(labels: string[]): string {
  return labels.length ? `New for you: ${labels.join(', ')}. ${labels.length === 1 ? 'It' : 'They'} will come up from now on.` : 'You have opened everything in this game.';
}
export const STAY_MESSAGE = 'Of course. We will keep practising these, and ask again after a few more right answers.';
export function slippedMessage(labels: string[]): string {
  return labels.length ? `${labels.join(', ')} ${labels.length === 1 ? 'needs' : 'need'} a little more practice, so ${labels.length === 1 ? 'it is' : 'they are'} back in the mix.` : '';
}

// How many items of each game's list are open at the start (Match Pairs needs enough for its pairs).
export const START_OPEN: Record<GameId, number> = { 'letter-pop': 4, 'match-pairs': 6, 'sentence-bubbles': 3, 'word-builder': 4, 'trace-it': 4, 'sign-mixer': 3 };
