// Saved progress of Alphabet and sounds (letters marked learned, practice scores). It was saved under the old
// section's key and now sits with the rest of the section's keys. Pure (storage is passed in), tested in Node.
export const LETTERS_KEY = 'sangat-saathi:learn:letters:v1';
export const OLD_LETTERS_KEY = 'sangat-saathi:gurmukhi:v1';

export type LettersProgress = { learned: string[]; best: number; rounds: number };
export const NO_LETTERS: LettersProgress = { learned: [], best: 0, rounds: 0 };

export function parseLetters(raw: string | null | undefined): LettersProgress {
  if (!raw) return NO_LETTERS;
  try {
    const p = JSON.parse(raw);
    return {
      learned: Array.isArray(p?.learned) ? p.learned.filter((g: unknown) => typeof g === 'string') : [],
      best: typeof p?.best === 'number' ? p.best : 0,
      rounds: typeof p?.rounds === 'number' ? p.rounds : 0,
    };
  } catch {
    return NO_LETTERS;
  }
}

type Store = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

// Safe to run any number of times. The old key is removed only after the new one is written.
export async function migrateLettersProgress(store: Store): Promise<void> {
  const old = await store.getItem(OLD_LETTERS_KEY);
  if (old == null) return;
  const now = await store.getItem(LETTERS_KEY);
  let next = old;
  if (now != null) {
    const a = parseLetters(now), b = parseLetters(old);
    next = JSON.stringify({ learned: [...new Set([...a.learned, ...b.learned])], best: Math.max(a.best, b.best), rounds: Math.max(a.rounds, b.rounds) });
  }
  await store.setItem(LETTERS_KEY, next);
  await store.removeItem(OLD_LETTERS_KEY);
}
