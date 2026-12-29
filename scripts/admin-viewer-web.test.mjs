#!/usr/bin/env node
// The dashboard's viewer (viewInDashboard in backend/admin.html) in a real browser: what each kind of address shows.
// The outside answers are made up here; nothing outside is asked. Run: node scripts/admin-viewer-web.test.mjs
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
let chromium;
if (process.env.PLAYWRIGHT_MODULE) ({ chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE));
else { process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers'); ({ chromium } = createRequire(join(WORK, 'tools', 'package.json'))('playwright')); } // npm run test:smoke puts it there
const dir = mkdtempSync(join(tmpdir(), 'ss-viewer-')), port = 7600 + Math.floor(Math.random() * 90), base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'backend'), env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: 'a-test-password-1', HUKAMNAMA_SCHEDULER: 'off' }, stdio: 'ignore' });
let browser;
try {
  for (let i = 0; i < 300; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
  browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.route((u) => u.hostname !== 'localhost', (r) => r.abort());
  const T = 'https://play.sikhnet.com/track/two', track = (n) => ({ title: `Track ${n}`, artist: 'Bhai Test', duration: '4:50', audio: `https://www.sikhnet.com/gurbani/audio/play/${n}`, page: `https://play.sikhnet.com/track/${n === 2 ? 'two' : n}`, kind: 'audio' });
  await page.route('**/api/page-audio**', (r) => {
    const u = new URL(r.request().url()).searchParams.get('url');
    if (u.includes('gone')) return r.fulfill({ status: 503, json: { error: 'x' } });
    return r.fulfill({ json: u === T ? { tracks: [track(1), track(2)], folders: [] } : { tracks: [], folders: [{ title: 'A folder', url: T }] } });
  });
  await page.route('**/api/saved-pages/page**', (r) => (r.request().url().includes('saved-story') ? r.fulfill({ json: { blocks: [{ t: 'p', runs: [{ text: 'Saved ' }, { text: 'words' }] }] } }) : r.fulfill({ status: 404, json: { reason: 'not-saved' } })));
  await page.goto(base + '/admin');
  const open = async (url) => { await page.evaluate((u) => window.viewInDashboard(u, 'A title'), url); return page.locator('#viewBody').innerText(); };

  let t = await open(T);
  assert.match(t, /Track 2 · Bhai Test/, 'the recording asked for is the one ready to play');
  assert.equal(await page.locator('#viewBody audio').getAttribute('src'), 'https://www.sikhnet.com/gurbani/audio/play/2');
  await page.getByRole('button', { name: 'Play Track 1' }).click();
  assert.equal(await page.locator('#viewBody audio').getAttribute('src'), 'https://www.sikhnet.com/gurbani/audio/play/1');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.getElementById('viewDlg').open && !document.getElementById('viewBody').innerHTML, null, { timeout: 2000 }).catch(() => {}); // the browser says "closed" a moment after the key
  assert.equal(await page.locator('#viewBody').innerHTML(), '', 'closing with Esc stops what was playing');

  await open('https://sikhlive.com/kirtan.htm');
  await page.getByRole('button', { name: 'A folder' }).click();
  await page.getByText('Track 2 · Bhai Test').first().waitFor();
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('button', { name: 'A folder' }).waitFor();

  assert.match(await open('https://play.sikhnet.com/track/gone'), /could not be read just now[\s\S]*Try again/);
  await open('https://youtu.be/abcdefghijk');
  assert.match(await page.locator('#viewBody iframe').getAttribute('src'), /^https:\/\/www\.youtube-nocookie\.com\/embed\/abcdefghijk/);
  await open('https://example.org/a.mp3');
  assert.equal(await page.locator('#viewBody audio').getAttribute('src'), 'https://example.org/a.mp3');
  assert.match(await open('https://www.sikhnet.com/news/saved-story'), /Saved words/);
  t = await open('https://example.org/history');
  assert.match(t, /web page to read[\s\S]*Copy the address/); assert.doesNotMatch(t, /could not be/);
  assert.equal(await page.locator('#viewBody iframe').count(), 0, 'an ordinary page is never framed');
  assert.deepEqual(errors, []);
  console.log('ok  : the dashboard viewer plays recordings, players and saved words, and says plainly what it cannot show');
} finally { if (browser) await browser.close(); srv.kill(); rmSync(dir, { recursive: true, force: true }); }
