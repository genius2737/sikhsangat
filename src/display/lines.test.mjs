// Words at the largest text size (critique M61). Run: npm run test:lines
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { APP_STEPS, LARGE_TEXT, letterColumns, linesShown } from './logic.ts';

assert.equal(linesShown(2, 1), 2);
assert.equal(linesShown(1, 1.25), 1);
for (const k of APP_STEPS.filter((s) => s >= LARGE_TEXT)) assert.equal(linesShown(1, k), undefined, `at ${k} times the words wrap, they are not cut`);
assert.equal(linesShown(2, 1 * 1.3), undefined, "the phone's own large text counts too");
assert.deepEqual([1, 1.25, 1.5, 1.75, 2].map(letterColumns), [5, 5, 4, 3, 3]);
console.log('ok  : a preview is cut only at the usual sizes, and the letter table takes fewer columns at large text');

// The four pages the critique named, and the rows they share: no fixed line limit on their words.
const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
for (const p of ['app/news.tsx', 'app/names.tsx', 'src/names/NameRow.tsx', 'app/sakhis.tsx', 'app/sakhi/[id].tsx', 'src/gurmukhi/LetterGrid.tsx', 'src/home/StoryOfTheDay.tsx', 'src/search/ResultRow.tsx']) {
  assert.ok(!/numberOfLines=\{\d+\}/.test(read(p)), `${p}: use numberOfLines={lines(n)} (src/display/lines.ts)`);
}
console.log('ok  : News, Baby names, Learn letters and Sakhis have no fixed line limit');
