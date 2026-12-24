// Run: npm run test:dev-notes
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { DEBUG, debugAsked } from './debug.ts';

assert.equal(debugAsked('?debug=1'), true);
assert.equal(debugAsked('?q=a&debug=1'), true);
assert.equal(debugAsked('?debug=10'), false);
assert.equal(debugAsked(''), false);
assert.equal(DEBUG, false, 'off when there is no address');

// Every developer note is behind DEBUG.
// Read as git stores it (LF). On a Windows checkout (core.autocrlf, CRLF) each split line keeps a \r, and noComment's
// `.*$` cannot reach past it, so a comment was taken for code (src/listen/logic.ts:25, "app owner" in a comment).
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const GATED = [
  'src/review/components.tsx', 'src/PreviewStamp.tsx',
  'src/library/components.tsx', 'src/library/KirtanLines.tsx', 'src/library/OpenKaraoke.tsx', 'src/library/ReaderAudio.tsx', 'src/library/SyncedText.tsx',
  'src/names/NameDetail.tsx', 'app/familytree/person.tsx', 'app/familytree/tree.tsx',
  'src/harmonium/pages/glossary.tsx', 'src/harmonium/coachUi.tsx', 'src/harmonium/tutor.tsx',
  'src/sources/components.tsx', 'app/granths/read.tsx', // app/search.tsx has no developer note now: its chips show source names only
  'app/sehaj-paath.tsx', 'src/sehajpaath/components.tsx',
];
for (const f of GATED) assert.match(read(f), /\bDEBUG\b[^\n]*(\?|&&|\|\|)|if \(!DEBUG/, `${f} shows its note without the debug check`);
assert.doesNotMatch(read('app/amritvela.tsx'), /permission|pending|DEBUG/i, 'the Amritvela page has no developer note: its permission line is gone (owner, 24 Dec 2026)');
assert.doesNotMatch(read('app/credits.tsx'), /waiting for BaniDB/i, 'the BaniDB note belongs in the admin Feature check');
assert.match(read('backend/admin.html'), /waiting for BaniDB/i);
// The owner still sees what waits for review on the dashboard.
assert.match(read('backend/admin.html'), /<h2>Waiting for review<\/h2>/);

// ---------- Source scan: no developer note reaches a user without the DEBUG check ----------
const ROOT = new URL('../', import.meta.url);
const walk = (dir) => readdirSync(new URL(dir, ROOT), { withFileTypes: true }).flatMap((e) => {
  const rel = `${dir}/${e.name}`;
  if (e.isDirectory()) return e.name === 'node_modules' ? [] : walk(rel);
  return /\.(tsx?|mjs)$/.test(e.name) && !/\.test\.|\.d\.ts$/.test(e.name) ? [rel] : [];
});
const SOURCES = [...walk('app'), ...walk('src')];
const SCREENS = SOURCES.filter((f) => f.endsWith('.tsx'));
const isComment = (l) => /^\s*(\/\/|\*|\/\*|\{\s*\/\*)/.test(l);
// A use counts as checked when DEBUG is on the same line or the line before (a ternary split over two lines).
const guarded = (lines, i) => /\bDEBUG\b/.test(lines[i]) || (i > 0 && /\bDEBUG\b/.test(lines[i - 1]));

const DEV_WORDS = /waiting for review|shown to everyone|owner is checking|native speaker|not yet checked by|permission reported|waiting for BaniDB|admin dashboard|app owner|timing not verified|highlighting is not verified|not verified by ear|commit [0-9a-f]{7}/i;
// A line comment, but not the // inside an address such as https://.
const noComment = (l) => l.replace(/(^|[^:])\/\/.*$/, '$1');
const misses = [];

// 1. Developer wording kept as a string in a .ts file: it is marked as a developer note, and the name it is kept
//    under (NAME, or OBJ.key inside an object) is added to the names checked in 3, so a new note is covered by itself.
const DERIVED = [];
for (const f of SOURCES.filter((x) => x.endsWith('.ts'))) {
  let obj = '';
  read(f).split('\n').forEach((l, i) => {
    const top = l.match(/^export const (\w+)/);
    if (top) obj = top[1];
    if (isComment(l)) return;
    const code = noComment(l);
    if (!/['"`]/.test(code) || !DEV_WORDS.test(code)) return;
    if (!/debug=1/.test(l)) misses.push(`${f}:${i + 1} has developer wording not marked "?debug=1 only"`);
    const key = !top && obj && l.match(/^\s+['"]?(\w+)['"]?\s*:/);
    if (top) DERIVED.push(new RegExp(`\\b${top[1]}\\b`));
    else if (key) DERIVED.push(new RegExp(`\\b${obj}\\.${key[1]}\\b`));
  });
}
// The names this scan must find in 1 today (if one goes missing, the derivation above broke).
for (const name of ['NOT_VERIFIED_LABEL', 'NOT_VERIFIED_NOTE', 'TIER_NOTE\\.unverified', 'TEXT\\.notChecked']) {
  assert.ok(DERIVED.some((re) => re.source.includes(name)), `the scan no longer finds the note ${name}`);
}

// 2. Developer wording written straight into a screen.
for (const f of SCREENS) {
  const lines = read(f).split('\n');
  lines.forEach((l, i) => { if (!isComment(l) && DEV_WORDS.test(noComment(l)) && !guarded(lines, i)) misses.push(`${f}:${i + 1} has developer wording without DEBUG`); });
}

// 3. The developer-note texts, by name: every screen line that shows one is behind DEBUG.
const NOTES = [
  /\bTIER_NOTE\b/, /\bNOT_VERIFIED_LABEL\b/, /\bNOT_VERIFIED_NOTE\b/, /\bNOT_VERIFIED\b/, /\bTIMING_NOTE\b/, /\bSOURCE_FOLDER\b/,
  /SOUND_TEXT\.reported/, /TEXT\.notChecked/, /\bPA_REVIEW\b/, /CHEER_PA\.review/, /\bS\.reviewNote\b/, /\btrack\.timing\b/,
  /\bL\.needsReview\b/,
  ...DERIVED.filter((re) => !re.source.includes('REVIEW_TEXT')), // REVIEW_TEXT: the ReviewNote check below
];
// Skipped: imports, and a screen's own definition of a note text (export const NOTE = '...').
const definition = (l) => /^\s*import\b/.test(l) || /^\s*export type\b/.test(l) || /^\s*export const \w+\s*(:[^=]+)?=\s*['"`]/.test(l);
for (const f of SCREENS) {
  const lines = read(f).split('\n');
  lines.forEach((l, i) => {
    if (isComment(l) || definition(l)) return;
    for (const re of NOTES) if (re.test(noComment(l)) && !guarded(lines, i)) misses.push(`${f}:${i + 1} shows ${re.source} without DEBUG`);
  });
}
// The "waiting for review" note is a whole component: it must return nothing without DEBUG.
assert.match(read('src/review/components.tsx'), /export function ReviewNote\(\) \{[^}]*if \(!DEBUG\) return null;/, 'ReviewNote shows without DEBUG');
for (const f of SCREENS) if (f !== 'src/review/components.tsx' && /\bREVIEW_TEXT\b/.test(read(f))) misses.push(`${f} shows REVIEW_TEXT outside ReviewNote`);
assert.deepEqual(misses, [], `developer notes that reach users:\n${misses.join('\n')}`);

// 4. The review note itself says something true: only the preview server ever sends "review".
const { REVIEW_TEXT } = await import('./review/logic.ts');
assert.doesNotMatch(`${REVIEW_TEXT.title} ${REVIEW_TEXT.body}`, /before it is shown to everyone/i);
assert.match(REVIEW_TEXT.title, /preview/i);
console.log('ok  : developer notes (source scan of', SCREENS.length, 'screens)');
