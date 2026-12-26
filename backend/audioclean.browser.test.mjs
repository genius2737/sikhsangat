#!/usr/bin/env node
// Browser test for the dashboard's Audio clean page (feat_audio_clean): headless Chromium against a real backend in a
// temp folder. Checks: no menu item while the switch is off; with it on, both folders open from disk (folder pickers),
// the report's rows show, A and B play from local blob: addresses under the dashboard's real CSP, Switch A / B carries
// on at the same moment, Approve and Reject are kept in the browser (also after a reload), the downloaded decisions
// file is what the PC tool's apply step reads, nothing is sent to the server, and there are no console errors.
//
//   node backend/audioclean.browser.test.mjs   (part of npm run test:audio-clean; AUDIOCLEAN_SKIP_BROWSER=1 skips it)
//
// Playwright and Chromium are installed once into a folder outside the repo (<os temp>/sangat-saathi-smoke, or
// SMOKE_DIR), shared with npm run test:smoke, so they never touch package.json.
import { createRequire as _cr } from 'node:module';
const { pickPort } = _cr(import.meta.url)('./testport.js');
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openMenuOnUse } from './adminmenu.helper.mjs';

if (process.env.AUDIOCLEAN_SKIP_BROWSER === '1') { console.log('Audio clean browser test skipped (AUDIOCLEAN_SKIP_BROWSER=1)'); process.exit(0); }

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const TOOLS = join(WORK, 'tools');
const BROWSERS = join(WORK, 'browsers');
const PLAYWRIGHT_VERSION = '1.65.0';
const isWin = process.platform === 'win32';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error(`SMOKE_DIR must be outside the repo (got ${WORK}).`); process.exit(1); }
const require = createRequire(import.meta.url);
const T = require('../scripts/audio-clean/audio-clean.cjs');

const quote = (a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a.replace(/"/g, '\\"')}"`);
function loadPlaywright() {
  const req = createRequire(join(TOOLS, 'package.json'));
  const installed = (() => { try { return JSON.parse(readFileSync(req.resolve('playwright/package.json'), 'utf8')).version; } catch { return null; } })();
  if (installed !== PLAYWRIGHT_VERSION) {
    console.log(`Installing Playwright ${PLAYWRIGHT_VERSION} into ${TOOLS}`);
    mkdirSync(TOOLS, { recursive: true });
    if (!existsSync(join(TOOLS, 'package.json'))) writeFileSync(join(TOOLS, 'package.json'), '{ "private": true }\n');
    const args = ['npm', 'install', '--no-audit', '--no-fund', '--prefix', TOOLS, `playwright@${PLAYWRIGHT_VERSION}`];
    if (isWin) execFileSync(args.map(quote).join(' '), { stdio: 'inherit', shell: true });
    else execFileSync(args[0], args.slice(1), { stdio: 'inherit' });
  }
  execFileSync(process.execPath, [join(dirname(req.resolve('playwright/package.json')), 'cli.js'), 'install', '--only-shell', 'chromium'],
    { stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: BROWSERS } });
  process.env.PLAYWRIGHT_BROWSERS_PATH = BROWSERS;
  return import(pathToFileURL(req.resolve('playwright')).href).then((m) => (m.chromium ? m : m.default));
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// A short mono 16-bit WAV, made here (no ffmpeg needed): a tone of freq Hz for seconds.
function wav(seconds, freq, amp = 0.3) {
  const rate = 8000, n = Math.round(seconds * rate), buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.sin((2 * Math.PI * freq * i) / rate) * amp * 32767), 44 + i * 2);
  return buf;
}

