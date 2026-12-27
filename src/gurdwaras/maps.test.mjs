// The Gurdwara map screen (src/gurdwaras/maps.ts, googleFrame.ts, app/gurdwara-map.tsx). Run: npm run test:gurdwara-find
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isGoogleMapEmbed, isMapEmbed } from '../links/embed.ts';
import { aroundParams, googleFor, googleWay, mapKinds, osmFor, placeParams, pressWay, takeWayPress, setAround, targetOf, townParams } from './maps.ts';
import { GOOGLE_REACH, googlePage } from './googleFrame.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const spot = { lat: 31.62, lon: 74.8765, name: 'Test Gurdwara' };

test('a Gurdwara, a town and the person\'s own area, each on both maps', () => {
  const p = targetOf(placeParams(spot)), t = targetOf(townParams('Hyderabad, India', { lat: 17.39, lon: 78.49 }));
  assert.deepEqual(p, { kind: 'place', lat: 31.62, lon: 74.8765, name: 'Test Gurdwara' }); assert.equal(t.kind, 'near');
  setAround({ lat: 17.38712, lon: 78.49178 });
  const a = targetOf(aroundParams());
  assert.deepEqual(a, { kind: 'around', lat: 17.39, lon: 78.49 }, 'rounded to about 1 km');
  assert.deepEqual(aroundParams(), { near: '@me' }, 'the person\'s area is never in the address');
  for (const x of [p, t, a]) { assert.ok(isGoogleMapEmbed(googleFor(x)), googleFor(x)); assert.ok(isMapEmbed(osmFor(x)), osmFor(x)); }
  assert.match(osmFor(p), /marker=/); assert.doesNotMatch(osmFor(t), /marker=/, 'no pin in the middle of a town');
  assert.match(decodeURIComponent(googleFor(t)), /q=gurdwara near Hyderabad, India&/);
  setAround(null);
  assert.equal(targetOf(aroundParams()), null, 'gone after a reload: the screen says to choose again');
});
test('an address made by somebody else shows nothing odd', () => {
  for (const bad of [{}, { lat: '1' }, { lat: 'x', lon: '2' }, { lat: '91', lon: '2' }, { lat: '1', lon: '181' }, { near: 'Leeds' }, { lat: '1e2', lon: '2' }]) assert.equal(targetOf(bad), null, JSON.stringify(bad));
  assert.equal(targetOf({ lat: ['1', '9'], lon: '2', name: 'n'.repeat(500) }).name.length, 120);
  assert.ok(isGoogleMapEmbed(googleFor(targetOf({ lat: '1', lon: '2', name: '"><script>(x)&output=x' }))));
});
test('directions: a typed start as it is, the person\'s own place rounded to about 1 km', () => {
  const u = new URL(googleWay('Amritsar Junction', spot, 'w'));
  assert.deepEqual([u.searchParams.get('saddr'), u.searchParams.get('daddr'), u.searchParams.get('dirflg')], ['Amritsar Junction', '31.62,74.8765', 'w']);
  assert.equal(new URL(googleWay({ lat: 31.63345, lon: 74.86789 }, spot, 'd')).searchParams.get('saddr'), '31.63,74.87');
  assert.equal(googleWay('  ', spot, 'd'), '');
});
test('the dashboard\'s switch and choice decide which maps there are and which is first', () => {
  assert.deepEqual(mapKinds(true, 'google'), ['google', 'openstreetmap']); assert.deepEqual(mapKinds(true, undefined), ['google', 'openstreetmap'], 'an older server says nothing');
  assert.deepEqual(mapKinds(true, 'openstreetmap'), ['openstreetmap', 'google']); assert.deepEqual(mapKinds(false, 'google'), ['openstreetmap']);
});
test('the phone\'s page: one sandboxed frame, its own rules, and nothing for any other address', () => {
  const html = googlePage(googleFor(targetOf(placeParams(spot))), 'A "B" <c>');
  assert.match(html, /<iframe title="A &quot;B&quot; &lt;c&gt;" src="https:\/\/www\.google\.com\/maps\?q=31\.62%2C74\.8765\(Test%20Gurdwara\)&amp;z=16&amp;output=embed"/);
  assert.match(html, /sandbox="allow-scripts allow-same-origin allow-presentation"/); assert.match(html, /default-src 'none'/);
  assert.match(html, /frame-src https:\/\/www\.google\.com\/maps https:\/\/www\.google\.com\/maps\/embed"/);
  assert.equal(new URL(GOOGLE_REACH).search, '', 'the reach question carries nothing');
  assert.equal(googlePage('https://evil.example/', 'x'), '');
});
test('the note comes before the first Google map, and a map that fails leaves OpenStreetMap', () => {
  const src = read('app/gurdwara-map.tsx');
  assert.match(src, /kind === 'google' && read === false \?/); assert.match(src, /Google receives this place, your internet \(IP\) address/);
  assert.ok([...src.matchAll(/<GoogleMap/g)].length === 1 && /kind === 'google' && read && googleUrl \?/.test(src), 'no Google map before the note is read');
  assert.match(src, /if \(k === kind && !failed\) return;/, 'a second press on the open map does not put a "loading" sign over it that never goes');
  assert.match(src, /failed \? \([\s\S]{0,700}\{osm\}/);
  assert.doesNotMatch(src + read('src/gurdwaras/hooks.ts'), /Linking|maps\.app|geo:/);
});
test('the way from where the person is starts by itself only after a press on Directions, never from an address or a reload', () => {
  const src = read('app/gurdwara-map.tsx');
  assert.equal(takeWayPress(), false, 'nobody pressed'); pressWay(true); assert.equal(takeWayPress(), true); assert.equal(takeWayPress(), false, 'one press, one time');
  pressWay(true); pressWay(false); assert.equal(takeWayPress(), false, 'Map pressed after it');
  assert.match(src, /const \[pressed\] = useState\(takeWayPress\);\n  const asked = useRef\(way && pressed\);/); assert.match(read('src/gurdwaras/hooks.ts'), /way = false\) \{\n  pressWay\(way\);/); assert.match(read('app/historic-gurdwaras.tsx'), /pressWay\(way\); router\.push/);
  assert.match(src, /if \(!asked\.current \|\| began\.current/);
  assert.match(src, /if \(w\) \{ asked\.current = true;/);
});
test('after a search that failed the distances stand there, as its message says to choose a smaller one', () => {
  assert.match(read('app/gurdwaras.tsx'), /\{!busy && search\.current \? \([\s\S]{0,900}RADII\.map/);
});
console.log(`\n${n} passed`);
