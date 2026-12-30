// Gurdwara search order: nearest first from wherever the search was made, and a sensible path when location is
// refused (task "unchecked", docs/UNCHECKED-AUDIT.md). Uses the Amritsar fixture and a fake fetch, never the network.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/gurdwaras/order.test.mjs (also part of backend npm test).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { _resetAnswers, _resetGeocoder, cacheKey, distanceKm, findGurdwaras, geocodeCity, noLocationNote, parseOverpass } from './logic.ts';

const amritsar = JSON.parse(readFileSync(new URL('./fixtures/amritsar.json', import.meta.url), 'utf8'));
const screen = readFileSync(new URL('../../app/gurdwaras.tsx', import.meta.url), 'utf8');
const ok = (body) => ({ ok: true, status: 200, json: async () => body });
const sorted = (list) => list.every((p, i) => !i || list[i - 1].km <= p.km);

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('nearest first, and the distance shown is the real distance from the search point', () => {
  for (const from of [{ lat: 31.62, lon: 74.8765 }, { lat: 31.64, lon: 74.86 }, { lat: 31.60, lon: 74.90 }]) {
    const list = parseOverpass(amritsar, from);
    assert.ok(list.length >= 3);
    assert.ok(sorted(list), JSON.stringify(from));
    for (const p of list) assert.ok(Math.abs(p.km - distanceKm(from, p)) < 1e-9);
  }
});

test('Try again after a cancelled search near me looks near me again, not in the town searched before', () => {
  assert.match(screen.split('const askAndLocate')[1].split('const openCity')[0], /again\.current = askAndLocate;/);
});

test('a different search point gives a different order (the list is not in a fixed order)', () => {
  // A Gurdwara drawn twice keeps the nearer drawing, so its id and name can change with the search point: compare counts.
  const a = parseOverpass(amritsar, { lat: 31.62, lon: 74.8765 });
  const far = parseOverpass(amritsar, { lat: 31.70, lon: 74.70 });
  assert.equal(a.length, far.length, 'the same number of places');
  assert.ok(distanceKm(a[0], far[0]) > 0.3, 'a different place comes first');
});

test('a remembered answer is sorted again from where the person is now', async () => {
  _resetAnswers();
  let calls = 0;
  const fetch = async () => { calls++; return ok(amritsar); };
  const here = { lat: 31.6200, lon: 74.8765 };
  const moved = { lat: 31.6204, lon: 74.8769 }; // same rounded area, so the same cached answer
  assert.equal(cacheKey(here, 15), cacheKey(moved, 15));
  await findGurdwaras(here, 15, { fetch });
  const again = await findGurdwaras(moved, 15, { fetch });
  assert.equal(calls, 1, 'answered from the cache');
  assert.ok(sorted(again));
  for (const p of again) assert.ok(Math.abs(p.km - distanceKm(moved, p)) < 1e-9, 'distances from the new point');
});

test('location refused: a city search gives results nearest the city, with the city named', async () => {
  _resetAnswers(); _resetGeocoder();
  const city = { lat: 31.6340, lon: 74.8723 };
  const geo = await geocodeCity('Amritsar', { fetch: async () => ok([{ lat: String(city.lat), lon: String(city.lon), display_name: 'Amritsar, Punjab, India' }]), sleep: async () => {} });
  assert.ok(Math.abs(geo.lat - city.lat) < 1e-9 && Math.abs(geo.lon - city.lon) < 1e-9);
  assert.ok(geo.label.startsWith('Amritsar'));
  const list = await findGurdwaras({ lat: geo.lat, lon: geo.lon }, 15, { fetch: async () => ok(amritsar) });
  assert.ok(list.length && sorted(list));
  for (const p of list) assert.ok(Math.abs(p.km - distanceKm(city, p)) < 1e-9, 'distance from the city, not from a stale position');
});

test('every way of not having a location says what to do next, and the city box opens', () => {
  const notes = ['blocked', 'denied', 'off', 'unavailable'].map(noLocationNote);
  assert.equal(new Set(notes).size, 4, 'each case has its own words');
  for (const s of notes) assert.match(s, /city/i, 'each offers the city search');
  assert.match(noLocationNote('blocked'), /Settings/);
  // The screen: blocked before asking opens the city box at once; after asking, every failure opens it with its note.
  assert.match(screen, /if \(perm === 'blocked'\) \{ setBlocked\(true\); openCity\(noLocationNote\('blocked'\)\); return; \}/);
  assert.match(screen, /openCity\(noLocationNote\(r\.reason\)\)/);
  // and the location result is only used when it worked
  assert.match(screen, /if \(r\.ok\) return run\(\{ origin: r\.origin/);
});

test('the screen shows the list in the order the search gave it', () => {
  assert.match(screen, /setPlaces\(list\)/);
  assert.ok(!/\.sort\(/.test(screen), 'the screen does not re-sort the list');
});

let passed = 0;
for (const [name, fn] of tests) {
  try { await fn(); passed++; console.log('ok  : ' + name); } catch (e) { console.error('FAIL: ' + name + '\n' + e.stack); process.exitCode = 1; }
}
console.log(`${passed} of ${tests.length} Gurdwara order tests passed`);
if (passed !== tests.length) process.exit(1);
