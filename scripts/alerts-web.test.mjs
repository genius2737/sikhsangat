#!/usr/bin/env node
// Browser test of news alerts and the Hukamnama alert, end to end on the web build against a REAL backend (backend/server.js):
// the News page's alerts (all papers, one paper, off), the Hukamnama pages, Settings, the calendar's note, and what is said where
// alerts cannot work (blocked, an iPhone browser). A story and the day's Hukamnama really go out: the push service is played by a
// small file loaded into the server, what it was sent is opened with the browser's own key and handed to the page's real service
// worker (public/app-sw.js), and a tap opens the right screen. Headless Chromium has no push service, so only
// PushManager.subscribe is played. The dashboard: counts, the limit, the test send. Phone (390) and desktop (1280) widths.
// Nothing reaches the internet.
//   SMOKE_DIR=<folder outside the repo> npm run test:alerts-web      (SMOKE_SKIP_BUILD=1 reuses the last build in $SMOKE_DIR/web;
//   SHOT_DIR=<folder> keeps pictures)
import { execFileSync, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { openMenuOnUse } from '../backend/adminmenu.helper.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..'), need = createRequire(import.meta.url);
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke')), WEB = join(WORK, 'web'), SHOTS = process.env.SHOT_DIR || '';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error('SMOKE_DIR must be outside the repo'); process.exit(1); }
if (!(process.env.SMOKE_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html')))) {
  // page-origin: the app asks the address it was opened at, where this test serves the build and the API together.
  const env = { ...process.env, EXPO_PUBLIC_API_URL: 'page-origin' }, args = ['expo', 'export', '--platform', 'web', '--output-dir', WEB, '--clear'];
  if (process.platform === 'win32') execFileSync(`npx ${args.map((a) => (/[\s]/.test(a) ? `"${a}"` : a)).join(' ')}`, { stdio: 'inherit', shell: true, cwd: ROOT, env }); else execFileSync('npx', args, { stdio: 'inherit', cwd: ROOT, env });
}
process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
const req = createRequire(join(WORK, 'tools', 'package.json'));
try { req.resolve('playwright'); } catch { console.error('Playwright is missing: run npm run test:smoke once first.'); process.exit(1); }
const pw = await import(pathToFileURL(req.resolve('playwright')).href), { chromium } = pw.chromium ? pw : pw.default;
const { pickPort } = need('../backend/testport.js'), webstatic = need('../backend/webstatic.js'), { istDate } = need('../backend/dailyhukamnama.js');

let failures = 0, passed = 0;
const assert = (c, m) => { if (!c) throw new Error(m); };
const check = async (name, fn) => { try { await fn(); passed++; console.log(`ok  : ${name}`); } catch (e) { failures++; console.log(`FAIL: ${name}\n        ${String((e && e.stack) || e).split('\n').slice(0, 3).join('\n        ')}`); } };
const wait = async (fn, what, ms = 15000) => { const end = Date.now() + ms; for (;;) { const v = await fn(); if (v) return v; if (Date.now() > end) throw new Error('did not happen: ' + what); await new Promise((r) => setTimeout(r, 150)); } };

// ---------- the papers, the push service, the server, and the website on one address ----------
const dir = mkdtempSync(join(tmpdir(), 'ss-alerts-web-')), pushed = join(dir, 'pushed.txt'), fake = join(dir, 'fake-push.js'), PW = 'alerts-web-test-pw';
let later = 0; // how far the server's clock is ahead of ours
const setClock = (ms) => { later = ms; writeFileSync(join(dir, 'later'), String(later)); };
// To 09:00 in India of the next day the server's clock has: whenever this test runs, it runs outside the quiet hours.
const nextMorning = () => { const d = new Date(Date.now() + later + 5.5 * 3600e3); setClock(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 3, 30) - Date.now()); };
nextMorning();
const feeds = { sgpc: [], sikhpa: [] }, story = (id, title) => feeds[id].push(`<item><title>${title}</title><link>https://${id === 'sgpc' ? 'sgpc.net' : 'www.sikhpa.com'}/${crypto.createHash('sha1').update(title).digest('hex').slice(0, 10)}/</link><pubDate>${new Date(Date.now() + later - 60e3).toUTCString()}</pubDate><description>A short invented summary.</description></item>`);
story('sgpc', 'Test: a story from before'); story('sikhpa', 'Test: another story from before');
const feedServer = http.createServer((q, r) => { const id = q.url.replace(/\W/g, ''); r.writeHead(200, { 'Content-Type': 'application/rss+xml' }); r.end(`<rss><channel>${(feeds[id] || []).join('')}</channel></rss>`); });
await new Promise((r) => feedServer.listen(0, '127.0.0.1', r));
writeFileSync(join(dir, 'config.json'), JSON.stringify({ feat_news: 'on', feat_calendar: 'on' })); // the two alert switches are on by themselves
// The server's clock can be moved on: a feed is read at most every 10 minutes, an alert goes at most every hour, a Hukamnama once a day.
writeFileSync(fake, `const fs = require('fs'), real = globalThis.fetch, Real = Date, later = () => { try { return Number(fs.readFileSync(${JSON.stringify(join(dir, 'later'))}, 'utf8')) || 0; } catch { return 0; } };
globalThis.Date = class Date extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + later()); } static now() { return Real.now() + later(); } };
globalThis.fetch = async (u, o) => { u = String(u); if (u.startsWith('https://fcm.googleapis.com/')) { fs.appendFileSync(${JSON.stringify(pushed)}, u.split('/').pop() + ' ' + Buffer.from(o.body).toString('base64') + '\\n'); return new Response(null, { status: 201 }); } if (u.startsWith('http://127.0.0.1:')) return real(u, o); throw new Error('no internet in a test'); };`);
const off = ['spokesman', 'nawanzamana', 'sikhsiyasat', 'sikhcoalition', 'unitedsikhs', 'khalsavox'], at = `http://127.0.0.1:${feedServer.address().port}/`;
writeFileSync(join(dir, 'news-settings.json'), JSON.stringify({ sources: Object.fromEntries(off.map((x) => [x, false])) }));
const port = pickPort(6300, 300), api = `http://127.0.0.1:${port}`;
const backend = spawn(process.execPath, ['--require', fake, 'server.js'], { cwd: join(ROOT, 'backend'), env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW, NEWS_FIRST_POLL_MS: '600000', NEWS_FEEDS_OVERRIDE: JSON.stringify({ sgpc: at + 'sgpc', sikhpa: at + 'sikhpa' }), ALERTS_TICK_MS: '300', HUKAMNAMA_SCHEDULER: 'off', ASK_AI_KEY: '', VAPID_PRIVATE_KEY: '' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; backend.stdout.on('data', (d) => (logs += d)); backend.stderr.on('data', (d) => (logs += d));
const pages = webstatic.create(WEB);
const site = http.createServer((q, r) => {
  if (!/^\/(api|admin)\b/.test(q.url)) return pages(q, r);
  const p = http.request(api + q.url, { method: q.method, headers: q.headers }, (a) => { r.writeHead(a.statusCode, a.headers); a.pipe(r); }); p.on('error', () => { r.writeHead(502); r.end(); }); q.pipe(p);
});
await new Promise((r) => site.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${site.address().port}`;
await wait(() => fetch(api + '/api/version').then(() => true, () => false), 'the server starts', 60000);
let token = '';
const admin = async (method, path, body, again = true) => {
  const J = { 'Content-Type': 'application/json' }, r = await fetch(api + '/api/admin' + path, { method, headers: { ...J, Authorization: 'Bearer ' + token }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401 && again) { token = (await (await fetch(api + '/api/admin/login', { method: 'POST', headers: J, body: JSON.stringify({ password: PW }) })).json()).token; return admin(method, path, body, false); } // the server's clock moved on, so the sign-in ended
  if (!r.ok) throw new Error(`${path}: ${r.status} ${await r.text()}`); return r.json();
};
const readFeeds = async () => { setClock(later + 61 * 60e3); return admin('POST', '/news/fetch'); }; // an hour on: the next alert may go
await admin('POST', '/news/fetch');

// ---------- the browser's own half of Web Push ----------
const hmac = (k, d) => crypto.createHmac('sha256', k).update(d).digest();
const ua = crypto.createECDH('prime256v1'); ua.generateKeys(); const auth = crypto.randomBytes(16);
function open(body) {
  const salt = body.subarray(0, 16), len = body[20], asPub = body.subarray(21, 21 + len), ct = body.subarray(21 + len), uaPub = ua.getPublicKey();
  const prk = hmac(salt, hmac(hmac(auth, ua.computeSecret(asPub)), Buffer.concat([Buffer.from('WebPush: info\0'), uaPub, asPub, Buffer.from([1])])));
  const d = crypto.createDecipheriv('aes-128-gcm', hmac(prk, Buffer.concat([Buffer.from('Content-Encoding: aes128gcm\0'), Buffer.from([1])])).subarray(0, 16), hmac(prk, Buffer.concat([Buffer.from('Content-Encoding: nonce\0'), Buffer.from([1])])).subarray(0, 12));
  d.setAuthTag(ct.subarray(ct.length - 16)); const plain = Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]); return plain.subarray(0, plain.lastIndexOf(2)).toString();
}
const sent = (who) => (existsSync(pushed) ? readFileSync(pushed, 'utf8').trim().split('\n') : []).filter((l) => l.startsWith(who + ' ')).map((l) => open(Buffer.from(l.split(' ')[1], 'base64')));

const browser = await chromium.launch({ headless: true });
// The person's side. `state`: what the browser says about notifications before it is asked.
async function person(name, [width, height], { state = 'default', answer = 'granted', iphone = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: 'Asia/Kolkata', ...(iphone ? { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1' } : {}) });
  await ctx.route((u) => u.origin !== origin, (r) => r.abort('internetdisconnected'));
  // BaniDB's saved answer (scripts/banidb/fixtures), so the Hukamnama page has a Hukamnama to show.
  await ctx.route('https://api.banidb.com/v2/hukamnamas/**', (r) => r.fulfill({ contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: readFileSync(join(ROOT, 'scripts/banidb/fixtures/hukamnama-today.json'), 'utf8') }));
  await ctx.addInitScript(({ name, state, answer, iphone, p256dh, auth }) => {
    if (!localStorage.getItem('sangat-saathi:onboarding:v1')) localStorage.setItem('sangat-saathi:onboarding:v1', JSON.stringify({ done: true, lang: 'en', permissions: {} }));
    let now = localStorage.getItem('test:permission') || state;
    Object.defineProperty(Notification, 'permission', { get: () => now });
    Notification.requestPermission = async () => { window.__asked = (window.__asked || 0) + 1; if (now === 'default') { now = answer; localStorage.setItem('test:permission', now); } return now; };
    if (iphone) { delete window.PushManager; return; }
    let sub = null;
    const make = (key) => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/' + name, options: { applicationServerKey: key.buffer || key }, toJSON() { return { endpoint: this.endpoint, keys: { p256dh, auth } }; }, unsubscribe: async () => { sub = null; return true; } });
    PushManager.prototype.getSubscription = async () => sub;
    PushManager.prototype.subscribe = async (o) => { if (!o.userVisibleOnly || new Uint8Array(o.applicationServerKey).length !== 65) throw new Error('bad options'); return (sub = make(o.applicationServerKey)); };
  }, { name, state, answer, iphone, p256dh: ua.getPublicKey().toString('base64url'), auth: auth.toString('base64url') });
  const page = await ctx.newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  const go = (path) => page.goto(origin + path, { waitUntil: 'load' });
  const see = (text, ms = 15000) => page.getByText(text, { exact: false }).filter({ visible: true }).first().waitFor({ timeout: ms });
  const shot = async (what) => { if (SHOTS) { mkdirSync(SHOTS, { recursive: true }); await page.waitForTimeout(400); await page.screenshot({ path: join(SHOTS, `${what}-${width}.png`) }); } };
  // Hands what the push service was sent to the page's real worker, as Chromium would, and taps the notification it makes.
  // This headless Chromium lets no page show a notification, and a worker may open a window only after a real tap: what the
  // worker shows and where a tap goes are written down in place of both.
  const deliver = async (data) => {
    const cdp = await ctx.newCDPSession(page); let reg; cdp.on('ServiceWorker.workerRegistrationUpdated', (e) => { reg = e.registrations.find((r) => !r.isDeleted) || reg; }); await cdp.send('ServiceWorker.enable'); await wait(() => reg, 'the worker is there');
    // The browser may stop an idle worker between two steps; then it is asked again.
    let worker, n = null;
    for (let i = 0; i < 5 && !n; i++) {
      try {
        worker = await wait(() => ctx.serviceWorkers().filter((w) => w.url() === origin + '/app-sw.js').pop(), 'the worker runs');
        await worker.evaluate(() => { self.__shown = null; self.registration.showNotification = async (title, o) => { self.__shown = { title, ...o }; }; });
        await cdp.send('ServiceWorker.deliverPushMessage', { origin, registrationId: reg.registrationId, data });
        n = await wait(() => worker.evaluate(() => self.__shown), 'the worker makes the notification', 3000);
      } catch (e) { if (i === 4) throw e; }
    }
    const target = await worker.evaluate(async (n) => {
      let to = null, done; const keep = [self.clients.matchAll, self.clients.openWindow]; self.clients.matchAll = async () => []; self.clients.openWindow = async (u) => { to = u; };
      const e = new Event('notificationclick'); e.notification = { data: n.data, close() {} }; e.waitUntil = (p) => { done = p; }; self.dispatchEvent(e); await done; [self.clients.matchAll, self.clients.openWindow] = keep; return to;
    }, n);
    return { title: n.title, body: n.body, target };
  };
  return { ctx, page, errors, go, see, shot, deliver, name };
}
const people = async () => (await admin('GET', '/alerts'));

try {
  for (const [label, size] of [['phone', [390, 844]], ['desktop', [1280, 900]]]) {
    nextMorning(); await admin('POST', '/news/fetch');
    const me = await person('p' + label, size), { page, see, go, shot } = me;
    const row = page.getByTestId('news-alerts');
    await check(`${label}: News says alerts are off; one switch asks the browser once and turns on all papers`, async () => {
      await go('/news'); await see('Test: a story from before'); await page.getByRole('button', { name: 'Alerts and choices', exact: true }).click(); assert(/Off$/.test(await row.getAttribute('aria-label')), 'not off'); await row.click(); await see('Tell me when new stories come'); await shot('news-off');
      await page.getByRole('switch', { name: 'Tell me when new stories come' }).click(); await wait(async () => /all papers/.test(await row.getAttribute('aria-label')), 'on for all papers');
      assert((await page.evaluate(() => window.__asked)) === 1, 'asked once'); const a = await people(); assert(a.news.all === 1 && a.news.web === 1, JSON.stringify(a.news)); await shot('news-on');
    });
    await check(`${label}: one paper from the list: the state, its chip and the server follow; nothing old came`, async () => {
      await page.getByTestId('news-alert-papers').click(); await page.getByRole('option', { name: /Sikh Press Association/ }).click(); await wait(async () => /On: Sikh Press Association/.test(await row.getAttribute('aria-label')), 'one paper');
      await shot('news-one-paper'); const a = await people(); assert(a.news.all === 0 && a.news.papers.sikhpa === 1, JSON.stringify(a.news)); assert(sent(me.name).length === 0, 'an old story was sent');
      await page.getByTestId('news-alert-papers').click(); await shot('news-list'); await page.keyboard.press('Escape');
    });
    await check(`${label}: a new story of another paper is not told; one of this paper is, once, and a tap opens it on our card`, async () => {
      story('sgpc', `Test ${label}: from the other paper`); await readFeeds(); await new Promise((r) => setTimeout(r, 1200)); assert(sent(me.name).length === 0, 'told of a paper that was not chosen');
      story('sikhpa', `Test ${label}: a new hall opens`); await readFeeds(); await wait(() => sent(me.name).length === 1, 'the alert goes out'); await new Promise((r) => setTimeout(r, 1200)); assert(sent(me.name).length === 1, 'twice');
      await go('/more'); const n = await me.deliver(sent(me.name)[0]); assert(n.title === 'Sikh Press Association' && n.body === `Test ${label}: a new hall opens`, JSON.stringify(n)); assert(/\/news-item\?id=[a-f0-9]{16}$/.test(n.target), n.target);
      await page.goto(n.target, { waitUntil: 'load' }); await see(`Test ${label}: a new hall opens`); await page.getByRole('button', { name: 'Read full story' }).waitFor(); await shot('story'); await page.getByRole('button', { name: 'All headlines' }).click(); await page.waitForURL(/\/news$/);
    });
    await check(`${label}: two stories together are one alert, and a tap opens News`, async () => {
      story('sikhpa', `Test ${label}: seva day one`); story('sikhpa', `Test ${label}: seva day two`); await readFeeds(); await wait(() => sent(me.name).length === 2, 'one alert'); await new Promise((r) => setTimeout(r, 1000)); assert(sent(me.name).length === 2, 'more than one');
      const n = await me.deliver(sent(me.name)[1]); assert(n.title === 'Sikh Press Association: 2 new stories', n.title); assert(n.target === origin + '/news', n.target);
    });
    await check(`${label}: taken off again: the last paper off means off, and the server has forgotten this browser`, async () => {
      await go('/news?alerts=1'); await see('Sikh Press Association'); await wait(async () => /On: Sikh Press/.test(await row.getAttribute('aria-label')), 'the choice is kept after a reload'); /* the paper's name comes with the server's list of papers */ await page.getByRole('button', { name: 'Stop alerts from Sikh Press Association' }).click();
      await wait(async () => /Off$/.test(await row.getAttribute('aria-label')), 'off'); assert((await people()).news.people === 0, 'still at the server');
    });
    await check(`${label}: Hukamnama alert on its page and in Settings; the fixed-time reminder goes off; it comes once and opens the Hukamnama`, async () => {
      await go('/settings?page=reminders'); await see("Tell me when today's Hukamnama comes"); await page.getByRole('switch', { name: /^Remind me at 06:00/ }).first().click(); await wait(() => page.evaluate(() => JSON.parse(localStorage.getItem('sangat-saathi:reminders:v1') || '{}').hukam?.enabled), 'the fixed time is on');
      const sw = page.getByRole('switch', { name: "Tell me when today's Hukamnama comes" }); await sw.click(); await wait(async () => (await sw.getAttribute('aria-checked')) === 'true', 'on'); await wait(async () => (await page.getByRole('switch', { name: /^Remind me at 06:00/ }).first().getAttribute('aria-checked')) === 'false', 'the fixed time went off'); await shot('settings');
      await go('/hukamnama'); const h = page.getByTestId('hukam-alert'); await wait(async () => /On: once a day/.test((await h.getAttribute('aria-label')) || ''), 'the page says it is on'); await h.scrollIntoViewIfNeeded(); await shot('hukamnama');
      const before = sent(me.name).length; nextMorning(); await new Promise((r) => setTimeout(r, 1000)); assert(sent(me.name).length === before, 'told before the text was here');
      const day = istDate(new Date(Date.now() + later)); writeFileSync(join(dir, 'hukamnama', day + '.json'), JSON.stringify({ date: day, lines: [{ id: 1, gurmukhi: 'TEST LINE' }] }));
      await wait(() => sent(me.name).length === before + 1, 'the Hukamnama alert goes out'); await new Promise((r) => setTimeout(r, 1000)); assert(sent(me.name).length === before + 1, 'twice');
      const n = await me.deliver(sent(me.name).at(-1)); assert(n.title === 'Daily Hukamnama' && n.body === "Today's Hukamnama is ready to read." && n.target === origin + '/hukamnama', JSON.stringify(n));
      await go('/settings?page=reminders'); await sw.click(); await wait(async () => (await people()).hukamnama.people === 0, 'off at the server');
    });
    await check(`${label}: the calendar's note is true before notifications are allowed`, async () => {
      await page.evaluate(() => localStorage.setItem('test:permission', 'default')); await go('/calendar'); await see('once you allow notifications'); assert(!/cannot get reminders while this page is closed/.test(await page.locator('body').innerText()), 'the old sentence'); await shot('calendar');
      await page.evaluate(() => localStorage.setItem('test:permission', 'granted')); await go('/calendar'); await see('even when this page is closed, as long as');
    });
    await check(`${label}: no sideways scroll and no page errors`, async () => { await go('/news?alerts=1'); await see('Tell me when new stories come'); assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'wider than the screen'); assert(!me.errors.length, me.errors.join(' | ')); });
    await me.ctx.close();
  }
  await check('blocked notifications: no switch, and the page says why; the calendar too', async () => {
    const me = await person('blocked', [390, 844], { state: 'denied' }); await me.go('/news?alerts=1'); await me.see('Notifications are blocked for this website'); assert(!(await me.page.getByRole('switch', { name: 'Tell me when new stories come' }).count()), 'a switch that cannot work'); await me.shot('blocked');
    await me.go('/calendar'); await me.see('Notifications are blocked for this website, so reminders show here only'); await me.ctx.close();
  });
  await check('no to the browser\'s question: it says so and stays off', async () => {
    const me = await person('no', [390, 844], { answer: 'default' }); await me.go('/news?alerts=1'); await me.page.getByRole('switch', { name: 'Tell me when new stories come' }).click(); await me.see('nothing was switched on'); assert((await people()).news.people === 0); await me.ctx.close();
  });
  await check('an iPhone browser: add the app to the Home Screen first, on News, Settings and the calendar', async () => {
    const me = await person('iphone', [390, 844], { iphone: true }); await me.go('/news?alerts=1'); await me.see('On an iPhone or iPad, first add Sangat Saathi to the Home Screen'); await me.shot('iphone'); await me.go('/settings?page=reminders'); await me.see('On an iPhone or iPad, first add'); assert(!(await me.page.getByRole('switch', { name: "Tell me when today's Hukamnama comes" }).count()), 'a switch that cannot work'); await me.go('/calendar'); await me.see('On iPhone, add Sangat Saathi to the Home Screen first'); await me.ctx.close();
  });
  await check('dashboard: counts, the daily limit, the last sends, and a test that goes out through this browser\'s own address', async () => {
    const me = await person('dash', [1280, 900]), d = openMenuOnUse(me.page); await d.goto(origin + '/admin', { waitUntil: 'load' }); await d.fill('#pw', PW); await d.click('#loginBtn'); await d.waitForSelector('#mq', { timeout: 15000 });
    await d.click('#navNews'); await d.waitForSelector('#alertCard'); const text = await d.locator('#alertCard').innerText(); assert(/All papers/.test(text) && /Sikh Press Association/.test(text) && /1 of 1 sent/.test(text), text.slice(0, 400));
    await d.fill('#alDay', '3'); await d.click('#alDayForm button'); await wait(async () => (await people()).news.perDay === 3, 'the limit is saved');
    await d.locator('#alTest').scrollIntoViewIfNeeded(); await d.click('#alTest'); await wait(async () => /^Sent\./.test(await d.locator('#alTestSaid').innerText()), 'the test is sent').catch(async (e) => { throw new Error(e.message + ': ' + (await d.locator('#alTestSaid').innerText())); });
    const m = JSON.parse(sent('dash').at(-1)); assert(/^Test: /.test(m.title) && m.path === '/admin', JSON.stringify(m)); if (SHOTS) await d.locator('#alertCard').screenshot({ path: join(SHOTS, 'dash-news.png') });
    await d.click('#navHukam'); await d.waitForSelector('#alHk'); if (SHOTS) await d.locator('#alertCard').screenshot({ path: join(SHOTS, 'dash-hukam.png') }); await d.locator('#alHk').evaluate((x) => x.click()); await wait(async () => !(await people()).hukamnama.on, 'switched off'); assert(!me.errors.length, me.errors.join(' | ')); await me.ctx.close();
  });
} finally {
  await browser.close(); site.close(); feedServer.close(); backend.kill(); await new Promise((r) => { backend.on('exit', r); setTimeout(r, 3000); });
  if (failures) console.error(logs.slice(-1500)); rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
console.log(`\nalerts (web): ${passed} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
