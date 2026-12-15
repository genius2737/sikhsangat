import { EASY_LETTERS, LETTERS, type Letter } from '../data/gurmukhi.ts';

export const ROUND_LENGTH = 10;
const CHOICES = 4;

// 'glyph': show a letter, pick its name. 'name': show a name, pick the letter.
// 'sound': hear a letter, pick it (feat_gurmukhi_sound).
export type QuestionKind = 'glyph' | 'name' | 'sound';
export type Question = { kind: QuestionKind; answer: Letter; options: Letter[] };

function shuffle<T>(list: T[], rand: () => number): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Several letters share a plain name (ਡ/ਦ "dadda", ਠ/ਥ "thattha", ...), so
// options never repeat a name; otherwise a question could have two right answers.
function optionsFor(answer: Letter, pool: Letter[], rand: () => number): Letter[] {
  const picked: Letter[] = [answer];
  for (const l of shuffle(pool, rand)) {
    if (picked.length === CHOICES) break;
    if (!picked.some((p) => p.name === l.name)) picked.push(l);
  }
  return shuffle(picked, rand);
}

// beginner: nothing finished yet, so the questions ask about the easy letters.
export function makeRound(rand: () => number = Math.random, pool: Letter[] = LETTERS, bySound = false, beginner = false): Question[] {
  const easy = beginner ? pool.filter((l) => EASY_LETTERS.includes(l.glyph)) : [];
  return shuffle(easy.length >= ROUND_LENGTH ? easy : pool, rand)
    .slice(0, ROUND_LENGTH)
    .map((answer, i) => ({
      kind: bySound ? 'sound' : i % 2 === 0 ? 'glyph' : 'name',
      answer,
      options: optionsFor(answer, pool, rand),
    }));
}

export function isCorrect(q: Question, choice: Letter): boolean {
  return choice.glyph === q.answer.glyph;
}
