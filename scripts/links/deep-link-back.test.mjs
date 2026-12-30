// A screen opened by its own address still has a way back (job 64): the root stack names the tabs as its first screen,
// so expo-router puts Home under a deep link. Also: a bani folder address with no bani says so, not "Bani NaN".
// Static checks of the source. Run: node scripts/links/deep-link-back.test.mjs (also part of npm test --prefix backend).
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

assert.match(read('app/_layout.tsx'), /export const unstable_settings = \{ initialRouteName: '\(tabs\)' \};/);
console.log('ok  : a deep link has Home under it');
const bani = read('app/paath/bani.tsx');
// folderFor took a third argument in a92180c (the Library track counts), so match the call by its opening only.
const guard = bani.search(/if \(!\(baniId > 0\)[^\n]*\) return <Screen/), folder = bani.indexOf('folderFor(items, baniId');
assert.ok(guard > 0 && folder > 0 && guard < folder, 'the no-bani guard comes before the folder is built');
console.log('ok  : a bani folder address without a bani asks to choose one');
