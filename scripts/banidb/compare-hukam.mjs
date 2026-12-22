// Prints where backend/dailyhukamnama.js fromBaniDB and the app's toHukamnama (src/api/banidb.ts) read a saved Hukamnama
// differently. Offline, on scripts/banidb/fixtures/hukamnama-today.json. Used while verifying.
//   node scripts/banidb/compare-hukam.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import '../test-mocks/register.mjs';
const B = await import('../../src/api/banidb.ts');
const daily = createRequire(import.meta.url)('../../backend/dailyhukamnama.js');
const h = JSON.parse(readFileSync(new URL('fixtures/hukamnama-today.json', import.meta.url), 'utf8'));
const app = B.toHukamnama(h).verses, srv = daily.fromBaniDB(h).lines;
const raw = h.shabads.flatMap((s) => s.verses);
let same = true;
app.forEach((v, i) => {
  for (const [a, s] of [['gurmukhi', 'gurmukhi'], ['english', 'english'], ['translit', 'translit'], ['punjabi', 'punjabi'], ['hindi', 'hindi'], ['hindiTranslit', 'translitHi']]) {
    const x = v[a] ?? '', y = srv[i][s] ?? '';
    if (x !== y) { same = false; console.log(`line ${i} ${a}: app ${JSON.stringify(x)} | server ${JSON.stringify(y)} | BaniDB pu keys ${Object.keys(raw[i].translation?.pu ?? {}).join(',')}`); }
  }
});
console.log(same ? 'the same' : 'differ');
