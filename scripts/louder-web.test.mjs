// Browser test of the Louder boost on the web build, measuring the sound that actually leaves the page.
//
//   npm run test:louder-web          (PLAYER_SKIP_BUILD=1 reuses the last web build in <SMOKE_DIR>/web-louder)
//
// Uses the smoke test's Playwright and Chromium. The app is built with EXPO_PUBLIC_API_URL=http://api.test; the Kirtan
// list and its audio are stand-ins made in memory (a plain tone, not a recording). Nothing reaches the internet.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-louder');
const API = 'http://api.test';
const MEDIA = 'https://media.test';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error('SMOKE_DIR must be outside the repo'); process.exit(1); }

function build() {
  if (process.env.PLAYER_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html'))) return;
  console.log(`Building the web app into ${WEB}`);
  const env = { ...process.env, EXPO_PUBLIC_API_URL: API };
  const args = ['expo', 'export', '--platform', 'web', '--output-dir', WEB, '--clear'];
  if (process.platform === 'win32') execFileSync(['npx', ...args.map((a) => `"${a}"`)].join(' '), { stdio: 'inherit', shell: true, cwd: ROOT, env });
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

// A 440 Hz tone, 8 kHz mono 16-bit.
function tone(amplitude, seconds = 40) {
  const rate = 8000, n = rate * seconds, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 440 * i) / rate) * amplitude * 32767), 44 + i * 2);
  return b;
}
const SOUND = { quiet: tone(0.2), loud: tone(1), closed: tone(0.2) };
const TITLES = ['Quiet Tone', 'Loud Tone', 'Closed Tone'];
const IDS = ['quiet', 'loud', 'closed'];
const entry = (title, i) => ({
  id: `library:${IDS[i]}`, from: 'library', title, ragi: 'Test Ragi', raga: '', source: 'Test', credit: 'Test credit',
  url: `${MEDIA}/page/${IDS[i]}`, opens: 'in-app player', play: 'bar', audio: `${MEDIA}/audio/${IDS[i]}.wav`, trackId: IDS[i],
});
const PAGE = { ragas: [], unknownRaga: 3, karaoke: 0, play: { bar: 3, official: 0, none: 0 }, sources: [], ragis: [], total: 3, offset: 0, limit: 50, portals: [], items: TITLES.map(entry) };

// In the page: keep the media elements the app makes, and listen in on whatever is sent to the speakers.
const spy = () => {
  window.__media = [];
  window.__routed = 0;
  const Plain = window.Audio;
  window.Audio = function (src) { const a = new Plain(src); window.__media.push(a); return a; };
  window.Audio.prototype = Plain.prototype;
  const make = AudioContext.prototype.createMediaElementSource;
  AudioContext.prototype.createMediaElementSource = function (m) { window.__routed++; return make.call(this, m); };
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (to, ...rest) {
    if (to === this.context.destination) {
      const meter = this.context.createAnalyser();
      meter.fftSize = 4096;
      connect.call(this, meter);
      window.__meter = meter;
    }
    return connect.call(this, to, ...rest);
  };
  // The highest sample sent to the speakers over about a second.
  window.__peak = async () => {
    let peak = 0;
    const buf = new Float32Array(4096);
    for (let i = 0; i < 10; i++) {
      window.__meter.getFloatTimeDomainData(buf);
      for (const x of buf) peak = Math.max(peak, Math.abs(x));
      await new Promise((r) => setTimeout(r, 100));
    }
    return peak;
  };
};

let failures = 0, passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log(`ok  : ${name}`); }
  catch (e) { failures++; console.log(`FAIL: ${name}\n        ${String((e && e.message) || e).split('\n')[0]}`); }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

