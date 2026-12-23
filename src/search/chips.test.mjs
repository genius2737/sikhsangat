// Search chips really change what is listed (task "unchecked", docs/UNCHECKED-AUDIT.md). Drives the same pure
// functions app/search.tsx and src/search/SectionResults.tsx call, on the bani list the app bundles.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/search/chips.test.mjs (also part of backend npm test).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from './logic.ts';
import { SCOPES, GURBANI_SCOPES, sectionsFor, sourceAfterScope } from './scopes.ts';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const BANIS = JSON.parse(read('./banis.json')).banis;
const idx = L.buildIndex([...L.destinationItems(() => true, true), ...L.baniItems(BANIS)]);

// What the screen shows: searchIndex with the chip, then fromSource again (app/search.tsx shownLocal).
const shown = (q, source) => L.fromSource(L.searchIndex(idx, q, { source }), source);
const ids = (hits) => hits.map((h) => h.item.id).sort();

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('the source chip changes the result list (jaap: Guru Granth Sahib vs Dasam Granth)', () => {
  const all = shown('jaap', 'all');
  const g = shown('jaap', 'G');
  const d = shown('jaap', 'D');
  assert.ok(g.length > 0 && d.length > 0, 'both sources have a bani for "jaap"');
  assert.notDeepEqual(ids(g), ids(d), 'G and D give different rows');
  assert.ok(g.every((h) => h.item.source === 'G'), 'G chip: only Guru Granth Sahib banis');
  assert.ok(d.every((h) => h.item.source === 'D'), 'D chip: only Dasam Granth banis');
  assert.ok(all.length > g.length && all.length > d.length, '"All" lists more than either source');
  assert.ok(all.some((h) => h.item.kind === 'go'), '"All" keeps screens; a source chip drops them');
  assert.ok(!g.some((h) => h.item.kind === 'go'));
});

test('every source chip leaves only that source, and every bani in it comes back with its own chip', () => {
  for (const s of L.SOURCES) {
    const inSource = L.baniItems(BANIS).filter((b) => b.source === s);
    for (const b of inSource.slice(0, 5)) {
      const hits = shown(b.title, s);
      assert.ok(hits.every((h) => h.item.source === s), `${s}: ${b.title}`);
      assert.ok(hits.some((h) => h.item.id === b.id), `${s}: "${b.title}" finds itself`);
    }
  }
});

test('BaniDB is asked with the chosen source, so online lines change too', () => {
  assert.match(L.baniDbPlan('ਹਰਿ', 'D').url, /[?&]source=D(&|$)/);
  assert.match(L.baniDbPlan('ਹਰਿ', 'all').url, /[?&]source=all(&|$)/);
  assert.notEqual(L.baniDbPlan('ਹਰਿ', 'G').url, L.baniDbPlan('ਹਰਿ', 'N').url);
});

test('tapping a chip picks it, tapping it again goes back to All', () => {
  let src = 'all';
  src = L.pickChip(src, 'D'); assert.equal(src, 'D');
  src = L.pickChip(src, 'G'); assert.equal(src, 'G');
  src = L.pickChip(src, 'G'); assert.equal(src, 'all');
});

test('scope chips: one section, or all of them; a source chip keeps only Gurbani sections', () => {
  assert.deepEqual(sectionsFor(SCOPES, 'all', 'all').map((s) => s.id), SCOPES.map((s) => s.id));
  for (const s of SCOPES) assert.deepEqual(sectionsFor(SCOPES, s.id, 'all').map((x) => x.id), [s.id]);
  assert.deepEqual(sectionsFor(SCOPES, 'all', 'G').map((s) => s.id), ['banis', 'granths']);
  assert.deepEqual(sectionsFor(SCOPES, 'kirtan', 'G'), [], 'Kirtan with a source chip lists nothing, so the screen clears the source');
});

test('picking a non-Gurbani section lets go of the source chip; Gurbani sections keep it', () => {
  for (const s of SCOPES) {
    const kept = sourceAfterScope(s.id, 'D');
    if (GURBANI_SCOPES.includes(s.id)) assert.equal(kept, 'D', s.id);
    else assert.equal(kept, 'all', s.id);
    // and so the section picked never ends up empty only because of a stale source chip
    assert.equal(sectionsFor(SCOPES, s.id, kept).length, 1, s.id);
  }
  assert.equal(sourceAfterScope('all', 'N'), 'N');
});

test('the screen wires the chips to these functions', () => {
  const screen = read('../../app/search.tsx');
  assert.match(screen, /setSource\(\(now\) => sourceAfterScope\(s, now\)\)/);
  assert.match(screen, /onPress=\{\(\) => pickSource\(s\)\}/);
  assert.match(screen, /searchIndex\(getIndex\(\), query, \{ source \}\)/);
  assert.match(screen, /useOnlineSearch\(query, source\)/);
  assert.match(read('./SectionResults.tsx'), /sectionsFor\(shownScopes, scope, source\)/);
});

let n = 0;
for (const [name, fn] of tests) {
  try { fn(); n++; console.log('ok  : ' + name); } catch (e) { console.error('FAIL: ' + name + '\n' + e.stack); process.exitCode = 1; }
}
console.log(`${n} of ${tests.length} search chip tests passed`);
if (n !== tests.length) process.exit(1);
