#!/usr/bin/env node
// Welcome tour in the web build (feat_onboarding): every button pressed, at phone width (390) and desktop width (1280).
//
//   npm run test:onboarding-web
//
// Reuses the smoke test's Playwright and Chromium (SMOKE_DIR, outside the repo; run npm run test:smoke once first). The web
// build points at http://api.test, which this script answers itself: the switch on or off, and no real server is touched.
// ONBOARD_SKIP_BUILD=1 reuses the last build.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-onboarding');
const API = 'http://api.test';
const isWin = process.platform === 'win32';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error('SMOKE_DIR must be outside the repo'); process.exit(1); }

const quote = (a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a.replace(/"/g, '\\"')}"`);
if (!(process.env.ONBOARD_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html')))) {
  console.log(`Building the web app into ${WEB}`);
  const env = { ...process.env, EXPO_PUBLIC_API_URL: API };
  const args = ['expo', 'export', '--platform', 'web', '--output-dir', WEB, '--clear'];
  if (isWin) execFileSync(['npx', ...args].map(quote).join(' '), { stdio: 'inherit', shell: true, cwd: ROOT, env });
  else execFileSync('npx', args, { stdio: 'inherit', cwd: ROOT, env });
}
const req = createRequire(join(WORK, 'tools', 'package.json'));
process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
const pw = await import(pathToFileURL(req.resolve('playwright')).href);
const { chromium } = pw.chromium ? pw : pw.default;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.svg': 'image/svg+xml' };
const server = createServer((rq, res) => {
  const p = decodeURIComponent((rq.url || '/').split('?')[0]);
  let f = join(WEB, p);
  if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = existsSync(join(WEB, p + '.html')) ? join(WEB, p + '.html') : join(WEB, 'index.html');
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;

let failed = 0, n = 0;
const check = (cond, msg) => { n++; if (cond) console.log('ok  :', msg); else { failed++; console.error('FAIL:', msg); } };
const json = (body) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });

async function open(browser, { on, width }) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 800 : 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/api\.test|net::ERR|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => {
    const u = new URL(r.request().url());
    if (u.host !== 'api.test') return r.abort();
    if (u.pathname === '/api/content') return r.fulfill(json({ version: 1, config: { feat_onboarding: on ? 'on' : 'off', feat_accounts: 'on' } }));
    if (u.pathname === '/api/onboarding') return on ? r.fulfill(json({ on: true, edits: { en: { welcome_guest: 'Carry on as a guest' }, pa: {}, hi: {} } })) : r.fulfill({ status: 404, body: '{}' });
    return r.fulfill({ status: 404, body: '{}' });
  });
  return { ctx, page, errors };
}
const btn = (page, name) => page.getByRole('button', { name, exact: false }).first();
const noSideScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const path = (page) => new URL(page.url()).pathname;
const shot = (page, name) => (process.env.ONBOARD_SHOTS ? page.screenshot({ path: join(process.env.ONBOARD_SHOTS, `${name}.png`) }) : null);
const settle = (page, ms = 700) => page.waitForTimeout(ms);

// The lines the sample is drawn on, as the browser wrapped it (job 74: the closing mark never stands alone).
const drawnLines = (page) => page.getByText('ਸੋਚੈ ਸੋਚਿ ਨ ਹੋਵਈ').evaluate((el) => {
  const node = el.firstChild, range = document.createRange(), lines = [];
  let top = -1e9;
  for (let i = 0; i < node.length; i++) {
    range.setStart(node, i); range.setEnd(node, i + 1);
    const r = range.getClientRects()[0];
    if (!r || !r.width) continue;
    if (r.top - top > r.height / 2) { lines.push(''); top = r.top; }
    // A space drawn at a break has a box at the end of the line it ends.
    lines[lines.length - 1] += node.data[i];
  }
  return lines.map((l) => l.trim()).filter(Boolean);
});
async function checkWraps(page, label) {
  const size = page.viewportSize();
  const bad = [];
  for (const width of [300, 320, 360, 375, 390, 414, 480, 600, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 }); await settle(page, 250);
    const lines = await drawnLines(page);
    for (const l of lines) {
      const words = l.split(/\s+/).filter((w) => !/^[॥।]|^[0-9੦-੯]+$/.test(w));
      if (!words.length || (lines.length > 1 && /[॥।]/.test(l) && words.length < 2)) bad.push(`${width}: ${lines.join(' / ')}`);
    }
  }
  await page.setViewportSize(size); await settle(page, 250);
  check(!bad.length, `${label}: from 300 to 1280 wide no line holds only the closing mark, a number or one short word ${bad.slice(0, 3).join(' | ')}`);
}

