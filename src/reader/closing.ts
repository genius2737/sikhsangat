// A verse's closing mark (॥ or ।, with or without its verse number: ॥੧॥) must never wrap onto a line of its own, and
// it takes the last word with it so a line never holds one short word and a mark. Display only: those spaces become
// no-break spaces, the stored text is untouched (Gurbani stays exactly as BaniDB gives it, and a copy still takes the
// original). Every Text that shows Gurbani uses these.
const NBSP = '\u00a0';
export const isClosingMark = (word: string) => /^[॥।]/.test(word);

// The separator to put before word `k` of `words`: a no-break space before a closing mark and before the word the mark
// follows, else the normal space.
export const spaceBefore = (words: string[], k: number) =>
  (k > 0 && (isClosingMark(words[k]) || isClosingMark(words[k + 1] ?? '')) ? NBSP : ' ');

// A whole line joined the same way. Anything but the spaces is left exactly as it was.
export function joinClosingMarks(line: string) {
  const parts = String(line).split(/( +)/); // words at even places, the spaces between them at odd places
  const words = parts.filter((_, i) => i % 2 === 0);
  return parts.map((x, i) => (i % 2 && spaceBefore(words, (i + 1) / 2) === NBSP ? NBSP : x)).join('');
}
