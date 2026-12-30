// Tests for src/gurdwaras/logic.ts. Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/gurdwaras/logic.test.mjs (Node 22.18+)
// Add --live to also query the real Overpass and Nominatim servers (Southall, London).
import assert from 'node:assert/strict';
import {
  cutShort,
  CACHE_MS, FinderError, GEOCODE_TIMEOUT_MS, GURDWARA_NAME_RE, LOCATE_TIMEOUT_MS, LOCATION_NOTICE, MIN_ATTEMPT_MS, OVERPASS, SEARCH_LIMIT_MS,
  SERVER_TIMEOUT_S, TIMEOUT_MS, _resetAnswers, _resetGeocoder, addressOf, cacheKey, waitText, osmUrl, distanceKm, errorText, findGurdwaras, aboutKm, distanceIn, formatKm,
  geocodeCity, overpassQuery, cleanPhone, cleanWebsite, directionsUrl, parseOverpass, savedLabel, shareText, toSaved,
  contactOf, hoursOf, langarOf, readableHours, LANGAR_SERVED, mapName, shownName,
} from './logic.ts';
import { checkedNear, toChecked, withinKm, withoutChecked } from './checked.ts';
import { readFileSync } from 'node:fs';
import { chromeText } from '../chrome/strings.ts';
const amritsar = JSON.parse(readFileSync(new URL('./fixtures/amritsar.json', import.meta.url), 'utf8'));

let n = 0;
// Each test starts with no remembered answers, so one test's search is never answered from another's.
const test = async (name, fn) => { _resetAnswers(); await fn(); n++; console.log('ok  :', name); };
const res = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => (typeof body === 'string' ? JSON.parse(body) : body) });
const southall = { lat: 51.5111, lon: -0.3755 };
const sample = {
  elements: [
    { type: 'way', id: 1, center: { lat: 51.5069, lon: -0.3778 }, tags: { name: 'Sri Guru Singh Sabha', 'addr:housenumber': '2-8', 'addr:street': 'Park Avenue', 'addr:city': 'Southall', 'addr:postcode': 'UB1 3AG' } },
    { type: 'node', id: 2, lat: 51.50691, lon: -0.37781, tags: { name: 'Sri Guru Singh Sabha' } },
    { type: 'node', id: 3, lat: 51.52, lon: -0.40, tags: { 'name:pa': 'ਗੁਰਦੁਆਰਾ', 'name:en': 'Gurdwara Sahib' } },
    { type: 'node', id: 4, lat: 51.6, lon: -0.2, tags: {} },
    { type: 'node', id: 5, tags: { name: 'no coords' } },
  ],
};

await test('details: phone and website only when OpenStreetMap has them', () => {
  const r = parseOverpass({ elements: [
    { type: 'node', id: 1, lat: 51.5, lon: -0.37, tags: { name: 'A', phone: '+44 20 8571 1234; +44 1', 'contact:website': 'example.org/gurdwara' } },
    { type: 'node', id: 2, lat: 51.6, lon: -0.37, tags: { name: 'B', phone: 'call me', website: 'javascript:alert(1)' } },
  ] }, southall);
  assert.equal(r[0].phone, '+44 20 8571 1234'); assert.equal(r[0].website, 'https://example.org/gurdwara');
  assert.equal(r[1].phone, ''); assert.equal(r[1].website, '');
  assert.equal(cleanPhone('12'), ''); assert.equal(cleanWebsite('ftp://x.org'), '');
  assert.equal(toSaved({ savedAt: 1, places: [{ name: 'A', lat: 1, lon: 2, km: 3, phone: '+44 20 8571 1234', website: 'data:x' }] }).places[0].website, '');
  assert.equal(directionsUrl({ lat: 51.5, lon: -0.37 }), 'https://www.openstreetmap.org/directions?to=51.5%2C-0.37');
});

