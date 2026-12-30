// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/ownrecordings/logic.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COLLECTION, allItems, cleanOwn, keyOf, ownText, toItems } from './logic.ts';
import { playerHome } from '../listen/home.ts';
import { filterRows } from '../search/logic.ts';
import { groupPeople } from '../raginame/logic.ts';

const A = 'a'.repeat(16), B = 'b'.repeat(16);
const people = cleanOwn({ people: [{ name: 'Giani Test Singh', series: [{ name: 'Japji Sahib Katha', items: [{ id: A, title: 'Part 1' }, { id: B, title: 'Part 2' }, { id: 'x', title: 'bad' }] }, { name: 'Empty', items: [] }] }, { name: 'Nobody', series: [] }, null] });
assert.equal(people.length, 1);
assert.equal(people[0].count, 2);
assert.equal(people[0].series.length, 1);
for (const bad of [null, {}, { people: 'x' }, []]) assert.deepEqual(cleanOwn(bad), []);
const items = toItems('katha', '', people[0].series[0], 'https://app.example/', 'Name not known');
assert.deepEqual(items.map((x) => [x.key, x.title, x.artist, x.url]), [[keyOf(A), 'Japji Sahib Katha: Part 1', 'Name not known', `https://app.example/api/kirtan-local/${A}`], [keyOf(B), 'Japji Sahib Katha: Part 2', 'Name not known', `https://app.example/api/kirtan-local/${B}`]]);
assert.equal(playerHome(items[0], { listen: true, library: true }), '/katha', 'the player leads back to the page it plays from');
// "Ragi not known" (our own recordings) and an empty name are one entry, last in the list.
const g = groupPeople([{ name: 'Ragi not known', count: 26 }, { name: '', count: 3 }, { name: 'Bhai Test Singh', count: 1 }]);
assert.deepEqual(g.map((p) => [p.unknown, p.count]), [[false, 1], [true, 29]]);
// The player was headed "Paath" while katha played.
assert.deepEqual(COLLECTION, { katha: 'other', sehaj: 'paath', paath: 'paath', simran: 'other' });
assert.match(readFileSync(new URL('./OwnRecordings.tsx', import.meta.url), 'utf8'), /collection: COLLECTION\[kind\]/);
// The Katha page's search box said No results for the owner's own katha that stood right above it.
const everyOne = allItems('katha', people, 'https://app.example', 'Name not known');
assert.deepEqual(filterRows(everyOne, 'japji', ownText).map((x) => x.key), [keyOf(A), keyOf(B)]);
assert.equal(filterRows(everyOne, 'giani test', ownText).length, 2);
assert.equal(filterRows(everyOne, 'zzzz', ownText).length, 0);
assert.match(readFileSync(new URL('../officiallinks/KathaFound.tsx', import.meta.url), 'utf8'), /total: own\.length \+ listed\.length/);
console.log('ownrecordings: all passed');
