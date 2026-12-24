// The Learn Gurmukhi / Punjabi coach: on a wrong answer it says, in plain words, what the learner picked, how to tell it apart,
// and (after more tries) shows the letter large and offers Show me. It also remembers which letters and signs were
// missed, on this phone only, for the Practice what I missed review.
// Pure functions only, like ./logic.ts: letter data and the two Gurmukhi helpers come in as arguments (CoachData),
// so src/learn/coach.test.mjs can run this file in Node. Rule-based: no network, no AI service, nothing recorded.
import type { Example, Letter, Sign, VowelSign } from '../data/gurmukhi';
import type { Confusion } from '../data/confusions';
import type { AgeGroup, Experience, Option, Pair, Question, Rand, Word } from './logic';

export type CoachData = {
  letters: Letter[]; vowels: VowelSign[]; signs: Sign[]; words: Word[]; confusions: Confusion[];
  clusters: (word: string) => string[]; unitsOf: (word: string, letters: string[]) => string[];
};
type Pick = Extract<Question, { kind: 'pick' }>;
type Build = Extract<Question, { kind: 'build' }>;
type Match = Extract<Question, { kind: 'match' }>;

export const BIG_AFTER = 2; // misses before the letter is shown large with its example word
export const SHOW_AFTER = 3; // misses before Show me is offered

// ---------- units: what a letter, vowel sign or sign is called and how it sounds ----------
export type Unit = { id: string; text: string; name: string; sound: string; example?: Example };
const MUKTA = { name: 'mukta', roman: 'a', sound: 'a short a, as in "about"', example: { word: 'ਘਰ', roman: 'ghar', meaning: 'home' } };
// Saved items and course units use slightly different sign ids ('sign:pairin-rara' / 'S:pairin').
const signId = (id: string) => (id.startsWith('pairin') ? 'pairin' : id);
const findSign = (d: CoachData, id: string) => d.signs.find((s) => signId(s.id) === id);

export function describe(id: string | undefined, d: CoachData): Unit | null {
  if (!id) return null;
  const kind = id.slice(0, 2), rest = id.slice(2);
  if (kind === 'L:') {
    const l = d.letters.find((y) => y.glyph === rest);
    return l ? { id, text: l.glyph, name: l.name, sound: l.sound, example: l.examples[0] } : null;
  }
  if (kind === 'V:') {
    if (rest === 'mukta') return { id, text: 'ਕ', name: MUKTA.name, sound: MUKTA.sound, example: MUKTA.example };
    const v = d.vowels.find((y) => y.name === rest);
    return v ? { id, text: 'ਕ' + v.sign, name: v.name, sound: v.sound, example: v.example } : null;
  }
  if (kind === 'S:') {
    const s = findSign(d, rest);
    return s ? { id, text: s.shown, name: s.name, sound: s.what, example: s.examples[0] } : null;
  }
  return null;
}

// The unit a saved answer key is about, or null for words, sentences and the like.
export function unitOfKey(key: string): string | null {
  const k = key.startsWith('coach:') ? key.slice(6) : key;
  if (/^[LVS]:./.test(k)) return k;
  const m = /^(letter|vowel|sign):(.+)$/.exec(k);
  if (!m) return null;
  return m[1] === 'letter' ? 'L:' + m[2] : m[1] === 'vowel' ? 'V:' + m[2] : 'S:' + signId(m[2]);
}

// ---------- the confusion table ----------
export const pairKey = (a: string, b: string) => [a, b].sort().join('|');
// Every tip for this pair (a pair can both look and sound alike), joined into one.
export function tipFor(a: string | undefined, b: string | undefined, d: CoachData): string {
  if (!a || !b || a === b) return '';
  const k = pairKey(a, b);
  return d.confusions.filter((c) => pairKey(c.a, c.b) === k).map((c) => c.tip).join(' ');
}
// The units the table says are easy to mix up with this one.
export function partnersOf(id: string, d: CoachData): string[] {
  return [...new Set(d.confusions.flatMap((c) => (c.a === id ? [c.b] : c.b === id ? [c.a] : [])))];
}

// Where two words first differ: the unit the right word has there and the one the chosen word has instead.
// A letter for a letter (or a sign for a sign) is preferred, so ਟੋਪੀ / ਤੋਪੀ gives ['L:ਟ', 'L:ਤ'].
export function wordSlip(target: string, got: string, d: CoachData): [string | undefined, string | undefined] {
  const L = d.letters.map((l) => l.glyph);
  const a = d.clusters(target), b = d.clusters(got);
  const real = (u: string) => !u.startsWith('X:');
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] === b[i]) continue;
    const ua = (a[i] ? d.unitsOf(a[i], L) : []).filter(real), ub = (b[i] ? d.unitsOf(b[i], L) : []).filter(real);
    const ta = ua.filter((u) => !ub.includes(u)), wb = ub.filter((u) => !ua.includes(u));
    for (const t of ta) { const w = wb.find((u) => u.slice(0, 2) === t.slice(0, 2)); if (w) return [t, w]; }
    if (ta.length || wb.length) return [ta[0], wb[0]];
  }
  return [undefined, undefined];
}

