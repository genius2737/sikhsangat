#!/usr/bin/env node
// Speak Punjabi (feat_speak) in a real browser: all ten lessons in English, Punjabi and Hindi at phone size, every button
// on every card, with and without a Punjabi voice, with a microphone and with the microphone refused, in dark, in large
// text, on a computer screen, left in the middle and picked up again, and without the server.
//
//   npm run test:speak-web     (npm run test:smoke once first: it puts Playwright and Chromium in place)
//
// It starts this branch's backend on a free port (never 4000) with a fresh data folder in the OS temp folder. The voice is
// a stand-in that writes down what it was asked to say, so what is checked is the words, never how they sound.
// SHOT_DIR=<folder> keeps pictures. PLAYER_SKIP_BUILD=1 reuses the web build of the other browser tests.
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CHROME_TEXT, chromeText } from '../src/chrome/strings.ts';
import { mayVoice } from '../src/learn/sacred.ts';
import { formOf, lessonCards, SPEAK_LESSONS, speakRows } from '../src/learn/speak.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-player');
const API = 'http://api.test';
const SHOTS = process.env.SHOT_DIR ? join(process.env.SHOT_DIR, 'speak') : null;
const isWin = process.platform === 'win32';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error('SMOKE_DIR must be outside the repo'); process.exit(1); }
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const rows = speakRows(JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'seed', 'speak_lines.json'), 'utf8')));
const words = (lang) => (s, v = {}) => {
  if (lang !== 'en' && !CHROME_TEXT[s]?.[lang]) throw new Error(`no ${lang} words for "${s}"`);
  return chromeText(lang, s, v);
};
const assert = (c, m) => { if (!c) throw new Error(m); };
let passed = 0, presses = 0, cardsSeen = 0;
const failed = [];

function build() {
  if (process.env.PLAYER_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html'))) return;
  const env = { ...process.env, EXPO_PUBLIC_API_URL: API };
  const args = ['expo', 'export', '--platform', 'web', '--output-dir', WEB, '--clear'];
  if (isWin) execFileSync(['npx', ...args].join(' '), { stdio: 'inherit', shell: true, cwd: ROOT, env });
  else execFileSync('npx', args, { stdio: 'inherit', cwd: ROOT, env });
}
async function playwright() {
  const req = createRequire(join(WORK, 'tools', 'package.json'));
  process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
  try { req.resolve('playwright'); } catch { console.error('Playwright is missing: run npm run test:smoke once first.'); process.exit(1); }
  const m = await import(pathToFileURL(req.resolve('playwright')).href);
  return m.chromium ? m : m.default;
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
const serveWeb = () => new Promise((ok) => {
  const server = createServer((req, res) => {
    let f = join(WEB, decodeURIComponent((req.url || '/').split('?')[0]));
    if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = join(WEB, 'index.html');
    res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' });
    res.end(readFileSync(f));
  });
  server.listen(0, '127.0.0.1', () => ok(server));
});
async function startBackend(dataDir) {
  const s = createServer();
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
  const { port } = s.address();
  await new Promise((ok) => s.close(ok));
  if (port === 4000) throw new Error('refusing port 4000');
  const child = spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'backend'), env: { ...process.env, DATA_DIR: dataDir, PORT: String(port), HUKAMNAMA_SCHEDULER: 'off', RADIO_CHECK: 'off', LIBRARY_CHECK: 'off', ADMIN_PASSWORD: 'speak-' + Math.random().toString(36).slice(2) }, stdio: ['ignore', 'ignore', 'pipe'] });
  let err = '';
  child.stderr.on('data', (d) => { err += d; });
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 80; i++) {
    try { if ((await fetch(url + '/api/speak_lines')).ok) return { url, child }; } catch { /* not up yet */ }
    await new Promise((ok) => setTimeout(ok, 250));
  }
  child.kill();
  throw new Error('backend did not start: ' + err.slice(0, 300));
}

