#!/usr/bin/env node
// Soak test for Run continuously: the TV web app in headless Chromium, playing one continuous session, with memory,
// DOM nodes, event listeners and CPU recorded at intervals. Fails if anything keeps growing.
//
//   node tv/tests/soak.test.mjs                 (npm run test:tv-soak)
//
// Two parts:
//  1. Compressed time: Playwright's clock runs the page's own timers through TV_SOAK_HOURS (default 24) hours of
//     words (every 33 ms frame, every word, every watchdog tick) as fast as the machine can, sampling after each
//     simulated half hour with a forced garbage collection.
//  2. Real time: TV_SOAK_REAL_MINUTES (default 2) minutes on the real clock, sampling CPU (the page's own task time
//     over wall time) and memory every 15 seconds.
// The numbers are printed as a table and written to tv-soak.json in TV_SHOTS_DIR (default C:\SGGS_Work\audit\after).
// TV_SKIP_BROWSER=1 skips it. Playwright and Chromium come from the folder shared with npm run test:smoke.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

if (process.env.TV_SKIP_BROWSER === '1') { console.log('TV soak test skipped (TV_SKIP_BROWSER=1)'); process.exit(0); }

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const TOOLS = join(WORK, 'tools'), BROWSERS = join(WORK, 'browsers');
const OUT = resolve(process.env.TV_SHOTS_DIR || (process.platform === 'win32' ? 'C:\\SGGS_Work\\audit\\after' : join(tmpdir(), 'sangat-saathi-tv-shots')));
const HOURS = Math.max(1, Number(process.env.TV_SOAK_HOURS || 24));
const REAL_MIN = Math.max(0.5, Number(process.env.TV_SOAK_REAL_MINUTES || 2));
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error(`SMOKE_DIR must be outside the repo (got ${WORK}).`); process.exit(1); }

async function playwright() {
  const req = createRequire(join(TOOLS, 'package.json'));
  try { req.resolve('playwright'); } catch {
    mkdirSync(TOOLS, { recursive: true });
    if (!existsSync(join(TOOLS, 'package.json'))) writeFileSync(join(TOOLS, 'package.json'), '{ "private": true }\n');
    execFileSync('npm', ['install', '--no-audit', '--no-fund', '--prefix', TOOLS, 'playwright@1.65.0'], { stdio: 'inherit', shell: process.platform === 'win32' });
  }
  execFileSync(process.execPath, [join(dirname(req.resolve('playwright/package.json')), 'cli.js'), 'install', '--only-shell', 'chromium'],
    { stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: BROWSERS } });
  process.env.PLAYWRIGHT_BROWSERS_PATH = BROWSERS;
  const m = await import(pathToFileURL(req.resolve('playwright')).href);
  return m.chromium ? m : m.default;
}

