#!/usr/bin/env node
// Even volume with real recordings (request B, 30 Nov 2026). Manual check: needs the internet and a backend from this
// branch with real numbers, on a spare port (never 4000, the owner's live backend):
//
//   set DATA_DIR to a COPY of the data folder (library.json, loudness.json, config.json), PORT=4311, node backend/server.js
//   node scripts/loudness/real-tracks.mjs http://127.0.0.1:4311 <id> <id> ...
//
// For each recording it
//   1. asks the backend for its measured loudness and the target,
//   2. opens its album in the web build (LINKS/PLAYER smoke build, API http://api.test forwarded to the backend),
//      presses Play with Even volume on and the app's Volume at 100%, and reads the volume the app gives the real
//      media element while the real stream plays (currentTime moving),
//   3. streams the first 90 s through ffmpeg (ebur128, nothing kept) at the app's gain, to hear what the listener
//      gets: loud recordings should land near the target, quiet ones stay at their own level (never boosted).
import { execFileSync, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [backend, ...ids] = process.argv.slice(2);
if (!backend || !ids.length) { console.error('usage: real-tracks.mjs <backend url> <track id>...'); process.exit(2); }
if (/:4000\b/.test(backend)) { console.error('Port 4000 is the owner\'s live backend: use a spare port.'); process.exit(2); }
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-player');
const API = 'http://api.test';
const SECONDS = 90;

const getJson = async (p) => { const r = await fetch(backend + p); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.json(); };
function ebur(url, gain) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-t', String(SECONDS), '-i', url, '-af', `volume=${gain.toFixed(5)},ebur128=peak=true`, '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 64 << 20 });
  const s = String(r.stderr || '');
  const summary = s.slice(s.lastIndexOf('Summary:'));
  const I = summary.match(/I:\s+(-?[\d.]+) LUFS/);
  return I ? Number(I[1]) : null;
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };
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

async function main() {
  if (!existsSync(join(WEB, 'index.html'))) { console.error(`No web build in ${WEB}: run npm run test:player-web once.`); process.exit(1); }
  const req = createRequire(join(WORK, 'tools', 'package.json'));
  process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
  const m = await import(pathToFileURL(req.resolve('playwright')).href);
  const { chromium } = m.chromium ? m : m.default;
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const rows = [];
  let bad = 0;
  try {
    for (const id of ids) {
      const loud = await getJson(`/api/loudness/${id}`);
      const t = await getJson(`/api/library/track/${id}`);
      const track = t.track || t;
      const want = Math.min(1, Math.max(0.05, 10 ** ((loud.target - loud.lufs) / 20)));
      const context = await browser.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: 'block' });
      await context.route('**/*', async (r) => {
        const u = r.request().url();
        if (!u.startsWith(API)) return r.continue();
        const res = await fetch(backend + u.slice(API.length), { method: r.request().method() });
        const body = Buffer.from(await res.arrayBuffer());
        return r.fulfill({ status: res.status, body, headers: { 'Content-Type': res.headers.get('content-type') || 'application/json', 'Access-Control-Allow-Origin': '*' } });
      });
      const page = await context.newPage();
      await page.addInitScript(() => {
        const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'volume');
        const els = (window.__els = []);
        Object.defineProperty(HTMLMediaElement.prototype, 'volume', { configurable: true, get() { return d.get.call(this); }, set(v) { if (!els.includes(this)) els.push(this); d.set.call(this, v); } });
        try { localStorage.setItem('sangat-saathi:volume:v1', JSON.stringify({ level: 1, muted: false, even: true })); } catch {}
      });
      const q = new URLSearchParams({ artist: track.artistId, name: track.artist, album: track.album });
      await page.goto(`${origin}/library/album?${q}`, { waitUntil: 'load', timeout: 60000 });
      const esc = track.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      await page.getByRole('button', { name: new RegExp(`^Play ${esc}`) }).first().click({ timeout: 30000 });
      // Wait until the real stream is really playing.
      let st = null;
      for (let i = 0; i < 60; i++) {
        await page.waitForTimeout(500);
        st = await page.evaluate(() => { const e = window.__els.filter((x) => x.src).pop(); return e ? { t: e.currentTime, v: e.volume, muted: e.muted, paused: e.paused, src: e.src } : null; });
        if (st && st.t > 3 && !st.muted) break;
      }
      await page.getByRole('button', { name: /^Volume, / }).first().click({ timeout: 8000 }).catch(() => {});
      const note = await page.getByTestId('even-volume-state').innerText({ timeout: 5000 }).catch(() => '(no note)');
      await context.close();
      const playing = !!st && st.t > 3 && !st.paused;
      const appGain = st ? st.v : NaN;
      const heard = ebur(track.url, appGain);
      const ok = playing && !st.muted && Math.abs(appGain - want) < 0.005;
      if (!ok) bad++;
      rows.push({ id, title: `${track.artist}: ${track.title}`, lufs: loud.lufs, target: loud.target, want, appGain, playing, played: st ? st.t : 0, first90At1: ebur(track.url, 1), first90AtApp: heard, note: note.replace(/\s+/g, ' ').trim(), ok });
    }
  } finally { await browser.close(); server.close(); }
  for (const r of rows) {
    console.log(`${r.ok ? 'ok  ' : 'FAIL'}: ${r.title} (${r.id})`);
    console.log(`      measured ${r.lufs} LUFS, target ${r.target}; app gain ${r.appGain.toFixed(4)} (rule says ${r.want.toFixed(4)}); real stream playing: ${r.playing} (${r.played.toFixed(1)} s)`);
    console.log(`      first ${SECONDS} s: ${r.first90At1} LUFS as recorded, ${r.first90AtApp} LUFS at the app's gain`);
    console.log(`      panel: ${r.note}`);
  }
  if (bad) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