await test('distance and formatting', () => {
  assert.ok(Math.abs(distanceKm({ lat: 51.5074, lon: -0.1278 }, { lat: 31.634, lon: 74.8723 }) - 6315) < 20); // London to Amritsar
  assert.equal(distanceKm(southall, southall), 0);
  assert.equal(formatKm(0.01), '50 m');
  assert.equal(formatKm(0.42), '400 m');
  assert.equal(formatKm(3.456), '3.5 km');
  assert.equal(formatKm(23.6), '24 km');
  // "50 m" stayed English on the Punjabi and Hindi cards.
  const words = (lang) => (en, v) => chromeText(lang, en, v);
  assert.deepEqual([distanceIn(words('en'), 0.05), distanceIn(words('pa'), 0.05), distanceIn(words('hi'), 0.42), distanceIn(words('pa'), 3.456)], ['50 m', '50 ਮੀਟਰ', '400 मीटर', '3.5 ਕਿ.ਮੀ.']);
  // From the person's own approximate place: whole kilometres, and what is nearer is only "within about 2 km".
  assert.deepEqual([0.01, 1.4, 1.6, 2.6, 9.9, 23.6].map((k) => { const a = aboutKm(k); return a.say.replace('{km}', a.km); }), ['within about 2 km', 'within about 2 km', 'about 2 km', 'about 3 km', 'about 10 km', 'about 24 km']);
});
await test('query rounds the location and uses the radius', () => {
  const q = overpassQuery({ lat: 51.511123, lon: -0.375567 }, 5);
  assert.ok(q.includes('(around:5000,51.511,-0.376)'));
  assert.ok(!q.includes('51.511123'));
  assert.ok(q.includes('"religion"="sikh"') && q.includes('out center'));
});
await test('query also asks for places named as a Gurdwara, any case, in the same area', () => {
  const q = overpassQuery({ lat: 31.62, lon: 74.8765 }, 5);
  assert.ok(q.includes(`(nwr["amenity"="place_of_worship"]["religion"="sikh"](around:5000,31.62,74.877);nwr["amenity"="place_of_worship"]["name"~"${GURDWARA_NAME_RE}",i](around:5000,31.62,74.877););`), q);
  const re = new RegExp(GURDWARA_NAME_RE, 'i');
  for (const n of ['Gurdwara Sahib', 'GURUDWARA Singh Sabha', 'Gurudawara Nanaksar', 'gurduara sahib', 'ਗੁਰਦੁਆਰਾ ਸਿੰਘ ਸਭਾ', 'ਗੁਰੂਦੁਆਰਾ ਬਿਬੇਕਸਰ']) assert.ok(re.test(n), n);
  for (const n of ['Jama Masjid', 'Shiv Mandir', 'Guru Nanak Park']) assert.ok(!re.test(n), n);
});
await test('address from tags', () => {
  assert.equal(addressOf({ 'addr:housenumber': '2-8', 'addr:street': 'Park Avenue', 'addr:city': 'Southall' }), '2-8 Park Avenue, Southall');
  assert.equal(addressOf({ 'addr:full': 'Golden Temple Rd, Amritsar' }), 'Golden Temple Rd, Amritsar');
  assert.equal(addressOf({}), '');
});
await test('parse: sorted, de-duplicated, names fall back', () => {
  const list = parseOverpass(sample, southall);
  assert.equal(list.length, 2);
  assert.equal(list[0].name, 'Sri Guru Singh Sabha');
  assert.equal(list[0].address, '2-8 Park Avenue, Southall, UB1 3AG');
  assert.equal(list[1].name, 'Gurdwara Sahib');
  assert.ok(list[0].km <= list[1].km);
  assert.deepEqual(parseOverpass(null, southall), []);
  assert.deepEqual(parseOverpass({ elements: 'x' }, southall), []);
});
await test('main server works first time', async () => {
  const calls = [];
  const list = await findGurdwaras(southall, 15, { fetch: async (u, init) => { calls.push(u); assert.equal(init.method, 'POST'); assert.ok(init.headers['User-Agent'].startsWith('SangatSaathi')); return res(200, sample); } });
  assert.equal(list.length, 2);
  assert.deepEqual(calls, [OVERPASS[0]]);
});
await test('busy main server: one retry, then the mirror', async () => {
  const calls = [], status = [];
  const replies = [res(429, {}), res(504, {}), res(200, sample)];
  const list = await findGurdwaras(southall, 5, { retryDelayMs: 0, onStatus: (s) => status.push(s), fetch: async (u) => { calls.push(u); return replies.shift(); } });
  assert.equal(list.length, 2);
  assert.deepEqual(calls, [OVERPASS[0], OVERPASS[0], OVERPASS[1]]);
  assert.equal(status.length, 2);
});
await test('retry succeeds without touching the mirror', async () => {
  const calls = [];
  const replies = [Promise.reject(new TypeError('Network request failed')), Promise.resolve(res(200, sample))];
  await findGurdwaras(southall, 5, { retryDelayMs: 0, fetch: (u) => { calls.push(u); return replies.shift(); } });
  assert.deepEqual(calls, [OVERPASS[0], OVERPASS[0]]);
});
await test('a server-side timeout remark counts as busy, not as none found', async () => {
  const calls = [];
  const replies = [res(200, { elements: [], remark: 'runtime error: Query timed out in "query" at line 1 after 31 seconds.' }), res(200, sample)];
  const list = await findGurdwaras(southall, 5, { retryDelayMs: 0, fetch: async (u) => { calls.push(u); return replies.shift(); } });
  assert.equal(list.length, 2);
  assert.equal(calls.length, 2);
});
await test('timeout skips the retry and goes to the mirror', async () => {
  const calls = [];
  const hang = () => new Promise(() => {});
  await assert.rejects(findGurdwaras(southall, 30, { timeoutMs: 20, fetch: (u) => { calls.push(u); return hang(); } }), (e) => e instanceof FinderError && e.kind === 'timeout');
  assert.deepEqual(calls, [OVERPASS[0], OVERPASS[1]]);
});
await test('offline is reported as offline', async () => {
  await assert.rejects(findGurdwaras(southall, 5, { retryDelayMs: 0, fetch: () => Promise.reject(new TypeError('Network request failed')) }), (e) => e.kind === 'offline');
  assert.ok(errorText('offline').includes('offline'));
});
await test('geocoder: caches and spaces requests', async () => {
  _resetGeocoder();
  let clock = 1000, slept = 0, calls = 0;
  const opts = {
    now: () => clock, sleep: async (ms) => { slept += ms; clock += ms; },
    fetch: async (u, init) => { calls++; assert.ok(u.includes('q=Leeds') && init.headers['User-Agent']); return res(200, [{ lat: '53.79', lon: '-1.54', name: 'Leeds', display_name: 'Leeds, West Yorkshire' }]); },
  };
  const g = await geocodeCity('  Leeds ', opts);
  assert.deepEqual(g, { lat: 53.79, lon: -1.54, label: 'Leeds' });
  await geocodeCity('leeds', opts);
  assert.equal(calls, 1);
  opts.fetch = async () => { calls++; return res(200, []); };
  await assert.rejects(geocodeCity('Nowhereville', opts), (e) => e.kind === 'notfound');
  assert.equal(calls, 2);
  assert.ok(slept >= 1100);
  await assert.rejects(geocodeCity(' ', opts), (e) => e.kind === 'notfound');
});
await test('directions and share links', () => {
  const p = parseOverpass(sample, southall)[0];
  assert.ok(osmUrl(p).startsWith(`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}`), 'the Map button shows this point in the in-app map');
  const s = shareText(p);
  assert.ok(s.includes('Sri Guru Singh Sabha') && s.includes('Park Avenue') && s.includes('OpenStreetMap contributors'));
  assert.ok(!s.includes('51.5111'));
});
await test('saved results: label and cleaning', () => {
  const now = new Date(2026, 9, 22, 18, 0);
  assert.equal(savedLabel({ savedAt: new Date(2026, 9, 22, 9, 5).getTime(), label: 'Leeds', radiusKm: 15 }, now), 'Saved today at 09:05 · within 15 km of Leeds');
  assert.ok(savedLabel({ savedAt: new Date(2026, 9, 21, 20, 0).getTime(), label: 'x', radiusKm: 5 }, now).startsWith('Saved yesterday'));
  assert.ok(savedLabel({ savedAt: new Date(2025, 0, 3).getTime(), label: 'x', radiusKm: 5 }, now).includes('3 Jan 2025'));
  const s = toSaved({ places: [{ id: 'n/1', name: 'A', lat: 1, lon: 2, km: 3 }, { name: 'bad' }], radiusKm: 7, savedAt: 5 });
  assert.equal(s.places.length, 1);
  assert.equal(s.radiusKm, 15);
  assert.equal(toSaved(null), null);
  assert.equal(toSaved({ places: [] }), null);
});

