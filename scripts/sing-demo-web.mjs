#!/usr/bin/env node
// Sing demo: the whole Sing screen (app/sing/[id].tsx) in a real Chrome, on one of the sample kirtans from the live
// preview (Tu Thakuro Bairagro by default), with a test voice in place of the microphone.
//
//   node scripts/sing-demo-web.mjs        (SING_API, SING_TRACK, SING_OUT to change the server, the recording, the folder)
//
// The test voice: the page's microphone is replaced by a tone that sings the ragi's own tune (the track's pitch file,
// the same one the app scores against), always at the moment the music is playing, so skipped breaks and seeks are
// followed as a singer would follow them. Nothing is uploaded: the app reads the preview's API, as a phone does.
// Writes screenshots, a video of the screen, the take, and demo.json (what was checked, and how it went) to SING_OUT.
// Exit code 1 when a check fails.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-sing');
const API = (process.env.SING_API || 'https://sangat-saathi.genius2737.workers.dev').replace(/\/$/, '');
const TRACK = process.env.SING_TRACK || 'de2f62b5bd3d'; // Tu Thakuro Bairagro (Anoop Singh, Una Sahib Wale)
const OUT = resolve(process.env.SING_OUT || join(WORK, 'sing-demo'));
const PLAYWRIGHT_VERSION = '1.65.0';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error('SMOKE_DIR must be outside the repo'); process.exit(1); }
mkdirSync(OUT, { recursive: true });

