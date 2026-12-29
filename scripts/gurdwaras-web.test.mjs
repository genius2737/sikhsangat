#!/usr/bin/env node
// Browser test of the Gurdwara finder (owner, 25 Dec 2026) on the web build against a REAL backend with a stand-in
// OpenStreetMap, a stand-in Google map and a made-up city list: the fast search, Google's map and directions inside the
// app, every button of a card, what happens when a source is down, and the dashboard's page. Phone (390) and desktop
// (1280). Nothing reaches the internet, and every place here is made up.
//
//   npm run test:gurdwaras-web      (SMOKE_SKIP_BUILD=1 reuses the last web build in $SMOKE_DIR/web-gurdwaras; SHOTS=<folder> keeps pictures)
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openMenuOnUse } from '../backend/adminmenu.helper.mjs';
import testport from '../backend/testport.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-gurdwaras');
const API = 'http://api.test', PW = 'gurdwaras-web-test-pw';
const isWin = process.platform === 'win32', SHOTS = process.env.SHOTS || '';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error('SMOKE_DIR must be outside the repo'); process.exit(1); }
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const quote = (a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a.replace(/"/g, '\\"')}"`);
function build() {
  if ([process.env.SMOKE_SKIP_BUILD, process.env.LINKS_SKIP_BUILD].includes('1') && existsSync(join(WEB, 'index.html'))) return;
  const env = { ...process.env, EXPO_PUBLIC_API_URL: API }, args = ['expo', 'export', '--platform', 'web', '--clear', '--output-dir', WEB];
  if (isWin) execFileSync(['npx', ...args].map(quote).join(' '), { stdio: 'inherit', shell: true, cwd: ROOT, env });
  else execFileSync('npx', args, { stdio: 'inherit', cwd: ROOT, env });
}
async function playwright() {
  const req = createRequire(join(WORK, 'tools', 'package.json'));
  process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
  try { req.resolve('playwright'); } catch { console.error('Playwright is missing: run npm run test:smoke once first.'); process.exit(1); }
  const m = await import(pathToFileURL(req.resolve('playwright')).href);
  return m.chromium ? m : m.default;
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };
const listen = (server) => new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server.address().port)));
const serveWeb = () => listen(createServer((req, res) => {
  const p = decodeURIComponent((req.url || '/').split('?')[0]); let f = join(WEB, p);
  if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = existsSync(join(WEB, p + '.html')) ? join(WEB, p + '.html') : join(WEB, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f));
}));

// The stand-in OpenStreetMap: made-up Gurdwaras around whatever point is asked, `delay` ms later, or an error while `down`.
const world = { delay: 0, down: false, asked: [] };
const around = (lat, lon) => ({ elements: [
  { type: 'node', id: 1, lat: lat + 0.01, lon, tags: { name: 'Gurudwara Stand-in One', religion: 'sikh', amenity: 'place_of_worship', 'addr:street': 'Made-up Road', 'addr:city': 'Test Town', phone: '+00 1234 567890', website: 'https://sikhcoalition.org/', opening_hours: 'Mo-Su 04:30-21:00', langar: 'yes' } },
  { type: 'way', id: 2, center: { lat: lat + 0.05, lon: lon + 0.02 }, tags: { name: 'Stand-in Two Singh Sabha', religion: 'sikh', amenity: 'place_of_worship' } },
] });
const serveMap = () => listen(createServer((req, res) => {
  let b = ''; req.on('data', (c) => { b += c; }); req.on('end', () => {
    world.asked.push(req.url);
    setTimeout(() => {
      if (world.down) { res.writeHead(504); return res.end('busy'); }
      res.setHeader('Content-Type', 'application/json');
      const m = /around:\d+,(-?[\d.]+),(-?[\d.]+)/.exec(decodeURIComponent(b));
      res.end(JSON.stringify(req.url.startsWith('/place') ? [] : around(+m[1], +m[2])));
    }, world.delay);
  });
}));