const harmandir = { lat: 31.62, lon: 74.8765 };
await test('Amritsar: only named Sikh places, no duplicates, nearest first', () => {
  const list = parseOverpass(amritsar, harmandir);
  assert.deepEqual(list.map((p) => p.name), ['Shri Harmandir Sahib', 'Gurdwara Sahib', 'Gurdwara Singh Sabha', 'Gurudwara Bibeksar Sahib', 'Gurdwara Sahib', 'Gurudwara Ramsar Sahib']);
  assert.ok(list.every((p, i) => !i || list[i - 1].km <= p.km));
});
await test('Amritsar: a place named as a Gurdwara without religion=sikh is found; mosques named after the road stay out', () => {
  const list = parseOverpass(amritsar, harmandir);
  assert.ok(list.some((p) => p.id === 'node/14' && p.name === 'Gurdwara Singh Sabha'));
  for (const id of ['node/1', 'node/15', 'node/16']) assert.ok(!list.some((p) => p.id === id), id);
  assert.ok(!list.some((p) => /masjid/i.test(p.name)));
});
await test('timings and langar only where the map has them, also from the duplicate drawing', () => {
  const list = parseOverpass(amritsar, harmandir);
  const by = (n) => list.find((p) => p.name === n);
  assert.equal(by('Shri Harmandir Sahib').hours, 'Open all day, every day');
  assert.equal(by('Gurudwara Ramsar Sahib').hours, 'Mo-Su 07:00-10:00, 15:00-18:00');
  assert.equal(by('Gurudwara Ramsar Sahib').langar, 'Langar served');
  assert.equal(by('Gurudwara Ramsar Sahib').address, 'Ramsar Road');
  assert.equal(by('Gurudwara Bibeksar Sahib').hours, '');
  assert.equal(by('Gurudwara Bibeksar Sahib').langar, '');
});
await test('the query asks for enough places that the nearest are not cut off before sorting', () => {
  assert.match(overpassQuery(harmandir, 15), /out center tags 600;/);
});
await test('results saved by the old search are cleaned when they are read back', () => {
  const s = toSaved({ savedAt: 1, places: [
    { id: 'node/1', name: 'Jama Masjid Jaan Mohammad', lat: 31.6, lon: 74.8, km: 1 },
    { id: 'node/2', name: 'Gurdwara (no name on the map)', lat: 31.6, lon: 74.8, km: 2 },
    { id: 'node/4', name: 'Gurudwara Ramsar Sahib', lat: 31.64, lon: 74.877, km: 3 },
    { id: 'way/5', name: 'Gurdwara Ramsar Sahib Ji', lat: 31.64017, lon: 74.877, km: 3 },
  ] });
  assert.deepEqual(s.places.map((p) => p.id), ['node/4']);
});
await test('Cancel stops the search: no retry, no mirror', async () => {
  const calls = [];
  const ctl = new AbortController();
  const hang = (u) => { calls.push(u); return new Promise(() => {}); };
  const run = findGurdwaras(southall, 5, { signal: ctl.signal, fetch: hang });
  setTimeout(() => ctl.abort(), 10);
  await assert.rejects(run, (e) => e.kind === 'cancelled');
  assert.deepEqual(calls, [OVERPASS[0]]);
});

