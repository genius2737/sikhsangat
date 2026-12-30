// Tests for src/gurdwaras/mine.ts (My Gurdwaras: follow and visited, kept on the phone only).
// Run: npm run test:gurdwara-follow
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MINE_MAX, asPlace, dayOf, find, follow, followedList, isDay, isFollowed, markVisited, toMine, unfollow, unmarkVisited, visitDay, visitedList, visitText } from './mine.ts';

const a = { id: 'node/1', name: 'Gurdwara A', altName: 'A', address: '1 Park Road', lat: 51.5, lon: -0.37, km: 2.2, phone: '+44 1' };
const b = { id: 'way/2', name: 'Gurdwara B', altName: '', address: '', lat: 31.62, lon: 74.87, km: 9 };
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('follow keeps only what the list needs, never distance or phone', () => {
  const l = follow([], a, 1000);
  assert.equal(l.length, 1);
  assert.deepEqual(l[0], { id: 'node/1', name: 'Gurdwara A', altName: 'A', address: '1 Park Road', lat: 51.5, lon: -0.37, followed: true, followedAt: 1000, visitedOn: '' });
  assert.ok(isFollowed(l, 'node/1'));
});
test('following twice keeps the first time', () => {
  const l = follow(follow([], a, 1000), a, 5000);
  assert.equal(l.length, 1);
  assert.equal(l[0].followedAt, 1000);
});
test('unfollow removes a place that was never visited', () => {
  assert.deepEqual(unfollow(follow([], a), 'node/1'), []);
});
test('unfollow keeps a visited place, and unmark keeps a followed one', () => {
  let l = markVisited(follow([], a, 1), a, '2026-12-21');
  l = unfollow(l, 'node/1');
  assert.equal(l.length, 1);
  assert.equal(isFollowed(l, 'node/1'), false);
  assert.equal(visitDay(l, 'node/1'), '2026-12-21');
  l = markVisited(follow([], a, 1), a, '2026-12-21');
  l = unmarkVisited(l, 'node/1');
  assert.equal(l.length, 1);
  assert.ok(isFollowed(l, 'node/1'));
  assert.equal(visitDay(l, 'node/1'), '');
});
test('unmark of the last reason removes the place', () => {
  assert.deepEqual(unmarkVisited(markVisited([], a, '2026-12-21'), 'node/1'), []);
});
test('marking visited again moves the visit to the new day; a bad day changes nothing', () => {
  let l = markVisited([], a, '2026-12-01');
  l = markVisited(l, a, '2026-12-21');
  assert.equal(l.length, 1);
  assert.equal(visitDay(l, 'node/1'), '2026-12-21');
  assert.equal(markVisited(l, a, '2026-02-31'), l);
  assert.equal(markVisited(l, a, 'yesterday'), l);
});
test('an unknown id changes nothing', () => {
  const l = follow([], a);
  assert.deepEqual(unfollow(l, 'nope'), l);
  assert.deepEqual(unmarkVisited(l, 'nope'), l);
});
test('a later search refreshes the saved name and address', () => {
  const l = markVisited(follow([], a), { ...a, name: 'Gurdwara A Sahib', address: '2 Park Road' }, '2026-12-21');
  assert.equal(l[0].name, 'Gurdwara A Sahib');
  assert.equal(l[0].address, '2 Park Road');
  assert.ok(l[0].followed);
});
test('followed list: newest follow first; visited list: latest visit first', () => {
  let l = follow([], a, 100);
  l = follow(l, b, 200);
  assert.deepEqual(followedList(l).map((m) => m.id), ['way/2', 'node/1']);
  l = markVisited(l, a, '2026-12-01');
  l = markVisited(l, b, '2026-12-20');
  assert.deepEqual(visitedList(l).map((m) => m.id), ['way/2', 'node/1']);
  assert.equal(find(l, 'node/1').visitedOn, '2026-12-01');
});
test('toMine reads saved text and drops damaged rows', () => {
  const good = follow([], a, 7);
  assert.deepEqual(toMine(JSON.stringify(good)), good);
  assert.deepEqual(toMine('{not json'), []);
  assert.deepEqual(toMine(null), []);
  assert.deepEqual(toMine({}), []);
  const rows = [good[0], good[0], null, 5, { id: 'x', name: '', lat: 1, lon: 1, followed: true }, { id: 'y', name: 'Y', lat: 'a', lon: 1, followed: true },
    { id: 'z', name: 'Z', lat: 1, lon: 1, followed: false, visitedOn: '' }, { id: 'v', name: 'V', lat: 1, lon: 2, followed: false, visitedOn: '2026-13-40' },
    { id: 'w', name: 'W', lat: 1, lon: 2, followed: false, visitedOn: '2026-12-05' }];
  const out = toMine(rows);
  assert.deepEqual(out.map((m) => m.id), ['node/1', 'w']);
  assert.equal(out[1].visitedOn, '2026-12-05');
});
test('the list is capped', () => {
  let l = [];
  for (let i = 0; i < MINE_MAX + 5; i++) l = follow(l, { id: `n/${i}`, name: `G${i}`, lat: 1, lon: 1 }, i);
  assert.equal(l.length, MINE_MAX);
  assert.ok(isFollowed(l, `n/${MINE_MAX + 4}`));
});
test('days and their words', () => {
  assert.ok(isDay('2026-12-21'));
  assert.ok(!isDay('2026-02-30'));
  assert.ok(!isDay('21/12/2026'));
  assert.equal(dayOf(new Date(2026, 11, 5, 23, 59)), '2026-12-05');
  assert.equal(visitText('2026-12-21', 'en-GB'), '21 Dec 2026');
  assert.equal(visitText('2026-12-21', 'pa-IN'), '21 ਦਸੰਬਰ 2026');
  assert.equal(visitText('2026-12-21', 'hi-IN'), '21 दिसंबर 2026');
  assert.equal(visitText('bad'), '');
});
test('asPlace gives the finder a place it can map and share offline', () => {
  const p = asPlace(follow([], a)[0]);
  assert.deepEqual(Object.keys(p).sort(), ['address', 'altName', 'id', 'km', 'lat', 'lon', 'name']);
});
test('My Gurdwaras has a button to the finder, empty or not, while the finder is on (critique M53)', () => {
  const src = readFileSync(new URL('../../app/my-gurdwaras.tsx', import.meta.url), 'utf8');
  assert.match(src, /const find = on\('gurdwaras'\) \? <Button title=\{ct\('Find a Gurdwara'\)\}[^\n]*router\.push\('\/gurdwaras'\)/);
  assert.equal(src.match(/\{find\}/g).length, 2, 'with nothing kept yet, and under the list');
});
test('a Historical Gurdwara kept here has its place in the app language, as on its card', () => {
  const src = readFileSync(new URL('../../app/my-gurdwaras.tsx', import.meta.url), 'utf8');
  assert.match(src, /const address = m\.id\.startsWith\(HISTORIC_ID\) \? placeIn\(ct, m\.address\) : m\.address/);
  assert.doesNotMatch(src, />\{m\.address\}</);
});
console.log(`${n} tests passed`);
