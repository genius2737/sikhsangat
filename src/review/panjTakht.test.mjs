// Tests for the Panj Takht group on Historical Gurdwaras (src/review/panjTakht.ts, feat_panj_takht, off by default).
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/review/panjTakht.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { COUNTRIES, toHistoric } from './logic.ts';
import { PANJ_TAKHT, PANJ_TAKHT_IDS, historicGroups, historicIn, missingTakhts, panjTakht } from './panjTakht.ts';

const require = createRequire(import.meta.url);
const rows = require('../data/seed/historic_gurdwaras.json');
const all = toHistoric(rows);
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('the five Takht entries are in the starter list, each a Takht by its own name', () => {
  assert.deepEqual(missingTakhts(all), []);
  const takhts = panjTakht(all);
  assert.equal(takhts.length, 5);
  assert.deepEqual(takhts.map((g) => g.id).sort(), [...PANJ_TAKHT_IDS].sort());
  assert.ok(takhts.every((g) => /Takht/.test(g.name)), takhts.map((g) => g.name).join());
  assert.ok(takhts.every((g) => g.history && g.sources.length), 'each one already has its history and sources');
});
test('the group writes nothing: each entry is the very same object as in the list', () => {
  for (const g of panjTakht(all)) assert.equal(g, all.find((x) => x.id === g.id));
});
test('a missing Takht entry is left out, and named for the owner', () => {
  const less = all.filter((g) => g.id !== 'hg-patna');
  assert.equal(panjTakht(less).length, 4);
  assert.ok(!panjTakht(less).some((g) => g.id === 'hg-patna'));
  assert.deepEqual(missingTakhts(less), ['hg-patna']);
  // An entry with no history is dropped by toHistoric, so it is missing too.
  const noText = toHistoric(rows.map((r) => (r.id === 'hg-damdama' ? { ...r, history: '' } : r)));
  assert.deepEqual(missingTakhts(noText), ['hg-damdama']);
});
test('the chip: only with the switch on and at least one Takht entry', () => {
  assert.deepEqual(historicGroups(COUNTRIES, all, false), [...COUNTRIES]);
  assert.deepEqual(historicGroups(COUNTRIES, all, true), [...COUNTRIES, PANJ_TAKHT]);
  assert.deepEqual(historicGroups(COUNTRIES, all.filter((g) => !PANJ_TAKHT_IDS.includes(g.id)), true), [...COUNTRIES]);
});
test('the list for the chip, with search words', () => {
  assert.deepEqual(historicIn(all, '', PANJ_TAKHT, true).map((g) => g.id), panjTakht(all).map((g) => g.id));
  assert.deepEqual(historicIn(all, 'nanded', PANJ_TAKHT, true).map((g) => g.id), ['hg-hazur-sahib']);
  assert.deepEqual(historicIn(all, 'nankana', PANJ_TAKHT, true), [], 'not a Takht');
  assert.equal(historicIn(all, '', PANJ_TAKHT, false).length, all.length, 'switch off: reads as All');
  assert.ok(historicIn(all, '', 'Pakistan', true).every((g) => g.country === 'Pakistan'));
  assert.equal(historicIn(all, '', 'All', true).length, all.length);
});
test('the screen uses it, and the switch is off by default in the app and on the server', () => {
  const screen = read('../../app/historic-gurdwaras.tsx');
  assert.match(screen, /on\('panj_takht'\)/);
  assert.match(screen, /historicGroups\(COUNTRIES, all, takhtOn\)/);
  assert.match(read('../content.tsx'), /feat_panj_takht: 'off'/);
  const server = read('../../backend/server.js');
  assert.match(server, /key: 'feat_panj_takht'/);
  assert.ok(!server.match(/const MVP_ON = \[([^\]]*)\]/s)[1].includes("'feat_panj_takht'"));
  assert.match(read('../../backend/adminpreview.js'), /flag: 'feat_panj_takht'/);
});
console.log(`panj takht: ${n} tests ok`);