await test('the same search again within 10 minutes is answered from memory, distances from where you are now', async () => {
  let calls = 0, clock = 1_000_000;
  const opts = { now: () => clock, fetch: async () => { calls++; return res(200, sample); } };
  const first = await findGurdwaras(southall, 15, opts);
  const near = { lat: southall.lat + 0.0003, lon: southall.lon }; // the same rounded area, a few metres away
  assert.equal(cacheKey(near, 15), cacheKey(southall, 15));
  clock += CACHE_MS - 1;
  const again = await findGurdwaras(near, 15, opts);
  assert.equal(calls, 1, 'no second server call');
  assert.deepEqual(again.map((p) => p.id), first.map((p) => p.id));
  assert.notEqual(again[0].km, first[0].km, 'distance worked out again from the new spot');
  await findGurdwaras(southall, 5, opts);
  assert.equal(calls, 2, 'another distance is another search');
  clock += 2;
  await findGurdwaras(southall, 15, opts);
  assert.equal(calls, 3, 'after 10 minutes the map is asked again');
});
await test('a failed search is not remembered', async () => {
  let calls = 0;
  const fail = { retryDelayMs: 0, fetch: async () => { calls++; return res(503, {}); } };
  await assert.rejects(findGurdwaras(southall, 5, fail), (e) => e.kind === 'busy');
  const before = calls;
  const list = await findGurdwaras(southall, 5, { fetch: async () => { calls++; return res(200, sample); } });
  assert.equal(list.length, 2); assert.equal(calls, before + 1);
});
await test('the whole search keeps to its deadline, however slow each server is', async () => {
  const hang = () => new Promise(() => {});
  let calls = [];
  let t0 = Date.now();
  await assert.rejects(findGurdwaras(southall, 30, { timeoutMs: 10000, deadline: Date.now() + 80, minAttemptMs: 20, fetch: (u) => { calls.push(u); return hang(); } }), (e) => e.kind === 'timeout');
  assert.ok(Date.now() - t0 < 400, `took ${Date.now() - t0} ms`);
  assert.deepEqual(calls, [OVERPASS[0]], 'no time left for the mirror, so it is not asked');
  calls = []; t0 = Date.now();
  await assert.rejects(findGurdwaras(southall, 30, { timeoutMs: 120, deadline: Date.now() + 220, minAttemptMs: 20, fetch: (u) => { calls.push(u); return hang(); } }), (e) => e.kind === 'timeout');
  const took = Date.now() - t0;
  assert.ok(took >= 200 && took < 500, `took ${took} ms`);
  assert.deepEqual(calls, [OVERPASS[0], OVERPASS[1]], 'the mirror gets only the time that is left');
  // A busy answer with no time for the pause and a retry goes straight to the mirror.
  calls = [];
  await assert.rejects(findGurdwaras(southall, 5, { retryDelayMs: 50, deadline: Date.now() + 40, minAttemptMs: 20, fetch: async (u) => { calls.push(u); return res(503, {}); } }), (e) => e.kind === 'busy');
  assert.deepEqual(calls, [OVERPASS[0], OVERPASS[1]]);
});
await test('a server that sends its headers and then stalls on the body still times out inside the deadline', async () => {
  const stall = async () => ({ ok: true, status: 200, json: () => new Promise(() => {}) });
  const t0 = Date.now();
  await assert.rejects(findGurdwaras(southall, 5, { timeoutMs: 60, deadline: Date.now() + 150, minAttemptMs: 20, fetch: stall }), (e) => e.kind === 'timeout');
  assert.ok(Date.now() - t0 < 400, `took ${Date.now() - t0} ms`);
  _resetGeocoder();
  await assert.rejects(geocodeCity('Southall', { timeoutMs: 60, fetch: stall }), (e) => e.kind === 'timeout');
});
await test('Gurmukhi and Hindi spellings of Gurdwara are in the name clause as whole words', () => {
  const re = new RegExp(GURDWARA_NAME_RE, 'i');
  for (const n of ['ਗੁਰਦਵਾਰਾ ਸਾਹਿਬ', 'गुरुद्वारा सिंह सभा', 'गुरद्वारा बंगला साहिब']) assert.ok(re.test(n), n);
  // Overpass may read the pattern byte by byte, so no ? * + or [] stands right after a non-Latin letter.
  assert.ok(!/[^\x00-\x7F][?*+[\]]/.test(GURDWARA_NAME_RE));
});
await test('the screen says "up to a minute", and the limits add up to that', () => {
  assert.equal(SEARCH_LIMIT_MS, 60000);
  assert.equal(waitText(0), 'This can take up to a minute. 0 seconds so far.');
  assert.equal(waitText(1), 'This can take up to a minute. 1 second so far.');
  // The longest first step (finding the location, or the city lookup) still leaves time for two map servers.
  assert.ok(Math.max(GEOCODE_TIMEOUT_MS, LOCATE_TIMEOUT_MS) + 2 * MIN_ATTEMPT_MS <= SEARCH_LIMIT_MS);
  // The map server is asked to stop a little before the app stops waiting, so its own answer arrives.
  assert.ok(SERVER_TIMEOUT_S * 1000 < TIMEOUT_MS && TIMEOUT_MS < SEARCH_LIMIT_MS);
  assert.ok(overpassQuery(southall, 5).startsWith(`[out:json][timeout:${SERVER_TIMEOUT_S}];`));
});