// ---------- the coach's note on a miss ----------
export type CoachNote = {
  why: string; // what the learner picked, in plain words
  fix: string; // how to find the right one
  tip: string; // the specific tip for this pair, from the confusion table ('' when there is none)
  big: Unit | null; // after BIG_AFTER misses: the letter or sign to look for, large, with its example word
  picked: Unit | null; // what was picked, shown beside it
  showMe: boolean; // after SHOW_AFTER misses
  show: string; // what Show me says
  focus: string | null; // the unit to remember as missed
  cheer: string;
};

const FIX: Record<string, string> = {
  'L:': 'Say the sound to yourself, then look at the whole shape of each letter before you tap.',
  'V:': 'Look where the sign sits: before the letter, after it, on top or underneath.',
  'S:': 'Look closely at the top of each word, and just under it, for the small marks.',
  word: 'Read it one letter at a time, from left to right. There is no hurry.',
  any: 'Read the question again slowly. There is no hurry.',
};
const fixFor = (id: string | null | undefined) => (id ? FIX[id.slice(0, 2)] ?? FIX.any : FIX.any);

// Short, kind words. Never "wrong".
export function cheer(age: AgeGroup, n: number): string {
  const lists: Record<string, string[]> = {
    little: ['Good try! Let us look together.', 'You are learning fast!', 'Oops is how we learn!'],
    seniors: ['Take your time. Every try helps.', 'You are doing well.', 'There is no hurry at all.'],
    other: ['Mistakes are how we learn.', 'Good try. You are getting closer.', 'Keep going. These two catch everyone out.'],
  };
  const list = lists[age === 'little' || age === 'seniors' ? age : 'other'];
  return list[Math.abs(n) % list.length];
}

function saysWhat(u: Unit): string {
  if (u.id.startsWith('L:')) return `That one is ${u.text}, ${u.name}. It says ${u.sound}.`;
  if (u.id === 'V:mukta') return 'That one has no vowel sign, so it has a short a.';
  if (u.id.startsWith('V:')) return `That one has ${u.name} (${u.text}): ${u.sound}.`;
  return `That one has ${u.name}.`;
}

function note(o: { target: string | null; wrong?: string; why: string; misses: number; show: string; d: CoachData; age: AgeGroup; fix?: string }): CoachNote {
  const big = o.misses >= BIG_AFTER ? describe(o.target ?? undefined, o.d) : null;
  return {
    why: o.why,
    fix: o.fix ?? fixFor(o.target),
    tip: tipFor(o.target ?? undefined, o.wrong, o.d),
    big,
    picked: big && o.wrong ? describe(o.wrong, o.d) : null,
    showMe: o.misses >= SHOW_AFTER,
    show: o.show,
    focus: o.target,
    cheer: cheer(o.age, o.misses - 1),
  };
}

const meaning = (word: string, d: CoachData) => d.words.find((w) => w.gurmukhi === word.normalize('NFC').trim())?.english;
const isGlyph = (s: string, d: CoachData) => d.letters.some((l) => l.glyph === s);

