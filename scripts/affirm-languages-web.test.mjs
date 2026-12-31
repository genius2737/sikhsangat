// The ready affirmation lines in the web build, in English, Punjabi and Hindi, on a phone (360) and a computer (1280): shown and
// spoken in the language of the page, said plainly when there is no such voice, and a line the person wrote is never changed.
// Backend and voices answered by this script. Run: npm run test:affirm-languages-web   (WEB_DIR=... uses a build that is there;
// SHOTS=... saves pictures)
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { WORDS } from '../src/affirmations/words.ts';
import { V } from '../src/affirmations/bgvoiceText.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = process.env.WEB_DIR || join(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'), 'web-player');
const API = 'http://api.test';
if (!process.env.WEB_DIR) execFileSync(`npx expo export --platform web --output-dir "${WEB}" --clear`, { stdio: 'inherit', shell: true, cwd: ROOT, env: { ...process.env, EXPO_PUBLIC_API_URL: API } });
const { chromium } = createRequire(import.meta.url)('playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.svg': 'image/svg+xml' };
const server = createServer((q, res) => {
  let f = join(WEB, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = join(WEB, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`, browser = await chromium.launch();
const calm = WORDS.filter((w) => w.theme === 'calm'), SCRIPT = { en: /^[\x20-\x7e]+$/, pa: /[\u0A05-\u0A71]/, hi: /[\u0904-\u0939]/ };
const OWNER = [{ id: 'a1', text: 'A new day for me', pa: 'ਮੇਰੇ ਲਈ ਨਵਾਂ ਦਿਨ', hi: 'मेरे लिए नया दिन', category: 'calm' }];
let failures = 0;

async function open(name, { lang, width, voices = ['en', 'pa', 'hi'], affirm = {}, more = {} }, fn) {
  const context = await browser.newContext({ viewport: { width, height: width > 600 ? 800 : 740 }, serviceWorkers: 'block' });
  await context.addInitScript(({ lang, voices, affirm, more }) => {
    const put = (k, v) => { if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(v)); };
    put('sangat-saathi:onboarding:v1', { done: true, lang, permissions: ['notifications', 'location', 'microphone'] });
    put('sangat-saathi:affirmations:v1', { prefs: { noteSeen: true, voice: 'phone', speed: 'quick' }, ...affirm });
    for (const [k, v] of Object.entries(more)) put(k, v);
    window.__said = [];
    const all = voices.map((l) => ({ voiceURI: `${l}-IN-test`, name: `${l} test`, lang: `${l}-IN`, default: l === 'en', localService: true }));
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speaking: false, pending: false, paused: false, onvoiceschanged: null, getVoices: () => all,
      speak: (m) => { window.__said.push({ text: m.text, voice: m.voice ? m.voice.voiceURI : '', lang: m.lang || '' }); setTimeout(() => m.onend && m.onend({}), 300); }, cancel() {}, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {} } });
  }, { lang, voices, affirm, more });
  await context.route('**/*', (r) => {
    const u = r.request().url();
    if (u.startsWith(origin)) return r.continue();
    if (u.startsWith(API + '/api/content')) return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ version: 1, config: { feat_onboarding: 'off', feat_affirm_everywhere: 'on' }, affirm_lines: OWNER }) });
    return r.abort();
  });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const text = () => page.evaluate(() => document.body.innerText);
  const shot = (n) => (process.env.SHOTS ? page.screenshot({ path: join(process.env.SHOTS, `${n}-${lang}-${width}.png`), fullPage: false }) : null);
  try {
    await fn({ page, text, shot, said: () => page.evaluate(() => window.__said) });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'no sideways scroll');
    assert.deepEqual(errors, []); console.log(`ok  : ${lang} ${width}px: ${name}`);
  } catch (e) { failures++; console.log(`FAIL: ${lang} ${width}px: ${name}\n        ${e.message.split('\n').slice(0, 6).join('\n        ')}`); if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, `FAIL-${name.slice(0, 12)}-${lang}-${width}.png`) }).catch(() => {}); }
  await context.close();
}
const press = (page, label) => page.getByRole('button', { name: label, exact: true }).first().click();

const jobs = [];
for (const width of [360, 1280]) for (const lang of ['en', 'pa', 'hi']) {
  const o = { lang, width }, none = lang === 'en' ? '' : V.noVoice.browser[lang][lang];
  jobs.push(() => open('the player shows and reads every line in the page\'s language', o, async ({ page, text, said, shot }) => {
    await page.goto(origin + '/affirmations/play?start=1');
    await page.waitForFunction(() => window.__said.length >= 2, null, { timeout: 25000 });
    const got = await said(), all = await text();
    for (const w of calm) assert.ok(all.includes(w[lang]), 'on the page: ' + w[lang]);
    for (const s of got) { assert.ok(calm.some((w) => w[lang] === s.text), 'said: ' + s.text); if (lang !== 'en') assert.equal(s.voice, `${lang}-IN-test`); }
    assert.equal(await page.getByTestId('no-voice').count(), 0);
    await shot('play');
  }));
  if (lang !== 'en') jobs.push(() => open('with no such voice the page says so, shows the lines and reads none', { ...o, voices: ['en'] }, async ({ page, text, said, shot }) => {
    await page.goto(origin + '/affirmations/play?start=1');
    await page.getByTestId('no-voice').waitFor({ timeout: 20000 });
    await page.waitForTimeout(6000);
    assert.ok((await text()).includes(none)); assert.ok((await text()).includes(calm[0][lang])); assert.deepEqual(await said(), []);
    await shot('novoice');
    for (const p of ['settings', 'voice']) { await page.goto(origin + '/affirmations/' + p); await page.waitForTimeout(6000); await shot('novoice-' + p); if (p === 'settings') assert.ok((await text()).includes(none), 'said in the settings too'); }
  }));
  jobs.push(() => open('a line the person wrote stays, the others follow the page; restore brings the page\'s words', { ...o, affirm: { lists: [{ id: 'r-calm', name: 'Calm', base: 'calm', lang: 'en', at: 1, items: [{ id: calm[0].id, text: 'My very own words' }, { id: calm[1].id, text: calm[1].en }] }] } }, async ({ page, text, shot }) => {
    await page.goto(origin + '/affirmations/list?theme=calm');
    await page.getByText('My very own words').first().waitFor({ timeout: 20000 });
    assert.ok((await text()).includes(calm[1][lang])); assert.ok(!(await text()).includes(calm[0][lang]));
    await shot('list');
    await page.goto(origin + '/affirmations/play');
    await page.getByText('My very own words').first().waitFor({ timeout: 20000 });
    assert.ok((await text()).includes(calm[1][lang]));
  }));
  jobs.push(() => open('the words over other pages are in the page\'s language', { ...o, more: { 'sangat-saathi:affirm-everywhere:v1': { on: true, noticeAccepted: true, speed: 'quick' } } }, async ({ page }) => {
    await page.goto(origin + '/more');
    await page.getByText(OWNER[0][lang === 'en' ? 'text' : lang], { exact: true }).first().waitFor({ state: 'attached', timeout: 25000 });
  }));
  jobs.push(() => open('the pages of the themes, the lists and the background voice open in the language', o, async ({ page, text, shot }) => {
    for (const p of ['', '/lists', '/voice', '/settings']) {
      await page.goto(origin + '/affirmations' + p); await page.waitForTimeout(1800);
      assert.match(await text(), SCRIPT[lang === 'en' ? 'en' : lang] === SCRIPT.en ? /[A-Za-z]/ : SCRIPT[lang]); await shot('page' + p.replace('/', '-'));
    }
  }));
}
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await jobs.shift()(); }));
await browser.close(); server.close();
console.log(failures ? `${failures} affirm-languages web checks failed` : 'affirm-languages-web: all passed');
process.exit(failures ? 1 : 0);
