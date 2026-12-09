// A verse's closing mark (॥ or ।, with or without its verse number: ॥੧॥) must never wrap onto a line of its own on a
// wide screen. Display only: the space before the mark becomes a no-break space, the stored text is untouched
// (Gurbani stays exactly as BaniDB gives it, and a copy still takes the original).
const NBSP = ' ';
export const isClosingMark = (word: string) => /^[॥।]/.test(word);

// The separator to put before word `k` of `words`: a no-break space before a closing mark, else the normal space.
export const spaceBefore = (words: string[], k: number) => (k > 0 && isClosingMark(words[k]) ? NBSP : ' ');

// A whole line with every closing mark joined to the word before it.
export const joinClosingMarks = (line: string) => line.replace(/\s+(?=[॥।])/g, NBSP);
