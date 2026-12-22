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
assert.ok(bani.indexOf('if (!(baniId > 0)) return') > 0 && bani.indexOf('if (!(baniId > 0)) return') < bani.indexOf('folderFor(items, baniId')); // no ")": job 213 added a third argument
console.log('ok  : a bani folder address without a bani asks to choose one');
