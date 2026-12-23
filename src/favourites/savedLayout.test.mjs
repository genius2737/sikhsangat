// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/favourites/savedLayout.test.mjs
// The Saved screen layout (feat_design_saved): summary, filter pills, sections shown, and the switch wiring.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hasGlyph } from '../art/glyphs.ts';
import { QUOTES, SECTION_ICON, currentPick, pills, quotesShown, shownSections, summary } from './savedLayout.ts';
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const sec = (kind, label, k) => ({ kind, label, list: Array.from({ length: k }, (_, i) => ({ key: `${kind}:${i}` })) });
const two = [sec('bani', 'Nitnem', 3), sec('ang', 'Guru Granth Sahib', 1)];

test('summary counts every item and names each kind in screen order', () => {
  assert.deepEqual(summary(two, 0), { headline: '4 saved items', parts: 'Nitnem 3 · Guru Granth Sahib 1' });
  assert.deepEqual(summary([sec('ang', 'Guru Granth Sahib', 1)], 0), { headline: '1 saved item', parts: 'Guru Granth Sahib 1' });
  assert.deepEqual(summary(two, 2), { headline: '6 saved items', parts: 'Nitnem 3 · Guru Granth Sahib 1 · Saved quotes 2' });
  assert.deepEqual(summary([], 1), { headline: '1 saved item', parts: 'Saved quotes 1' });
});

test('pills: All first, one per kind with its count, Saved quotes last; none for a single kind', () => {
  assert.deepEqual(pills(two, 0).map((p) => `${p.id} ${p.count}`), ['all 4', 'bani 3', 'ang 1']);
  assert.deepEqual(pills(two, 2).map((p) => p.id), ['all', 'bani', 'ang', QUOTES]);
  assert.deepEqual(pills([sec('bani', 'Nitnem', 5)], 0), [], 'one kind: nothing to filter');
  assert.deepEqual(pills([], 3), [], 'only quotes: nothing to filter');
  assert.equal(pills([sec('bani', 'Nitnem', 1)], 1).length, 3, 'one kind and quotes: two to choose between');
});

test('a pick filters the sections and the quotes', () => {
  assert.equal(shownSections(two, 'all').length, 2);
  assert.deepEqual(shownSections(two, 'ang').map((s) => s.kind), ['ang']);
  assert.deepEqual(shownSections(two, QUOTES), [], 'Saved quotes alone hides the other sections');
  assert.ok(quotesShown('all') && quotesShown(QUOTES) && !quotesShown('bani'));
});

test('a pick whose last item was removed falls back to All', () => {
  assert.equal(currentPick('ang', two, 0), 'ang');
  assert.equal(currentPick('radio', two, 0), 'all');
  assert.equal(currentPick(QUOTES, two, 0), 'all', 'quotes gone');
  assert.equal(currentPick('bani', [sec('bani', 'Nitnem', 2)], 0), 'all', 'no pills left');
});

test('every section kind of the Saved screen has an icon that has a drawing', () => {
  const screen = read('../../app/favorites.tsx');
  const kinds = [...screen.matchAll(/\{ kind: '([a-z]+)', label:/g)].map((m) => m[1]);
  assert.ok(kinds.length >= 8, 'kinds found in app/favorites.tsx');
  for (const k of kinds) {
    assert.ok(SECTION_ICON[k], `an icon for ${k}`);
    assert.ok(hasGlyph(SECTION_ICON[k]), `${SECTION_ICON[k]} is drawn in src/art/glyphs.ts`);
  }
});

test('the switch: off by default, in the dashboard (not MVP), documented, read by the screen, old layout kept', () => {
  assert.match(read('../content.tsx'), /feat_design_saved: 'off'/);
  const server = read('../../backend/server.js');
  assert.ok(server.includes("key: 'feat_design_saved'"), 'admin switch');
  assert.ok(!/MVP_ON = \[[^\]]*'feat_design_saved'/.test(server), 'not on by default');
  assert.match(read('../../docs/FEATURE-SWITCHES.md'), /`feat_design_saved` \| off/);
  assert.ok(read('../../backend/adminpreview.js').includes("flag: 'feat_design_saved'"), 'Feature check row');
  const screen = read('../../app/favorites.tsx');
  assert.ok(/on\(SAVED_DESIGN_FLAG\)/.test(screen), 'the screen reads the switch');
  assert.ok(/<Group key=\{g\.kind\} title=\{g\.label\}>/.test(screen), 'the layout from before stays for the switch off');
});

console.log(`saved layout: ${n} checks passed`);