if (process.argv.includes('--live')) {
  await test('live: Southall has Gurdwaras within 5 km', async () => {
    _resetGeocoder();
    const g = await geocodeCity('Southall');
    const list = await findGurdwaras(g, 5, { onStatus: (s) => console.log('     ', s) });
    console.log('     ', list.length, 'found, nearest:', list[0]?.name, formatKm(list[0]?.km ?? 0));
    assert.ok(list.length >= 2);
  });
}
await test('round 3: the address uses every addr:* tag that is there, and nothing else', () => {
  assert.equal(addressOf({ 'addr:street': 'GT Road', 'addr:city': 'Phagwara', 'addr:district': 'Kapurthala', 'addr:state': 'Punjab', 'addr:postcode': '144401' }), 'GT Road, Phagwara, Kapurthala, Punjab, 144401');
  assert.equal(addressOf({ 'addr:place': 'Model Town', 'addr:city': 'Ludhiana', 'addr:district': 'Ludhiana' }), 'Model Town, Ludhiana', 'a district that repeats the town is not said twice');
  assert.equal(addressOf({ 'addr:hamlet': 'Chak 12', 'addr:state': 'Punjab' }), 'Chak 12, Punjab');
  assert.equal(addressOf({ name: 'Gurdwara', 'addr:country': 'IN' }), '', 'no address tag, no address');
});

await test('round 3: phone from phone, contact:phone, contact:mobile or mobile; website from website or contact:website', () => {
  assert.equal(contactOf({ 'contact:mobile': '+91 98140 12345' }).phone, '+91 98140 12345');
  assert.equal(contactOf({ mobile: '+91 98140 12345' }).phone, '+91 98140 12345');
  assert.equal(contactOf({ phone: '+44 20 8574 4311', 'contact:mobile': '+44 7700 900000' }).phone, '+44 20 8574 4311', 'phone comes first');
  assert.deepEqual(contactOf({}), { phone: '', website: '' });
});

