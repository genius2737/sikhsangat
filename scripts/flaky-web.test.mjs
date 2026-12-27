// Job 81: what a person sees must not depend on luck. Web build at phone size, our backend answered by this script
// (the first /api/content is slow), BaniDB mocked (no internet needed). Run: npm run test:flaky-web
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-player');
const API = 'http://api.test';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

if (!(process.env.PLAYER_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html')))) {
  execFileSync(`npx expo export --platform web --output-dir "${WEB}" --clear`, { stdio: 'inherit', shell: true, cwd: ROOT, env: { ...process.env, EXPO_PUBLIC_API_URL: API } });
}
const req = createRequire(join(WORK, 'tools', 'package.json'));
process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
const pw = await import(pathToFileURL(req.resolve('playwright')).href);
const { chromium } = pw.chromium ? pw : pw.default;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.svg': 'image/svg+xml' };
const server = createServer((q, res) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  let f = join(WEB, p);
  if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = join(WEB, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

const CONTENT = { version: 1, config: { feat_sources: 'on', feat_news: 'on', feat_onboarding: 'off' } };
const SHABAD = { shabadInfo: { shabadId: 3125, source: { sourceId: 'G' }, writer: { english: 'Guru Arjan Dev Ji' } }, verses: [{ verseId: 1, verse: { unicode: 'ਸਤਿ ਨਾਮੁ' } }] };
let failures = 0;
// bani: (url, n) => [status, body] for the n-th request, or null to drop the connection. content: ms before /api/content answers.
async function check(name, { bani = () => [200, SHABAD], content = 0, contentFails = 0, api = () => null }, fn) {
  const context = await browser.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: 'block' });
  const asked = [];
  let contentAsked = 0;
  await context.route('**/*', async (r) => {
    const u = r.request().url();
    const send = (status, body) => r.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) });
    if (u.startsWith(origin)) return r.continue();
    // Home stays mounted under a screen opened by its own address (app/_layout.tsx initialRouteName '(tabs)'), and its
    // Today block (feat_home_today, on since 21 Dec 2026) asks BaniDB for today's Hukamnama. That request is Home's, not
    // the reader's: it is answered as offline and not counted, so `asked` is still every request the reader makes.
    if (u.startsWith('https://api.banidb.com/v2/hukamnamas/')) return r.abort();
    if (u.startsWith('https://api.banidb.com/v2')) {
      asked.push(u.slice('https://api.banidb.com/v2'.length));
      const a = bani(u, asked.length);
      return a ? send(...a) : r.abort();
    }
    if (u.startsWith(API + '/api/content')) {
      if (contentAsked++ < contentFails) return r.abort();
      await wait(content);
      return send(200, CONTENT);
    }
    if (!u.startsWith(API)) return r.abort();
    const a = api(u.slice(API.length));
    return a ? send(...a) : send(404, {});
  });
  const page = await context.newPage();
  const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  const see = (t, timeout = 20000) => page.waitForFunction((s) => document.body.innerText.includes(s), t, { timeout });
  try { await fn({ page, asked, text, see }); console.log(`ok  : ${name}`); }
  catch (e) { failures++; console.log(`FAIL: ${name}\n        ${e.message.split('\n')[0]}\n        on screen: ${(await text()).slice(0, 200)}`); }
  await context.close();
}
const LINK = `${origin}/granths/read?kind=keertan&n=3125`;
const LOAD = 'Could not load. Check your connection and try again.';
const MISSING = 'BaniDB does not have this.';

await check('a Kirtan shabad link shows that shabad', {}, async ({ page, asked, see }) => {
  await page.goto(LINK);
  await see('ਸਤਿ ਨਾਮੁ');
  assert.deepEqual(asked, ['/shabads/3125']);
});
await check('a first visit on a slow line never says the feature is off', { content: 2500 }, async ({ page, text, see }) => {
  await page.goto(LINK);
  for (let i = 0; i < 8; i++) { assert.ok(!(await text()).includes('not switched on')); await wait(400); }
  await see('ਸਤਿ ਨਾਮੁ');
});
await check('content that failed once is asked again soon, not in five minutes', { contentFails: 1 }, async ({ page, see }) => {
  await page.goto(LINK);
  await see('ਸਤਿ ਨਾਮੁ', 15000);
});
await check('one dropped request is retried without the person doing anything', { bani: (u, n) => (n === 1 ? null : [200, SHABAD]) }, async ({ page, see }) => {
  await page.goto(LINK);
  await see('ਸਤਿ ਨਾਮੁ');
});
let down = true;
await check('server errors say so honestly, and Try again really asks again', { bani: () => (down ? [503, {}] : [200, SHABAD]) }, async ({ page, text, see, asked }) => {
  await page.goto(LINK);
  await see(LOAD);
  assert.ok(!(await text()).includes(MISSING));
  assert.equal(asked.length, 3);
  down = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await see('ਸਤਿ ਨਾਮੁ');
});
await check('not found says so, once, and offers the other readers', { bani: () => [404, { error: true }] }, async ({ page, asked, see }) => {
  await page.goto(LINK);
  await see(MISSING);
  assert.equal(asked.length, 1);
  await page.getByRole('button', { name: 'Sri Guru Granth Sahib Ji' }).click();
  await page.waitForURL(/\/sggs/, { timeout: 10000 });
});

let newsDown = true;
const NEWS = { sources: [], items: [{ id: 'n1', own: true, title: 'A story of our own', text: 'Words.', sourceName: 'Sangat Saathi', published: '2026-12-01' }] };
await check('a News story that fails to load says so and loads on Try again, not that it was removed', { api: (p) => (p.startsWith('/api/news') ? (newsDown ? [502, {}] : [200, NEWS]) : null) }, async ({ page, text, see }) => {
  await page.goto(`${origin}/news-item?id=n1`);
  await page.getByRole('button', { name: /Try again|Retry/ }).waitFor({ timeout: 20000 });
  newsDown = false;
  await page.getByRole('button', { name: /Try again|Retry/ }).click();
  await see('A story of our own');
});

await check('a link with no text in it says the link is wrong, not that BaniDB lacks it', {}, async ({ page, asked, text, see }) => {
  await page.goto(`${origin}/granths/read`);
  await see('There is no text at this link. Pick one from the list.');
  assert.ok(!(await text()).includes(MISSING));
  assert.equal(asked.length, 0);
});

await browser.close();
server.close();
console.log(failures ? `${failures} flaky-web checks failed` : 'flaky-web: all passed');
process.exit(failures ? 1 : 0);
