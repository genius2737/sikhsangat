// "Not available now" before the tap (critique M18 and "Broken recordings"). Run: npm run test:unavailable
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { NONE_UNAVAILABLE, OFF_AIR_MS, cleanUnavailable, isHidden, stateOf, withoutHidden } from './unavailable.ts';
import { linkItems, reportOf } from './logic.ts';

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

test('the server answer is checked', () => {
  assert.deepEqual(cleanUnavailable(null), NONE_UNAVAILABLE);
  assert.deepEqual(cleanUnavailable({ radio: { a: 'offair', b: 'maybe', '../c': 'failing' }, library: { t1: 'failing' }, other: { x: 'failing' } }), { radio: { a: 'offair' }, kirtan: {}, library: { t1: 'failing' } });
});
test('an off-air station is left out for an hour, then offered again; a failing one stays and says so', () => {
  const now = 1e12;
  assert.equal(stateOf(NONE_UNAVAILABLE, { 'radio:s': now - 1000 }, 'radio', 's', now), 'offair');
  assert.equal(stateOf(NONE_UNAVAILABLE, { 'radio:s': now - OFF_AIR_MS }, 'radio', 's', now), null);
  assert.ok(isHidden('offair') && !isHidden('failing') && !isHidden(null));
});
test('a silent station is left out before its sound qualities are put together', () => {
  const rows = [{ id: 'k24' }, { id: 'k128' }, { id: 'x' }, { name: 'no id' }], map = cleanUnavailable({ radio: { k128: 'offair', x: 'failing' } });
  const state = (id) => stateOf(map, {}, 'radio', id);
  assert.deepEqual(withoutHidden(rows, state), [{ id: 'k24' }, { id: 'x' }, { name: 'no id' }], 'only the off-air one goes; a failing one stays and says so');
  assert.equal(withoutHidden(rows, state, 'k128'), rows, 'the station open on the screen stays');
  assert.equal(withoutHidden(rows, () => null), rows, 'nothing left out: the very same list');
  const link = (kbps) => ({ id: `k${kbps}`, name: `SGPC Live Kirtan (${kbps} kbps)`, kind: 'Official Gurbani radio', opens: 'official page', url: `https://example.org/${kbps}`, stream: `https://example.org/s${kbps}` });
  const left = linkItems('radio', withoutHidden([link(24), link(48), link(128)], state));
  assert.equal(left.length, 1); assert.deepEqual([left[0].id, left[0].qualities.map((q) => q.id)], ['k48', ['k48', 'k24']], 'the station stays, on its best quality that answers');
});
test('a Library recording that fails is counted; a copy on the phone and an own recording are not', () => {
  assert.deepEqual(reportOf({ key: 'library:t', kind: 'library', id: 't', url: 'https://x.org/a.mp3' }), { list: 'library', id: 't' });
  assert.equal(reportOf({ key: 'library:t', kind: 'library', id: 't', url: 'file:///a.mp3' }), undefined);
  assert.equal(reportOf({ key: 'my-recording:t', kind: 'library', id: 't', url: 'https://x.org/a.mp3' }), undefined);
});
test('the lists say it, and the station player closes on a tab change', () => {
  for (const f of ['../../app/radio.tsx', '../../app/(tabs)/listen.tsx', '../library/components.tsx', '../kirtanlibrary/KirtanLibraryView.tsx']) assert.match(read(f), /unavailable\('library'|unavailable\('radio'|unavailable\(l\.kind/, f);
  assert.match(read('../../app/radio.tsx'), /stationGroups\(answering, /); assert.match(read('../../app/(tabs)/listen.tsx'), /useListenItems\(true, embedFor\?\.id\)/);
  assert.match(read('../../app/(tabs)/listen.tsx'), /if \(k !== tab\) setEmbedFor\(null\)/);
  for (const f of ['../../app/radio.tsx', '../../app/(tabs)/listen.tsx']) assert.match(read(f), /useOwnPlayer\(!!embedFor, \(\) => setEmbedFor\(null\)\)/, f);
  assert.match(read('../inpage/hooks.ts'), /useFocusEffect\(useCallback\(\(\) => \(\) => shut\.current\(\)/, 'useOwnPlayer closes it when the page is left');
});