function build() {
  if (process.env.SING_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html'))) return;
  console.log(`Building the web app into ${WEB}, with the API at ${API}`);
  execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', WEB, '--clear'], { stdio: 'inherit', cwd: ROOT, env: { ...process.env, EXPO_PUBLIC_API_URL: API } });
}
async function playwright() {
  const tools = join(WORK, 'tools');
  const req = createRequire(join(tools, 'package.json'));
  let have = null;
  try { have = JSON.parse(readFileSync(req.resolve('playwright/package.json'), 'utf8')).version; } catch {}
  if (have !== PLAYWRIGHT_VERSION) {
    mkdirSync(tools, { recursive: true });
    if (!existsSync(join(tools, 'package.json'))) writeFileSync(join(tools, 'package.json'), '{ "private": true }\n');
    execFileSync('npm', ['install', '--no-audit', '--no-fund', '--prefix', tools, `playwright@${PLAYWRIGHT_VERSION}`], { stdio: 'inherit' });
  }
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

// The test voice, put into the page before the app loads.
function fakeSinger({ segments }) {
  const media = new Set();
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) { media.add(this); return play.apply(this, a); };
  window.__media = media;
  window.__testTone = false;
  const noteAt = (t) => { for (const s of segments) if (t >= s.start && t < s.end) return s.p[Math.floor((t - s.start) / 0.1)] || 0; return 0; };
  window.__music = () => [...media].find((e) => !e.paused && !String(e.currentSrc || e.src).startsWith('blob:')) || null;
  window.__take = () => [...media].find((e) => String(e.currentSrc || e.src).startsWith('blob:')) || null;
  window.__sung = 0;
  navigator.mediaDevices.getUserMedia = async () => {
    const ctx = new AudioContext();
    await ctx.resume().catch(() => {});
    const osc = ctx.createOscillator(); osc.type = 'sawtooth';
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
    const g = ctx.createGain(); g.gain.value = 0;
    const dest = ctx.createMediaStreamDestination();
    osc.connect(lp); lp.connect(g); g.connect(dest); osc.start();
    setInterval(() => {
      const m = window.__music();
      const v = m ? noteAt(m.currentTime) : window.__testTone ? 570 : 0;
      if (v) { osc.frequency.setTargetAtTime(440 * 2 ** ((v / 10 - 69) / 12), ctx.currentTime, 0.01); g.gain.setTargetAtTime(0.35, ctx.currentTime, 0.02); window.__sung++; }
      else g.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
    }, 20);
    return dest.stream;
  };
}

const checks = [];
const check = (name, ok, detail = '') => { checks.push({ name, ok: !!ok, detail }); console.log(`${ok ? 'ok  ' : 'FAIL'}: ${name}${detail ? ` (${detail})` : ''}`); };

const pitch = await (await fetch(`${API}/api/library/track/${TRACK}/pitch`)).json();
// What is sung, phrase by phrase: the preview's, or the sample file in the repo (scripts/sing/samples/phrases) until the
// preview has it.
let words = await (await fetch(`${API}/api/library/track/${TRACK}/singwords`)).json().catch(() => null);
const SAMPLE = join(ROOT, 'scripts', 'sing', 'samples', 'phrases', `${TRACK}.json`);
const fromRepo = !(words && words.kind === 'sing-words') && existsSync(SAMPLE);
if (fromRepo) words = JSON.parse(readFileSync(SAMPLE, 'utf8'));
const hasWords = !!(words && words.kind === 'sing-words' && words.version === 2);
console.log(`word timings: ${hasWords ? (fromRepo ? 'the sample file in the repo' : 'the preview') : 'none'}`);
const lines = await (await fetch(`${API}/api/library/track/${TRACK}/lines`)).json();
check('the preview serves the tune and the lines', pitch && Array.isArray(pitch.segments) && lines && !lines.none, `${pitch?.segments?.length ?? 0} tune segments`);
build();
const pw = await playwright();
const server = await serve();
const origin = `http://127.0.0.1:${server.address().port}`;
// Google Chrome (it plays the music-only m4a); Playwright's own Chromium as a fallback.
let browser;
const args = ['--autoplay-policy=no-user-gesture-required'];
try { browser = await pw.chromium.launch({ channel: 'chrome', args }); } catch { browser = await pw.chromium.launch({ args }); }
const context = await browser.newContext({ viewport: { width: 412, height: 915 }, recordVideo: { dir: join(OUT, 'video'), size: { width: 412, height: 915 } }, acceptDownloads: true });
await context.addInitScript(fakeSinger, { segments: pitch.segments || [] });
// The welcome tour is done (it has its own test), so the demo opens straight on the Sing screen, as for a returning user.
await context.addInitScript(() => { if (!localStorage.getItem('sangat-saathi:onboarding:v1')) localStorage.setItem('sangat-saathi:onboarding:v1', JSON.stringify({ done: true, lang: 'en', permissions: ['notifications', 'location', 'microphone'] })); });
if (fromRepo) await context.route(`${API}/api/library/track/${TRACK}/singwords`, (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(words) }));
// Every change of the lit words, with the music's time at that frame (requestAnimationFrame), to measure how far each
// word's bold moment is from when it is sung.
await context.addInitScript(() => {
  window.__fills = [];
  let last = '';
  const tick = () => {
    const m = window.__music && window.__music();
    if (m) {
      const lit = [...document.querySelectorAll('span')].filter((s) => getComputedStyle(s).textShadow !== 'none').length;
      const key = `${lit}`;
      if (key !== last) { window.__fills.push({ t: m.currentTime, lit }); last = key; }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
let shot = 0;
// Each screenshot is also printed into the log (a small JPEG, base64, after "SHOT name"), so it can be looked at from the
// run's log alone.
const snap = async (name) => {
  shot++;
  await page.screenshot({ path: join(OUT, `${String(shot).padStart(2, '0')}-${name}.png`) });
  const jpg = await page.screenshot({ type: 'jpeg', quality: 45 });
  console.log(`SHOT ${String(shot).padStart(2, '0')}-${name} ${jpg.toString('base64')}`);
};
const requests = [];
page.on('requestfailed', (r) => requests.push(`${r.failure()?.errorText} ${r.url()}`));
page.on('response', (r) => { if (r.status() >= 400) requests.push(`${r.status()} ${r.url()}`); });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`console ${m.type()}: ${m.text().slice(0, 200)}`); });
const music = () => page.evaluate(() => { const m = window.__music(); return m ? { src: m.currentSrc || m.src, t: m.currentTime, rate: m.playbackRate, volume: m.volume } : null; });
const visible = (text) => page.getByText(text, { exact: false }).first();

try {
  // 1. The song page.
  await page.goto(`${origin}/sing/${TRACK}`, { waitUntil: 'load', timeout: 60000 });
  await visible('Start singing').waitFor({ timeout: 60000 });
  await page.waitForTimeout(1500);
  await snap('song-page');
  const body = await page.innerText('body');
  check('the song page opens on music only', /Music only/.test(body) && (await page.getByRole('switch', { name: /without the ragi/ }).first().getAttribute('aria-checked')) === 'true');
  check('the song page lists the words, to start from any line', /tap a line to start there/.test(body));
  await page.evaluate(() => { window.__testTone = true; });
  await visible('Test my microphone').click();
  await visible('I can hear you').waitFor({ timeout: 8000 }).then(() => check('the microphone test hears the voice', true), () => check('the microphone test hears the voice', false));
  await snap('mic-test');
  await page.evaluate(() => { window.__testTone = false; });
  await visible('Stop the test').click();

  // 2. Singing.
  await visible('Start singing').click();
  await visible('Starting the music').waitFor({ timeout: 10000 }).catch(() => {});
  let m = null;
  for (let i = 0; i < 60 && !(m = await music()); i++) await page.waitForTimeout(500);
  check('the music starts', !!m, m ? m.src : 'nothing played');
  check('only the music plays, not the ragi\'s voice', m && /\/backing(\?|$)/.test(m.src), m ? m.src : '');
  const first = lines.sequence?.[0]?.start ?? lines.lines?.[0]?.start;
  let sawCount = false, sawFill = false, sawRating = false, sawLane = false, jumped = false, lastT = m ? m.t : 0;
  const fills = [];
  const started = Date.now();
  let toggled = false, paused = false;
  while (Date.now() - started < 12 * 60 * 1000) {
    await page.waitForTimeout(700);
    const now = await music();
    const text = await page.innerText('body').catch(() => '');
    if (/^\s*[321]\s*$/m.test(text)) { if (!sawCount) await snap('countdown'); sawCount = true; }
    if (/Perfect|Great|Good|Keep going/.test(text) && /\d+%/.test(text)) { if (!sawRating) await snap('line-rating'); sawRating = true; }
    // The word fill: how many words of the line on screen are lit (drawn in the accent colour, a little heavier).
    const lit = await page.evaluate(() => {
      const spans = [...document.querySelectorAll('span')].filter((s) => getComputedStyle(s).textShadow !== 'none');
      return spans.length;
    }).catch(() => 0);
    if (now) fills.push({ t: Math.round(now.t * 10) / 10, lit });
    if (lit > 0 && !sawFill) { await snap('words-filling'); sawFill = true; }
    if (lit > 2 && fills.length > 3 && shot < 12 && fills.length % 6 === 0) await snap('singing');
    const dots = await page.evaluate(() => document.querySelectorAll('svg circle').length).catch(() => 0);
    if (dots > 2) sawLane = true;
    if (now && lastT && now.t - lastT > 8) jumped = true;
    if (now) lastT = now.t;
    // Mid-song: the ragi's voice on as a guide, then off again; then Pause and Play.
    if (!toggled && sawRating) {
      toggled = true;
      await page.getByRole('switch', { name: /Turn the ragi's voice on/ }).first().click();
      await page.waitForTimeout(4000);
      const g = await music();
      check('the ragi\'s voice can be turned on as a guide while singing', g && !/\/backing/.test(g.src), g ? g.src : 'nothing playing');
      await page.getByRole('switch', { name: /Turn the ragi's voice off/ }).first().click();
      await page.waitForTimeout(4000);
      const b = await music();
      check('and off again (music only)', b && /\/backing/.test(b.src), b ? b.src : 'nothing playing');
    }
    if (toggled && !paused && fills.length > 60) {
      paused = true;
      await page.getByRole('switch', { name: 'Pause the music' }).first().click();
      await page.waitForTimeout(2000);
      check('Pause stops the music', !(await music()));
      await page.getByRole('switch', { name: 'Play the music' }).first().click();
      await page.waitForTimeout(2000);
      check('Play goes on', !!(await music()));
    }
    if (/Your singing|Score \d+\s+·\s+Grade|Hear my singing|Well done/.test(text)) break;
  }
  check('3, 2, 1 counts the singer in', sawCount);
  check('the words fill as they are sung', sawFill, `${fills.filter((f) => f.lit > 0).length} of ${fills.length} looks had lit words`);
  // Within one line the lit count grows: the fill moves with the singing, not all at once.
  let grows = 0;
  for (let i = 1; i < fills.length; i++) if (fills[i].lit > fills[i - 1].lit && fills[i - 1].lit > 0) grows++;
  check('the fill grows word by word within a line', grows >= 5, `${grows} times`);
  check('the pitch lane shows the singer\'s note', sawLane);
  check('each line gets a rating', sawRating);
  check('a long break is skipped', jumped || first == null);

  // 3. The result.
  const result = await page.innerText('body');
  await snap('result');
  const score = /Score (\d+)\s+·\s+Grade ([SABCD])/.exec(result);
  check('a score and a grade', !!score, score ? `score ${score[1]}, grade ${score[2]}` : result.slice(0, 200));
  check('line by line ratings', /Line by line/.test(result));
  const has = await visible('Hear my singing').isVisible().catch(() => false);
  check('the recording was kept', has);
  if (has) {
    await visible('Hear my singing').click();
    await page.waitForTimeout(10000);
    const both = await page.evaluate(() => { const t = window.__take(); const m = window.__music(); return { take: t ? { playing: !t.paused, t: t.currentTime } : null, music: m ? { src: m.currentSrc || m.src, t: m.currentTime } : null }; });
    check('hearing back plays the voice', both.take && both.take.playing, JSON.stringify(both.take));
    check('with the music under it', both.music && /\/backing/.test(both.music.src), JSON.stringify(both.music));
    await snap('hearing-back');
    await page.getByRole('switch', { name: /Move my voice earlier/ }).first().click();
    await page.waitForTimeout(1500);
    check('the voice timing can be moved', /earlier by 0\.05 s/.test(await page.innerText('body')));
    await visible('Stop').click().catch(() => {});
    // The take itself, kept with the demo.
    const b64 = await page.evaluate(async () => { const t = window.__take(); if (!t) return ''; const blob = await (await fetch(t.currentSrc || t.src)).blob(); const buf = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000)); return btoa(s); });
    if (b64) writeFileSync(join(OUT, 'take.webm'), Buffer.from(b64, 'base64'));
    check('the take is a real recording', b64.length > 20000, `${Math.round((b64.length * 0.75) / 1024)} KB`);
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }).catch(() => null), visible('Save my recording').click()]);
    check('Save my recording downloads the voice', !!dl, dl ? dl.suggestedFilename() : 'no download');
    await snap('saved');
  }
  const weak = await visible('Practise the weakest line').isVisible().catch(() => false);
  if (weak) {
    await visible('Practise the weakest line').click();
    await page.waitForTimeout(3000);
    const p = await music();
    check('Practise the weakest line sings that line again', !!p, p ? `from ${p.t.toFixed(1)} s` : '');
    await snap('practise-line');
  }
  writeFileSync(join(OUT, 'fill-trace.json'), JSON.stringify(fills));
  // Each word's bold moment against its sung start: a rise of the lit count to n inside an occurrence is word n's.
  if (hasWords) {
    const trace = await page.evaluate(() => window.__fills);
    const occ = words.phrases.map((p) => ({ ...p, end: p.words[p.words.length - 1].end }));
    const errs = [];
    for (let i = 1; i < trace.length; i++) {
      const { t, lit } = trace[i];
      // Only a word lighting up: one more lit than a moment before (a whole line lit at once, as after Pause and Play
      // or the ragi's voice turned on, is the screen drawn again, not a word sung).
      if (lit !== trace[i - 1].lit + 1) continue;
      const near = occ.filter((x) => t >= x.words[0].start - 1 && t <= x.end + 1.5 && x.words.length >= lit);
      const g = near.sort((a, b) => Math.abs(t - a.words[lit - 1].start) - Math.abs(t - b.words[lit - 1].start))[0];
      if (!g) continue;
      errs.push({ t: Math.round(t * 1000) / 1000, word: lit, sung: g.words[lit - 1].start, off: Math.round((t - g.words[lit - 1].start) * 1000) / 1000 });
    }
    writeFileSync(join(OUT, 'word-timing.json'), JSON.stringify(errs));
    const abs = errs.map((e) => Math.abs(e.off)).sort((a, b) => a - b);
    const q = (p) => abs.length ? abs[Math.min(abs.length - 1, Math.floor(p * abs.length))] : null;
    console.log(`WORDTIMING words ${abs.length}, median ${q(0.5)} s, 95% ${q(0.95)} s, worst ${abs[abs.length - 1] ?? null} s`);
    console.log('WORDTIMING worst: ' + JSON.stringify([...errs].sort((a, b) => Math.abs(b.off) - Math.abs(a.off)).slice(0, 8)));
    check('each word goes bold within 0.15 s of when it is sung', abs.length >= 20 && q(0.95) <= 0.15, `${abs.length} words, 95% within ${q(0.95)} s, worst ${abs[abs.length - 1]} s`);
  }
} catch (e) {
  check('the demo ran to the end', false, e.message.split('\n')[0]);
  await snap('stopped').catch(() => {});
  console.log('PAGE TEXT:', (await page.innerText('body').catch(() => '')).slice(0, 1500).replace(/\n+/g, ' | '));
}
check('no page errors', !errors.filter((e) => !e.startsWith('console warning')).length, errors.slice(0, 6).join(' | '));
if (requests.length) console.log('REQUESTS THAT FAILED:', requests.slice(0, 15).join(' || '));
await context.close();
await browser.close();
server.close();
writeFileSync(join(OUT, 'demo.json'), JSON.stringify({ track: TRACK, api: API, checks }, null, 2));
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} checks passed. Screenshots, video and take in ${OUT}`);
process.exit(failed.length ? 1 : 0);
