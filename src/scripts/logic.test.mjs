// Tests for src/scripts/logic.ts (feat_three_scripts). Run: npm run test:three-scripts
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { haveScripts, canHideGurmukhi, linesFor } from './logic.ts';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const v = { gurmukhi: 'ੴ ਸਤਿ ਨਾਮੁ', translit: 'ik oankaar sat naam', hindiTranslit: 'ੴ सति नामु', english: 'One', hindi: 'एक' };
const have = haveScripts([v]);
assert.deepEqual(have, { roman: true, devanagari: true, english: true, hindi: true });
assert.deepEqual(haveScripts(null), { roman: false, devanagari: false, english: false, hindi: false });
assert.equal(canHideGurmukhi(have, false, false), false);
assert.equal(canHideGurmukhi(have, true, false), true);
assert.equal(canHideGurmukhi({ ...have, roman: false }, true, false), false);
// Text passes through exactly as BaniDB gave it.
const all = linesFor(v, { gurmukhi: true, roman: true, devanagari: true });
assert.equal(all.roman, v.translit); assert.equal(all.devanagari, v.hindiTranslit); assert.equal(all.gurmukhi, true);
// Hidden Gurmukhi comes back when no other script has text for the verse.
assert.equal(linesFor({ gurmukhi: 'x' }, { gurmukhi: false, roman: true, devanagari: true }).gurmukhi, true);
assert.equal(linesFor(v, { gurmukhi: false, roman: true, devanagari: false }).gurmukhi, false);
// Wiring: the switch is on by default (owner, 25 Dec 2026: the letters are chosen on every Gurbani page), in the admin list, and the reader reads it.
assert.match(read('../content.tsx'), /feat_three_scripts: 'on'/);
assert.match(read('../../backend/server.js'), /key: 'feat_three_scripts'/);
assert.match(read('../Reader.tsx'), /on\('three_scripts'\)/);
console.log('three-scripts: all tests passed');
