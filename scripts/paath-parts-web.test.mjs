#!/usr/bin/env node
// A bani's page with recordings in parts, in a browser: one drop-down for each ragi, his parts inside in order, one open at a
// time, and playing. The rows are the live list's own of 26 Dec 2026 (Asa di Vaar). No internet needed.
//   npm run test:paath-parts-web      (after npm run test:smoke once, for Playwright; PLAYER_SKIP_BUILD=1 reuses the build)
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..'), WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke')), WEB = join(WORK, 'web-player'), API = 'http://api.test';
if (!(process.env.PLAYER_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html')))) execFileSync(`npx expo export --platform web --output-dir "${WEB}" --clear`, { stdio: 'inherit', shell: true, cwd: ROOT, env: { ...process.env, EXPO_PUBLIC_API_URL: API } });
process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
const { chromium } = createRequire(join(WORK, 'tools', 'package.json'))('playwright');
const G = 'Gurmail Singh (Hazoori Ragi, Sri Darbar Sahib Amritsar)', Z = 'Amrik Singh Zakhmi', I = 'Inderjit Singh (Bombay Wale)', J = 'Bhai Jarnail Singh (Damdami Taksal Wale)';
const rows = [[J, 'Asa Di Vaar'], ...[1, 2, 3, 4, 5, 6, 7].map((n) => [Z, `Asa Di War Part ${n}s`]), [I, 'Asa Ki Vaar Part 1'], [I, 'Asa Ki Vaar Part 2'], [G, 'Asa Di War 1'], [G, 'Asa Di War 1'], [G, 'Asa Di War 2'], [G, 'Asa Di War 2']];
const tracks = rows.map(([artist, title], i) => ({ id: `${i}`.padStart(12, 'a'), title, artist, album: artist, audioUrl: `https://audio.test/${i}.mp3`, credit: 'Source: SikhLive.com', timed: false, follow: false }));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css' };
const web = createServer((req, res) => { let f = join(WEB, decodeURIComponent(req.url.split('?')[0])); if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = join(WEB, 'index.html'); res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise((ok) => web.listen(0, '127.0.0.1', ok));
const data = mkdtempSync(join(tmpdir(), 'ss-parts-')), probe = createServer(); await new Promise((ok) => probe.listen(0, '127.0.0.1', ok)); const port = probe.address().port; await new Promise((ok) => probe.close(ok));
const server = spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'backend'), env: { ...process.env, DATA_DIR: data, PORT: String(port), HUKAMNAMA_SCHEDULER: 'off', RADIO_CHECK: 'off', LIBRARY_CHECK: 'off', ADMIN_PASSWORD: 'parts-test-only' }, stdio: 'ignore' });
process.on('exit', () => { server.kill(); try { rmSync(data, { recursive: true, force: true }); } catch {} });
for (let i = 0; i < 120; i++) { try { if ((await fetch(`http://127.0.0.1:${port}/api/version`)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
// The switches this page needs, set the way the dashboard does.
{
  const api = async (m, path, body, token) => (await fetch(`http://127.0.0.1:${port}/api/admin/${path}`, { method: m, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body && JSON.stringify(body) })).json();
  const { token } = await api('POST', 'login', { password: 'parts-test-only' });
  await api('PUT', 'config', { ...(await api('GET', 'config', null, token)), feat_paath_audio: 'on', feat_bani_folders: 'on', feat_bani_audio_fix: 'on' }, token);
}
const origin = `http://127.0.0.1:${web.address().port}`, browser = await chromium.launch(), errors = [], asked = [];
let bad = 0;
const step = async (name, fn) => { try { await fn(); console.log('ok  :', name); } catch (e) { bad++; console.error('FAIL:', name, String(e.message).slice(0, 700)); } };
for (const [lang, part, w] of [['en', 'Part', 390], ['pa', 'ਭਾਗ', 390], ['hi', 'भाग', 1280]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 1000 }, serviceWorkers: 'block' });
  await ctx.addInitScript((l) => { localStorage.setItem('sangat-saathi:onboarding:v1', JSON.stringify({ done: true, lang: l })); localStorage.setItem('sangat-saathi:paath:v1', JSON.stringify({ lang: l, picked: true })); }, lang);
  await ctx.route((u) => !u.href.startsWith(origin), async (r) => {
    const u = r.request().url(); if (u.startsWith('https://audio.test/')) asked.push(u);
    if (u === `${API}/api/library/banis`) return r.fulfill({ json: { version: '1', banis: [{ baniId: 90, tracks }] }, headers: { 'Access-Control-Allow-Origin': '*' } });
    if (!u.startsWith(API)) return r.abort();
    const a = await fetch(`http://127.0.0.1:${port}${u.slice(API.length)}`);
    return r.fulfill({ status: a.status, body: Buffer.from(await a.arrayBuffer()), headers: { 'Content-Type': a.headers.get('content-type') || 'application/json', 'Access-Control-Allow-Origin': '*' } });
  });
  const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message)); if (process.env.DEBUG_WEB) { page.on('console', (m) => console.error('console', m.text().slice(0, 300))); page.on('requestfailed', (r) => console.error('failed', r.url().slice(0, 160))); page.on('response', (r) => r.status() > 399 && console.error(r.status(), r.url())); }
  const fold = (name) => page.locator('[aria-expanded]').filter({ hasText: name }).first();
  const parts = () => page.getByText(new RegExp(`^${part} \\d+$`)).allInnerTexts();
  await page.goto(`${origin}/paath/bani?id=90`); await fold('Zakhmi').waitFor({ timeout: 40000 }).catch(async (e) => { console.error((await page.locator('body').innerText()).slice(0, 500), errors); throw e; });
  await step(`${lang}: closed at first: one line for each ragi, no parts`, async () => { assert.deepEqual(await parts(), []); assert.equal(await page.getByText('Jarnail Singh', { exact: false }).count() > 0, true); });
  if (process.env.SHOT_DIR) await page.screenshot({ path: join(process.env.SHOT_DIR, `parts-${lang}-1.png`) });
  await step(`${lang}: Zakhmi opens with Part 1 to 7`, async () => { await fold('Zakhmi').click(); assert.deepEqual(await parts(), [1, 2, 3, 4, 5, 6, 7].map((n) => `${part} ${n}`)); });
  if (process.env.SHOT_DIR) await page.screenshot({ path: join(process.env.SHOT_DIR, `parts-${lang}-2.png`) });
  await step(`${lang}: Gurmail Singh opens with Part 1 to 4, and the other closes`, async () => { await fold('Gurmail').click(); assert.deepEqual(await parts(), [1, 2, 3, 4].map((n) => `${part} ${n}`)); });
  await step(`${lang}: his second file plays when Part 2 is tapped`, async () => { asked.length = 0; await page.getByText(`${part} 2`, { exact: true }).click(); for (let i = 0; i < 40 && !asked.length; i++) await page.waitForTimeout(100); assert.equal(asked[0], tracks[11].audioUrl); });
  await step(`${lang}: closes again`, async () => { await fold('Gurmail').click(); assert.deepEqual(await parts(), []); });
  await ctx.close();
}
await step('no page error', async () => assert.deepEqual(errors, []));
await browser.close(); web.close(); console.log(bad ? `${bad} failed` : 'All passed'); process.exit(bad ? 1 : 0);
