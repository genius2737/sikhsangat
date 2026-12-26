// The Gurdwara finder's fast way (src/gurdwaras/find.ts) with stand-in servers: our server first, OpenStreetMap itself
// when it cannot, one clear end every time. Run: npm run test:gurdwara-find
import assert from 'node:assert/strict';
import { FinderError, _resetAnswers, coarse } from './logic.ts';
import { SAY, findNear, findTown, nearUrl } from './find.ts';
import { checkedNear, historicNear, sameTown, toChecked, townOf, withoutChecked } from './checked.ts';
import { CITIES, cityOf, didYouMean, suggest } from '../../backend/gurdwaracities.js';

let n = 0;
const test = async (name, fn) => { _resetAnswers(); await fn(); n++; console.log('ok  :', name); };
const res = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const at = { lat: 17.3871, lon: 78.4917 };
const el = (id, lat, lon, name = `Gurdwara ${id}`) => ({ type: 'node', id, lat, lon, tags: { name, amenity: 'place_of_worship', religion: 'sikh' } });
const answer = { elements: [el(1, 17.39, 78.49), el(2, 17.45, 78.49), el(3, 17.55, 78.49)] }; // about 0, 7 and 18 km away
const never = () => new Promise(() => {});
const direct = (list) => async () => list;
const place = (id) => ({ id, name: id, altName: '', address: '', lat: 17.39, lon: 78.49, km: 1 });

await test('our server is asked with the area rounded to about 1 km, and its answer is enough', async () => {
  const urls = [], said = [];
  const list = await findNear(at, 15, { api: 'https://s', onStatus: (s) => said.push(s), fetch: async (u) => { urls.push(u); return res(200, answer); }, direct: () => { throw new Error('not asked'); } });
  assert.deepEqual(urls, ['https://s/api/gurdwaras/near?lat=17.39&lon=78.49&km=15']);
  assert.ok(!urls[0].includes('17.387'), 'the exact place never leaves the phone');
  assert.deepEqual(list.map((p) => p.id), ['node/1', 'node/2'], 'distances are worked out here, and the wider answer is cut to the distance chosen');
  assert.deepEqual(said, [SAY.search]);
  const again = await findNear(at, 15, { api: 'https://s', fetch: () => { throw new Error('asked twice'); } });
  assert.equal(again.length, 2, 'the same search again is answered from memory');
});
await test('no answer from our server (error, limit, off, an older server): OpenStreetMap itself, at once', async () => {
  for (const r of [() => res(503, { reason: 'busy' }), () => res(429, {}), () => res(404, { reason: 'off' }), () => res(200, { odd: true }), () => Promise.reject(new TypeError('Failed to fetch')), () => ({ ok: true, status: 200, json: async () => { throw new Error('HTML'); } })]) {
    _resetAnswers();
    const said = [];
    const list = await findNear(at, 5, { api: 'https://s', fetch: async () => r(), direct: direct([place('osm')]), onStatus: (s) => said.push(s) });
    assert.deepEqual(list.map((p) => p.id), ['osm']);
    assert.ok(said.includes(SAY.direct));
  }
});
await test('a slow server: the screen says why, then the phone asks too, and the first answer is shown', async () => {
  const said = [];
  const list = await findNear(at, 5, { api: 'https://s', fetch: never, aloneMs: 40, slowMs: 10, direct: direct([place('osm')]), onStatus: (s) => said.push(s) });
  assert.deepEqual(list.map((p) => p.id), ['osm']);
  assert.deepEqual(said, [SAY.search, SAY.first, SAY.direct]);
  _resetAnswers();
  let stopped = false;
  const won = await findNear(at, 5, { api: 'https://s', aloneMs: 10, fetch: () => new Promise((r) => setTimeout(() => r(res(200, answer)), 50)),
    direct: (_o, _k, { signal }) => new Promise((_, no) => signal.addEventListener('abort', () => { stopped = true; no(new FinderError('cancelled')); })) });
  assert.equal(won[0].id, 'node/1'); assert.ok(stopped, 'the slower ask is ended');
});
await test('both fail: OpenStreetMap\'s own reason, so the message says what to do', async () => {
  await assert.rejects(findNear(at, 5, { api: 'https://s', fetch: async () => res(503, {}), direct: async () => { throw new FinderError('offline'); } }), (e) => e.kind === 'offline');
});
await test('never endless: a silent server and a silent map end at the deadline', async () => {
  const from = Date.now();
  await assert.rejects(findNear(at, 5, { api: 'https://s', fetch: never, aloneMs: 20, deadline: Date.now() + 80, direct: () => new Promise((_, no) => setTimeout(() => no(new FinderError('timeout')), 60)) }), (e) => e.kind === 'timeout');
  assert.ok(Date.now() - from < 1000);
});
await test('Cancel ends it, before and during', async () => {
  const c = new AbortController(); setTimeout(() => c.abort(), 20);
  await assert.rejects(findNear(at, 5, { api: 'https://s', fetch: never, signal: c.signal, direct: () => { throw new Error('not asked after Cancel'); } }), (e) => e.kind === 'cancelled');
  await assert.rejects(findNear(at, 5, { api: 'https://s', fetch: never, signal: c.signal }), (e) => e.kind === 'cancelled');
});
await test('no server built in: straight to OpenStreetMap, as before', async () => {
  assert.equal((await findNear(at, 5, { direct: direct([place('osm')]), fetch: () => { throw new Error('no'); } }))[0].id, 'osm');
});

