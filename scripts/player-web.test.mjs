#!/usr/bin/env node
// Browser test of the shared player on the web build: playing on after a Shabad ends, shuffle, repeat, the queue
// picker, the text seek buttons and bounded skipping of tracks that will not play.
//
//   npm run test:player-web            (PLAYER_SKIP_BUILD=1 reuses the last build)
//
// It uses the smoke test's Playwright and Chromium (outside the repo, <os temp>/sangat-saathi-smoke). The app is built
// with EXPO_PUBLIC_API_URL=http://api.test, and every request to that host is answered here: the Kirtan library gets a
// page of five stand-in tracks, and each track's audio is a 1.5-second silent WAV made in memory (no real recording is
// downloaded or played). One track's audio answers 404, like a dead link. Nothing reaches the internet.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-player');
const API = 'http://api.test';
const MEDIA = 'https://media.test';
const isWin = process.platform === 'win32';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error('SMOKE_DIR must be outside the repo'); process.exit(1); }

const quote = (a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a.replace(/"/g, '\\"')}"`);
function build() {
  if (process.env.PLAYER_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html'))) return;
  console.log(`Building the web app into ${WEB}`);
  const env = { ...process.env, EXPO_PUBLIC_API_URL: API };
  const args = ['expo', 'export', '--platform', 'web', '--output-dir', WEB, '--clear'];
  if (isWin) execFileSync(['npx', ...args].map(quote).join(' '), { stdio: 'inherit', shell: true, cwd: ROOT, env });
  else execFileSync('npx', args, { stdio: 'inherit', cwd: ROOT, env });
}

// The player card shows eight controls; the ragi buttons, the queue, When this ends and the lines are under More (critique M16).
async function openMore(p) {
  const more = p.getByRole('button', { name: 'More options' }), less = p.getByRole('button', { name: 'Fewer options' });
  await more.or(less).first().waitFor({ timeout: 10000 });
  await p.waitForTimeout(200);
  if (await more.count()) await more.first().click();
  await less.first().waitFor({ timeout: 4000 });
}

// From a Library page the player opens on its own page (/player), from the small player at the bottom (critique M16, L13).
async function openPlayer(p) {
  await p.getByRole('button', { name: /Open player$/ }).filter({ visible: true }).first().click({ timeout: 10000 });
  await p.waitForURL(/\/player$/, { timeout: 8000 });
  await openMore(p);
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

// 1.5 s of silence, 8 kHz mono 16-bit PCM.
function silentWav(seconds = 1.5) {
  const rate = 8000, n = Math.round(rate * seconds), b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  return b;
}
const WAV = silentWav();
const LONG_WAV = silentWav(6);
const HARM_WAV = silentWav(60); // long enough that the track cannot end while the keys are played along
let longT0 = false;

const TITLES = ['Track One', 'Track Two', 'Track Three', 'Track Four', 'Track Five'];
const entry = (title, i) => ({
  id: `library:t${i}`, from: 'library', title, ragi: 'Test Ragi', raga: '', source: 'Test', credit: 'Test credit',
  // The app keeps only https track links, so the stand-in audio lives on an https test host (answered below too).
  url: `${MEDIA}/page/t${i}`, opens: 'in-app player', play: 'bar', audio: `${MEDIA}/audio/t${i}.wav`, trackId: `t${i}`,
  ...(i === 0 ? { karaoke: 'A' } : {}),
});
const PAGE = { ragas: [], unknownRaga: 5, karaoke: 0, play: { bar: 5, official: 0, none: 0 }, sources: [], ragis: [], total: 5, offset: 0, limit: 50, portals: [], items: TITLES.map(entry) };

// Track One has a kirtan timing file (one line sung from 0 to 1.45 s) and BaniDB's answer for its shabad. Placeholder
// Punjabi words in the shape of the real files, not Gurbani.
const BANIDB = 'https://api.banidb.com';
const LINES = { id: 't0', kind: 'kirtan', grade: 'A', deployable: 'yes', bani_or_shabad: 'test', lines: [{ id: 1, shabad: 9, ang: 1, line: 1, gur: 'ਕਖ ਗਘ ॥' }], sequence: [{ line_id: 1, start: 0.05, end: 1.45 }] };
const SHABAD = { verses: [{ verseId: 1, shabadId: 9, verse: { unicode: 'ਕਖ ਗਘ ॥' }, transliteration: { english: 'kakh gagh', hindi: 'कख गघ' }, translation: { en: { bdb: 'test meaning in English' }, pu: { ss: { unicode: 'ਪਰਖ ਅਰਥ' } }, hi: { ss: 'परख अर्थ' } } }] };
let bani = 0;
let libOn = false;
let byRagi = false; // the Kirtan library answers with these two ragis' rows
let harmOn = false;
const libTrack = (i, extra = {}) => ({ id: `t${i}`, title: TITLES[i], artist: 'Test Ragi', artistId: 'test-ragi', album: 'A', heading: 'Kirtan and Shabads',
  url: `${MEDIA}/audio/t${i}.wav`, page: '', credit: 'Test credit', license: 'test', ...extra });
const ALBUM = { version: 'v', total: 2, offset: 0, limit: 50, tracks: [libTrack(0, { karaoke: 'lines' }), libTrack(1)] };
// A second ragi in the same heading, with one recording, for Next / Previous Ragi and the picker.
const OTHER = { version: 'v', total: 1, offset: 0, limit: 50, tracks: [{ ...libTrack(0), id: 'o0', title: 'Other One', artist: 'Other Ragi', artistId: 'other-ragi', album: 'B', url: `${MEDIA}/audio/o0.wav` }] };
const RAGIS = [{ id: 'other-ragi', name: 'Other Ragi', count: 1, albums: 1 }, { id: 'test-ragi', name: 'Test Ragi', count: 2, albums: 1 }, { id: 'unknown-artist', name: '', count: 9, albums: 1 }];
let oneRagi = false;

let failures = 0, passed = 0;
async function check(name, fn) {
  try { await fn(); passed++; console.log(`ok  : ${name}`); }
  catch (e) { failures++; console.log(`FAIL: ${name}\n        ${String(e && e.message || e).split('\n')[0]}`); }
}
const assert = (c, m) => { if (!c) throw new Error(m); };

async function main() {
  build();
  const { chromium } = await playwright();
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  // A fake microphone (Chromium's built-in test tone) for the sing-and-record check; no real device is opened.
  const browser = await chromium.launch({ headless: true, args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const dead = new Set(['t2']); // Track Three's link is dead
  const hang = new Set(); // links that are accepted and never answer (C-2 tester)
  const audioHits = [];
  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', permissions: ['microphone'], acceptDownloads: true });
    await context.route('**/*', async (r) => {
      const u = r.request().url();
      if (u.startsWith(origin)) return r.continue();
      if (!u.startsWith(API) && !u.startsWith(MEDIA) && !u.startsWith(BANIDB)) return r.abort('internetdisconnected');
      const path = new URL(u).pathname;
      if (path.startsWith('/audio/')) {
        const id = path.slice(7).replace('.wav', '');
        audioHits.push(id);
        if (dead.has(id)) return r.fulfill({ status: 404, body: 'gone' });
        if (hang.has(id)) return; // left open: no answer, no error
        // The part-practice check needs Track One longer than one loop of its part (real sung lines are seconds long).
        const body = harmOn && id === 't0' ? HARM_WAV : longT0 && id === 't0' ? LONG_WAV : WAV;
        return r.fulfill({ status: 200, contentType: 'audio/wav', body, headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' } });
      }
      if (u.startsWith(BANIDB)) {
        bani++;
        if (path === '/v2/shabads/9') return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(SHABAD), headers: { 'Access-Control-Allow-Origin': '*' } });
        return r.fulfill({ status: 404, body: '{}' });
      }
      if (path === '/api/library/track/t0/lines') return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(LINES), headers: { 'Access-Control-Allow-Origin': '*' } });
      // The Library album check (last): the Library switched on, one album with a karaoke track and a plain one.
      if (libOn && path === '/api/content') return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ config: { feat_library: 'on', feat_kirtan_library: 'on' } }), headers: { 'Access-Control-Allow-Origin': '*' } });
      // Play harmonium along (C-4): Learn Harmonium switched on.
      if (harmOn && path === '/api/content') return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ config: { feat_harmonium: 'on' } }), headers: { 'Access-Control-Allow-Origin': '*' } });
      const json = (v) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(v), headers: { 'Access-Control-Allow-Origin': '*' } });
      if (libOn && path === '/api/library/tracks') {
        const q = new URL(u).searchParams;
        const all = q.get('artist') === 'other-ragi' ? OTHER : ALBUM;
        const tracks = all.tracks.filter((t) => !q.has('album') || t.album === q.get('album'));
        return json({ ...all, tracks, total: tracks.length });
      }
      if (libOn && path === '/api/library/albums') {
        const other = new URL(u).searchParams.get('artist') === 'other-ragi';
        return json({ version: 'v', artist: other ? 'Other Ragi' : 'Test Ragi', albums: [other ? { name: 'B', count: 1 } : { name: 'A', count: 2 }] });
      }
      // Next Ragi: each track's ragi and heading, and every ragi in the heading (two, or one for the "only one" check).
      if (libOn && path.startsWith('/api/library/track/') && !path.endsWith('/lines')) {
        const tid = path.split('/')[4];
        const tr = [...ALBUM.tracks, ...OTHER.tracks].find((x) => x.id === tid);
        return tr ? json({ version: 'v', ...tr }) : r.fulfill({ status: 404, body: '{}', headers: { 'Access-Control-Allow-Origin': '*' } });
      }
      if (libOn && path === '/api/library/artists') return json({ version: 'v', artists: oneRagi ? [RAGIS[1]] : RAGIS });
      // Even volume: Track Two measured loud (-10 LUFS against a -20 target: turned down to 31.6%), Track One quiet
      // (-25: too quiet to reach the target, left alone); the others not measured (404).
      if (path === '/api/loudness/t1') return json({ id: 't1', lufs: -10, peak: 0.5, target: -20 });
      if (path === '/api/loudness/t0') return json({ id: 't0', lufs: -25, peak: -4, target: -20 });
      if (path === '/api/kirtan-library') {
        const ragi = new URL(u).searchParams.get('ragi');
        if (!byRagi) return json(PAGE);
        const rows = [...ALBUM.tracks, ...OTHER.tracks].filter((t) => !ragi || t.artist === ragi)
          .map((t) => ({ ...entry(t.title, 0), id: `library:${t.id}`, trackId: t.id, ragi: t.artist, audio: t.url }));
        return json({ ...PAGE, ragis: [{ name: 'Other Ragi', count: 1 }, { name: 'Test Ragi', count: 2 }], total: rows.length, items: rows });
      }
      return r.fulfill({ status: 404, contentType: 'application/json', body: '{}', headers: { 'Access-Control-Allow-Origin': '*' } });
    });
    const page = await context.newPage();
    // expo-audio's web player calls HTMLMediaElement.play() without catching it, so a dead link also raises this
    // unhandled rejection. The app's own error state handles the failure (checked below); this one message is left out.
    // Pausing a link that never answered rejects that same uncaught play() ("interrupted by a call to pause()").
    page.on('pageerror', (e) => { if (!/no supported source was found|play\(\) request was interrupted by a call to pause/.test(e.message)) errors.push(e.message); });
    await page.goto(origin + '/listen', { waitUntil: 'load', timeout: 30000 });
    await page.waitForTimeout(1500);
    await page.getByRole('tab', { name: /Kirtan/ }).click();
    await page.waitForTimeout(800);
    await page.waitForTimeout(500);

    const nowTitle = async () => {
      const row = page.locator('[aria-label^="Playing now: "]').first();
      if (!(await row.count())) return '';
      return ((await row.getAttribute('aria-label')) || '').replace('Playing now: ', '').replace(/, Test Ragi$/, '');
    };
    const watch = async (ms) => {
      const seen = [];
      const end = Date.now() + ms;
      while (Date.now() < end) { const t = await nowTitle(); if (t && seen[seen.length - 1] !== t) seen.push(t); await page.waitForTimeout(150); }
      return seen;
    };

    await check('the Kirtan list shows Play on every stand-in track', async () => {
      await page.getByRole('button', { name: `Play: ${TITLES[0]}` }).first().waitFor({ timeout: 10000 }).catch(() => {});
      const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 600);
      for (const t of TITLES) assert(await page.getByRole('button', { name: `Play: ${t}` }).count(), `no Play for ${t}. Page: ${body}`);
    });

    await page.getByRole('button', { name: 'Play: Track One' }).click();
    await page.waitForTimeout(400);
    await page.getByRole('button', { name: 'More options' }).click(); // the queue, Shuffle and Repeat are under More (24 Dec 2026)
    await page.getByRole('button', { name: /recordings in this list to pick one/ }).click();

    await check('the text seek buttons are there with accurate names', async () => {
      assert(await page.getByText('Back 10 sec').count(), 'no Back 10 sec');
      assert(await page.getByText('Forward 10 sec').count(), 'no Forward 10 sec');
      assert(await page.getByRole('button', { name: 'Back 10 seconds in this recording' }).count(), 'no accessible name for Back');
    });

    await check('shuffle is off until it is chosen', async () => {
      const sel = page.locator('[role="radio"][aria-checked="true"][aria-label^="When this ends: Play next"]');
      assert(await sel.count(), 'Play next is not the selected choice');
      await page.getByRole('radio', { name: /^When this ends: Shuffle/ }).click();
    });

    let seq = [];
    let picked = '';
    await check('when a Shabad ends another one plays, never the same one straight away, the dead one skipped', async () => {
      seq = await watch(9000);
      assert(seq.length >= 4, `only ${seq.length} tracks played in 9 s: ${seq.join(' > ')}`);
      for (let i = 1; i < seq.length; i++) assert(seq[i] !== seq[i - 1], `same track twice: ${seq.join(' > ')}`);
    });
    console.log(`        played: ${seq.join(' > ')}`);

    await check('Repeat this plays the same Shabad again until changed', async () => {
      await page.getByRole('radio', { name: /^When this ends: Repeat this/ }).click();
      const t0 = await nowTitle();
      const s = [];
      let playingSamples = 0, samples = 0;
      const end = Date.now() + 5000;
      while (Date.now() < end) {
        const t = await nowTitle(); if (t && s[s.length - 1] !== t) s.push(t);
        // Playing, or buffering for a moment while it seeks back to the start: not paused at the end.
        samples++; if (await page.getByText('Playing', { exact: true }).count() || await page.getByText('Loading…', { exact: true }).count()) playingSamples++;
        await page.waitForTimeout(150);
      }
      assert(s.length === 1 && s[0] === t0, `moved on while repeating: ${s.join(' > ')}`);
      // 5 s is more than three plays of a 1.5 s track: it must keep playing, not sit paused at the end.
      assert(playingSamples > samples / 2, `playing in only ${playingSamples} of ${samples} samples`);
    });

    await check('the list picker plays the track picked', async () => {
      await page.getByRole('radio', { name: /^When this ends: Stop/ }).click();
      // Any track but the one playing now (whose row reads "Playing now") and the dead one.
      const cur = await nowTitle();
      picked = TITLES.find((x) => x !== cur && x !== 'Track Three' && x !== 'Track Two'); // Two starts the next check
      const row = page.getByRole('button', { name: new RegExp(`^Play ${picked}`) });
      if (!(await row.count())) {
        const names = await page.locator(`[aria-label*="${picked}"]`).evaluateAll((els) => els.map((e) => `${e.getAttribute('role')}|${e.getAttribute('aria-label')}`));
        throw new Error(`no queue row for ${picked}; found ${names.join(' ; ')}`);
      }
      await row.click();
      await page.waitForTimeout(600);
      assert((await nowTitle()) === picked, `now ${await nowTitle()}`);
    });

    await check('Stop: nothing plays on when it ends', async () => {
      await page.waitForTimeout(2500);
      assert((await nowTitle()) === picked, `moved to ${await nowTitle()}`);
      assert(await page.getByText('Paused', { exact: true }).count(), 'not paused at the end');
    });

    await check('Play next: in order, the dead link skipped with a note, then the end of the list', async () => {
      await page.getByRole('radio', { name: /^When this ends: Play next/ }).click();
      await page.getByRole('button', { name: /^Play Track Two/ }).click();
      const s = await watch(6000);
      assert(s[0] === 'Track Two', `started at ${s[0]}`);
      assert(s.includes('Track Four'), `did not reach Track Four: ${s.join(' > ')}`);
      assert(s.indexOf('Track Four') > s.indexOf('Track Two'), 'order wrong');
    });

    await check('a tapped dead track shows its error and a way on, with no retry loop', async () => {
      const before = audioHits.filter((x) => x === 't2').length;
      await page.getByRole('button', { name: /^Play Track Three/ }).click();
      await page.waitForTimeout(3000);
      assert(await page.getByText("Couldn't play").count(), 'no error shown');
      assert(await page.getByRole('button', { name: 'Play the next recording' }).count(), 'no Play the next recording button');
      const after = audioHits.filter((x) => x === 't2').length;
      assert(after - before <= 2, `dead link fetched ${after - before} times`);
    });

    await check('a link that never answers ends in an error with Retry, not Playing for ever', async () => {
      hang.add('t3');
      await page.getByRole('button', { name: /^Play:? Track Four/ }).first().click();
      await page.getByText("Couldn't play").first().waitFor({ timeout: 30000 }).catch(async () => { throw new Error('still: ' + /(Playing|Paused|Loading…|Connecting…)/.exec(await page.locator('body').innerText())?.[0]); });
      assert(await page.getByRole('button', { name: /Retry|Try again|Play the next recording/ }).count(), 'no way on');
      hang.clear();
    });

    await check('karaoke lines: scripts and meanings switch without touching playback', async () => {
      dead.clear();
      await page.getByRole('radio', { name: /^When this ends: Repeat this/ }).click();
      await page.getByRole('button', { name: /^Play Track One/ }).click();
      await page.getByText('ਕਖ ਗਘ ॥').first().waitFor({ timeout: 8000 });
      const txt = await page.locator('body').innerText();
      // The timing note is a developer note since job 218 (e1884d3): shown only with ?debug=1 (src/debug.test.mjs).
      assert(!/line by line, not word by word/.test(txt), 'the developer timing note shows without ?debug=1');
      // The meanings are three buttons in sight, the letters open from the button above them (src/reading/LanguageChooser.tsx). The app language's meaning is on: all off first, then the ones wanted.
      await page.getByRole('button', { name: /^Change the letters/ }).click();
      await page.getByRole('button', { name: 'Meaning under each line: English', exact: true }).click();
      for (const want of ['English letters', 'Hindi letters', 'Meaning under each line: English', 'Meaning under each line: Punjabi']) await page.getByRole('button', { name: want, exact: true }).click();
      await page.getByText('kakh gagh').first().waitFor({ timeout: 8000 });
      for (const want of ['कख गघ', 'test meaning in English', 'ਪਰਖ ਅਰਥ']) await page.getByText(want).first().waitFor({ timeout: 4000 });
      assert(!(await page.getByText('परख अर्थ').count()), 'Hindi meaning shown without being chosen');
      assert((await nowTitle()) === 'Track One', `track changed to ${await nowTitle()}`);
      assert(await page.getByText('Playing', { exact: true }).count() || await page.getByText('Loading…').count(), 'playback stopped');
      assert(!/Text and meanings: BaniDB/.test(await page.locator('body').innerText()), 'the credit is on the Credits page only (2f4bfad)');
      // The last meaning turned off leaves none; the Gurmukhi line stays.
      for (const off of ['English', 'Punjabi']) await page.getByRole('button', { name: `Meaning under each line: ${off}`, exact: true }).click();
      await page.waitForTimeout(400);
      assert(!(await page.getByText('test meaning in English').count()), 'meaning still shown with every meaning off');
      assert(bani >= 1 && bani <= 2, `BaniDB asked ${bani} times`);
    });

    await check('practise a part: the line repeats and the track never ends until Stop repeating', async () => {
      await page.getByRole('button', { name: 'English letters', exact: true }).click(); // fewer rows
      await page.getByRole('radio', { name: /^When this ends: Stop/ }).click();
      longT0 = true;
      await page.getByRole('button', { name: /^Play Track Two/ }).click();
      await page.waitForTimeout(300);
      await page.getByRole('button', { name: /^Play Track One/ }).click();
      await page.getByRole('radio', { name: /^When this ends: Play next/ }).click();
      const rep = page.getByRole('button', { name: 'Repeat the line being sung until you stop it' });
      const until = Date.now() + 6000;
      while (Date.now() < until && !(await rep.isEnabled().catch(() => false))) await page.waitForTimeout(100);
      await rep.click();
      await page.getByText(/^Repeating line 1 of 1 sung/).waitFor({ timeout: 3000 });
      const phases = [];
      for (let i = 0; i < 16; i++) {
        const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
        phases.push(/(Playing|Paused|Loading…|Connecting…)/.exec(body)?.[0]?.slice(0, 3) || '?');
        await page.waitForTimeout(250);
      }
      const s = await watch(4000);
      // 4 s of watching plus the 4 s above is past the 6 s track's end: it must still be on Track One, playing.
      assert(s.length === 1 && s[0] === 'Track One', `moved on while practising: ${s.join(' > ')}`);
      assert(phases.filter((p) => p === 'Pau').length <= 2, `paused while practising: ${phases.join(' ')}`);
      await page.getByRole('button', { name: 'Stop repeating this part and play on' }).click();
      const after = await watch(8000); // the rest of the 6 s track, then the next one
      const state = async () => {
        const checked = await page.locator('[role="radio"][aria-checked="true"]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label').split('.')[0]));
        const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
        const ph = /(Playing|Paused|Loading…|Connecting…|Couldn't play)/.exec(body)?.[0];
        return `checked ${checked.join(',')}; phase ${ph}`;
      };
      assert(after.length > 1 && after[1] === 'Track Two', `did not play on after Stop repeating: ${after.join(' > ')}; ${await state()}`);
    });

    await check('sing and record: a take over the track, timing feedback, no overall score without the words, hear back, export named for the app', async () => {
      await page.getByRole('radio', { name: /^When this ends: Stop/ }).click();
      await page.getByRole('button', { name: /^Play Track One/ }).click();
      const rec = page.getByRole('button', { name: 'Record your voice while the track plays from the line being sung' });
      await rec.waitFor({ timeout: 8000 });
      assert(/Use headphones/.test(await page.locator('body').innerText()), 'no headphones advice');
      await page.getByRole('button', { name: /^Track quieter, now 50%/ }).waitFor({ timeout: 3000 });
      await rec.click();
      // From the line being sung, or from where the track is when no line is lit (this one ends at 1.45 s): 0:00 only if pressed early.
      // Starting may take the app up to 4 s waiting for the track to be heard at that place, plus the microphone set-up: allow for a slow machine.
      await page.getByText(/^Recording from 0:0\d\./).waitFor({ timeout: 12000 });
      await page.waitForTimeout(2500);
      await page.getByRole('button', { name: 'Stop recording your voice' }).click();
      await page.getByText(/^Timing: /).waitFor({ timeout: 5000 });
      const txt = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
      assert(/Timing: (\d+ \/ 100 \(\d+ of 1 lines sung along\)|not scored)/.test(txt), `timing line: ${/Timing:[^.]*/.exec(txt)?.[0]}`);
      // What is sung over is said (brief 9): the ragi's own recording, no backing track, no voice separation.
      assert(/their voice included/.test(txt) && /does not separate voices/.test(txt), 'no note on what the take is sung over');
      // Voice in step (C-4): set by ear, in 0.05 s steps.
      await page.getByRole('button', { name: /^Move my voice earlier against the track, now 0\.00/ }).click();
      await page.getByText('My voice in step: 0.05 s earlier').waitFor({ timeout: 2000 });
      assert(/Words: not checked on this device\. No overall score/.test(txt), 'claims a score without checking the words');
      assert(!/Overall: \d/.test(txt), 'an overall number is shown');
      // Hear it back: the voice volume control appears; Stop ends it.
      await page.getByRole('button', { name: /^My voice quieter, now 100%/ }).click();
      await page.getByRole('button', { name: /^My voice louder, now 75%/ }).waitFor({ timeout: 2000 });
      await page.getByRole('button', { name: 'Hear your take over the track' }).click();
      await page.getByRole('button', { name: 'Stop hearing the take' }).click();
      // Export: only the singer's voice, as a file whose name starts with the app's name.
      // In a browser it is a WAV carrying the app's name in its INFO tags (brief 12, C-5); never the kirtan recording.
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.getByRole('button', { name: /^Export recording: your voice,/ }).click()]);
      assert(/^Sangat Saathi practice - Track One - \d{4}-\d\d-\d\d\.wav$/.test(dl.suggestedFilename()), `file name ${dl.suggestedFilename()}`);
      const wav = readFileSync(await dl.path()).toString('latin1');
      assert(wav.startsWith('RIFF') && wav.slice(8, 12) === 'WAVE', 'not a WAV file');
      assert(/INAM.{4}Sangat Saathi practice - Track One/s.test(wav) && /IART.{4}Sangat Saathi/s.test(wav) && /ISFT.{4}Sangat Saathi/s.test(wav), 'the app name is not in the file tags');
      assert(/ICMT.{4}My own voice, recorded in Sangat Saathi\. The kirtan recording is not mixed in/s.test(wav), 'the comment tag is missing');
      assert(await page.getByRole('radio', { name: 'My voice and harmonium' }).getAttribute('aria-disabled') === 'true', 'harmonium mix offered for a take with no harmonium');
      await page.getByText(/^Exported: Sangat Saathi practice/).waitFor({ timeout: 3000 });
    });

    await check('Play harmonium along: the keys sound while the karaoke track keeps playing; no drone, no invented notes', async () => {
      harmOn = true;
      await page.reload({ waitUntil: 'load' });
      await page.waitForTimeout(1500);
      const dump = async (what) => `${what}; url ${page.url()}; labels: ${(await page.evaluate(() => [...document.querySelectorAll('[aria-label]')].map((e) => `${e.getAttribute('role')}:${e.getAttribute('aria-label')}`).filter((l) => /Track One|harmonium|Record|recording|Export/i.test(l)).join(' | '))).slice(0, 900)}`;
      await page.getByRole('button', { name: /^Play:? Track One/ }).first().click({ timeout: 10000 }).catch(async () => { throw new Error(await dump('no Play Track One')); });
      await openMore(page);
      const sw = page.getByRole('switch', { name: /^Play harmonium along/ });
      await sw.waitFor({ timeout: 10000 }).catch(async () => { throw new Error(await dump('no switch')); });
      await sw.click();
      const kb = page.getByLabel(/^Harmonium keyboard/).first();
      await kb.waitFor({ timeout: 8000 });
      // The line waits for the list of shabads with notes, so the page never says one thing and then the other.
      await page.getByText(/No notes are mapped to this recording/).first().waitFor({ timeout: 12000 }).catch(() => { throw new Error('does not say there is no tutor guidance for this recording'); });
      // Count what starts playing from now on: the harmonium's own sounds, not the track's /audio/ file.
      await page.evaluate(() => { window.__harm = []; const p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__harm.push(this.currentSrc || this.src || ''); return p.call(this); }; const n = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer?.duration > 0.5) window.__harm.push('note ' + this.buffer.duration.toFixed(1)); return n.apply(this, a); }; });
      await page.getByRole('button', { name: /^Play Track One|^Play$|^Resume/ }).first().click().catch(() => {});
      await page.waitForTimeout(600);
      const before = await page.evaluate(() => window.__harm.length);
      const box = await kb.boundingBox();
      await kb.scrollIntoViewIfNeeded();
      const b2 = await kb.boundingBox();
      const clip = { x: 0, y: b2.y, width: 360, height: b2.height };
      const shot0 = await page.screenshot({ clip });
      await page.mouse.move(60, b2.y + b2.height * 0.85);
      await page.mouse.down();
      await page.waitForTimeout(400);
      const shot1 = await page.screenshot({ clip });
      await page.mouse.up();
      assert(!shot0.equals(shot1), `the press did not reach a key (keyboard at ${JSON.stringify(b2)})`);
      const played = await page.evaluate(() => window.__harm);
      const notes = played.slice(before).filter((u) => !/\/audio\//.test(u));
      assert(box && notes.length >= 1, `pressing a key played no harmonium sound: ${played.join(' | ').slice(0, 300)}`);
      const phase = /(Playing|Paused)/.exec((await page.locator('body').innerText()).replace(/\s+/g, ' '))?.[0];
      assert(phase === 'Playing', `the karaoke track did not keep playing: ${phase}`);
      // A take with the harmonium: Export recording can mix in the keys played (C-5), and says so in the file.
      await page.getByRole('button', { name: /^Record (your voice while|a new take)/ }).click({ timeout: 8000 }).catch(async () => { throw new Error(await dump('no Record button')); });
      await page.getByText(/^Recording from/).waitFor({ timeout: 8000 });
      // The card grows while recording (the "Recording from" line), so the keys are found again before the press.
      await kb.scrollIntoViewIfNeeded();
      const b3 = await kb.boundingBox();
      await page.mouse.move(60, b3.y + b3.height * 0.85); await page.mouse.down(); await page.waitForTimeout(700); await page.mouse.up();
      assert(await page.getByText(/^Recording from/).count() === 1, 'the take stopped before the key press');
      await page.waitForTimeout(600);
      await page.getByRole('button', { name: 'Stop recording your voice' }).click({ timeout: 8000 }).catch(async () => { throw new Error(await dump('no Stop recording')); });
      const mix = page.getByRole('radio', { name: 'My voice and harmonium' });
      await mix.waitFor({ timeout: 8000 });
      const [v] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.getByRole('button', { name: /^Export recording: your voice,/ }).click({ timeout: 8000 }).catch(async () => { throw new Error(await dump('no voice export')); })]);
      const voiceOnly = readFileSync(await v.path());
      await mix.click({ timeout: 8000 }).catch(async () => { throw new Error(await dump('mix radio not clickable: no key was kept with the take')); });
      const [h] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.getByRole('button', { name: /^Export recording: your voice and the harmonium/ }).click({ timeout: 8000 }).catch(async () => { throw new Error(await dump('no harmonium export')); })]);
      const withHarm = readFileSync(await h.path());
      assert(/ICMT.{4}My own voice and harmonium, recorded in Sangat Saathi/s.test(withHarm.toString('latin1')), 'the mixed file does not say it holds the harmonium');
      // The harmonium is really in the sound: the samples differ from the voice-only file of the same take.
      const data = (b) => { const i = b.indexOf('data'); return b.subarray(i + 8); };
      let diff = 0; const a1 = data(voiceOnly), a2 = data(withHarm);
      for (let i = 0; i + 1 < Math.min(a1.length, a2.length); i += 2) diff = Math.max(diff, Math.abs(a1.readInt16LE(i) - a2.readInt16LE(i)));
      assert(diff > 500, `the harmonium is not in the mixed sound (largest difference ${diff})`);
      await sw.click();
      harmOn = false;
    });

    await check('the karaoke screen lists recordings to pick when nothing is chosen', async () => {
      const p2 = await context.newPage();
      await p2.goto(origin + '/kirtan-karaoke', { waitUntil: 'load', timeout: 30000 });
      // Sing Kirtan (20 Dec 2026, src/kirtanlibrary/sing.ts): new words, and with the tune guide on (feat_sing_guide, on
      // by default) the list is headed "Ready to sing" (only recordings with their tune; the server does the filtering).
      const onScreen = async () => (await p2.locator('body').innerText()).replace(/\s+/g, ' ').slice(-400);
      await p2.getByText('Pick a recording below to sing it', { exact: false }).waitFor({ timeout: 8000 })
        .catch(async () => { throw new Error(`no "Pick a recording" note: ${await onScreen()}`); });
      await p2.getByText(/^Ready to sing/).waitFor({ timeout: 8000 })
        .catch(async () => { throw new Error(`no "Ready to sing" heading: ${await onScreen()}`); });
      // Visible only: Home stays mounted (hidden) under this screen, and its Continue listening card names Track One too.
      await p2.getByText('Track One').filter({ visible: true }).first().waitFor({ timeout: 8000 })
        .catch(async () => { throw new Error(`Track One is not listed: ${await onScreen()}`); });
      // The row itself (a button "Sing <title>, <ragi>"): a hidden copy of the title text can come first in the page.
      await p2.getByRole('button', { name: /^Sing Track One, / }).waitFor({ timeout: 8000 });
      assert(await p2.getByText(/Line timing, grade A/).count(), 'the grade and timing level are not shown');
      await p2.close();
    });

    await check('Library album: Sing along only on the track with timings; it plays that track on the karaoke screen', async () => {
      libOn = true;
      const p3 = await context.newPage();
      await p3.goto(origin + '/library/album?artist=test-ragi&name=Test%20Ragi&album=A', { waitUntil: 'load', timeout: 30000 });
      await p3.getByText('Track Two').first().waitFor({ timeout: 10000 });
      const sing = p3.getByRole('button', { name: /^Sing along: / });
      assert((await sing.count()) === 1, `Sing along buttons: ${await sing.count()} (want 1, on Track One only)`);
      assert(/Track One, lines light up as they are sung/.test((await sing.getAttribute('aria-label')) || ''), 'the button does not say it is line timing');
      await sing.click();
      await p3.waitForURL(/\/library\/karaoke/, { timeout: 8000 });
      // Same track identity (Track One from the Library album), playing, with its line shown. (The script choices made
      // in the check above are kept in this browser, so the line is matched in the page text, not as one element.)
      await p3.waitForFunction(() => { const x = document.body.innerText.replace(/\s+/g, ' '); return /Track One/.test(x) && /\bPlaying\b/.test(x) && /ਕਖ ਗਘ/.test(x); }, null, { timeout: 8000 })
        .catch(async () => { throw new Error(`not playing Track One with its line: ${(await p3.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 300)}`); });
      // The line-timing note is a developer note since job 218: only with ?debug=1. The button above already says
      // "lines light up as they are sung" (line timing), which is what a person reads.
      assert(!(await p3.getByText(/Timing is line by line/).count()), 'the developer line-timing note shows without ?debug=1');
      await p3.close();
      const pd = await context.newPage(); // the same with ?debug=1 (kept for that tab only): the owner sees the note
      await pd.goto(origin + '/library/album?artist=test-ragi&name=Test%20Ragi&album=A&debug=1', { waitUntil: 'load', timeout: 30000 });
      await pd.getByRole('button', { name: /^Sing along: / }).click({ timeout: 10000 });
      await pd.getByText(/Timing is line by line/).first().waitFor({ timeout: 8000 });
      await pd.close();
      // A fresh browser (no last-played track kept): the screen says how to start, never an empty card.
      const c2 = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
      await c2.route('**/*', (r) => {
        const u = r.request().url();
        if (u.startsWith(origin)) return r.continue();
        if (u === `${API}/api/content`) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ config: { feat_library: 'on' } }), headers: { 'Access-Control-Allow-Origin': '*' } });
        return r.abort('internetdisconnected');
      });
      const p4 = await c2.newPage();
      await p4.goto(origin + '/library/karaoke', { waitUntil: 'load', timeout: 30000 });
      await p4.getByText('Nothing playing').waitFor({ timeout: 8000 });
      assert(await p4.getByText('Open the Kirtan library').count(), 'no way on from an empty karaoke screen');
      await c2.close();
    });

    await check('Next Ragi plays another ragi of the heading; Previous Ragi goes back; the ragi name opens the list of ragis', async () => {
      const p5 = await context.newPage();
      await p5.goto(origin + '/library/album?artist=test-ragi&name=Test%20Ragi&album=A', { waitUntil: 'load', timeout: 30000 });
      await p5.getByRole('button', { name: /^Play Track Two/ }).first().click();
      const has = (re) => p5.waitForFunction((s) => new RegExp(s).test(document.body.innerText), re.source, { timeout: 8000 });
      await openPlayer(p5);
      await p5.getByRole('button', { name: /^Next ragi: / }).waitFor({ timeout: 8000 });
      assert(await p5.getByText('Previous Ragi', { exact: true }).count() && await p5.getByText('Next Ragi', { exact: true }).count(), 'the ragi buttons are not labelled in words');
      await p5.getByRole('button', { name: /^Next ragi: / }).click();
      await has(/Other One/).catch(async () => { throw new Error(`Next Ragi did not play Other One: ${(await p5.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 300)}`); });
      await p5.getByRole('button', { name: /^Previous ragi: / }).click();
      await p5.waitForFunction(() => !/Other One/.test(document.body.innerText.split('Previous Ragi')[0]), null, { timeout: 8000 });
      // The ragi name: a drop-down of the heading's ragis with the one playing marked. (Its search box comes above 8 choices;
      // the search itself is in src/listen/ragi.test.mjs.)
      await p5.getByRole('button', { name: /^Ragi: / }).filter({ visible: true }).first().click({ timeout: 8000 });
      await p5.getByRole('option', { name: 'Test Ragi, 2, current choice', exact: true }).waitFor({ timeout: 8000 });
      await p5.getByRole('option', { name: 'Other Ragi, 1', exact: true }).click();
      await has(/Other One/);
      await p5.close();
    });

    const albumUrl = '/library/album?artist=test-ragi&name=Test%20Ragi&album=A&heading=Kirtan%20and%20Shabads';
    const shows = (p, name) => p.getByRole('button', { name, exact: true }).first().isVisible();
    const at = (p, re) => p.waitForURL(re, { timeout: 8000 }).catch(() => { throw new Error(`the page did not follow the ragi: ${p.url()}`); });

    // Since 24 Dec 2026 the player is a page of its own, so a Library page no longer turns into another ragi's page under it:
    // the player page changes (name, ragi, queue), and Back is the album it was opened from, unchanged.
    await check('album page: another ragi changes the player page and its queue together; the album page stays as it was', async () => {
      const p = await context.newPage();
      await p.goto(origin + albumUrl, { waitUntil: 'load', timeout: 30000 });
      await p.getByRole('button', { name: 'Play Track Two', exact: true }).first().click();
      await openPlayer(p);
      const reads = (re) => p.waitForFunction((x) => new RegExp(x).test(document.body.innerText.replace(/\s+/g, ' ')), re.source, { timeout: 8000 })
        .catch(async () => { throw new Error(`the player page does not read ${re}: ${(await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 300)}`); });
      await reads(/See the list \(\d of 2\)/);
      await p.getByRole('button', { name: /^Next ragi: / }).click();
      await reads(/Other One/);
      assert(!(await p.getByText(/^See the list/).filter({ visible: true }).count()), 'a list is offered though their one recording is the whole list');
      assert(!(await p.getByText('Track Two', { exact: true }).filter({ visible: true }).count()), "the first ragi's track is still named on the player");
      // The picker, back to the first ragi: all of theirs is the queue.
      await p.getByRole('button', { name: /^Ragi: / }).filter({ visible: true }).first().click({ timeout: 8000 });
      await p.getByRole('option', { name: /^Test Ragi, 2/ }).click();
      await reads(/See the list \(\d of 2\)/);
      await p.goBack();
      await at(p, /artist=test-ragi.*album=A/);
      await p.getByRole('button', { name: /^(Play|Pause) Track Two$/ }).filter({ visible: true }).first().waitFor({ timeout: 8000 });
      assert(!(await shows(p, 'Play Other One')), "the second ragi's tracks are listed on the first ragi's page");
      await p.close();
    });

    await check("album page: an album the ragi does not have shows that ragi's albums", async () => {
      const p = await context.newPage();
      await p.goto(origin + '/library/album?artist=other-ragi&name=Other%20Ragi&album=A&heading=Kirtan%20and%20Shabads', { waitUntil: 'load', timeout: 30000 });
      await at(p, /\/library\/artist\?/);
      await p.getByRole('button', { name: 'B, 1 recording' }).waitFor({ timeout: 8000 });
      await p.close();
    });

    await check('artist page: another ragi on the player page; the artist page stays as it was', async () => {
      const p = await context.newPage();
      await p.goto(origin + '/library/artist?artist=test-ragi&name=Test%20Ragi&heading=Kirtan%20and%20Shabads', { waitUntil: 'load', timeout: 30000 });
      // A fresh load has no player: start a track from the album, then come back by the app's own history.
      await p.getByRole('button', { name: 'A, 2 recordings' }).click();
      await p.getByRole('button', { name: 'Play Track Two', exact: true }).first().click();
      await p.goBack();
      await openPlayer(p);
      await p.getByRole('button', { name: /^Next ragi: / }).first().click();
      await p.getByText('Other One').filter({ visible: true }).first().waitFor({ timeout: 8000 });
      await p.goBack();
      await at(p, /\/library\/artist\?.*artist=test-ragi/);
      await p.getByRole('button', { name: 'A, 2 recordings' }).filter({ visible: true }).first().waitFor({ timeout: 8000 });
      await p.close();
    });

    await check('Listen, Kirtan library by ragi: another ragi changes the filter and its list', async () => {
      byRagi = true;
      const p = await context.newPage();
      await p.goto(origin + '/listen', { waitUntil: 'load', timeout: 30000 });
      await p.getByRole('tab', { name: /Kirtan/ }).click();
      await p.getByRole('button', { name: /^Kirtaniye \/ Ragi Jathe:/ }).click(); // the ragis are a drop-down, under their own tab, the first
      await p.getByRole('option', { name: /^Test Ragi/ }).click();
      await p.getByRole('button', { name: 'Play: Track Two', exact: true }).click();
      await openMore(p);
      await p.getByRole('button', { name: /^Next ragi: / }).click();
      await p.getByRole('heading', { name: 'Other Ragi' }).waitFor({ timeout: 8000 })
        .catch(() => { throw new Error('the ragi filter did not follow the player'); });
      assert(!(await shows(p, 'Play: Track Two')), "the first ragi's tracks are still listed");
      byRagi = false;
      await p.close();
    });

    await check('only one ragi in the heading: the ragi buttons are off and say why', async () => {
      oneRagi = true;
      const p6 = await context.newPage();
      await p6.goto(origin + '/library/album?artist=test-ragi&name=Test%20Ragi&album=A', { waitUntil: 'load', timeout: 30000 });
      await p6.getByRole('button', { name: /^Play Track Two/ }).first().click();
      await openPlayer(p6);
      await p6.getByText(/Only one ragi in this collection/).waitFor({ timeout: 8000 });
      assert(await p6.getByRole('button', { name: /^Next ragi: / }).isDisabled(), 'Next Ragi is not off');
      oneRagi = false;
      await p6.close();
    });

    await check('player layout at 360 px and in landscape: no sideways overflow, every control at least 44 px', async () => {
      for (const vp of [{ width: 360, height: 740 }, { width: 740, height: 360 }]) {
        const p7 = await context.newPage();
        await p7.setViewportSize(vp);
        await p7.goto(origin + '/library/album?artist=test-ragi&name=Test%20Ragi&album=A', { waitUntil: 'load', timeout: 30000 });
        await p7.getByRole('button', { name: /^Play Track Two/ }).first().click();
        await openPlayer(p7);
        await p7.getByRole('button', { name: /^Next ragi: / }).waitFor({ timeout: 8000 });
        const res = await p7.evaluate(() => {
          const names = ['Back 10 seconds in this recording', 'Previous Shabad', 'Pause', 'Play', 'Next Shabad', 'Forward 10 seconds in this recording'];
          const small = [], row = [];
          for (const el of document.querySelectorAll('[role="button"],[role="switch"],[role="radio"]')) {
            const b = el.getBoundingClientRect(); const n = el.getAttribute('aria-label') || '';
            if (!b.width || !b.height) continue;
            if (b.width < 43.5 || b.height < 43.5) small.push(`${n} ${Math.round(b.width)}x${Math.round(b.height)}`);
            if (names.includes(n)) row.push(Math.round(b.top + b.height / 2)); // centres: the big Play button is taller
          }
          return { overflow: document.documentElement.scrollWidth - window.innerWidth, small, row };
        });
        // SHOT_DIR=<folder>: keep a picture of the player card for a person to look at.
        if (process.env.SHOT_DIR) await p7.screenshot({ path: join(process.env.SHOT_DIR, `player-${vp.width}x${vp.height}.png`), fullPage: true });
        assert(res.overflow <= 0, `${vp.width}x${vp.height}: page is ${res.overflow} px too wide`);
        assert(!res.small.length, `${vp.width}x${vp.height}: small controls: ${res.small.slice(0, 5).join('; ')}`);
        assert(res.row.length === 5 && new Set(res.row).size === 1, `${vp.width}x${vp.height}: row 2 is not one row of 5: ${res.row.join(',')}`);
        await p7.close();
      }
    });

    await check('every link dead: playing on stops after at most 3 skips and says why', async () => {
      // A fresh page (a fresh player): Track One plays, then every track after it is dead.
      dead.clear(); for (const id of ['t1', 't2', 't3', 't4']) dead.add(id); longT0 = false;
      const p8 = await context.newPage();
      await p8.goto(origin + '/listen', { waitUntil: 'load', timeout: 30000 });
      await p8.getByRole('tab', { name: /Kirtan/ }).click({ timeout: 15000 });
      const before = audioHits.length;
      await p8.getByRole('button', { name: 'Play: Track One' }).click({ timeout: 15000 });
      await openMore(p8);
      await p8.getByRole('radio', { name: /^When this ends: Play next/ }).click(); // before the 1.5 s track ends
      const notes = [];
      const NOTE = /(Skipped[^\n]*|[0-9] recordings in a row[^\n]*|End of the list\.|Couldn't play[^\n]*|Playing|Paused|Connecting…|Loading…)/g;
      for (let k = 0; k < 30; k++) {
        const m = ((await p8.locator('body').innerText()).match(NOTE) || []).join('|');
        const line = `${audioHits.slice(before).join(',')} :: ${m}`;
        if (!notes.length || !notes[notes.length - 1].endsWith(line)) notes.push(`${k * 300}ms ${line}`);
        await p8.waitForTimeout(300);
      }
      if (process.env.PLAYER_DEBUG) console.log('        ' + notes.join('\n        '));
      const tries = audioHits.length - before;
      const txt = await p8.locator('body').innerText();
      console.log('        requests:', audioHits.slice(before).join(' '));
      await p8.close();
      dead.clear(); dead.add('t2');
      assert(tries <= 8, `${tries} audio requests`);
      // The stop message itself (not just "Skipped a track"): the count of skips in a row must reach 3. On the web a
      // dead source still reports playing for a moment, which once reset the count on every track.
      assert(/3 recordings in a row would not play, so it stopped/.test(txt), `no stop message; the page reads: ${txt.replace(/\s+/g, ' ').slice(0, 300)}`);
    });

    // The app's Volume (owner request A, 29 Nov 2026). The page records what the app sets on its media elements
    // (expo-audio's web player keeps them out of the document), so the check reads the real volume and muted values.
    const recordVolume = () => {
      const keep = (name, key) => {
        const d = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, name);
        Object.defineProperty(HTMLMediaElement.prototype, name, { configurable: true, get() { return d.get.call(this); }, set(v) { window[key] = v; d.set.call(this, v); } });
      };
      keep('volume', '__vol'); keep('muted', '__muted');
    };
    await check('Volume: button on the player card, Quieter / Louder in 10% steps, Mute, applied to the audio, saved after a reload', async () => {
      dead.clear();
      const p9 = await context.newPage();
      await p9.addInitScript(recordVolume);
      await p9.goto(origin + '/library/album?artist=test-ragi&name=Test%20Ragi&album=A', { waitUntil: 'load', timeout: 30000 });
      await p9.evaluate(() => { try { localStorage.setItem('sangat-saathi:volume:v1', JSON.stringify({ level: 1, muted: false, even: false })); /* Even volume off: this check is about the level alone */ } catch {} });
      await p9.reload({ waitUntil: 'load' });
      await p9.getByRole('button', { name: /^Play Track Two/ }).first().click();
      const btn = p9.getByRole('button', { name: /^Volume, 100%\. Show volume controls/ });
      await btn.waitFor({ timeout: 8000 });
      await btn.click();
      await p9.getByTestId('volume-panel').waitFor({ timeout: 4000 });
      assert(await p9.getByRole('button', { name: /^Louder, now 100%/ }).isDisabled(), 'Louder is not off at 100%');
      await p9.getByRole('button', { name: /^Quieter, now 100%/ }).click();
      await p9.getByRole('button', { name: /^Quieter, now 90%/ }).click();
      await p9.getByText('80%', { exact: true }).waitFor({ timeout: 3000 });
      await p9.waitForTimeout(300);
      let v = await p9.evaluate(() => [window.__vol, window.__muted]);
      assert(Math.abs(v[0] - 0.8) < 0.001 && v[1] === false, `audio volume ${v[0]}, muted ${v[1]} (want 0.8, false)`);
      const slider = p9.locator('[role="slider"][aria-label="Volume"], [aria-label="Volume"][aria-valuenow]').first();
      assert(await slider.count(), 'no Volume slider for screen readers');
      assert((await slider.getAttribute('aria-valuenow')) === '80', `slider says ${await slider.getAttribute('aria-valuenow')}`);
      // Tap the slider a quarter of the way along: 25% (rounded to whole percent).
      const box = await slider.boundingBox();
      await p9.mouse.click(box.x + box.width * 0.25, box.y + box.height / 2);
      await p9.waitForTimeout(300);
      v = await p9.evaluate(() => window.__vol);
      assert(v > 0.2 && v < 0.3, `after a tap at a quarter the audio volume is ${v}`);
      await p9.getByRole('button', { name: /^Quieter, now/ }).click(); // back onto a 10% step
      const lvl = await p9.evaluate(() => window.__vol);
      await p9.getByRole('switch', { name: 'Mute', exact: true }).click();
      await p9.waitForTimeout(300);
      v = await p9.evaluate(() => [window.__vol, window.__muted]);
      assert(v[0] === 0 && v[1] === true, `muted: audio volume ${v[0]}, muted ${v[1]}`);
      assert(await p9.getByText('Muted', { exact: true }).count(), 'no "Muted" shown');
      await p9.getByRole('button', { name: 'More sound settings' }).click(); // Even volume and Louder boost are folded there
      assert(await p9.getByRole('switch', { name: /^Even volume\./ }).count(), 'no Even volume switch');
      // Saved: a reload keeps the level and Mute; Unmute goes back to the level.
      await p9.reload({ waitUntil: 'load' });
      await p9.getByRole('button', { name: /^Play Track Two/ }).first().click();
      await p9.getByRole('button', { name: /^Volume, Muted\./ }).click({ timeout: 8000 });
      await p9.getByRole('switch', { name: /^Mute. On: press to hear it again at / }).click();
      await p9.waitForTimeout(400);
      v = await p9.evaluate(() => [window.__vol, window.__muted]);
      assert(Math.abs(v[0] - lvl) < 0.001 && v[1] === false, `after reload and Unmute: ${v[0]} / ${v[1]}, want ${lvl}`);
      await p9.close();
    });

    await check('Volume on the mini player (another screen): opens above the bar, fits 360 px and landscape, 44 px targets', async () => {
      for (const vp of [{ width: 360, height: 740 }, { width: 740, height: 360 }]) {
        const pa = await context.newPage();
        await pa.addInitScript(recordVolume);
        await pa.setViewportSize(vp);
        // Start a Shabad on the Listen tab, then open the More tab: the mini player shows there.
        await pa.goto(origin + '/listen', { waitUntil: 'load', timeout: 30000 });
        const step = (label, pr) => pr.catch((e) => { throw new Error(`${vp.width}x${vp.height} ${label}: ${String(e.message).split(/\r?\n/)[0]}`); });
        await step('Kirtan tab', pa.getByRole('tab', { name: /Kirtan/ }).click({ timeout: 15000 }));
        await step('Play', pa.getByRole('button', { name: 'Play: Track One' }).click({ timeout: 15000 }));
        await step('More controls', openMore(pa));
        await step('Repeat', pa.getByRole('radio', { name: /^When this ends: Repeat this/ }).click({ timeout: 8000 }));
        // The tab's text starts with its icon's font glyph, so it is matched by the end of its text.
        await step('More tab', pa.locator('[role="tab"]').filter({ hasText: /More\s*$/ }).last().click({ timeout: 8000 }));
        await step('mini player', pa.getByRole('button', { name: 'Stop and close player' }).waitFor({ timeout: 8000 }));
        await step('Volume', pa.getByRole('button', { name: /^Volume, .*Show volume controls/ }).click({ timeout: 8000 }));
        await step('panel', pa.getByTestId('volume-panel').waitFor({ timeout: 4000 }));
        if (process.env.SHOT_DIR) await pa.screenshot({ path: join(process.env.SHOT_DIR, `mini-volume-open-${vp.width}x${vp.height}.png`) });
        await step('Quieter', pa.getByRole('button', { name: /^Quieter, now/ }).click({ timeout: 8000 }));
        const res = await pa.evaluate(() => {
          const small = [];
          const panel = document.querySelector('[data-testid="volume-panel"]');
          for (const el of panel.querySelectorAll('[role="button"],[role="switch"],[role="slider"],[aria-valuenow]')) {
            const b = el.getBoundingClientRect();
            if (b.width && (b.width < 43.5 || b.height < 43.5)) small.push(`${el.getAttribute('aria-label')} ${Math.round(b.width)}x${Math.round(b.height)}`);
          }
          const pb = panel.getBoundingClientRect();
          return { overflow: document.documentElement.scrollWidth - window.innerWidth, small, inside: pb.left >= 0 && pb.right <= window.innerWidth + 0.5, top: pb.top, vol: window.__vol };
        });
        if (process.env.SHOT_DIR) await pa.screenshot({ path: join(process.env.SHOT_DIR, `mini-volume-${vp.width}x${vp.height}.png`) });
        assert(res.overflow <= 0, `${vp.width}x${vp.height}: page ${res.overflow} px too wide`);
        assert(res.inside, `${vp.width}x${vp.height}: the panel runs off the screen`);
        assert(!res.small.length, `${vp.width}x${vp.height}: small controls: ${res.small.join('; ')}`);
        assert(res.top >= 0, `${vp.width}x${vp.height}: the panel starts above the top of the screen (${res.top})`);
        assert(typeof res.vol === 'number' && res.vol < 1, `${vp.width}x${vp.height}: the mini player's Quieter did not reach the audio (${res.vol})`);
        await pa.close();
      }
    });

    await check('Even volume: a loud measured track is turned down, a quiet one is left alone and says so, the switch turns it off', async () => {
      const pe = await context.newPage();
      await pe.addInitScript(recordVolume);
      await pe.goto(origin + '/library/album?artist=test-ragi&name=Test%20Ragi&album=A', { waitUntil: 'load', timeout: 30000 });
      await pe.evaluate(() => { try { localStorage.setItem('sangat-saathi:volume:v1', JSON.stringify({ level: 0.8, muted: false, even: true })); } catch {} });
      await pe.reload({ waitUntil: 'load' });
      await pe.getByRole('button', { name: /^Play Track Two/ }).first().click();
      await pe.getByRole('button', { name: /^Volume, 80%/ }).click({ timeout: 8000 });
      await pe.getByRole('button', { name: 'More sound settings' }).click();
      const state = pe.getByTestId('even-volume-state');
      await pe.getByText(/Measured at -10\.0 LUFS: turned down to 32%/).waitFor({ timeout: 5000 });
      await pe.waitForTimeout(300);
      let v = await pe.evaluate(() => window.__vol);
      assert(Math.abs(v - 0.8 * 0.316) < 0.005, `loud track: audio volume ${v}, want ${0.8 * 0.316}`);
      await pe.getByRole('switch', { name: /^Even volume\./ }).click();
      await pe.waitForTimeout(300);
      v = await pe.evaluate(() => window.__vol);
      assert(Math.abs(v - 0.8) < 0.001, `Even volume off: ${v}, want 0.8`);
      assert(/Off: this recording plays at its own level/.test(await state.innerText()), 'no "off" note');
      await pe.getByRole('switch', { name: /^Even volume\./ }).click();
      await pe.getByRole('button', { name: /^Play Track One/ }).first().click();
      await pe.getByText(/Measured at -25\.0 LUFS: quieter than the others/).waitFor({ timeout: 5000 });
      v = await pe.evaluate(() => window.__vol);
      assert(Math.abs(v - 0.8) < 0.001, `quiet track: ${v}, want 0.8 (never boosted, never cut)`);
      await pe.close();
    });

    await check('iPhone browser: the panel says the page cannot set a level and offers Mute only (no dead slider)', async () => {
      // The stand-in server's routes live on this context, so the user agent is changed for one page only.
      const pi = await context.newPage();
      await pi.addInitScript(() => { Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1' }); });
      await pi.addInitScript(recordVolume);
      await pi.goto(origin + '/library/album?artist=test-ragi&name=Test%20Ragi&album=A', { waitUntil: 'load', timeout: 30000 });
      await pi.getByRole('button', { name: /^Play Track Two/ }).first().click();
      await pi.getByRole('button', { name: /^Volume, (Phone buttons|Muted)\./ }).click({ timeout: 8000 });
      await pi.getByText(/cannot set a level\. Mute works\./).waitFor({ timeout: 4000 });
      assert(!(await pi.getByRole('button', { name: /^Quieter/ }).count()), 'a Quieter button is shown where it would do nothing');
      assert(!(await pi.locator('[aria-label="Volume"][aria-valuenow]').count()), 'a slider is shown where it would do nothing');
      await pi.close();
    });

    await check('no page errors', async () => { assert(!errors.length, errors.join(' | ')); });
    await context.close();
  } finally {
    await browser.close();
    server.close();
  }
  console.log(failures ? `\n${failures} player checks FAILED, ${passed} passed` : `\n${passed} player web checks passed`);
  process.exit(failures ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
