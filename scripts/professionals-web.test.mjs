#!/usr/bin/env node
// Punjabi and Sikh Professionals in a browser at 390 px: list yourself, the owner approves, it is found in any script, the
// phone shows, more than one page, My entry (change, remove), and what is said when the server refuses or cannot be reached.
//   npm run test:professionals-web      (after npm run test:smoke once, for Playwright)
// Starts this branch's backend on a free port with an empty data folder. No internet needed. SHOT_DIR=<folder> saves
// screenshots; PLAYER_SKIP_BUILD=1 reuses the web build of the other suites.
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-player');
const SHOTS = process.env.SHOT_DIR;
const API = 'http://api.test';
const PASSWORD = 'pros-' + Math.random().toString(36).slice(2);

if (!(process.env.PLAYER_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html')))) execFileSync(`npx expo export --platform web --output-dir "${WEB}" --clear`, { stdio: 'inherit', shell: true, cwd: ROOT, env: { ...process.env, EXPO_PUBLIC_API_URL: API } });
process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
const pw = await import(pathToFileURL(createRequire(join(WORK, 'tools', 'package.json')).resolve('playwright')).href);
const { chromium } = pw.chromium ? pw : pw.default;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon' };
const listen = (s) => new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s.address().port)));

let passed = 0, failed = 0;
const assert = (c, m) => { if (!c) throw new Error(m); };
const data = mkdtempSync(join(tmpdir(), 'ss-pros-web-'));
const probe = createServer(); const port = await listen(probe); await new Promise((ok) => probe.close(ok));
const server = spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'backend'), env: { ...process.env, DATA_DIR: data, PORT: String(port), HUKAMNAMA_SCHEDULER: 'off', RADIO_CHECK: 'off', LIBRARY_CHECK: 'off', ADMIN_PASSWORD: PASSWORD }, stdio: 'ignore' });
const base = `http://127.0.0.1:${port}`;
for (let i = 0; i < 120; i++) { try { if ((await fetch(base + '/api/version')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
const j = async (method, path, body, token) => { const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { s: r.status, ...(await r.json()) }; };
const admin = (await j('POST', '/api/admin/login', { password: PASSWORD })).token;
const inQueue = async () => (await j('GET', '/api/admin/professionals?status=pending', null, admin)).items;
const approve = (id) => j('POST', `/api/admin/professionals/${id}/approve`, null, admin);

const web = createServer((req, res) => {
  const p = decodeURIComponent((req.url || '/').split('?')[0]); let f = join(WEB, p);
  if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = join(WEB, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f));
});
const origin = `http://127.0.0.1:${await listen(web)}`;
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
let answer = null; // (method, path) => { status, body } | 'abort' | null: stands in for a refusal
await context.route(`${API}/**`, async (r) => {
  const u = r.request().url(), m = r.request().method(), cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' };
  if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
  const own = answer && answer(m, u.slice(API.length));
  if (own === 'abort') return r.abort();
  if (own) return r.fulfill({ status: own.status, body: JSON.stringify(own.body || {}), headers: { 'Content-Type': 'application/json', ...cors } });
  const res = await fetch(base + u.slice(API.length), { method: m, headers: { 'content-type': 'application/json' }, body: m === 'GET' ? undefined : r.request().postDataBuffer() });
  return r.fulfill({ status: res.status, body: Buffer.from(await res.arrayBuffer()), headers: { 'Content-Type': res.headers.get('content-type') || 'application/json', ...cors } });
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.stack || e.message).slice(0, 300)));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 200)); });
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const shot = async (name) => { if (SHOTS) await page.screenshot({ path: join(SHOTS, `pros-${name}.png`), fullPage: true }); };
async function check(name, fn) {
  try { await fn(); passed++; console.log('ok  :', name); }
  catch (e) { failed++; await shot('fail-' + failed).catch(() => {}); console.log(`FAIL: ${name}\n        ${String(e.message || e).split('\n').slice(0, 3).join(' | ').slice(0, 500)}`); }
}
const go = async (p) => { await page.goto(origin + p, { waitUntil: 'load', timeout: 60000 }); };
const see = (t) => page.getByText(t).filter({ visible: true }).first().waitFor({ timeout: 20000 });
const btn = (name) => page.getByRole('button', { name, exact: true }).filter({ visible: true }).first();
const box = (name) => page.getByLabel(name, { exact: true }).filter({ visible: true }).last();
const fits = async () => { const w = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); assert(w <= 1, `${w} px past the right edge`); };