async function main() {
  build();
  const { chromium } = await playwright();
  const data = mkdtempSync(join(tmpdir(), 'ss-speak-'));
  writeFileSync(join(data, 'config.json'), JSON.stringify({ feat_games: 'on' })); // Learn Gurmukhi / Punjabi waits behind this switch on a fresh server
  const backend = await startBackend(data);
  const web = await serveWeb();
  const origin = `http://127.0.0.1:${web.address().port}`;
  const browser = await chromium.launch({ headless: true, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  let here = null; // the page in hand, for a picture when a check fails

  // One person's phone. (A page that was left stays in the document, hidden: only what is visible counts.)
  // voice: it has a Punjabi voice. mic: false refuses the microphone.
  async function phone({ lang = 'en', width = 360, height = 740, dark = false, voice = true, mic = true, age = null, speak = null } = {}) {
    const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block' });
    await context.addInitScript(({ lang, dark, voice, mic, age, speak }) => {
      const put = (k, v) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(v)); };
      put('sangat-saathi:onboarding:v1', { done: true, lang, permissions: ['notifications', 'location', 'microphone'] });
      if (dark) put('sangat-saathi:v1', { settings: { dark: true } });
      if (age) put('sangat-saathi:learn:v1', { v: 1, age });
      if (speak) put('sangat-saathi:learn:speak:v1', speak);
      window.__said = [];
      const voices = voice ? [{ voiceURI: 'pa-IN-test', name: 'Punjabi test', lang: 'pa-IN', default: true, localService: true }] : [{ voiceURI: 'en-test', name: 'English test', lang: 'en-US', default: true, localService: true }];
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speaking: false, pending: false, paused: false, onvoiceschanged: null, getVoices: () => voices, speak: (m) => { window.__said.push({ text: m.text, rate: m.rate, lang: m.lang }); }, cancel() {}, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {} } });
      if (!mic && navigator.mediaDevices) navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError'));
    }, { lang, dark, voice, mic, age, speak });
    if (mic) await context.grantPermissions(['microphone'], { origin });
    const asked = [];
    await context.route('**/*', async (r) => {
      const q = r.request(), u = q.url();
      if (u.startsWith(origin) || u.startsWith('data:') || u.startsWith('blob:')) return r.fallback();
      if (!u.startsWith(API)) return r.abort(); // nothing outside is needed for these pages
      asked.push(`${q.method()} ${u.slice(API.length)}`);
      if (!p.net) return r.abort();
      try {
        const get = q.method() === 'GET' || q.method() === 'HEAD';
        const res = await fetch(backend.url + u.slice(API.length), { method: q.method(), headers: { 'content-type': 'application/json' }, body: get ? undefined : q.postDataBuffer() });
        return r.fulfill({ status: res.status, body: Buffer.from(await res.arrayBuffer()), headers: { 'Content-Type': res.headers.get('content-type') || 'application/json', 'Access-Control-Allow-Origin': '*' } });
      } catch { return r.abort(); }
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
    here = page;
    const t = words(lang);
    const p = {
      net: true, page, t, lang, width, height, asked, errors, voice, mic, context,
      go: (path) => page.goto(origin + path, { waitUntil: 'load', timeout: 45000 }),
      btn: (name) => page.getByRole('button', { name, exact: true }).first(),
      press: async (name) => { await p.btn(name).click({ timeout: 10000 }); presses++; },
      see: (words, ms = 15000) => page.getByText(words, { exact: true }).filter({ visible: true }).first().waitFor({ state: 'visible', timeout: ms }),
      text: async () => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' '),
      said: () => page.evaluate(() => window.__said),
      kept: () => page.evaluate(() => JSON.parse(localStorage.getItem('sangat-saathi:learn:speak:v1') || 'null')),
      shot: (name) => (SHOTS ? page.screenshot({ path: join(SHOTS, `${name}.png`) }) : null),
      close: async () => { assert(!errors.length, `errors in the page: ${errors.slice(0, 3).join(' | ')}`); await context.close(); },
      // Nothing past the right edge, no words cut off in their own box, no raw {n} or undefined.
      fits: async (label) => {
        const out = await page.evaluate((vw) => {
          const seen = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.opacity !== '0' && r.left < vw; };
          const all = [...document.querySelectorAll('body *')].filter(seen);
          const name = (e) => (e.getAttribute('aria-label') || e.innerText || e.tagName).replace(/\s+/g, ' ').slice(0, 40);
          const wide = all.filter((e) => e.getBoundingClientRect().right > vw + 1).map((e) => `${name(e)} ends at ${Math.round(e.getBoundingClientRect().right)}`);
          const cut = all.filter((e) => !e.children.length && e.textContent.trim() && getComputedStyle(e).overflowX === 'hidden' && e.scrollWidth > e.clientWidth + 1).map((e) => `cut: ${name(e)}`);
          return [...wide, ...cut].slice(0, 4);
        }, width);
        assert(!out.length, `${label}: ${out.join('; ')}`);
        const said = await p.text();
        assert(!/undefined|\{n\}|\{total\}|\{title\}|\{done\}|NaN|\[object/.test(said), `${label}: raw words on the page`);
      },
      // The large button at the foot is on the screen and nothing lies on it.
      reach: async (name, label) => {
        const top = await p.btn(name).evaluate((e) => { const r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { ok: r.top >= 0 && r.bottom <= innerHeight + 1 && e.contains(hit), h: Math.round(r.height) }; });
        assert(top.ok, `${label}: "${name}" is covered or off the screen`);
        assert(top.h >= 44, `${label}: "${name}" is only ${top.h} high`);
      },
    };
    return p;
  }
  async function check(name, fn) {
    if (process.env.SPEAK_ONLY && !name.includes(process.env.SPEAK_ONLY)) return;
    try { await fn(); passed++; console.log(`ok  : ${name}`); }
    catch (e) {
      failed.push(name);
      const lines = String((e && e.message) || e).split('\n');
      console.log(`FAIL: ${name}\n        ${lines[0].slice(0, 500)}\n        ${(lines.find((l) => /waiting for/.test(l)) || '').trim().slice(0, 300)}`);
      if (SHOTS && here) { await here.screenshot({ path: join(SHOTS, `fail-${failed.length}.png`) }).catch(() => {}); console.log('        on the page: ' + (await here.evaluate(() => location.pathname + location.search + ' ' + document.body.innerText).catch(() => '')).replace(/\s+/g, ' ').slice(0, 500)); }
    }
  }

  // Presses through one lesson as a person would and checks every card. rec: record on this many cards.
  async function lesson(p, id, { who = 'man', understands = false, rec = 0, shots = '', stopAt = Infinity } = {}) {
    const { t, page } = p, L = SPEAK_LESSONS.find((l) => l.id === id), cards = lessonCards(rows, id, understands);
    const next = SPEAK_LESSONS.findIndex((l) => l.id === id);
    let recorded = 0, spoken = 0; const hard = [];
    const hear = async (row, where) => {
      if (!p.voice) { assert(!(await p.btn(t('Hear it')).count()), `${where}: a Hear it button without a voice`); return; }
      const g = formOf(row, who).gurmukhi, n = (await p.said()).length;
      await p.press(t('Hear it')); await p.press(t('Hear it slowly'));
      const now = (await p.said()).slice(n);
      assert(now.length === 2 && now.every((s) => s.text === g && s.lang === 'pa-IN'), `${where}: the voice was asked for ${JSON.stringify(now)}, not ${g}`);
      assert(now[1].rate < now[0].rate, `${where}: slowly is not slower`);
    };
    const shown = async (row, yes, where) => {
      const f = formOf(row, who), body = await p.text();
      assert(body.includes(f.gurmukhi) === yes, `${where}: ${f.gurmukhi} is ${yes ? 'missing' : 'shown before it is asked for'}`);
      if (yes) assert(body.includes(f.roman), `${where}: ${f.roman} is missing`);
      assert(body.includes(row.english) && (!row.hindi || body.includes(row.hindi)), `${where}: a meaning is missing`);
      if (row.hindi) assert(p.lang === 'hi' ? body.indexOf(row.hindi) < body.lastIndexOf(row.english) : true, `${where}: Hindi does not come first`);
    };
    const record = async (where) => {
      if (recorded >= rec) return;
      recorded++;
      await p.press(t('Record myself'));
      if (!p.mic) { await p.see(t('The microphone was not allowed, so recording is off. You can still say it out loud.')); return; }
      await p.btn(t('Stop recording')).waitFor({ timeout: 8000 });
      await page.waitForTimeout(1500);
      await p.press(t('Stop recording'));
      await p.btn(t('Play my recording')).waitFor({ timeout: 8000 }).catch(() => { throw new Error(`${where}: no recording to play`); });
      await p.press(t('Play my recording'));
      await p.btn(t('Record again')).waitFor({ timeout: 5000 });
    };
    for (let i = 0; i < cards.length; i++) {
      if (i === stopAt) return i;
      const c = cards[i], where = `${p.lang} ${id} card ${i + 1} (${c.kind})`, last = i === cards.length - 1;
      cardsSeen++;
      await page.getByRole('heading', { name: t({ say: 'Hear it and say it', recall: 'Say it in Punjabi', change: 'Change one word', talk: 'Now you talk' }[c.kind]), exact: true }).first().waitFor({ timeout: 10000 }).catch(() => { throw new Error(`${where}: the card did not open`); });
      if (i === 0) await p.see(t(L.place));
      if (c.kind === 'say') { await shown(c.row, true, where); await hear(c.row, where); await record(where); spoken++; }
      if (c.kind === 'recall' || c.kind === 'change') {
        await shown(c.row, false, where); await record(where); spoken++;
        if (shots && i < 4) await p.shot(`${shots}-${id}-${i + 1}a-${c.kind}`);
        await p.reach(t('Show the line'), where); await p.press(t('Show the line'));
        await p.see(formOf(c.row, who).gurmukhi); await shown(c.row, true, where); await hear(c.row, where);
      }
      if (c.kind === 'talk') {
        for (let k = 0; k < c.turns.length; k++) {
          const r = c.turns[k], at = `${where} turn ${k + 1}`;
          if (r.part === 'you say') { await p.reach(t('Show the line'), at); await record(at); await p.press(t('Show the line')); spoken++; }
          await p.see(formOf(r, who).gurmukhi); await shown(r, true, at); await hear(r, at); await p.fits(at);
          if (shots && k === 1) await p.shot(`${shots}-${id}-talk`);
          if (k < c.turns.length - 1) { await p.reach(t('Next line'), at); await p.press(t('Next line')); }
        }
      }
      await p.fits(where);
      if (shots && (i < 4 || c.kind === 'change')) await p.shot(`${shots}-${id}-${i + 1}b-${c.kind}`);
      if (c.kind === 'recall') {
        await p.reach(t('It was easy'), where);
        const m = ['easy', 'nearly', 'hard'][spoken % 3];
        if (m === 'hard') hard.push(c.row);
        await p.press(t({ easy: 'It was easy', nearly: 'Nearly: ask me tomorrow', hard: 'Hard: ask me again today' }[m]));
      } else await p.press(t(last ? 'Finish' : 'Next line'));
    }
    await p.see(t('Well done'));
    const turns = cards.reduce((n, c) => n + (c.kind === 'talk' ? c.turns.filter((r) => r.part === 'you say').length : 1), 0);
    await p.see(t('You spoke {n} times.', { n: turns }));
    const body = await p.text();
    for (const r of hard) assert(body.includes(formOf(r, who).gurmukhi), `${id}: the hard line ${r.gurmukhi} is not listed at the end`);
    await p.fits(`${id} end`);
    if (shots) await p.shot(`${shots}-${id}-end`);
    return next;
  }

  const begin = async (p, who = 'As a man') => {
    await p.go('/learn/speak');
    await p.see(p.t('Before you begin'), 20000);
    await p.fits('first open');
    await p.press(p.t(who));
    await p.btn(p.t('Start the lesson')).waitFor({ timeout: 10000 });
  };

  try {
    await check('From Learn Gurmukhi / Punjabi the row opens Speak Punjabi, and the first open asks two things', async () => {
      const p = await phone();
      await p.go('/learn');
      await p.page.getByRole('radio', { name: /^Adults/ }).first().click({ timeout: 20000 }); // Learn asks this once
      const row = p.page.getByRole('button', { name: /^Speak Punjabi/ }).first();
      await row.waitFor({ timeout: 20000 });
      await row.scrollIntoViewIfNeeded(); await p.shot('01-learn-home'); await row.click();
      await p.page.waitForURL(/\/learn\/speak$/, { timeout: 10000 });
      await p.see('Before you begin'); await p.shot('02-first-open'); await p.fits('first open');
      const sw = p.page.getByRole('switch', { name: 'I understand Punjabi but do not speak it yet' });
      await sw.click(); assert(await sw.getAttribute('aria-checked') === 'true', 'the switch does not turn on');
      await sw.click(); assert(await sw.getAttribute('aria-checked') === 'false', 'the switch does not turn off');
      await p.press('As a man');
      await p.see('Lesson 1 of 10'); await p.fits('list'); await p.shot('03-lessons');
      assert((await p.text()).includes('Every line here is a draft. A Punjabi speaker still has to check it.'), 'the draft note is missing');
      for (const l of SPEAK_LESSONS) assert(await p.page.getByRole('button', { name: new RegExp(l.title) }).count(), `no row for ${l.title}`);
      await p.close();
    });

    for (const lang of ['en', 'pa', 'hi']) {
      const who = lang === 'pa' ? 'woman' : 'man';
      await check(`All ten lessons one after the other, every button, ${lang}, as a ${who}`, async () => {
        const p = await phone({ lang });
        await begin(p, who === 'woman' ? 'As a woman' : 'As a man');
        await p.press(p.t('Start the lesson'));
        for (const [i, l] of SPEAK_LESSONS.entries()) {
          await lesson(p, l.id, { who, rec: lang === 'en' ? 3 : 1, shots: (lang === 'en' && (l.id === 'tea' || l.id === 'live')) || (lang !== 'en' && l.id === 'phone') ? lang : '' });
          if (i < 9) await p.press(p.t('Next lesson: {title}', { title: p.t(SPEAK_LESSONS[i + 1].title) }));
        }
        assert((await p.kept()).done.length === 10, 'ten lessons are not kept as done');
        await p.press(p.t('All the lessons'));
        await p.see(p.t('{done} of {total} lessons done', { done: 10, total: 10 }));
        await p.btn(p.t('Do it again')).waitFor();
        await p.fits('list at the end'); await p.shot(`${lang}-list-done`);
        for (const s of await p.said()) assert(mayVoice(s.text), `the voice was given ${s.text}`);
        assert(!p.asked.some((a) => !a.startsWith('GET ')), `something was sent: ${p.asked.filter((a) => !a.startsWith('GET ')).join(', ')}`);
        await p.close();
      });
    }

    await check('A lesson left in the middle goes on from the same card after the app is opened again', async () => {
      const p = await phone();
      await begin(p); await p.press('Start the lesson');
      await lesson(p, 'meet', { stopAt: 5 });
      assert((await p.kept()).at.meet === 5, 'the place is not kept');
      await p.go('/learn/speak'); await p.press('Continue the lesson');
      const c = lessonCards(rows, 'meet', false)[5];
      await p.see(c.row.english);
      // The lesson's own Back at the foot; the arrow in the top bar has the same name and leaves the lesson.
      const stepBack = async () => { await p.page.getByRole('button', { name: 'Back', exact: true }).last().click({ timeout: 10000 }); presses++; };
      await stepBack(); // one card back
      await p.see(lessonCards(rows, 'meet', false)[4].row.english);
      for (let i = 3; i >= 0; i--) { await stepBack(); await p.see(lessonCards(rows, 'meet', false)[i].row.english); }
      await stepBack(); // from the first card to the list
      await p.see('How you speak');
      await p.close();
    });

    await check('Hard lines come back the same day, hardest first, and an easy one goes', async () => {
      const p = await phone();
      await begin(p); await p.press('Start the lesson'); await lesson(p, 'meet');
      await p.press('All the lessons');
      const due = Object.values((await p.kept()).lines).filter((l) => l.box === 0).length;
      assert(due > 0, 'no hard line was kept');
      await p.page.getByRole('button', { name: new RegExp(`Say again: ${due}`) }).first().click();
      for (let i = 0; i < due; i++) { await p.press('Show the line'); await p.press('It was easy'); }
      await p.see('Well done'); await p.see(`You spoke ${due} times.`);
      await p.press('All the lessons'); await p.see('How you speak');
      assert(!(await p.text()).includes('Say again:'), 'lines still wait after they were easy');
      await p.go('/learn/talk?review=1'); await p.see('Nothing to say again today. Come back tomorrow.');
      await p.close();
    });

    await check('A person who understands Punjabi is asked at once', async () => {
      const p = await phone({ speak: { who: 'man', understands: true } });
      await p.go('/learn/talk?l=shop');
      await p.see('Say it in Punjabi', 20000);
      await lesson(p, 'shop', { understands: true });
      await p.close();
    });

    await check('No Punjabi voice: the page says so and how to add one, and the lesson still works', async () => {
      const p = await phone({ voice: false, speak: { who: 'man' } });
      await p.go('/learn/talk?l=way');
      await p.see('This phone has no Punjabi voice yet', 20000);
      await p.press('Read more'); await p.fits('no voice'); await p.shot('no-voice'); await p.press('Show less');
      await lesson(p, 'way');
      assert((await p.said()).length === 0, 'something was spoken');
      await p.close();
    });

    await check('The microphone refused: said in words, and the lesson goes on', async () => {
      const p = await phone({ mic: false, speak: { who: 'man' } });
      await p.go('/learn/talk?l=family'); await p.see('Hear it and say it', 20000);
      await lesson(p, 'family', { rec: 1 });
      await p.close();
    });

    await check('No server: the lines that are in the app are used', async () => {
      const p = await phone({ speak: { who: 'woman' } });
      await p.go('/learn/speak'); await p.btn('Start the lesson').waitFor({ timeout: 20000 }); // the app has been opened once, as on any phone
      p.net = false;
      await p.page.evaluate(() => localStorage.removeItem('sangat-saathi:learn:speak-lines:v1'));
      await p.go('/learn/talk?l=day'); await p.see('Hear it and say it', 45000);
      await lesson(p, 'day', { who: 'woman' });
      await p.close();
    });

    await check('An address that is no lesson opens the first one', async () => {
      const p = await phone({ speak: { who: 'man' } });
      await p.go('/learn/talk?l=nothing'); await p.see('You meet a person for the first time.', 20000);
      await p.close();
    });

    for (const [name, o] of Object.entries({ 'dark': { dark: true }, 'large text for seniors': { age: 'seniors' }, 'large text for seniors, Punjabi': { age: 'seniors', lang: 'pa' }, 'a very small phone': { width: 320, height: 568 }, 'a computer screen': { width: 1280, height: 800 }, 'a computer screen, dark, Hindi': { width: 1280, height: 800, dark: true, lang: 'hi' }, 'a phone on its side': { width: 740, height: 360 } })) {
      await check(`A whole lesson: ${name}`, async () => {
        const p = await phone({ ...o, speak: { who: 'man' } }), file = name.replace(/\W+/g, '-');
        await p.go('/learn/speak'); await p.btn(p.t('Start the lesson')).waitFor({ timeout: 20000 });
        await p.fits('list'); await p.shot(`look-${file}-list`);
        await p.go('/learn/talk?l=tea');
        await lesson(p, 'tea', { rec: 1, shots: `look-${file}` });
        await p.close();
      });
    }
  } finally {
    await browser.close(); web.close(); backend.child.kill();
    try { rmSync(data, { recursive: true, force: true }); } catch { /* the system clears it */ }
  }
  console.log(`\n${passed} passed, ${failed.length} failed${failed.length ? `: ${failed.join('; ')}` : ''}. ${cardsSeen} cards, ${presses} presses.`);
  if (failed.length) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
