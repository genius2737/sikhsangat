#!/usr/bin/env node
// Radio in the app (owner request C-2, 30 Nov 2026): every station marked "Plays here" on the Radio screen is tapped in
// the web build and must really play: the real media element's time must move on for several seconds (expo-audio's
// web player says "Playing" as soon as play() is called, before any sound arrives). A station that does not play must
// show a message, not sit on "Playing".
//
//   node scripts/audio-audit/radio-play.mjs <backend url>
//
// Needs the internet and this branch's backend on a spare port (never 4000) with a COPY of the data.
import { createServer } from 'node:http';
import { writeFileSync } from 'node:fs';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [backend] = process.argv.slice(2);
if (!backend || /:4000\b/.test(backend)) { console.error('usage: radio-play.mjs <backend url, not port 4000>'); process.exit(2); }
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-player');
const API = 'http://api.test';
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

async function main() {
  const req = createRequire(join(WORK, 'tools', 'package.json'));
  process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
  const m = await import(pathToFileURL(req.resolve('playwright')).href);
  const { chromium } = m.chromium ? m : m.default;
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const newPage = async () => {
    const context = await browser.newContext({ viewport: { width: 360, height: 740 }, serviceWorkers: 'block' });
    await context.route('**/*', async (r) => {
      const u = r.request().url();
      if (!u.startsWith(API)) return r.continue();
      const res = await fetch(backend + u.slice(API.length));
      return r.fulfill({ status: res.status, body: Buffer.from(await res.arrayBuffer()), headers: { 'Content-Type': res.headers.get('content-type') || 'application/json', 'Access-Control-Allow-Origin': '*' } });
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      const els = (window.__els = []);
      const keep = (e) => { if (!els.includes(e)) els.push(e); };
      const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'volume');
      Object.defineProperty(HTMLMediaElement.prototype, 'volume', { configurable: true, get() { return d.get.call(this); }, set(v) { keep(this); d.set.call(this, v); } });
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () { keep(this); return play.call(this); };
    });
    await page.goto(origin + '/radio', { waitUntil: 'networkidle', timeout: 60000 });
    return { context, page };
  };
  const first = await newPage();
  const names = (await first.page.getByRole('button', { name: /\. Plays here$/ }).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))).map((l) => l.replace(/\. Plays here$/, ''));
  await first.context.close();
  let bad = 0, playing = 0, dead = 0;
  const out = [];
  for (const name of names) {
    const { context, page } = await newPage();
    let line;
    try {
      await page.getByRole('button', { name: `${name}. Plays here`, exact: true }).first().click({ timeout: 20000 });
      let s = null, t0 = null;
      const end = Date.now() + 30000;
      while (Date.now() < end) {
        s = await page.evaluate(() => { const e = window.__els.filter((x) => x.src).pop(); return e ? { t: e.currentTime, err: e.error ? e.error.code : 0, paused: e.paused } : null; });
        if (s && s.t > 0 && t0 == null) t0 = { t: s.t, at: Date.now() };
        if (t0 && Date.now() - t0.at > 5000) break;
        if (s && s.err) break;
        await page.waitForTimeout(500);
      }
      const moved = t0 && s && s.t - t0.t > 3;
      const txt = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
      const said = /Couldn't play|could not be played|not available|did not play/i.test(txt) ? 'says it could not play' : /Playing/.test(txt) ? 'says Playing' : 'says nothing';
      const ok = moved || (!moved && said === 'says it could not play');
      if (!ok) bad++;
      if (moved) playing++; else if (ok) dead++;
      line = `${moved ? 'ok  ' : ok ? 'dead' : 'FAIL'}: ${name}: ${moved ? `played ${(s.t - t0.t).toFixed(1)} s in 5 s` : `no sound${s && s.err ? ` (media error ${s.err})` : ''}`}; the screen ${said}`;
    } catch (e) { bad++; line = `FAIL: ${name}: ${String(e.message).split('\n')[0].slice(0, 150)}`; }
    console.log(line);
    out.push(line);
    await context.close();
  }
  await browser.close(); server.close();
  // Playing and dead are counted apart, and the lines are kept, so a claim like "14 of 14 play" can be checked (C-2 review).
  const sum = `${names.length} stations marked "Plays here": ${playing} play (media time moved), ${dead} do not play and say so, ${bad} play no sound while the screen says otherwise`;
  console.log('\n' + sum);
  if (process.env.RADIO_OUT) writeFileSync(process.env.RADIO_OUT, `Written ${new Date().toISOString()}\n${out.join('\n')}\n\n${sum}\n`);
  if (bad) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
