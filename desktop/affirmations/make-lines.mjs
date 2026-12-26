// Writes lines.json (the built-in affirmations: English and Punjabi) from src/affirmations/words.ts, so the Windows program
// and the app share one set of words. Run from the repository: node desktop/affirmations/make-lines.mjs
import { writeFileSync } from 'node:fs';
import { WORDS } from '../../src/affirmations/words.ts';
const out = {};
for (const w of WORDS) (out[w.theme] ??= []).push({ en: w.en, pa: w.pa });
writeFileSync(new URL('./lines.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
console.log('lines.json:', Object.keys(out).join(', '), WORDS.length, 'lines');