// The reminder switch (job 207), with a stand-in for the browser's notifications: allow, say no, and no notifications at all.
async function reminderStep(width, scheme, answer) {
  const { ctx, page, errors } = await open(browser, { on: true, width });
  await page.emulateMedia({ colorScheme: scheme });
  await page.clock.install({ time: new Date(2026, 11, 14, 3, 58, 0) });
  // The app's own dark switch, not the browser's colour scheme.
  if (scheme === 'dark') await page.addInitScript(() => { if (!localStorage.getItem('sangat-saathi:v1')) localStorage.setItem('sangat-saathi:v1', JSON.stringify({ settings: { dark: true } })); });
  await page.addInitScript((a) => {
    window.__shown = []; window.__asked = 0;
    if (a === 'unsupported') { delete window.Notification; return; }
    class N { constructor(title) { window.__shown.push(title); } }
    N.permission = localStorage.getItem('test-perm') || 'default';
    N.requestPermission = async () => { window.__asked++; N.permission = a; localStorage.setItem('test-perm', a); return a; };
    window.Notification = N;
  }, answer);
  await page.goto(origin + '/', { waitUntil: 'load' });
  await page.waitForURL(/\/onboarding/, { timeout: 20000 });
  for (let i = 0; i < 2; i++) { await btn(page, 'Next').click(); await settle(page, 300); }
  const tag = `${width} ${scheme} ${answer}`;
  const sw = page.getByRole('switch', { name: 'Amritvela and Nitnem reminder' });
  const checked = () => sw.getAttribute('aria-checked');
  const see = (text) => page.getByText(text).first().isVisible();
  check(await checked() === 'false', `${tag}: the switch starts off`);
  await sw.click(); await settle(page, 500);
  check(await page.getByRole('button', { name: /Amrit Vela reminder hour, later/ }).count() === 1 && await page.getByRole('button', { name: /Nitnem hour, later/ }).count() === 1, `${tag}: both time pickers show`);
  // The open-page note is webNote in src/calendar/remindStrings.ts (worded this way since 0d6c9a2). It stays true for
  // these daily reminders: on the web they come from the open page's own clock only (src/notifications.ts), never by push.
  check(await see('needs your permission to show notifications') && await see('cannot get reminders while this page is closed, so they show only while it is open'), `${tag}: the reason and the open-page note show`);
  check(await page.evaluate(() => window.__asked) === 0, `${tag}: the browser has not been asked yet`);
  if (answer !== 'unsupported') {
    check(await checked() === 'true', `${tag}: the switch is visibly on`);
    await shot(page, `${width}-${scheme}-${answer}-ask`);
    await btn(page, 'Continue').click(); await settle(page, 700);
    check(await page.evaluate(() => window.__asked) === 1, `${tag}: Continue asks the browser once`);
  }
  const live = () => page.locator('[aria-live="polite"]').allInnerTexts().then((a) => a.join(' '));
  if (answer === 'granted') {
    check((await live()).includes('Reminder set for 04:00, 07:00'), `${tag}: the result is read out`);
    check(await checked() === 'true', `${tag}: the switch stays on`);
    await shot(page, `${width}-${scheme}-granted-set`);
    await page.clock.runFor(3 * 60 * 1000); await settle(page, 300);
    check((await page.evaluate(() => window.__shown)).join() === 'Amrit Vela', `${tag}: the open page shows the reminder at its time, once`);
    await sw.click(); await settle(page, 700);
    check(await checked() === 'false' && !(await live()).includes('Reminder set'), `${tag}: switching off removes the result`);
    const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('sangat-saathi:reminders:v1')));
    check(!(await stored()).amrit.enabled && !(await stored()).nitnem.enabled, `${tag}: switching off is saved`);
    await sw.click(); await settle(page, 700);
    check(await page.evaluate(() => window.__asked) === 1 && (await live()).includes('Reminder set for 04:00, 07:00'), `${tag}: on again is set without asking twice`);
    await btn(page, 'Skip').click(); await page.waitForURL(/\/welcome/, { timeout: 10000 });
    await page.goto(origin + '/settings?page=reminders', { waitUntil: 'load' }); await settle(page, 1500);
    const amrit = page.getByRole('switch', { name: 'Remind me at 04:00' }), nitnem = page.getByRole('switch', { name: 'Remind me at 07:00' });
    check(await amrit.getAttribute('aria-checked') === 'true' && await nitnem.getAttribute('aria-checked') === 'true', `${tag}: Settings shows both reminders on`);
    await amrit.scrollIntoViewIfNeeded(); await shot(page, `${width}-${scheme}-settings`);
    await nitnem.click(); await settle(page, 700);
    check(!(await stored()).nitnem.enabled, `${tag}: Settings can cancel the Nitnem reminder`);
  } else {
    const said = answer === 'denied' ? 'Notifications are turned off' : answer === 'default' ? 'You did not allow notifications' : 'This browser cannot show notifications';
    check((await live()).includes(said) && !(await live()).includes('Reminder set'), `${tag}: an honest line says so`);
    check(await checked() === 'false', `${tag}: the switch does not claim to be on`);
    await shot(page, `${width}-${scheme}-${answer}`);
  }
  check(await noSideScroll(page), `${tag}: no sideways scroll`);
  check(!errors.length, `${tag}: no console errors ${errors.slice(0, 2).join(' | ')}`);
  await ctx.close();
}

