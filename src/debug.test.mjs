// Run: npm run test:dev-notes
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEBUG, debugAsked } from './debug.ts';

assert.equal(debugAsked('?debug=1'), true);
assert.equal(debugAsked('?q=a&debug=1'), true);
assert.equal(debugAsked('?debug=10'), false);
assert.equal(debugAsked(''), false);
assert.equal(DEBUG, false, 'off when there is no address');

// Every developer note is behind DEBUG.
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const GATED = [
  'src/review/components.tsx', 'src/PreviewStamp.tsx',
  'src/library/components.tsx', 'src/library/KirtanLines.tsx', 'src/library/OpenKaraoke.tsx', 'src/library/ReaderAudio.tsx', 'src/library/SyncedText.tsx',
  'src/names/NameDetail.tsx', 'app/familytree/person.tsx', 'app/familytree/tree.tsx',
  'app/harmonium/glossary.tsx', 'src/harmonium/coachUi.tsx', 'src/harmonium/tutor.tsx',
  'src/sources/components.tsx', 'app/granths/read.tsx', // app/search.tsx has no developer note now: its chips show source names only
  'app/amritvela.tsx', 'app/sehaj-paath.tsx', 'src/sehajpaath/components.tsx',
];
for (const f of GATED) assert.match(read(f), /\bDEBUG\b[^\n]*(\?|&&|\|\|)|if \(!DEBUG/, `${f} shows its note without the debug check`);
assert.doesNotMatch(read('app/credits.tsx'), /waiting for BaniDB/i, 'the BaniDB note belongs in the admin Feature check');
assert.match(read('backend/admin.html'), /waiting for BaniDB/i);
console.log('ok  : developer notes');