const PW = 'testpw-ac-browser';
const dir = mkdtempSync(join(tmpdir(), 'ss-ac-be-'));
const files = mkdtempSync(join(tmpdir(), 'ss-ac-files-'));
const own = join(files, 'own-audio'), clean = join(files, 'clean');
for (const d of [join(own, 'sub'), join(clean, 'sub'), join(clean, 'rejected')]) mkdirSync(d, { recursive: true });
writeFileSync(join(own, 'sub', 'ardas.wav'), wav(4, 220)); writeFileSync(join(clean, 'sub', 'ardas.wav'), wav(4, 220, 0.5));
writeFileSync(join(own, 'bell.wav'), wav(2, 440)); writeFileSync(join(clean, 'rejected', 'bell.wav'), wav(2, 440));
writeFileSync(join(own, 'kirtan.url'), '[InternetShortcut]\nURL=https://example.com/kirtan.mp3\n');
const m = { duration: 4, rms: -20, voiceRms: -23, loudness: -22, noiseFloor: -50 }, a = { duration: 4, rms: -15, voiceRms: -17.5, loudness: -16, noiseFloor: -51 };
writeFileSync(join(clean, T.REPORT_NAME), T.reportCsv([
  { file: 'bell.wav', status: 'rejected', reason: 'safety check: length changed by 0.7% (limit 0.5%). Keep the original.', before: m, after: a, check: T.safetyCheck(m, { ...a, duration: 4.03 }) },
  { file: 'kirtan.url', status: 'skipped', reason: 'link-only audio: never opened, fetched or processed' },
  { file: 'sub/ardas.wav', status: 'cleaned', before: m, after: a, check: T.safetyCheck(m, a) },
]));

