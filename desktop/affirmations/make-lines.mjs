// Writes lines.json (the built-in affirmations: English and Punjabi) from src/affirmations/words.ts, so the Windows program
// and the app share one set of words. Run from the repository: node desktop/affirmations/make-lines.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync(new URL('../../src/affirmations/words.ts', import.meta.url), 'utf8');
const out = {};
const block = /theme\('(\w+)',\s*'(\w+)',\s*\[([\s\S]*?)\n  \]\)/g;
let m;
while ((m = block.exec(src))) {
  const rows = [...m[3].matchAll(/\[\s*'((?:[^'\\]|\\.)*)'\s*,\s*'((?:[^'\\]|\\.)*)'\s*\]/g)].map((r) => ({ en: r[1].replace(/\\'/g, "'"), pa: r[2].replace(/\\'/g, "'") }));
  out[m[1]] = rows;
}
const total = Object.values(out).reduce((n, r) => n + r.length, 0);
if (total < 90) throw new Error('Only ' + total + ' lines were read from words.ts');
writeFileSync(new URL('./lines.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log('lines.json:', Object.keys(out).join(', '), total, 'lines');
