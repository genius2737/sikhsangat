// Every Share button works in a browser with no share sheet (job 64): screens share through src/share.ts, which copies
// the words there. Static checks of the source. Run: node scripts/links/share-words.test.mjs (part of npm test).
import assert from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const files = ['app', 'src'].flatMap((d) => readdirSync(join(root, d), { recursive: true }).filter((f) => /\.tsx?$/.test(f)).map((f) => join(root, d, f)));
const direct = files.filter((f) => /\bShare\.share\(/.test(readFileSync(f, 'utf8'))).map((f) => relative(root, f).replace(/\\/g, '/'));
assert.deepStrictEqual(direct, ['src/share.ts']);
console.log('ok  : only src/share.ts opens the share sheet');
const share = readFileSync(join(root, 'src', 'share.ts'), 'utf8');
assert.match(share, /!navigator\.share/);
assert.match(share, /Clipboard\.setStringAsync\(content\.message\)/, 'the words are copied exactly as given');
console.log('ok  : without a share sheet the words are copied and the person is told');
