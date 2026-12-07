// "Behaviour after seeking", on the real files: jump to random times and compare the app's lit word with a plain
// straight-through search of the same file.  node scripts/timing/seek-check.mjs <folder of timing files>
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { currentWord, parseWords } from '../../src/library/wordsync.ts';
import { kirtanAt, parseKirtanLines } from '../../src/library/kirtansync.ts';

const dir = process.argv[2];
let bad = 0, files = 0, jumps = 0;
for (const name of readdirSync(dir).filter((n) => /^[0-9a-f]{12}\.json$/.test(n))) {
  const raw = JSON.parse(readFileSync(join(dir, name), 'utf8'));
  const id = name.slice(0, 12);
  const kirtan = raw.kind === 'kirtan';
  if (kirtan && raw.grade === 'C') continue;
  const tm = kirtan ? parseKirtanLines(raw, id) : parseWords(raw, id);
  if (!tm) { console.log(id, 'nothing to light'); continue; }
  const starts = kirtan ? tm.sequence.map((o) => o.start) : tm.starts;
  const end = starts[starts.length - 1] + 5;
  let seed = 7, wrong = 0;
  for (let k = 0; k < 500; k++, jumps++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const t = (seed / 2147483648) * end;
    let last = -1;
    for (let i = 0; i < starts.length && starts[i] <= t; i++) last = i;
    if (kirtan) { if (kirtanAt(tm, t).current !== last) wrong++; continue; }
    const cur = currentWord(tm, t);
    if (cur && (last < 0 || tm.at[last][0] !== cur[0] || tm.at[last][1] !== cur[1])) wrong++;
  }
  files++;
  if (wrong) { bad++; console.log(id, `${wrong} of 500 jumps lit the wrong word`); }
}
console.log(`seek check: ${files} files, ${jumps} random jumps, ${bad} files with a wrong result`);
process.exit(bad ? 1 : 0);
