import { LETTERS, Letter } from '../data/gurmukhi';

export const ROUND_LENGTH = 10;
const CHOICES = 4;

// 'glyph': show a letter, pick its name. 'name': show a name, pick the letter.
export type QuestionKind = 'glyph' | 'name';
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

export function makeRound(rand: () => number = Math.random, pool: Letter[] = LETTERS): Question[] {
  return shuffle(pool, rand)
    .slice(0, ROUND_LENGTH)
    .map((answer, i) => ({
      kind: i % 2 === 0 ? 'glyph' : 'name',
      answer,
      options: optionsFor(answer, pool, rand),
    }));
}

export function isCorrect(q: Question, choice: Letter): boolean {
  return choice.glyph === q.answer.glyph;
}