const dir = mkdtempSync(join(tmpdir(), 'ss-tv-soak-'));
execFileSync(process.execPath, [join(ROOT, 'tv/scripts/copy-app.js'), join(dir, 'tv')], { stdio: 'ignore' });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.png': 'image/png' };
const server = await new Promise((ok) => {
  const s = createServer((q, r) => {
    const f = resolve(join(dir, decodeURIComponent(q.url.split('?')[0])));
    if (!f.startsWith(dir) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
  }).listen(0, () => ok(s));
});
const URL_ = `http://localhost:${server.address().port}/tv/index.html`;
// A TV that has had its warning OK, with Run continuously, Quick words (the most work) and Silent.
const SETTINGS = { warned: true, continuous: true, speed: 'quick', mode: 'silent', code: 'ABCDEF' };

let fail = false;
const check = (c, msg) => { console.log((c ? 'ok  : ' : 'FAIL: ') + msg); if (!c) fail = true; };
const mb = (b) => (b / 1048576).toFixed(2);

const { chromium } = await playwright();
const browser = await chromium.launch();
const results = { hours: HOURS, realMinutes: REAL_MIN, compressed: [], real: [] };
try {
  // ---------- 1. compressed time ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(e.message));
    await page.clock.install({ time: new Date('2026-11-26T08:00:00') });
    await page.addInitScript((s) => { if (!localStorage.getItem('sangat-saathi-tv:v1')) localStorage.setItem('sangat-saathi-tv:v1', JSON.stringify(s)); }, SETTINGS);
    await page.goto(URL_ + '?boot=1');
    await page.waitForFunction(() => window.__tv && window.__tv.screen === 'session');
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Performance.enable');
    const sample = async (h) => {
      await cdp.send('HeapProfiler.collectGarbage');
      const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
      const tv = await page.evaluate(() => ({ screen: window.__tv.screen, flashes: window.__tv.flashes.length, restarts: window.__tv.restarts, left: document.getElementById('left').textContent }));
      return { hour: h, heapMB: Number(mb(m.JSHeapUsedSize)), nodes: m.Nodes, listeners: m.JSEventListeners, documents: m.Documents, ...tv };
    };
    results.compressed.push(await sample(0));
    const t0 = Date.now();
    for (let half = 1; half <= HOURS * 2; half++) {
      await page.clock.runFor(30 * 60000);
      const s = await sample(half / 2);
      results.compressed.push(s);
      if (half % 4 === 0) console.log(`  ${s.hour} h: heap ${s.heapMB} MB, ${s.nodes} nodes, ${s.listeners} listeners, screen ${s.screen}`);
    }
    results.compressedSeconds = Math.round((Date.now() - t0) / 1000);
    const c = results.compressed, first = c[2] || c[1], last = c[c.length - 1];
    check(c.every((s) => s.screen === 'session'), `still playing after ${HOURS} hours (never stopped by itself)`);
    check(last.heapMB <= first.heapMB * 1.15 + 0.5, `memory flat: JS heap ${first.heapMB} MB at 1 h, ${last.heapMB} MB at ${HOURS} h (max ${Math.max(...c.map((s) => s.heapMB))} MB)`);
    check(Math.max(...c.map((s) => s.nodes)) - Math.min(...c.slice(1).map((s) => s.nodes)) <= 20, `DOM nodes flat (${Math.min(...c.slice(1).map((s) => s.nodes))} to ${Math.max(...c.map((s) => s.nodes))})`);
    check(Math.max(...c.map((s) => s.listeners)) === Math.min(...c.slice(1).map((s) => s.listeners)) || Math.max(...c.map((s) => s.listeners)) - Math.min(...c.slice(1).map((s) => s.listeners)) <= 5,
      `event listeners flat (${Math.min(...c.slice(1).map((s) => s.listeners))} to ${Math.max(...c.map((s) => s.listeners))})`);
    check(c.every((s) => s.flashes <= 500), 'the test log of words stays capped at 500');
    check(/Runs continuously/.test(last.left), `the bar still says "${last.left}"`);
    check(errors.length === 0, `no page errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
    // Over the whole run, the 3-a-second rule held on the last words shown.
    const ts = await page.evaluate(() => window.__tv.flashes.map((f) => f.t));
    let best = 0, j = 0; for (let i = 0; i < ts.length; i++) { while (ts[i] - ts[j] >= 1000) j++; best = Math.max(best, i - j + 1); }
    check(best <= 3, `never more than 3 words a second at the end of the run (${best})`);
    // The clock really ran: the last word was shown in the last few seconds of the simulated time.
    const lastWord = await page.evaluate(() => { const f = window.__tv.flashes; return f.length ? Date.now() - f[f.length - 1].t : -1; });
    check(lastWord >= 0 && lastWord < 5000, `words were still being shown at ${HOURS} h (the last one ${lastWord} ms before the end)`);
    results.wordsShown = Math.floor(HOURS * 3600000 / 4500) + 1;
    await ctx.close();
  }

  // ---------- 2. real time: CPU and memory ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript((s) => { if (!localStorage.getItem('sangat-saathi-tv:v1')) localStorage.setItem('sangat-saathi-tv:v1', JSON.stringify(s)); }, SETTINGS);
    await page.goto(URL_ + '?boot=1');
    await page.waitForFunction(() => window.__tv && window.__tv.screen === 'session');
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Performance.enable');
    const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
    let prev = await metrics(), prevAt = Date.now();
    const end = Date.now() + REAL_MIN * 60000;
    while (Date.now() < end) {
      await new Promise((r) => setTimeout(r, 15000));
      const m = await metrics(), at = Date.now();
      const cpu = ((m.TaskDuration - prev.TaskDuration) / ((at - prevAt) / 1000)) * 100;
      // Memory after a forced garbage collection (so only what is really kept is counted); CPU is measured before it.
      await cdp.send('HeapProfiler.collectGarbage');
      const g = await metrics();
      results.real.push({ minute: Number(((REAL_MIN * 60000 - (end - at)) / 60000).toFixed(2)), cpuPct: Number(cpu.toFixed(2)), heapMB: Number(mb(g.JSHeapUsedSize)), nodes: g.Nodes, listeners: g.JSEventListeners });
      prev = g; prevAt = Date.now();
    }
    const r = results.real, avg = r.reduce((a, s) => a + s.cpuPct, 0) / r.length;
    results.realAvgCpuPct = Number(avg.toFixed(2));
    check(avg < 15, `CPU while playing: ${avg.toFixed(2)}% of one core on average (max ${Math.max(...r.map((s) => s.cpuPct))}%)`);
    check(Math.max(...r.map((s) => s.nodes)) - Math.min(...r.map((s) => s.nodes)) <= 20, 'DOM nodes flat in real time');
    check(await page.evaluate(() => window.__tv.screen) === 'session' && errors.length === 0, 'still playing, no page errors');
    await ctx.close();
  }
} catch (e) {
  console.error(e); fail = true;
} finally {
  await browser.close(); server.close(); rmSync(dir, { recursive: true, force: true });
}

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'tv-soak.json'), JSON.stringify(results, null, 2));
console.log(`\nCompressed: ${HOURS} hours of words in ${results.compressedSeconds} s of machine time`);
console.log('| hour | JS heap (MB) | DOM nodes | listeners |');
console.log('|---:|---:|---:|---:|');
for (const s of results.compressed.filter((s, i) => i === 0 || s.hour % 2 === 0)) console.log(`| ${s.hour} | ${s.heapMB} | ${s.nodes} | ${s.listeners} |`);
console.log(`\nReal time: ${REAL_MIN} minutes`);
console.log('| minute | CPU (% of one core) | JS heap (MB) | DOM nodes |');
console.log('|---:|---:|---:|---:|');
for (const s of results.real) console.log(`| ${s.minute} | ${s.cpuPct} | ${s.heapMB} | ${s.nodes} |`);
console.log(`\nWritten to ${join(OUT, 'tv-soak.json')}`);
if (fail) process.exit(1);
console.log('TV soak test passed');