try {
  await check('nobody listed yet; My entry is empty and leads to the form', async () => {
    await go('/professionals'); await see('Nobody is listed here yet.'); await fits();
    await btn('My entry').click(); await see('You have not added your name from this phone.');
    await btn('Add my name').click(); await see('Nothing is shown until we have looked at it.');
  });
  await check('the form says what is missing, then sends; the server\'s refusals are said by their reason', async () => {
    await btn('Send').click(); await see('Please fill in every box'); assert(await page.getByText('Please fill this in.').count() === 6, 'the six empty boxes are not marked');
    await box('Full name').fill('Harpreet Kaur'); await btn('Profession: Choose').click(); await page.getByRole('option', { name: 'Advocate' }).click(); await btn('Profession: Advocate').waitFor(); await box('City').fill('Chandigarh'); await box('Years of experience').fill('8');
    await box('Phone number').fill('12'); await box('Registration number (bar council, medical council, ICAI and so on)').fill('P/1234/2015');
    await btn('Send').click(); await see('Enter a phone number with 7 to 15 digits');
    await box('Phone number').fill('+91 98765 43210'); await btn('Send').click(); await see('Please tick the box'); await shot('form');
    await page.getByRole('checkbox').click();
    answer = (m, p) => (m === 'POST' && p === '/api/professionals' ? { status: 429 } : null); await btn('Send').click(); await see('Too many tries just now');
    answer = (m, p) => (m === 'POST' && p === '/api/professionals' ? 'abort' : null); await btn('Send').click(); await see('It could not be sent.');
    answer = null; await btn('Send').click(); await see('Your details are with us');
    assert((await inQueue()).length === 1, 'not in the owner\'s queue');
  });
  await check('My entry says it waits; after approval it is in the list, found in Punjabi, and the phone shows', async () => {
    await btn('My entry').click(); await see('Waiting to be checked.');
    await approve((await inQueue())[0].id);
    await go('/professionals/mine'); await see('In the list. Everyone can see it.'); await shot('mine'); await fits();
    await go('/professionals'); await see('Harpreet Kaur');
    await box('Search by name, city or profession').fill('ਵਕੀਲ'); await see('Harpreet Kaur');
    await box('Search by name, city or profession').fill('Quxxo'); await see('Nobody matches.'); await btn('Clear the search').click(); await see('Harpreet Kaur');
    answer = (m, p) => (/\/pr/.test(p) ? { status: 429 } : null); await btn('Show phone number').click(); await see('Too many tries just now');
    answer = null; await btn('Show phone number').click(); await see('+919876543210'); await shot('list');
    assert(!(await page.evaluate(() => document.body.innerText)).includes('P/1234'), 'the registration number shows');
  });
  await check('a change waits for approval again', async () => {
    await go('/professionals/mine'); await btn('Change').click(); await see('Change my entry');
    assert(await box('Full name').inputValue() === 'Harpreet Kaur' && await box('Phone number').inputValue() === '+919876543210', 'the form is not filled in');
    await box('City').fill('Mohali'); await page.getByRole('checkbox').click(); await btn('Send').click(); await see('Until then your entry is hidden.');
    await go('/professionals'); await see('Nobody is listed here yet.');
    const [p] = await inQueue(); assert(p && p.city === 'Mohali', 'the change did not arrive'); await approve(p.id);
  });
  await check('more than twenty people: Show more brings the rest', async () => {
    const f = join(data, 'professionals.json'); assert(existsSync(f), 'no file');
    for (let i = 0; i < 4; i++) { const r = await j('POST', '/api/professionals', { name: 'Extra ' + 'abcd'[i], profession: 'doctor', city: 'Amritsar', experience: i, languages: ['pa'], phone: '900000000' + i, registration: 'R-' + i, consent: true }); assert(r.s === 201, 'could not add: ' + r.s); await approve(r.id); }
    // Five an hour from one address is the limit, so the list's own answer stands in for a longer one.
    const many = Array.from({ length: 45 }, (_, i) => ({ id: 'pr' + String(i).padStart(16, '0'), name: `Person ${String(i + 1).padStart(2, '0')}`, profession: 'doctor', city: 'Amritsar', experience: 60 - i, languages: ['pa'] }));
    answer = (m, p) => { if (!p.startsWith('/api/professionals/list')) return null; const o = Number(new URL('http://x' + p).searchParams.get('offset')) || 0; return { status: 200, body: { items: many.slice(o, o + 20), total: 45, cities: [{ name: 'Amritsar', count: 45 }] } }; };
    await go('/professionals'); await see('Person 20'); await btn('Show more').click(); await see('Person 40'); await btn('Show more').click(); await see('Person 45');
    assert(await page.getByText(/^Person \d\d$/).count() === 45 && !(await btn('Show more').isVisible().catch(() => false)), 'not 45 people, or Show more stays');
    answer = null;
  });
  await check('Remove my entry: asked first, then gone from the server and the phone', async () => {
    await go('/professionals/mine'); await btn('Remove my entry').click(); await see('This cannot be undone.'); await btn('Cancel').click(); await btn('Remove my entry').click();
    await btn('Yes, remove it').click(); await see('Your entry has been removed.');
    assert(!readFileSync(join(data, 'professionals.json'), 'utf8').includes('Harpreet'), 'still on the server');
    await go('/professionals/mine'); await see('You have not added your name from this phone.');
  });
  await check('no connection: the list and the form say so and can try again', async () => {
    answer = () => 'abort'; await go('/professionals'); await see('The list could not be read.'); await go('/professionals/register'); await see('The list could not be read.');
    answer = null; await btn('Try again').click(); await see('Nothing is shown until we have looked at it.');
  });
  await check('no page error on the way', async () => { assert(!errors.length, errors.slice(0, 3).join(' || ')); });
} finally {
  await browser.close(); web.close(); server.kill(); await new Promise((r) => setTimeout(r, 300)); rmSync(data, { recursive: true, force: true });
}
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