async function startBackend(mapPort) {
  const dir = mkdtempSync(join(tmpdir(), 'ss-gurdwaras-web-')), port = testport.pickPort(7420, 90), base = `http://127.0.0.1:${port}`;
  writeFileSync(join(dir, 'config.json'), JSON.stringify({ feat_historic_gurdwaras: 'review' }));
  const env = { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW, REVIEW_BUILD: '1', HUKAMNAMA_SCHEDULER: 'off', RADIO_CHECK: 'off', LIBRARY_CHECK: 'off', GURDWARA_WARM: 'off', GURDWARA_TEST_SOURCES: `http://127.0.0.1:${mapPort}` };
  const proc = spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'backend'), env, stdio: 'ignore' });
  for (let i = 0; i < 300; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
  const token = (await (await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: PW }) })).json()).token;
  const admin = async (method, path, body) => { const r = await fetch(base + '/api/admin' + path, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: body ? JSON.stringify(body) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${j.error}`); return j; };
  return { base, admin, stop: () => proc.kill() };
}

let failures = 0, passed = 0;
const assert = (c, m) => { if (!c) throw new Error(m); };
async function check(name, fn) {
  try { await fn(); passed++; console.log(`ok  : ${name}`); } catch (e) { failures++; console.log(`FAIL: ${name}\n        ${String((e && e.message) || e).split('\n').slice(0, 3).join(' ')}`); }
}

build();
const { chromium } = await playwright();
const webPort = await serveWeb(), mapPort = await serveMap(), back = await startBackend(mapPort), origin = `http://127.0.0.1:${webPort}`;
const browser = await chromium.launch({ headless: true });
await back.admin('POST', '/city_gurdwaras', { city: 'Hyderabad', name: 'Gurdwara Made-up Checked', gurmukhi: '', address: 'Checked Street, Test Town', lat: '17.3950', lon: '78.4900', by: 'Browser test, 26 Dec 2026', active: 'yes' });

for (const [label, viewport] of [['phone 390', { width: 390, height: 844 }], ['desktop 1280', { width: 1280, height: 860 }]]) {
  await back.admin('DELETE', '/gurdwara-search');
  const net = { google: true, api: true, out: [], popups: 0 }, errors = [];
  const ctx = await browser.newContext({ viewport, serviceWorkers: 'block', geolocation: { latitude: 17.41234, longitude: 78.47654 }, permissions: ['geolocation', 'clipboard-read', 'clipboard-write'] });
  let first = true; ctx.on('page', () => { if (first) first = false; else net.popups++; });
  await ctx.route('**/*', async (r) => {
    const u = r.request().url();
    if (u.startsWith(origin)) return r.continue();
    if (!u.startsWith(API)) net.out.push(u);
    if (u.startsWith('https://www.google.com/')) return net.google ? r.fulfill({ status: u.includes('generate_204') ? 204 : 200, contentType: 'text/html', body: u.includes('generate_204') ? '' : '<body style="margin:0;background:#dfe8d8;font:20px sans-serif"><h1>Stand-in Google map</h1><a href="https://www.google.com/maps/place/x" target="_blank">View larger map</a></body>' }) : r.abort('internetdisconnected');
    if (u.startsWith('https://www.openstreetmap.org/export/embed.html')) return r.fulfill({ status: 200, contentType: 'text/html', body: '<body style="margin:0;background:#dde6ee;font:20px sans-serif"><h1>Stand-in OpenStreetMap</h1></body>' });
    if (/overpass/.test(u)) return world.phoneDown ? r.abort('internetdisconnected') : r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(around(17.39, 78.49)) });
    if (!u.startsWith(API)) return r.abort('internetdisconnected');
    const url = new URL(u);
    if (url.pathname.startsWith('/api/gurdwaras') && !net.api) return r.abort('internetdisconnected');
    if (url.pathname === '/api/framecheck') return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ framing: 'allowed' }) });
    try {
      const res = await fetch(back.base + url.pathname + url.search, { method: r.request().method(), headers: { 'Content-Type': 'application/json' }, body: r.request().postData() || undefined });
      return await r.fulfill({ status: res.status, headers: { 'Content-Type': res.headers.get('content-type') || 'application/json', 'Access-Control-Allow-Origin': '*' }, body: Buffer.from(await res.arrayBuffer()) });
    } catch { return r.abort().catch(() => {}); }
  });
  // The test browser forgets the pretended place once a page with a frame of another site (the map) is left, and then never
  // answers; a real one keeps asking the phone. So it is told the place again after such a page.
  const placeAgain = async () => {
    for (let i = 0; i < 40 && page.frames().length > 1; i++) await page.waitForTimeout(100);
    await ctx.setGeolocation({ latitude: 17.41234, longitude: 78.47654 });
  };
  const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
  const see = (t, ms = 10000) => page.getByText(t, { exact: false }).filter({ visible: true }).first().waitFor({ state: 'visible', timeout: ms });
  const gone = async (t) => !(await page.getByText(t, { exact: false }).filter({ visible: true }).count());
  const btn = (name) => page.getByRole('button', { name }).filter({ visible: true }).first();
  const shot = async (n) => { if (SHOTS) await page.screenshot({ path: join(SHOTS, `${label.split(' ')[1]}-${n}.png`), fullPage: true }); };
  const fits = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'the page is wider than the screen');
  const box = () => page.getByRole('textbox', { name: 'City or town' }).filter({ visible: true });
  const search = async (town) => { await box().fill(town); await btn(/^Search$/).click(); };
  const frame = (sel) => page.locator(`${sel} iframe`).filter({ visible: true });
  const asks = (re) => net.out.filter((u) => re.test(u));

  await page.goto(origin + '/gurdwaras', { waitUntil: 'load' });
  await check(`${label}: a misspelt city: our own list and the history at once, then the map's, and nobody outside is asked by the phone`, async () => {
    world.delay = 3500; net.out.length = 0;
    await see('Or type a city or town'); await box().fill('Hydr'); await btn(/Search in Hyderabad, India/).waitFor({ timeout: 3000 }); await shot('1-suggestions');
    await box().fill('hydrabad'); const from = Date.now(); await btn(/^Search$/).click();
    await see('Gurdwara Made-up Checked', 1500); assert(Date.now() - from < 2500, 'our own list waited for the map');
    await see('What we already know is shown below meanwhile'); await see('The first search of a place takes a little longer', 4000); await shot('2-searching');
    await see('Gurdwara Stand-in One', 8000); await see('within 15 km of Hyderabad, India'); assert(await gone('so far.'), 'still says it is searching');
    assert(!asks(/overpass|nominatim|google/).length, asks(/overpass|nominatim|google/)[0]); await fits(); await shot('3-results');
  });
  await check(`${label}: the same area again is instant`, async () => {
    await page.reload({ waitUntil: 'load' }); world.delay = 3500; const before = world.asked.length;
    await search('Hyderabad'); await see('Gurdwara Stand-in One', 2000); assert(world.asked.length === before, 'the map was asked again');
  });
  await check(`${label}: a card's own buttons: address, timings, langar, copy the number, follow, visited, share`, async () => {
    await see('Made-up Road'); await see('04:30 to 21:00'); await see('Langar served');
    await see('+00 1234 567890'); await btn(/^Copy number/).click(); await see('Number copied');
    assert(await page.evaluate(() => navigator.clipboard.readText()) === '+00 1234 567890', 'the number was not copied');
    await btn(/^Show more about Gurdwara Stand-in One/).click(); await see('Name on the map: Gurudwara Stand-in One');
    await btn(/^Follow Gurdwara Stand-in One/).click(); await btn(/^Unfollow Gurdwara Stand-in One/).waitFor();
    await btn(/^Mark Gurdwara Stand-in One as visited/).click(); await see('Visited on'); await shot('4-card');
    await page.evaluate(() => { try { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); } catch { /* none here */ } });
    await btn(/^Share Gurdwara Stand-in One/).click(); await see('Copied');
    assert(/Gurdwara Stand-in One/.test(await page.evaluate(() => navigator.clipboard.readText())), 'nothing to share was copied');
    await page.getByRole('button', { name: /^(OK|Close)$/ }).filter({ visible: true }).first().click().catch(() => page.keyboard.press('Escape'));
  });
  await check(`${label}: the website of a Gurdwara opens inside the app and Back comes back to the results`, async () => {
    await page.getByRole('link', { name: /Website: Gurdwara Stand-in One/ }).filter({ visible: true }).click(); await page.waitForURL(/\/view\?/);
    await page.goBack(); await see('Gurdwara Stand-in One');
  });
  await check(`${label}: Google map of a Gurdwara: the note first, then the map, OpenStreetMap one tap away, no way out`, async () => {
    net.out.length = 0; await btn(/^Gurdwara Stand-in One on the map/).click(); await page.waitForURL(/\/gurdwara-map\?/);
    await see('Google receives this place'); assert(!asks(/google/).length, 'Google was asked before the note was read'); await shot('5-note');
    await btn(/^Show the Google map/).click(); await frame('[data-testid="google-map"]').waitFor();
    const src = await frame('[data-testid="google-map"]').getAttribute('src');
    assert(src === 'https://www.google.com/maps?q=17.4%2C78.49(Gurdwara%20Stand-in%20One)&z=16&output=embed', src);
    assert(await frame('[data-testid="google-map"]').getAttribute('sandbox') === 'allow-scripts allow-same-origin allow-presentation', 'sandbox');
    const inside = page.frameLocator('[data-testid="google-map"] iframe'); await inside.getByText('Stand-in Google map').waitFor(); await fits(); await shot('6-google');
    await inside.getByText('View larger map').click(); await page.waitForTimeout(400); assert(!net.popups && /gurdwara-map/.test(page.url()), 'the map led out of the app');
    await btn(/^Show OpenStreetMap/).click(); await frame('[data-testid="osm-map"]').waitFor(); await shot('7-osm');
  });
  await check(`${label}: directions: a typed start, by car, on foot, by bus or train, and from where I am, rounded`, async () => {
    // Location not allowed yet: the start is asked for, and nothing goes to Google before it is given.
    await ctx.clearPermissions(); net.out.length = 0;
    await btn(/^Directions$/).click(); await see('Where do you start?'); assert(!(await btn(/^Show the way/).count()), 'Show the way stands there with no start typed'); assert(!asks(/google.*saddr/).length, 'a way was asked for with no start');
    await page.getByRole('textbox', { name: 'Where do you start?' }).filter({ visible: true }).fill('Test Station'); await btn(/^Show the way/).click(); await see('From: Test Station');
    const q = async () => Object.fromEntries(new URL(await frame('[data-testid="google-map"]').getAttribute('src')).searchParams);
    assert(JSON.stringify(await q()) === JSON.stringify({ saddr: 'Test Station', daddr: '17.4,78.49', dirflg: 'd', output: 'embed' }), JSON.stringify(await q())); await shot('8-directions');
    await btn(/^On foot/).click(); await page.waitForTimeout(200); assert((await q()).dirflg === 'w', 'on foot');
    await ctx.grantPermissions(['geolocation', 'clipboard-read', 'clipboard-write']); await btn(/^Change the start/).click(); await btn(/^From where I am/).click(); await see('From: your location'); assert((await q()).saddr === '17.41,78.48' && (await q()).dirflg === 'w', JSON.stringify(await q()));
    assert(!page.url().includes('17.41'), 'where the person is stands in the address bar'); await fits();
    // Location allowed: Directions shows the way at once, rounded in the same way, with the start to change.
    await page.goBack(); await btn(/^Directions to Gurdwara Stand-in One/).click(); await see('From: your location'); assert((await q()).saddr === '17.41,78.48' && (await q()).dirflg === 'd', JSON.stringify(await q())); assert(!page.url().includes('17.41'), 'the address bar');
    // Loaded again, or opened from an address somebody sent: no press asked for the way, so nothing is read and Google gets no start.
    net.out.length = 0; await page.reload({ waitUntil: 'load' }); await placeAgain(); await see('Where do you start?'); await page.waitForTimeout(600); assert(await gone('From: your location') && !asks(/google.*saddr/).length, 'the place was read with no press');
    await btn(/^From where I am/).click(); await see('From: your location');
  });
  await check(`${label}: Google cannot be reached: a plain message, OpenStreetMap's map, and Try again that works`, async () => {
    net.google = false; await page.goto(origin + '/gurdwara-map?lat=17.4&lon=78.49&name=Test', { waitUntil: 'load' });
    await see("Google's map did not load here. The OpenStreetMap map is shown below."); await frame('[data-testid="osm-map"]').waitFor(); await shot('9-google-down');
    net.google = true; await btn(/^Try again/).click(); await page.frameLocator('[data-testid="google-map"] iframe').getByText('Stand-in Google map').waitFor();
  });
  await check(`${label}: the area of a search on Google's map, for a town and for where I am`, async () => {
    await page.goto(origin + '/gurdwaras', { waitUntil: 'load' }); world.delay = 0; await search('Hyderabad'); await see('Stand-in Two');
    await btn(/^See this area on the map/).click(); await see('Gurdwaras near Hyderabad, India');
    assert((await frame('[data-testid="google-map"]').getAttribute('src')).includes('q=gurdwara%20near%20Hyderabad%2C%20India&z=12'), 'the town'); await shot('10-area'); await page.goBack(); await placeAgain();
    await btn(/^Gurdwaras near me/).click(); await see('within 15 km of your location'); await btn(/^See this area on the map/).click(); await see('Gurdwaras near you');
    assert((await frame('[data-testid="google-map"]').getAttribute('src')).includes('q=gurdwara&ll=17.41%2C78.48&z=12'), await frame('[data-testid="google-map"]').getAttribute('src'));
    assert(/near=%40me|near=@me/.test(page.url()) && !/17\.4/.test(page.url()), page.url()); await page.reload({ waitUntil: 'load' }); await placeAgain(); await see('No place was given for the map'); await btn(/^Find a Gurdwara/).click(); await btn(/^Gurdwaras near me/).waitFor(); await see('within 15 km of your location');
  });
  await check(`${label}: a historical Gurdwara shows at once in its city, and History opens it`, async () => {
    await page.goto(origin + '/gurdwaras', { waitUntil: 'load' }); world.delay = 3000; await search('ਅੰਮ੍ਰਿਤਸਰ'); await see('Sri Harmandir Sahib', 1500);
    await see('Gurdwara Stand-in One', 8000); world.delay = 0; await btn(/^Show more about Sri Harmandir Sahib/).click(); await btn(/^The history of Sri Harmandir Sahib/).click(); await page.waitForURL(/historic-gurdwaras\?open=/); await see('Sources');
    const find = page.getByRole('textbox', { name: /^(Search in Gurdwaras|Search historical gurdwaras)$/ }).filter({ visible: true });
    await find.fill('harmandir'); await see('Sri Harmandir Sahib'); await see(/^\d+ (results?|gurdwaras?)$/); await fits(); await find.fill('qqqqzzzz'); await see(/^(No results|Nothing matches)/); assert(await gone('Sri Harmandir Sahib'), 'the search narrows nothing');
  });
  await check(`${label}: our server is away: the phone asks OpenStreetMap itself; everything away: a plain end and Try again`, async () => {
    await page.goto(origin + '/gurdwaras', { waitUntil: 'load' }); net.api = false; net.out.length = 0; await search('Bidar'); await see('No Gurdwaras found within 15 km', 8000); assert(asks(/overpass/).length >= 1, 'OpenStreetMap was not asked');
    world.phoneDown = true; await search('Patiala'); await see('You seem to be offline', 15000); assert(await gone('so far.'), 'still searching'); await shot('11-offline');
    assert(await btn(/^Search within 5 kilometres/).count(), 'no smaller distance to choose after a search that failed');
    world.phoneDown = false; net.api = true; await btn(/^Try again/).click(); await see('Gurdwara Stand-in One', 8000); await see('of Patiala, India');
  });
  await check(`${label}: a place that is not known says so and offers the city that was meant`, async () => {
    await search('Ludhaina'); await see("We couldn't find that place"); await see('Did you mean'); await shot('12-did-you-mean'); await btn(/Search in Ludhiana, India/).click(); await see('within 15 km of Ludhiana, India');
  });
  await check(`${label}: My Gurdwaras keeps the followed one, with its map`, async () => {
    await page.goto(origin + '/my-gurdwaras', { waitUntil: 'load' }); await see('Gurdwara Stand-in One'); await btn(/^Gurdwara Stand-in One on the map/).click(); await frame('[data-testid="google-map"]').waitFor();
  });
  await check(`${label}: nothing opened outside the app and no page error`, async () => { assert(!net.popups, 'a new window'); assert(!errors.length, errors.join(' | ')); });
  await ctx.close();
}