// The tour and the welcome page are read in when they are opened (docs/WEB-START.md), so the first thing on them is waited for.
const soon = (l) => l.waitFor({ state: 'visible', timeout: 5000 }).then(() => true, () => false);

const browser = await chromium.launch();
try {
  for (const width of [390, 1280]) {
    for (const [scheme, answer] of [['light', 'granted'], ['dark', 'denied'], ['dark', 'granted'], ['light', 'unsupported'], ['light', 'default']]) await reminderStep(width, scheme, answer);
  }
  for (const width of [390, 1280]) {
    console.log(`\n== width ${width}, switch on ==`);
    const { ctx, page, errors } = await open(browser, { on: true, width });
    await page.goto(origin + '/', { waitUntil: 'load' });
    await page.waitForURL(/\/onboarding/, { timeout: 20000 });
    check(path(page) === '/onboarding', 'first launch goes to the tour');
    check(await soon(page.getByText('Step 1 of 9')), 'step counter shows');
    check(await btn(page, 'Skip').isVisible() && await btn(page, 'Back').count() === 0, 'Skip is there, and no Back button on the first step (screen readers find none)');
    check(await noSideScroll(page), 'language step does not scroll sideways');
    await shot(page, `${width}-1-language`);

    // Language: Punjabi changes the words straight away.
    await page.getByRole('radio', { name: 'ਪੰਜਾਬੀ' }).click(); await settle(page, 300);
    check(await page.getByText('ਆਪਣੀ ਭਾਸ਼ਾ ਚੁਣੋ').isVisible(), 'choosing Punjabi shows the Punjabi words');
    await page.getByRole('radio', { name: 'English' }).click(); await settle(page, 300);
    check(await page.getByText('Choose your language').isVisible(), 'English brings the English words back');

    await btn(page, 'Next').click(); await settle(page, 300);
    check(await page.getByText('Step 2 of 9').isVisible(), 'Next moves to text size');
    check(await page.getByText('ਸੋਚੈ ਸੋਚਿ ਨ ਹੋਵਈ ਜੇ ਸੋਚੀ ਲਖ ਵਾਰ ॥').isVisible(), 'the Gurmukhi sample line shows exactly');
    const size = async () => (await page.getByText('ਸੋਚੈ ਸੋਚਿ ਨ ਹੋਵਈ').evaluate((e) => parseFloat(getComputedStyle(e).fontSize)));
    await shot(page, `${width}-2-size`);
    await checkWraps(page, 'sample at the starting size');
    const before = await size();
    await btn(page, 'Larger').click(); await settle(page, 300);
    check(await size() > before, 'Larger makes the preview bigger');
    for (let i = 0; i < 20 && await btn(page, 'Larger').isEnabled(); i++) await btn(page, 'Larger').click();
    await checkWraps(page, 'sample at the largest size');
    for (let i = 0; i < 20 && await size() > before + 2; i++) await btn(page, 'Smaller').click();
    await btn(page, 'Smaller').click(); await btn(page, 'Smaller').click(); await settle(page, 300);
    check(await size() < before, 'Smaller makes it smaller');

    await btn(page, 'Back').click(); await settle(page, 300);
    check(await page.getByText('Step 1 of 9').isVisible(), 'Back returns to the language step');
    await btn(page, 'Next').click(); await btn(page, 'Next').click(); await settle(page, 400);
    check(await page.getByText('Step 3 of 9').isVisible(), 'reminders step');

    await page.getByRole('switch').first().click(); await settle(page, 700);
    check(await btn(page, 'Next').isVisible(), 'the reminder switch can be pressed and the step keeps working');

    for (const [i, word] of [[4, 'Nitnem'], [5, 'Listen'], [6, 'Simran'], [7, 'Pothi'], [8, 'Learn']]) {
      await btn(page, 'Next').click(); await settle(page, 300);
      if (i === 5) await shot(page, `${width}-tour-listen`);
      check(await page.getByText(`Step ${i} of 9`).isVisible() && await page.getByRole('heading', { name: word }).isVisible(), `tour card: ${word}`);
    }
    await btn(page, 'Next').click(); await settle(page, 300);
    check(await page.getByText('Cover your head when you read or listen to Gurbani.').isVisible(), 'the respect notes show');
    check(await noSideScroll(page), 'respect step does not scroll sideways');
    await shot(page, `${width}-3-respect`);
    await btn(page, 'Finish').click();
    await page.waitForURL(/\/welcome/, { timeout: 10000 });
    check(path(page) === '/welcome', 'Finish goes to Welcome');

    check(await soon(btn(page, 'Carry on as a guest')), "the dashboard's edited words show (Continue as guest)");
    check((await page.getByRole('heading').first().innerText()) === 'Waheguru Ji Ka Khalsa,\nWaheguru Ji Ki Fateh', 'the full greeting shows in two lines');
    check(await btn(page, 'Sign in with Google').count() === 0, 'no Google button while Google sign-in is not set up on the server');
    check(await page.getByText('Coming soon').count() === 0, 'no "Coming soon" note');
    check(await btn(page, 'Sign in with Apple').count() === 0, 'no Apple button off iPhone');
    check(await btn(page, 'Sign in with username').isVisible(), 'Sign in with username is there');
    check(await noSideScroll(page), 'Welcome does not scroll sideways');
    await shot(page, `${width}-4-welcome`);

    await btn(page, 'Sign in with username').click(); await page.waitForURL(/\/account/, { timeout: 10000 });
    check(path(page) === '/account', 'Sign in with username opens the account screen');
    await page.getByRole('link', { name: /back/i }).or(page.getByRole('button', { name: /back/i })).first().click(); await settle(page, 800);
    check(path(page) === '/' , `Back from the account screen reaches Home, not the tour (at ${path(page)})`);

    await page.reload({ waitUntil: 'load' }); await settle(page, 1500);
    check(path(page) === '/', `after a reload the tour is not shown again (at ${path(page)})`);

    // Repeat from Settings.
    await page.goto(origin + '/settings?page=language', { waitUntil: 'load' }); await settle(page, 1200);
    await page.getByText('Repeat the welcome tour').first().click();
    await page.waitForURL(/\/onboarding/, { timeout: 10000 });
    check(await soon(page.getByText('Step 1 of 9')), 'Repeat the welcome tour opens the tour again');
    await btn(page, 'Skip').click(); await settle(page, 1000);
    check(path(page) !== '/onboarding', 'Skip leaves the tour');
    check(errors.length === 0, `no console errors (${errors.slice(0, 2).join(' | ')})`);
    await ctx.close();
  }

  console.log('\n== guest path, fresh phone ==');
  {
    const { ctx, page, errors } = await open(browser, { on: true, width: 390 });
    await page.goto(origin + '/', { waitUntil: 'load' });
    await page.waitForURL(/\/onboarding/, { timeout: 20000 });
    await btn(page, 'Skip').click();
    await page.waitForURL(/\/welcome/, { timeout: 10000 });
    await btn(page, 'Carry on as a guest').click(); await settle(page, 1000);
    check(path(page) === '/' && await page.getByText('Nitnem').first().isVisible(), 'Skip, then Continue as guest, lands on Home with everything there');
    check(errors.length === 0, 'no console errors on the guest path');
    await ctx.close();
  }

  console.log('\n== switch off ==');
  {
    const { ctx, page, errors } = await open(browser, { on: false, width: 390 });
    await page.goto(origin + '/', { waitUntil: 'load' }); await settle(page, 2500);
    check(path(page) === '/', 'off: Home opens straight away, no tour');
    await page.goto(origin + '/settings?page=language', { waitUntil: 'load' }); await settle(page, 1200);
    check(await page.getByText('Repeat the welcome tour').count() === 0, 'off: no Repeat the welcome tour row');
    await page.goto(origin + '/onboarding', { waitUntil: 'load' }); await settle(page, 2000);
    check(path(page) === '/', 'off: the tour address sends back to Home');
    check(errors.length === 0, 'no console errors while off');
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
