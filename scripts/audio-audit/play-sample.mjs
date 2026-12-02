#!/usr/bin/env node
// Real playback in the app (owner request C-2, 30 Nov 2026): a sample of real Library recordings from every heading,
// opened from their album page in the web build and played from the real source, then Pause, Play again and
// Forward +10 s, with the real media element's time read at each step. Also one dead link from the audit: the player
// must say it could not play and offer a way on, not sit silent.
//
//   node scripts/audio-audit/play-sample.mjs <backend url> [per heading, default 3] [dead track id]
//
// Needs the internet and this branch's backend on a spare port (never 4000) with a COPY of the data, as
// scripts/loudness/real-tracks.mjs. Uses the smoke test's Playwright and web build. The sample is fixed by a seed, so
// a rerun checks the same tracks.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [backend, perArg, deadId] = process.argv.slice(2);
if (!backend || /:4000\b/.test(backend)) { console.error('usage: play-sample.mjs <backend url, not port 4000> [per heading] [dead id]'); process.exit(2); }
const PER = Number(perArg || 3);
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-player');
const API = 'http://api.test';
const getJson = async (p) => { const r = await fetch(backend + p); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.json(); };

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png' };
function serve() {
  const server = createServer((req, res) => {
    const p = decodeURIComponent((req.url || '/').split('?')[0]);
    let f = join(WEB, p);
    if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = existsSync(join(WEB, p + '.html')) ? join(WEB, p + '.html') : join(WEB, 'index.html');
    res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' });
    res.end(readFileSync(f));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}
// Small seeded random, so the sample is the same on every run.
let seed = 20261130;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

async function main() {
  const req = createRequire(join(WORK, 'tools', 'package.json'));
  process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
  const m = await import(pathToFileURL(req.resolve('playwright')).href);
  const { chromium } = m.chromium ? m : m.default;
  // The sample: PER tracks from each heading's artists, picked through the same API the app uses.
  const { artists } = await getJson('/api/library/artists');
  const byHeading = new Map();
  for (const a of artists) {
    const { tracks } = await getJson(`/api/library/tracks?artist=${encodeURIComponent(a.id)}&limit=50`);
    for (const t of tracks || []) { if (!byHeading.has(t.heading)) byHeading.set(t.heading, []); byHeading.get(t.heading).push(t); }
    if ([...byHeading.values()].every((l) => l.length > 200) && byHeading.size >= 4) break;
  }
  const sample = [];
  for (const [h, list] of byHeading) for (let i = 0; i < PER && list.length; i++) sample.push({ ...list.splice(Math.floor(rand() * list.length), 1)[0], heading: h });
  if (deadId) { const t = await getJson(`/api/library/track/${deadId}`).catch(() => null); if (t) sample.push({ ...(t.track || t), dead: true }); }

  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  let bad = 0;
  try {
    for (const track of sample) {
      const context = await browser.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: 'block' });
      await context.route('**/*', async (r) => {
        const u = r.request().url();
        if (!u.startsWith(API)) return r.continue();
        const res = await fetch(backend + u.slice(API.length));
        return r.fulfill({ status: res.status, body: Buffer.from(await res.arrayBuffer()), headers: { 'Content-Type': res.headers.get('content-type') || 'application/json', 'Access-Control-Allow-Origin': '*' } });
      });
      const page = await context.newPage();
      await page.addInitScript(() => {
        // expo-audio's web player makes its elements with new Audio(url), outside the document: they are found when the
        // app sets their volume or calls play().
        const els = (window.__els = []);
        const keep = (e) => { if (!els.includes(e)) els.push(e); };
        const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'volume');
        Object.defineProperty(HTMLMediaElement.prototype, 'volume', { configurable: true, get() { return d.get.call(this); }, set(v) { keep(this); d.set.call(this, v); } });
        const play = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function () { keep(this); return play.call(this); };
      });
      const el = () => page.evaluate(() => { const e = window.__els.filter((x) => x.src).pop(); return e ? { t: e.currentTime, paused: e.paused, dur: e.duration, err: e.error ? e.error.code : 0 } : null; });
      const until = async (f, ms) => { const end = Date.now() + ms; let s = null; while (Date.now() < end) { s = await el(); if (s && f(s)) return s; await page.waitForTimeout(300); } return s; };
      const steps = [];
      let ok = true;
      try {
        const q = new URLSearchParams({ artist: track.artistId, name: track.artist, album: track.album });
        await page.goto(`${origin}/library/album?${q}`, { waitUntil: 'load', timeout: 60000 });
        const esc = track.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        await page.getByRole('button', { name: new RegExp(`^Play ${esc}`) }).first().click({ timeout: 30000 });
        if (track.dead) {
          await page.getByText(/could not be played|would not play|did not play|not available|Retry/i).first().waitFor({ timeout: 40000 });
          const txt = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
          const msg = (/[^.]*(could not be played|would not play|did not play|not available)[^.]*\./i.exec(txt) || [''])[0].trim();
          steps.push(`dead link: the player says "${msg.slice(0, 120)}"; Retry ${await page.getByRole('button', { name: 'Retry' }).count() ? 'offered' : 'missing'}`);
          ok = !!msg;
        } else {
          let s = await until((x) => x.t > 2 && !x.paused, 45000);
          steps.push(`plays: ${s && s.t > 2 ? `${s.t.toFixed(1)} s` : 'NO'}${s && s.dur ? ` of ${Math.round(s.dur)} s` : ''}`);
          if (!(s && s.t > 2)) throw new Error('did not play');
          await page.getByRole('button', { name: 'Pause', exact: true }).first().click();
          s = await until((x) => x.paused, 5000);
          const at = s.t;
          await page.waitForTimeout(1500);
          const s2 = await el();
          steps.push(`pause: ${s.paused && Math.abs(s2.t - at) < 0.3 ? 'stopped' : `NOT stopped (${at.toFixed(1)} -> ${s2.t.toFixed(1)})`}`);
          if (!(s.paused && Math.abs(s2.t - at) < 0.3)) ok = false;
          await page.getByRole('button', { name: 'Play', exact: true }).first().click();
          s = await until((x) => !x.paused && x.t > at + 0.5, 15000);
          steps.push(`resume: ${s && !s.paused && s.t > at ? 'plays on' : 'NO'}`);
          if (!(s && !s.paused)) ok = false;
          const before = (await el()).t;
          const fwd = page.getByRole('button', { name: /^Forward/ }).first();
          if (await fwd.count()) {
            await fwd.click();
            s = await until((x) => x.t >= before + 8, 15000);
            steps.push(`forward +10 s: ${s && s.t >= before + 8 ? `${before.toFixed(1)} -> ${s.t.toFixed(1)}` : `NO (${before.toFixed(1)} -> ${s ? s.t.toFixed(1) : '?'})`}`);
            if (!(s && s.t >= before + 8)) ok = false;
          } else { ok = false; steps.push(`forward: no button (buttons: ${(await page.getByRole('button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.innerText).filter(Boolean).slice(-25))).join(' | ').slice(0, 600)})`); }
        }
      } catch (e) { ok = false; steps.push(`error: ${String(e.message).split('\n')[0].slice(0, 150)}`); }
      await context.close();
      if (!ok) bad++;
      console.log(`${ok ? 'ok  ' : 'FAIL'}: ${track.heading} / ${track.artist} / ${track.title} (${track.id})\n      ${steps.join('; ')}`);
    }
  } finally { await browser.close(); server.close(); }
  console.log(`\n${sample.length - bad} of ${sample.length} passed`);
  if (bad) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