const port = pickPort(6500, 90);
const base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: HERE, env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW }, stdio: 'ignore' });
const api = async (mth, p, b, t) => {
  const r = await fetch(base + p, { method: mth, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
  return r.json().catch(() => ({}));
};
async function setSwitch(value) {
  const t = (await api('POST', '/api/admin/login', { password: PW })).token;
  const cfg = await api('GET', '/api/admin/config', null, t);
  await api('PUT', '/api/admin/config', { ...cfg, feat_audio_clean: value }, t);
}
async function signIn(context) {
  const page = openMenuOnUse(await context.newPage());
  const errors = [], sent = [];
  page.on('pageerror', (e) => errors.push(`page error: ${e.message}`));
  page.on('console', (x) => { if (x.type() === 'error' && !/^Failed to load resource/.test(x.text())) errors.push(`console error: ${x.text()}`); });
  page.on('request', (r) => { if (r.method() !== 'GET' && !/\/api\/admin\/login$/.test(r.url())) sent.push(`${r.method()} ${r.url()}`); });
  await page.goto(base + '/admin', { waitUntil: 'load' });
  await page.fill('#pw', PW);
  await page.click('#loginBtn');
  await page.waitForSelector('#app nav', { timeout: 15000 }); await page.waitForSelector('#libHealth'); // the Overview comes first (M58)
  await wait(300);
  return { page, errors, sent };
}
const state = (page, sel) => page.$eval(sel, (el) => ({ paused: el.paused, t: el.currentTime, src: el.currentSrc || el.src, err: el.error && el.error.code }));

(async () => {
  for (let i = 0; i < 50; i++) { try { await fetch(base + '/api/version'); break; } catch { await wait(100); } }
  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    {
      const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      await context.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort('internetdisconnected')));
      const { page, errors } = await signIn(context);
      ok(!(await page.isVisible('#navAudioClean')), 'off: no Audio clean item in the menu');
      ok(errors.length === 0, `off: no console errors ${errors.join(' | ')}`);
      await context.close();
    }
    await setSwitch('on');
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
    await context.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort('internetdisconnected')));
    let { page, errors, sent } = await signIn(context);
    ok(await page.isVisible('#navAudioClean'), 'on: Audio clean is in the menu');
    await page.click('#navAudioClean');
    await page.waitForSelector('#acPickA');
    ok(/Open the cleaned folder/.test(await page.textContent('#acTbl')), 'before the folders are open, the page says what to do');
    await page.setInputFiles('#acFilesA', own);
    await page.setInputFiles('#acFilesB', clean);
    await page.waitForSelector('[data-ab="b2"]');
    const text = await page.textContent('#acTbl');
    ok(['bell.wav', 'kirtan.url', 'sub/ardas.wav'].every((f) => text.includes(f)), 'every row of the report shows');
    ok(/own-audio: 3 files/.test(await page.textContent('#acA')) && /clean: 3 files, 3 in the report/.test(await page.textContent('#acB')), 'both folders are counted');
    ok(/-22 → -16 LUFS/.test(text) && /Noise floor -50 → -51 dB/.test(text), 'before and after loudness and noise floor show');
    ok(await page.$('[data-ab="a0"]') && !(await page.$('[data-ab="b0"]')) && /No cleaned copy: keep the original/.test(text), 'a rejected file plays A only (the rejected/ copy is not offered) and says to keep the original');
    ok(!(await page.$('[data-ab="a1"]')) && /Not played/.test(text), 'the link-only row has no player');
    ok(!(await page.$('#ac-d-0 [data-dec]')) && !(await page.$('#ac-d-1 [data-dec]')) && await page.$('#ac-d-2 [data-dec="approve"]'), 'only the cleaned file can be approved or rejected');
    ok((await state(page, '[data-ab="b2"]')).src.startsWith('blob:'), 'B plays from a local blob: address');

    await page.$eval('[data-ab="b2"]', (el) => el.play());
    // Wait until it has played past 0.3 s (up to 5 s), not a fixed 0.9 s: on a PC busy with other test runs playback
    // started late and the check read 0.00 s. A CSP block still fails: the element errors or never moves.
    let b = await state(page, '[data-ab="b2"]');
    for (const t0 = Date.now(); !(b.t > 0.3) && !b.err && Date.now() - t0 < 5000; b = await state(page, '[data-ab="b2"]')) await wait(100);
    ok(!b.paused && b.t > 0.3 && !b.err, `B plays under the dashboard's CSP (at ${b.t.toFixed(2)} s)`);
    await page.click('[data-swap="2"]');
    await wait(150);
    const A = await state(page, '[data-ab="a2"]'); b = await state(page, '[data-ab="b2"]');
    ok(b.paused && !A.paused && A.t >= b.t - 0.05, `Switch A / B: A carries on from the same moment (B stopped at ${b.t.toFixed(2)} s, A at ${A.t.toFixed(2)} s)`);
    await page.$eval('[data-ab="a0"]', (el) => el.play()); await wait(200);
    ok((await state(page, '[data-ab="a2"]')).paused, 'one sound at a time: starting another player pauses the first');
    await page.$eval('[data-ab="a0"]', (el) => el.pause());

    await page.click('#ac-d-2 [data-dec="reject"]');
    ok(await page.getAttribute('#ac-d-2 [data-dec="reject"]', 'aria-pressed') === 'true' && /Rejected: keep the original/.test(await page.textContent('#ac-d-2')), 'Reject is shown');
    await page.click('#ac-d-2 [data-dec="approve"]');
    ok(await page.getAttribute('#ac-d-2 [data-dec="approve"]', 'aria-pressed') === 'true' && await page.getAttribute('#ac-d-2 [data-dec="reject"]', 'aria-pressed') === 'false', 'Approve replaces Reject');
    ok(/1 approved/.test(await page.textContent('#acSum')) && /0 to decide/.test(await page.textContent('#acSum')), 'the summary counts the decision');

    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#acDownload')]);
    const got = readFileSync(await dl.path(), 'utf8');
    const rows = T.parseCsv(got);
    ok(dl.suggestedFilename() === 'audio-clean-decisions.csv' && rows.length === 1 && rows[0].file === 'sub/ardas.wav' && rows[0].decision === 'approve' && rows[0].decided_at, 'the decisions file downloads with the one decision, in the columns the tool reads');
    writeFileSync(join(files, 'decisions.csv'), got);
    const applied = T.applyDecisions(join(files, 'decisions.csv'), { outDir: clean, log: () => {} });
    ok(applied.approved === 1 && existsSync(join(clean, 'sub', 'ardas.wav')), 'the tool\'s apply step reads it: the approved copy stays');

    ok(sent.length === 0, `nothing was sent to the server from the page ${sent.join(' | ')}`);
    ok(errors.length === 0, `no console errors (no CSP block on blob: audio) ${errors.join(' | ')}`);
    // A reload keeps the decision (this browser only).
    await page.close();
    ({ page, errors } = await signIn(context));
    await page.click('#navAudioClean');
    await page.setInputFiles('#acFilesA', own); await page.setInputFiles('#acFilesB', clean);
    await page.waitForSelector('#ac-d-2 [data-dec]');
    ok(await page.getAttribute('#ac-d-2 [data-dec="approve"]', 'aria-pressed') === 'true', 'after a reload, the decision is still there');
    // Phone width: the page fits (the table scrolls inside its card).
    await page.setViewportSize({ width: 390, height: 800 }); await wait(200);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'at phone width nothing spills sideways');
    ok(errors.length === 0, `after the reload, no console errors ${errors.join(' | ')}`);
    await context.close();
  } finally {
    await browser.close(); srv.kill();
    rmSync(dir, { recursive: true, force: true }); rmSync(files, { recursive: true, force: true });
  }
  if (fail) process.exit(1);
  console.log('\naudio clean (browser): all passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