await test('known cities, spellings and scripts need no network; a state or country after the name is understood', async () => {
  const none = { api: 'https://s', fetch: () => { throw new Error('asked the network'); } };
  for (const [typed, label] of [['Hyderabad', 'Hyderabad, India'], [' hydrabad ', 'Hyderabad, India'], ['Hyderabad, Telangana, India', 'Hyderabad, India'], ['Amritser', 'Amritsar, India'], ['ਅੰਮ੍ਰਿਤਸਰ', 'Amritsar, India'], ['अमृतसर', 'Amritsar, India'],
    ['New Delhi', 'Delhi, India'], ['Patiala Punjab', 'Patiala, India'], ['Bhatinda', 'Bathinda, India'], ['Hazur Sahib', 'Nanded, India'], ['Bombay', 'Mumbai, India'], ['SOUTHALL', 'Southall, UK'], ['Southall, London', 'Southall, UK'], ['Brampton Ontario', 'Brampton, Canada'], ['Surrey BC', 'Surrey, Canada']]) {
    assert.equal((await findTown(typed, none)).label, label, typed);
  }
  for (const other of ['Hyderabad, Sindh', 'Hyderabad Pakistan', 'Surrey, England', 'London Ontario', 'Little London Road', 'xyz', '']) assert.equal(cityOf(other), null, other);
});
await test('the city list: whole, no two cities under one spelling, positions rounded and near the known Gurdwaras', async () => {
  const { fold } = await import('../../backend/gurdwaracities.js');
  const seen = new Map();
  for (const c of CITIES) {
    assert.ok(Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 180 && c.lat === coarse(c.lat) && c.lon === coarse(c.lon), c.name);
    for (const w of [c.name, ...c.also]) { const k = fold(w); assert.ok(k, c.name); assert.ok(!seen.has(k) || seen.get(k) === c, `${w}: ${c.name} and ${seen.get(k)?.name}`); seen.set(k, c); }
  }
  assert.deepEqual(suggest('am').map((c) => c.name).slice(0, 1), ['Amritsar']); assert.deepEqual(suggest('a'), []);
  assert.equal(didYouMean('Ludhaina')[0].name, 'Ludhiana'); assert.equal(didYouMean('Bramptonn')[0].name, 'Brampton'); assert.deepEqual(didYouMean('Zzyzx Road'), []);
});
await test('a town that is not known: the owner\'s own list, then our server, then OpenStreetMap', async () => {
  const rows = toChecked([{ id: 'a', city: 'Test Nagar', name: 'Test', address: 'x', lat: '0.2', lon: '0.4' }, { id: 'b', city: 'test nagar', name: 'Test 2', address: 'x', lat: '0.4', lon: '0.6' }]);
  assert.deepEqual(townOf(rows, 'TEST  NAGAR'), { lat: 0.30000000000000004, lon: 0.5 }); assert.equal(townOf(rows, 'Other'), null);
  assert.equal((await findTown('Test Nagar', { own: townOf(rows, 'Test Nagar'), api: 'https://s', fetch: () => { throw new Error('asked'); } })).label, 'Test Nagar');
  const urls = [];
  assert.deepEqual(await findTown('Tiptree', { api: 'https://s', fetch: async (u) => { urls.push(u); return res(200, { lat: 51.81, lon: 0.75, label: 'Tiptree, United Kingdom' }); } }), { lat: 51.81, lon: 0.75, label: 'Tiptree, United Kingdom' });
  assert.deepEqual(urls, ['https://s/api/gurdwaras/place?q=Tiptree']);
  await assert.rejects(findTown('Nowhereville', { api: 'https://s', fetch: async () => res(404, { reason: 'notfound' }), geocode: () => { throw new Error('asked again'); } }), (e) => e.kind === 'notfound');
  assert.equal((await findTown('Tiptree', { api: 'https://s', fetch: async () => res(503, {}), geocode: async (q) => ({ lat: 1, lon: 2, label: q }) })).label, 'Tiptree');
});