await test('round 3: opening_hours read out in plain words, and anything unusual shown exactly as the map has it', () => {
  assert.equal(readableHours('Mo-Su 05:00-21:00'), 'Every day: 05:00 to 21:00');
  assert.equal(readableHours('05:00-21:00'), 'Every day: 05:00 to 21:00', 'no days means every day');
  assert.equal(readableHours('Mo-Fr 09:00-17:00; Sa,Su off'), 'Mon to Fri: 09:00 to 17:00; Sat, Sun: closed');
  assert.equal(readableHours('Mo-Su 4:30-12:00, 16:00-21:30'), 'Every day: 04:30 to 12:00 and 16:00 to 21:30');
  assert.equal(readableHours('Su,PH 08:00-13:00'), 'Sun, Public holidays: 08:00 to 13:00');
  assert.equal(readableHours('Open all day, every day'), 'Open all day, every day');
  for (const odd of ['sunrise-sunset', 'Mo-Su 05:00-21:00 "Langar"', 'Mo-Fr', 'Jan-Mar 09:00-17:00', 'by appointment']) assert.equal(readableHours(odd), odd, odd);
  assert.equal(readableHours(''), '');
  assert.equal(readableHours('Mo-Su 05:00-21:00+'), 'Mo-Su 05:00-21:00+', 'an open end is not read as a closing time');
  assert.equal(readableHours('Mo-Fr 09:00-17:00, Sa 10:00-12:00'), 'Mo-Fr 09:00-17:00, Sa 10:00-12:00', 'a second day rule after a comma is shown raw, never folded into Mon to Fri');
  assert.equal(readableHours('Mo-Su 05:00 - 21:00'), 'Mo-Su 05:00 - 21:00');
  const long = 'Mo-Fr 05:00-21:00; ' + 'Sa 05:00-12:00, 13:00-14:00, 15:00-16:00, 17:00-18:00, 19:00-20:00; '.repeat(3);
  assert.ok(hoursOf({ opening_hours: long }).endsWith('…'), 'a cut tag says it is cut');
  assert.equal(readableHours(hoursOf({ opening_hours: long })), hoursOf({ opening_hours: long }), 'a cut tag is never read out as complete timings');
  assert.equal(hoursOf({ opening_hours: '24/7' }), 'Open all day, every day');
  assert.equal(hoursOf({ service_times: 'Su 10:00-13:00' }), 'Su 10:00-13:00', 'service times when there are no opening hours');
  assert.equal(hoursOf({}), '', 'no tag, no timings');
});

await test('round 3: langar only when a langar tag says so (never assumed for a Gurdwara)', () => {
  assert.equal(langarOf({ langar: 'yes' }), LANGAR_SERVED);
  assert.equal(langarOf({ langar: 'no' }), '');
  assert.equal(langarOf({ amenity: 'place_of_worship', religion: 'sikh' }), '');
  assert.equal(langarOf({ langar: 'Mo-Su 11:00-15:00' }), 'Langar: Mo-Su 11:00-15:00');
  const [p] = parseOverpass({ elements: [{ type: 'node', id: 9, lat: 31.62, lon: 74.88, tags: { name: 'Gurdwara Sahib', amenity: 'place_of_worship', religion: 'sikh' } }] }, { lat: 31.6, lon: 74.9 });
  assert.equal(p.langar, '');
  assert.equal(p.hours, '');
});