// Letter Pop and every multiple-choice question: the learner tapped `chosenId`, and this is miss number `misses`.
export function coachPick(q: Pick, chosenId: string, misses: number, d: CoachData, age: AgeGroup = 'adults'): CoachNote {
  const right = q.options.find((o) => o.id === q.answer), got = q.options.find((o) => o.id === chosenId);
  const base = { misses, show: `Here it is. ${q.explain}`, d, age };
  const unit = unitOfKey(q.key);
  // Practice what I missed: the option ids are the units themselves.
  if (q.key.startsWith('coach:')) {
    const w = describe(chosenId, d);
    return note({ ...base, target: q.answer, wrong: chosenId, why: w ? saysWhat(w) : 'Not that one.' });
  }
  // A letter (or, with only mukta taught, a letter standing for "no sign"): the option ids are the letters.
  if (unit && (unit.startsWith('L:') || (unit.startsWith('V:') && isGlyph(q.answer, d)))) {
    const target = 'L:' + q.answer, wrong = 'L:' + chosenId, w = describe(wrong, d);
    return note({ ...base, target, wrong, why: w ? saysWhat(w) : 'That is a different letter.' });
  }
  if (unit?.startsWith('V:')) {
    const wrong = 'V:' + chosenId, w = describe(wrong, d);
    return note({ ...base, target: unit, wrong, why: w ? saysWhat(w) : 'That one has a different vowel sign.' });
  }
  if (unit?.startsWith('S:')) {
    // Options are words; exactly one has the sign. Did the chosen word have a look-alike sign instead?
    const has = got ? d.unitsOf(got.text, d.letters.map((l) => l.glyph)) : [];
    const wrong = partnersOf(unit, d).find((p) => has.includes(p));
    const name = describe(unit, d)?.name ?? 'that sign';
    const w = describe(wrong, d);
    return note({ ...base, target: unit, wrong, why: got ? `${got.text} does not have ${name}.${w ? ` It has ${w.name}.` : ''}` : `That word does not have ${name}.` });
  }
  // Words: compare the two spellings, or say what the chosen word means.
  if (right?.gurmukhi && got?.gurmukhi) {
    const [target, wrong] = wordSlip(right.text, got.text, d);
    const m = meaning(got.text, d);
    return note({ ...base, target: target ?? null, wrong, fix: FIX.word, why: m ? `${got.text} means "${m}".` : `${got.text} is a different word.` });
  }
  return note({ ...base, target: null, why: got ? `"${got.text}" is not the one.` : 'Not that one.', fix: FIX.any });
}

// Word Builder, spelling and putting words in order: `chosen` is what is in the answer row.
export function coachBuild(q: Build, chosen: string[], misses: number, d: CoachData, age: AgeGroup = 'adults'): CoachNote {
  const same = (a = '', b = '') => a.normalize('NFC') === b.normalize('NFC');
  let k = chosen.findIndex((c, i) => !same(c, q.answer[i]));
  if (k < 0) k = Math.min(chosen.length, q.answer.length - 1);
  const want = q.answer[k], got = chosen[k];
  const answer = `${q.answer.join(q.joiner)}${q.end ?? ''}`;
  const base = { misses, show: `Here it is: ${answer}. Now build it yourself.`, d, age };
  const where = k === 0 ? 'first' : 'next';
  if (q.joiner === ' ') {
    // Words in order. The word that belongs here is shown large after two misses.
    const n = note({ ...base, target: null, why: got ? `${got} does not come ${where}.` : `Something else comes ${where}.`, fix: `Read the line above the bubbles, then find the word that comes ${where}.` });
    const m = meaning(want, d);
    return { ...n, big: misses >= BIG_AFTER ? { id: 'word', text: want, name: m ?? '', sound: '' } : null };
  }
  const [target, wrong] = got ? wordSlip(want, got, d) : [undefined, undefined];
  const w = describe(wrong, d);
  return note({ ...base, target: target ?? null, wrong, why: w ? saysWhat(w) : got ? `${got} does not come ${where}.` : `Something else comes ${where}.`, fix: 'Say the word slowly, one sound at a time. Which sound comes next?' });
}

// Match Pairs: the learner joined `leftId` with the partner of `rightId`.
export function coachMatch(q: Match, leftId: string, rightId: string, misses: number, d: CoachData, age: AgeGroup = 'adults'): CoachNote {
  const pairOf = (id: string) => q.pairs.find((p) => p.id === id) as Pair;
  const l = pairOf(leftId), r = pairOf(rightId);
  const target = unitOfKey(l.key), wrong = unitOfKey(r.key) ?? undefined;
  return note({
    misses, d, age, target, wrong,
    why: `"${r.right}" goes with ${r.left}, not with ${l.left}.`,
    fix: 'Look at the one on the left, say it to yourself, then find its partner.',
    show: `${l.left} goes with "${l.right}". Tap them both.`,
  });
}

// ---------- what was missed: saved on this phone only ----------
export type MissItem = { n: number; last: string }; // misses still to practise away, and the day of the last one
export type CoachState = { v: 1; miss: Record<string, MissItem> };
export const EMPTY_COACH: CoachState = { v: 1, miss: {} };
export const MAX_MISSES = 5;