// The dashboard: Gurdwaras by city.
const dctx = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
await dctx.route('**/*', (r) => (r.request().url().startsWith(back.base) ? r.continue() : r.request().url().includes('openstreetmap.org/export') ? r.fulfill({ status: 200, contentType: 'text/html', body: '<h1>Stand-in map</h1>' }) : r.abort('internetdisconnected')));
const d = openMenuOnUse(await dctx.newPage()); const derr = []; d.on('pageerror', (e) => derr.push(e.message));
const content = async () => (await fetch(back.base + '/api/content')).json();
await check('dashboard: Gurdwaras by city shows the maps, the switch and how many areas are kept', async () => {
  await d.goto(back.base + '/admin', { waitUntil: 'load' }); await d.fill('#pw', PW); await d.click('#loginBtn'); await d.waitForSelector('#mq', { timeout: 15000 });
  await d.click('nav .item[data-k="city_gurdwaras"]'); await d.waitForSelector('#gfSave', { timeout: 15000 });
  assert(/[1-9]\d* areas? and/.test(await d.textContent('#gfCount')), await d.textContent('#gfCount')); if (SHOTS) await d.screenshot({ path: join(SHOTS, 'dash-1.png'), fullPage: true });
});
await check('dashboard: a pasted map link fills in the place, the pin shows, and the row is in the app\'s search for that town', async () => {
  await d.click('#add'); await d.fill('[name="city"]', 'Test Nagar'); await d.fill('[name="name"]', 'Gurdwara From The Form'); await d.fill('[name="address"]', 'Form Street'); await d.fill('[name="by"]', 'Browser test');
  await d.fill('#gfPaste', 'https://www.openstreetmap.org/#map=18/12.3456/76.5432'); assert(await d.inputValue('[name="lat"]') === '12.3456' && await d.inputValue('[name="lon"]') === '76.5432', 'not filled in');
  await d.waitForSelector('#gfMap iframe[src*="marker=12.34560,76.54320"]'); if (SHOTS) await d.screenshot({ path: join(SHOTS, 'dash-2-form.png') });
  await d.click('#save'); await d.getByText('Gurdwara From The Form').first().waitFor();
  assert((await content()).city_gurdwaras.some((r) => r.name === 'Gurdwara From The Form' && r.lat === '12.3456'), 'the app does not get it');
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await c.route('**/*', async (r) => { const u = new URL(r.request().url()); if (u.origin === origin) return r.continue(); if (!u.href.startsWith(API)) return r.abort(); const x = await fetch(back.base + u.pathname + u.search); return r.fulfill({ status: x.status, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }, body: Buffer.from(await x.arrayBuffer()) }).catch(() => {}); });
  const p = await c.newPage(); await p.goto(origin + '/gurdwaras', { waitUntil: 'load' }); await p.getByRole('textbox', { name: 'City or town' }).fill('test nagar'); await p.getByRole('button', { name: /^Search$/ }).click();
  await p.getByText('Gurdwara From The Form').filter({ visible: true }).first().waitFor({ timeout: 8000 }); await c.close();
});
await check('dashboard: Google map off and OpenStreetMap first are saved and reach the app; Clear empties the kept areas', async () => {
  await d.selectOption('#gfFirst', 'openstreetmap'); await d.locator('#gfGoogle').evaluate((x) => x.click()); await d.click('#gfSave'); await d.waitForTimeout(1200);
  const cfg = (await content()).config; assert(cfg.feat_gurdwara_google_map === 'off' && cfg.gurdwara_map_first === 'openstreetmap', JSON.stringify([cfg.feat_gurdwara_google_map, cfg.gurdwara_map_first]));
  await d.click('#gfClear'); await d.locator('dialog[open] button', { hasText: /^Clear$/ }).click(); await d.waitForFunction(() => /^0 areas/.test(document.querySelector('#gfCount')?.textContent || ''), null, { timeout: 8000 });
  assert(!derr.length, derr.join(' | '));
});
await check('with the Google map off: only OpenStreetMap, and no Directions button on the website', async () => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const out = [];
  await c.route('**/*', async (r) => { const u = new URL(r.request().url()); if (u.origin === origin) return r.continue(); if (u.href.startsWith('https://www.openstreetmap.org/export')) return r.fulfill({ status: 200, contentType: 'text/html', body: '<h1>Stand-in map</h1>' }); if (!u.href.startsWith(API)) { out.push(u.href); return r.abort(); } const x = await fetch(back.base + u.pathname + u.search); return r.fulfill({ status: x.status, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }, body: Buffer.from(await x.arrayBuffer()) }).catch(() => {}); });
  const p = await c.newPage(); await p.goto(origin + '/gurdwaras', { waitUntil: 'load' }); await p.getByRole('textbox', { name: 'City or town' }).fill('Moga'); await p.getByRole('button', { name: /^Search$/ }).click();
  await p.getByText('Gurdwara Stand-in One').filter({ visible: true }).first().waitFor({ timeout: 10000 }); assert(!(await p.getByRole('button', { name: /^Directions to/ }).count()), 'a Directions button with nothing behind it');
  await p.getByRole('button', { name: /^Gurdwara Stand-in One on the map/ }).click(); await p.locator('[data-testid="osm-map"] iframe').waitFor(); assert(!(await p.getByRole('button', { name: /Google/ }).count()) && !out.some((u) => /google/.test(u)), 'Google is still there'); await c.close();
});
await browser.close(); back.stop();
console.log(`\n${passed} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