await test('round 3: the card shows the address, timings, langar, Directions and Contact, each only when there is something to show', () => {
  const card = readFileSync(new URL('./PlaceCard.tsx', import.meta.url), 'utf8');
  assert.match(card, /const address = history \? placeIn\(ct, p\.address\) : p\.address;/);
  assert.match(card, /\{address \?/);
  assert.match(card, /if \(!hours && !p\.langar\) return null/);
  assert.match(card, /const contact = details && \(!!p\.phone \|\| !!website\)/);
  assert.match(card, /onPress=\{\(\) => openMap\(p, true\)\}/, 'directions open inside the app, on the Gurdwara map screen');
  assert.match(card, /openLink\(p\.website!/, 'the website opens inside the app');
  assert.doesNotMatch(card, /Linking|tel:/, 'the phone number is text, never the dialler');
  assert.match(card, /Clipboard\.setStringAsync\(p\.phone \?\? ''\)/, 'a Copy button copies the number, on the phone and the website');
  assert.match(card, /<Text selectable[^>]*>\{p\.phone\}/, 'the number can also be selected');
  assert.match(card, /const route = details && \(google \|\| !isDeadHere\(directionsUrl\(p\)\)\)/, 'on the website with the Google map off, where no directions can be shown, there is no Directions button');
});

await test('H18: the word Gurdwara reads the same however the map spells it, and the map\'s own name stays reachable', () => {
  for (const [map, shown] of [
    ['Grudwara', 'Gurdwara'], ['gurudwara', 'Gurdwara'], ['Gurudwara', 'Gurdwara'], ['EME Gurudwara', 'EME Gurdwara'], ['Gurduara Singh Sabha', 'Gurdwara Singh Sabha'],
    ['Gurudawara Nanaksar', 'Gurdwara Nanaksar'], ['Guru Dwara Sahib', 'Gurdwara Sahib'], ['GURUDWARA SAHIB', 'GURDWARA SAHIB'], ['Gurudwaras of the camp', 'Gurdwaras of the camp'],
  ]) { assert.equal(shownName(map), shown, map); assert.equal(mapName(map), map); }
  for (const same of ['Gurdwara Bangla Sahib', 'Sri Guru Singh Sabha', 'Guru Nanak Darbar', 'ਗੁਰੂਦੁਆਰਾ ਸਾਹਿਬ', 'गुरुद्वारा साहिब', 'Dwarka Singh Sabha']) { assert.equal(shownName(same), same); assert.equal(mapName(same), ''); }
  const [p] = parseOverpass({ elements: [{ type: 'node', id: 9, lat: 1, lon: 1, tags: { name: 'Grudwara', religion: 'sikh' } }] }, { lat: 1, lon: 1 });
  assert.equal(p.name, 'Grudwara', 'the name from the map is kept as it is');
  assert.ok(shareText(p).startsWith('Gurdwara\n'));
  for (const f of ['./PlaceCard.tsx', '../../app/my-gurdwaras.tsx']) {
    const src = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.match(src, /const \[name, alt\] = cardNames\((p|m), lang, ct\)/, f); assert.match(src, /ct\('Name on the map: \{name\}'/, f);
  }
});
await test('a city with more Gurdwaras than one search brings: the count says these are the nearest ones, not all', () => {
  const many = (n) => ({ elements: Array.from({ length: n }, (_, i) => ({ type: 'node', id: i + 1, lat: 0.001 * (i + 1), lon: 0, tags: { religion: 'sikh', name: 'Test Gurdwara ' + (i + 1) } })) });
  const few = parseOverpass(many(59), { lat: 0, lon: 0 }), lots = parseOverpass(many(90), { lat: 0, lon: 0 });
  assert.equal(few.length, 59); assert.equal(lots.length, 60);
  assert.equal(cutShort(few), false); assert.equal(cutShort(lots), true); assert.equal(cutShort(null), false);
  assert.match(readFileSync(new URL('../../app/gurdwaras.tsx', import.meta.url), 'utf8'), /ct\(cutShort\(places\) \? 'Nearest \{n\} Gurdwaras' : '\{n\} Gurdwaras', \{ n: inside \}\)/);
  for (const l of ['pa', 'hi']) assert.match(chromeText(l, 'Nearest {n} Gurdwaras', { n: 60 }), /60/);
});
await test('the two names on a card: the readable one first, in Punjabi the Gurmukhi one, never the same name twice', async () => {
  const { cardNames } = await import('./checked.ts'), tr = (x) => 'tr:' + x;
  const p = { id: 'node/1', name: 'Gurudwara Singh Sabha', altName: 'ਗੁਰਦੁਆਰਾ ਸਿੰਘ ਸਭਾ' };
  assert.deepEqual(cardNames(p, 'en', tr), ['Gurdwara Singh Sabha', 'ਗੁਰਦੁਆਰਾ ਸਿੰਘ ਸਭਾ']);
  assert.deepEqual(cardNames(p, 'pa', tr), ['ਗੁਰਦੁਆਰਾ ਸਿੰਘ ਸਭਾ', '']);
  assert.deepEqual(cardNames({ ...p, altName: 'Gurdwara Singh Sabha' }, 'pa', tr), ['Gurdwara Singh Sabha', '']);
  assert.deepEqual(cardNames({ ...p, altName: '' }, 'hi', tr), ['Gurdwara Singh Sabha', '']);
});
await test('H18: the owner\'s checked list: starts empty, only whole rows, by distance or by the city typed', () => {
  assert.deepEqual(toChecked(undefined), []);
  assert.deepEqual(toChecked([]), []);
  // Made-up places in the sea, so nothing here can be taken for a real Gurdwara.
  const row = (id, over = {}) => ({ id, city: 'Test City', name: 'Test ' + id, gurmukhi: '', address: 'Test address', lat: '0.01', lon: '0', ...over });
  const rows = toChecked([row('a'), row('far', { lat: '0.5' }), row('other', { lat: '0.5', city: 'Elsewhere' }), row('x', { lat: 'north' }), row('y', { address: '' }), row('z', { lon: '181' })]);
  assert.deepEqual(rows.map((r) => r.id), ['a', 'far', 'other']);
  const at = { lat: 0, lon: 0 };
  assert.deepEqual(checkedNear(rows, at, 5).map((p) => p.id), ['own/a']);
  assert.deepEqual(checkedNear(rows, at, 5, 'test  city').map((p) => p.id), ['own/a', 'own/far']);
  const map = [{ id: 'node/1', name: 'Grudwara', altName: '', address: '', lat: 0.0101, lon: 0, km: 1 }, { id: 'node/3', name: 'Another', altName: '', address: '', lat: 0.0101, lon: 0, km: 1 }, { id: 'node/2', name: 'B', altName: '', address: '', lat: 0.03, lon: 0, km: 3 }];
  assert.deepEqual(withoutChecked(map, checkedNear(rows, at, 5)).map((p) => p.id), ['node/3', 'node/2'], 'not shown twice, and a neighbour stays');
  assert.equal(withinKm(checkedNear(rows, at, 5, 'test  city'), 5), 1, '"1 Gurdwara within 5 km": the far one of the town is shown, not counted');
  assert.match(readFileSync(new URL('../../app/gurdwaras.tsx', import.meta.url), 'utf8'), /'\{n\} Gurdwaras', \{ n: inside \}/);
  assert.deepEqual(withoutChecked(map, []), map);
});
await test('only the approximate location: permission, accuracy, rounding and words (owner, 26 Dec 2026)', () => {
  const read = (p) => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
  const app = JSON.parse(read('app.json')).expo;
  assert.ok(app.android.permissions.includes('ACCESS_COARSE_LOCATION') && !app.android.permissions.some((p) => /FINE_LOCATION/.test(p)));
  assert.ok(app.android.blockedPermissions.includes('android.permission.ACCESS_FINE_LOCATION'), 'expo-location adds it: taken out again');
  assert.equal(app.ios.infoPlist.NSLocationDefaultAccuracyReduced, true);
  const hooks = read('src/gurdwaras/hooks.ts');
  assert.match(hooks, /accuracy: Location\.Accuracy\.Low \}/);
  assert.match(hooks, /origin: \{ lat: coarse\(pos\.coords\.latitude\), lon: coarse\(pos\.coords\.longitude\) \}/, 'rounded before anything uses it');
  assert.match(LOCATION_NOTICE, /share your approximate location/); assert.doesNotMatch(LOCATION_NOTICE, /100 m/);
  assert.match(read('src/gurdwaras/PlaceCard.tsx'), /about \? ct\(near\.say, \{ km: near\.km \}\)/);
  assert.equal(read('app/gurdwaras.tsx').match(/<PlaceCard [^>]*=== MINE\}/g).length, 3, 'every list says about when it is measured from the person');
});
await test('the location notice names every server the rounded location can go to (audit M11)', () => {
  for (const u of OVERPASS) assert.ok(LOCATION_NOTICE.includes(new URL(u).host), u);
  assert.match(LOCATION_NOTICE, /not saved/);
});
await test('the timings in the app language: only the words we write are turned, a line of the map stays (H22)', async () => {
  const { hoursIn } = await import('./logic.ts');
  const { chromeText } = await import('../chrome/strings.ts');
  const pa = (en, v) => chromeText('pa', en, v);
  assert.equal(hoursIn('Mo-Fr 09:00-17:00; Sa,Su off', pa), 'ਸੋਮ ਤੋਂ ਸ਼ੁੱਕਰ: 09:00 ਤੋਂ 17:00; ਸ਼ਨੀ, ਐਤ: ਬੰਦ');
  assert.equal(hoursIn('Mo-Su 4:30-12:00, 16:00-21:30', pa), 'ਹਰ ਰੋਜ਼: 04:30 ਤੋਂ 12:00 ਅਤੇ 16:00 ਤੋਂ 21:30');
  assert.equal(hoursIn('sunrise-sunset', pa), 'sunrise-sunset');
  assert.equal(hoursIn('Mo-Fr 09:00-17:00', (en, v) => chromeText('en', en, v)), readableHours('Mo-Fr 09:00-17:00'));
});
console.log(`\n${n} passed`);