export function noteMiss(s: CoachState, unit: string | null, today: string): CoachState {
  if (!unit) return s;
  const n = Math.min(MAX_MISSES, (s.miss[unit]?.n ?? 0) + 1);
  return { ...s, miss: { ...s.miss, [unit]: { n, last: today } } };
}
// A right answer at the first try practises one miss away; at zero the item leaves the list.
export function noteRight(s: CoachState, unit: string | null): CoachState {
  if (!unit || !s.miss[unit]) return s;
  const n = s.miss[unit].n - 1;
  const miss = { ...s.miss };
  if (n <= 0) delete miss[unit]; else miss[unit] = { ...miss[unit], n };
  return { ...s, miss };
}
// Undo of "Clear my list": what was on it comes back, beside anything missed since.
export const restoreMissed = (s: CoachState, old: CoachState): CoachState => ({ ...s, miss: { ...old.miss, ...s.miss } });
// The most missed first, then the most recent. With `known`, only units already taught (the course).
export function missedUnits(s: CoachState, known?: Set<string>, max = 99): string[] {
  return Object.entries(s.miss)
    .filter(([u]) => !known || known.has(u))
    .sort(([a, x], [b, y]) => y.n - x.n || y.last.localeCompare(x.last) || a.localeCompare(b))
    .slice(0, max)
    .map(([u]) => u);
}
export function parseCoach(raw: string | null | undefined): CoachState {
  try {
    const o = JSON.parse(raw ?? '');
    const miss: Record<string, MissItem> = {};
    if (o && typeof o.miss === 'object' && o.miss) {
      for (const [u, it] of Object.entries(o.miss as Record<string, MissItem>)) {
        const n = Math.floor(Number(it?.n));
        if (/^[LVS]:./.test(u) && n > 0) miss[u] = { n: Math.min(MAX_MISSES, n), last: typeof it.last === 'string' ? it.last : '' };
      }
    }
    return { v: 1, miss };
  } catch {
    return EMPTY_COACH;
  }
}

// ---------- Practice what I missed ----------
function shuffle<T>(list: T[], rand: Rand): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// One question per missed unit: find it among the units it is easy to mix up with, so the learner practises the
// exact difference. Key 'coach:<unit>', level 0. With `known` (the course), only taught units are used.
export function practiceQuestion(id: string, d: CoachData, x: Experience, rand: Rand, known?: Set<string>): Pick | null {
  const u = describe(id, d);
  if (!u) return null;
  const kind = id.slice(0, 2);
  const ok = (p: string) => p !== id && p.slice(0, 2) === kind && (!known || known.has(p)) && !!describe(p, d);
  const pool = kind === 'L:' ? d.letters.map((l) => 'L:' + l.glyph) : kind === 'V:' ? ['V:mukta', ...d.vowels.map((v) => 'V:' + v.name)] : d.signs.map((s) => 'S:' + signId(s.id));
  // ḍaḍḍa and dadda differ only by their dots, so they count as one name here.
  const nameOf = (p: string) => describe(p, d)?.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const sameName = (p: string, chosen: string[]) => [id, ...chosen].some((c) => nameOf(c) === nameOf(p));
  const want = Math.max(2, x.bubbles) - 1;
  const others: string[] = [];
  for (const p of [...shuffle(partnersOf(id, d), rand), ...shuffle([...new Set(pool)], rand)]) {
    if (others.length >= want) break;
    if (ok(p) && !others.includes(p) && (kind !== 'L:' || !sameName(p, others) || partnersOf(id, d).includes(p))) others.push(p);
  }
  if (!others.length) return null;
  const opt = (p: string): Option => ({ id: p, text: describe(p, d)!.text, gurmukhi: true });
  const letter = d.letters.find((l) => 'L:' + l.glyph === id);
  const prompt = kind === 'L:'
    ? { text: `Find ${u.name}${letter ? ` (${letter.roman})` : ''}`, english: u.sound, say: u.text }
    : kind === 'V:'
      ? { text: id === 'V:mukta' ? 'Find the letter with no vowel sign' : `Find ${u.name}`, english: u.sound, say: u.text }
      : { text: `Find ${u.name}`, english: u.sound };
  const tip = partnersOf(id, d).filter((p) => others.includes(p)).map((p) => tipFor(id, p, d)).join(' ');
  return {
    kind: 'pick', level: 0, key: 'coach:' + id, prompt,
    options: shuffle([id, ...others], rand).map(opt), answer: id,
    explain: `${u.text} is ${u.name}${u.example ? `, as in ${u.example.word} (${u.example.roman}, ${u.example.meaning})` : ''}.${tip ? ' ' + tip : ''}`,
  };
}
export function practiceRound(s: CoachState, d: CoachData, x: Experience, rand: Rand, known?: Set<string>): Question[] {
  return missedUnits(s, known, x.roundLength).map((u) => practiceQuestion(u, d, x, rand, known)).filter((q): q is Pick => !!q);
}
export function practiceIntro(count: number): string {
  if (!count) return 'Nothing to practise right now. When a letter or sign trips you up, it will wait for you here.';
  return `${count === 1 ? 'One letter or sign' : `${count} letters and signs`} you found tricky. Each one is shown next to the ones it is easy to mix up with. Get one right and it moves off the list.`;
}