async function main() {
  build();
  const { chromium } = await playwright();
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    await context.route('**/*', async (r) => {
      const u = r.request().url();
      if (u.startsWith(origin)) return r.continue();
      const open = { 'Access-Control-Allow-Origin': '*' };
      const path = u.startsWith(API) || u.startsWith(MEDIA) ? new URL(u).pathname : '';
      if (!path) return r.abort('internetdisconnected');
      if (path.startsWith('/audio/')) {
        const id = path.slice(7).replace('.wav', '');
        // "closed": a server that does not let this site read its audio. (The header names another site; with no header
        // at all Playwright adds one of its own.)
        return r.fulfill({ status: 200, contentType: 'audio/wav', body: SOUND[id], headers: { ...open, ...(id === 'closed' ? { 'Access-Control-Allow-Origin': 'https://someone-else.test' } : {}), 'Cache-Control': 'no-store' } });
      }
      if (path === '/api/kirtan-library') return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(PAGE), headers: open });
      return r.fulfill({ status: 404, contentType: 'application/json', body: '{}', headers: open });
    });
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(spy);
    await page.goto(origin + '/listen', { waitUntil: 'load', timeout: 30000 });
    await page.waitForTimeout(1500);
    await page.getByRole('tab', { name: /Kirtan/ }).click();
    await page.waitForTimeout(800);
    await page.getByText('English', { exact: true }).first().click();
    await page.getByRole('button', { name: 'Play: Quiet Tone' }).click({ timeout: 10000 });
    await page.waitForTimeout(1200);

    const now = () => page.evaluate(() => { const m = window.__media.filter((a) => a.src).at(-1); return { t: m.currentTime, paused: m.paused, cross: m.crossOrigin, routed: window.__routed }; });
    const playingOn = async () => { const a = await now(); await page.waitForTimeout(900); const b = await now(); assert(!b.paused && b.t > a.t, `not playing: ${JSON.stringify([a, b])}`); return b; };
    const louder = page.getByRole('switch', { name: /^Louder boost/ });

    await check('off by default, and the player is left alone', async () => {
      await page.getByRole('button', { name: /^Volume, 100%\. Show volume controls/ }).first().click();
      assert((await louder.count()) === 0, 'the switch stands open before More sound settings');
      await page.getByRole('button', { name: 'More sound settings' }).click();
      await louder.waitFor({ timeout: 5000 });
      assert((await louder.getAttribute('aria-checked')) === 'false', 'the switch is not off');
      const s = await playingOn();
      assert(s.routed === 0 && s.cross === null, `touched while off: ${JSON.stringify(s)}`);
    });

    await check('on: a quiet recording comes out louder, still under the ceiling, and keeps playing', async () => {
      const before = (await now()).t;
      await louder.click();
      await page.waitForTimeout(2000);
      const s = await playingOn();
      assert(s.routed === 1, `routed ${s.routed} times`);
      assert(s.t >= before, `started again from ${s.t} (was at ${before})`);
      const peak = await page.evaluate(() => window.__peak());
      assert(peak > 0.3 && peak <= 0.975, `peak ${peak.toFixed(3)} from a tone of 0.2`);
      console.log(`        quiet tone 0.200 -> ${peak.toFixed(3)}`);
    });

    await check('off again: the recording plays at its own level', async () => {
      await louder.click();
      await page.waitForTimeout(800);
      const peak = await page.evaluate(() => window.__peak());
      assert(peak > 0.15 && peak < 0.25, `peak ${peak.toFixed(3)}, expected about 0.2`);
      await playingOn();
    });

    await check('a full-scale recording never goes past the ceiling', async () => {
      await louder.click();
      await page.getByRole('button', { name: 'Play: Loud Tone' }).click();
      await page.waitForTimeout(2500);
      const peak = await page.evaluate(() => window.__peak());
      assert(peak > 0.3 && peak <= 0.975, `peak ${peak.toFixed(3)}`);
      console.log(`        full-scale tone 1.000 -> ${peak.toFixed(3)}`);
      await playingOn();
    });

    await check('a server that does not allow it: still plays, at its normal level, and says so', async () => {
      const routed = (await now()).routed;
      await page.getByRole('button', { name: 'Play: Closed Tone' }).click();
      await page.waitForTimeout(2500);
      const s = await playingOn();
      assert(s.routed === routed && s.cross === null, `it was routed: ${JSON.stringify(s)}`);
      if (!(await page.getByTestId('boost-blocked').count())) {
        const volume = page.getByRole('button', { name: /^Volume, 100%\. Show volume controls/ }).first();
        if (await volume.count()) await volume.click();
        if (!(await louder.count())) await page.getByRole('button', { name: 'More sound settings' }).click();
      }
      await page.getByTestId('boost-blocked').first().waitFor({ timeout: 4000 });
    });

    await check('the choice is kept after a reload', async () => {
      await page.reload({ waitUntil: 'load' });
      await page.waitForTimeout(1500);
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('sangat-saathi:volume:v1') || '{}'));
      assert(saved.boost === true, `saved: ${JSON.stringify(saved)}`);
    });

    await check('no page errors', async () => assert(!errors.length, errors.join(' | ')));
  } finally {
    await browser.close();
    server.close();
  }
  console.log(`${passed} passed, ${failures} failed`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
