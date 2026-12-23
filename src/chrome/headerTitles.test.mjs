// Tests for the screen names in the top bar (src/chrome/headerTitles.ts, feat_header_i18n, off by default).
// Run: node src/chrome/headerTitles.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HEADER_NEW, HEADER_REUSED, HEADER_TEXT, headerTitle } from './headerTitles.ts';
import { CHROME_TEXT, PENDING_NATIVE } from './strings.ts';

const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const GURMUKHI = /[਀-੿]/, DEVA = /[ऀ-ॿ]/;

// Every word is in the right script, none waits for a native check elsewhere, none is written twice.
for (const [en, v] of Object.entries(HEADER_TEXT)) {
  assert.ok(GURMUKHI.test(v.pa), `Punjabi has no Gurmukhi: ${en}`);
  assert.ok(DEVA.test(v.hi), `Hindi has no Devanagari: ${en}`);
  assert.ok(!PENDING_NATIVE.includes(en), `waiting for a native check, must stay English: ${en}`);
  assert.ok(!CHROME_TEXT[en], `already in src/chrome/strings.ts, take it from there: ${en}`);
}
for (const en of Object.keys(HEADER_NEW)) assert.ok(!HEADER_REUSED[en], `both new and copied: ${en}`);

// A copied word is the same as in the table it came from (named in the comment on its line).
const here = read('src/chrome/headerTitles.ts');
for (const [en, v] of Object.entries(HEADER_REUSED)) {
  const line = here.split('\n').find((l) => l.includes(`'${en}':`));
  const from = line.match(/\/\/ (src\/\S+\.ts)/)[1];
  const src = read(from);
  assert.ok(src.includes(v.pa) && src.includes(v.hi), `${en}: not the words of ${from}`);
}

// Off unless both switches are on and Punjabi or Hindi is chosen.
assert.equal(headerTitle('pa', 'Sangrand', true, true), 'ਸੰਗਰਾਂਦ');
assert.equal(headerTitle('hi', 'Sangrand', true, true), 'संगरांद');
assert.equal(headerTitle('pa', 'Settings', true, true), CHROME_TEXT['Settings'].pa, 'a name on Home or More keeps its words');
assert.equal(headerTitle('en', 'Sangrand', true, true), 'Sangrand');
assert.equal(headerTitle('pa', 'Sangrand', true, false), 'Sangrand', 'feat_header_i18n off keeps English');
assert.equal(headerTitle('hi', 'Sangrand', false, true), 'Sangrand', 'feat_chrome_i18n off keeps English');
assert.equal(headerTitle('pa', 'Settings', true, false), 'Settings', 'a Home word in the top bar also waits for the switch');
assert.equal(headerTitle('pa', 'Not a screen', true, true), 'Not a screen');
for (const en of PENDING_NATIVE) assert.equal(headerTitle('pa', en, true, true), en, `waiting for a native check: ${en}`);

// Every tr('...') in the root layout has its words or waits for a native check; no fixed English title is left there.
const layout = read('app/_layout.tsx');
const missing = [];
let n = 0;
for (const m of layout.matchAll(/\btr\('((?:[^'\\]|\\.)*)'\)/g)) {
  n++;
  const en = m[1];
  if (!HEADER_TEXT[en] && !CHROME_TEXT[en] && !PENDING_NATIVE.includes(en)) missing.push(en);
}
assert.ok(n >= 60, `only ${n} names go through tr()`);
assert.deepEqual(missing, [], 'top bar names with no Punjabi/Hindi:\n' + missing.join('\n'));
assert.deepEqual([...layout.matchAll(/title: '([A-Z][^']*)'/g)].map((m) => m[1]), [], 'a top bar name in fixed English');
assert.ok(layout.includes('const tr = useHeaderTitle()'));

// The native reader's list has every word, exactly as the app shows it.
const csv = read('docs/NATIVE-CHECK-HEADER-TITLES.csv');
for (const [en, v] of Object.entries(HEADER_TEXT)) {
  assert.ok(csv.includes(`"${en}","${v.pa}","${v.hi}"`), `docs/NATIVE-CHECK-HEADER-TITLES.csv differs from the app: ${en}`);
}

// The switch: off by default in the app and on the server, with its dashboard switch and preview card.
assert.match(read('src/content.tsx'), /feat_header_i18n: 'off'/);
const server = read('backend/server.js');
assert.match(server, /\{ key: 'feat_header_i18n', label: '[^']+', type: 'select', options: \['on', 'off'\] \}/);
const mvp = server.slice(server.indexOf('MVP_ON'), server.indexOf(']', server.indexOf('MVP_ON')));
assert.ok(!mvp.includes('feat_header_i18n'), 'not on by default');
assert.match(read('backend/adminpreview.js'), /flag: 'feat_header_i18n'/);
assert.match(read('backend/admin.html'), /feat_header_i18n: '/);
assert.match(read('docs/FEATURE-SWITCHES.md'), /\| `feat_header_i18n` \| off \|/);

console.log(`header titles: ${Object.keys(HEADER_TEXT).length} names (${Object.keys(HEADER_NEW).length} new drafts), ${n} top bar names checked`);