await test('the owner\'s row for a city shows for every way that city is typed', () => {
  const rows = toChecked([{ id: 'a', city: 'Hyderabad', name: 'Test', address: 'x', lat: '0', lon: '0' }]); // made-up place in the sea
  const far = { lat: 17.39, lon: 78.49 };
  for (const town of [['hydrabad', 'Hyderabad, India'], ['ਹੈਦਰਾਬਾਦ', 'Hyderabad, India'], 'Hyderabad']) assert.equal(checkedNear(rows, far, 15, town).length, 1, String(town));
  assert.equal(checkedNear(rows, far, 15, ['Secunderabad', 'Secunderabad, India']).length, 0);
  assert.ok(!sameTown('', '') && !sameTown('Leeds', 'Luton') && sameTown('Tiptree', 'tiptree '));
});
await test('the Historical Gurdwaras of a city show at once, and the map does not repeat them', () => {
  const g = (id, place_, lat, lon) => ({ id, name: `Gurdwara ${id}`, gurmukhi: '', place: place_, lat, lon });
  const rows = [g('a', 'Amritsar, Punjab', 31.62, 74.8765), g('b', 'Baba Bakala, Amritsar, Punjab', 31.55, 75.27), g('c', 'Lahore, Punjab', 31.59, 74.31), g('d', 'Amritsar, Punjab', null, null)];
  const got = historicNear(rows, { lat: 31.63, lon: 74.87 }, 15, ['amritsar sahib', 'Amritsar, India', 'Amritsar']);
  assert.deepEqual(got.map((p) => p.id), ['historic/a', 'historic/b'], 'near, or named with that city; one with no place on the map is left out');
  assert.deepEqual(historicNear(rows, { lat: 31.63, lon: 74.87 }, 15).map((p) => p.id), ['historic/a'], 'by the person\'s own place: the distance only');
  assert.deepEqual(withoutChecked([{ ...place('node/9'), name: 'Gurudwara a', lat: 31.6201, lon: 74.8765 }], got), []);
  assert.ok(nearUrl('', { lat: -0.001, lon: 0 }, 5).includes('lat=0&lon=0'), 'no minus zero');
});
console.log(`\n${n} passed`);
