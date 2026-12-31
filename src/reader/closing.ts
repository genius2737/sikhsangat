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

// The mark itself (॥੨ ॥) must not break between its ॥ and its number either: a browser may, so a word joiner (no width,
// drawn by no font) stands between them. For the text on the screen only, after the join above.
export const keepMark = (text: string) => text.replace(/([॥।])(?=[੦-੯०-९0-9])/g, '$1\u2060');

// Larivaar: the words joined, as in a hand-written Saroop. A line that is too long breaks between two words (a space of no
// width), never inside one, and the closing mark goes with the last word.
export const larivaarLine = (line: string) => keepMark(line.trim().replace(/\s+(?=[॥।])/g, '\u2060').replace(/\s+/g, '\u200b'));

// A meaning as it is shown (job 214). BaniDB's Hindi text has "~" where a comma belongs and no space
// after a danda, and a few meanings lack their last closing bracket. Its Punjabi text has the ਟਿੱਪੀ or ਅੱਧਕ typed before the ਔਂਕੜ
// it stands with (ਹੰੁਦਾ), which a screen draws as a dotted ring: the two signs change places. Display only: the stored text is untouched.
// BaniDB's English has the same "~" ("By Guru's Grace ~"): at an end it goes, after a stop or a colon it is a space, else a comma.
export function tidyMeaning(text: string) {
  const bare = String(text).replace(/^\s*~\s*|\s*~\s*$/g, '');
  if (!/[\u0900-\u0a7f]/.test(bare)) return bare.replace(/([.,:;!?])\s*~\s*/g, '$1 ').replace(/\s*~\s*/g, ', ');
  let s = bare.replace(/([ੰੱਂ])([ੁੂ])/g, '$2$1').replace(/\s*~\s*/g, ', ').replace(/([।॥])(?=[ऀ-ॣ॰-ॿਁ-੥ੰ-੶(])/g, '$1 ').trimEnd();
  const open = (s.match(/\(/g)?.length ?? 0) - (s.match(/\)/g)?.length ?? 0);
  if (open > 0) s = s.replace(/\s*((?:[।॥][੦-੯0-9]*)*)$/, (_, end) => ')'.repeat(open) + (end ? ' ' + end : ''));
  return joinClosingMarks(s);
}

// The same meaning as it is copied or shared: written as on the screen ("~" was still in every copied meaning), with
// ordinary spaces. For meanings only: a line of Gurbani is always copied exactly as BaniDB gives it.
export const copyMeaning = (text: string) => tidyMeaning(text).replace(/\u00a0/g, ' ');
