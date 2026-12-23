#!/usr/bin/env node
// Sign in with Google in the web build (feat_social_login), at phone width (390) and desktop width (1280).
//
//   npm run test:social-web
//
// Like onboarding-web: reuses the smoke test's Playwright (SMOKE_DIR), and answers http://api.test itself. Google's page
// is answered here too, so nothing leaves this computer. Apple's button exists only in the iPhone app: not tested here.
// SOCIAL_SKIP_BUILD=1 reuses the last build; SOCIAL_SHOTS=<folder> saves pictures.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
const WEB = join(WORK, 'web-social');
const isWin = process.platform === 'win32';
if (WORK === ROOT || WORK.startsWith(ROOT + sep)) { console.error('SMOKE_DIR must be outside the repo'); process.exit(1); }

const quote = (a) => (/^[\w@./:=-]+$/.test(a) ? a : `"${a.replace(/"/g, '\\"')}"`);
if (!(process.env.SOCIAL_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html')))) {
  console.log(`Building the web app into ${WEB}`);
  const env = { ...process.env, EXPO_PUBLIC_API_URL: 'http://api.test' };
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
const json = (body) => ({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }, body: JSON.stringify(body) });
const HARMONIUM = 'sangat-saathi:harmonium:v1';
// The offer to add this phone's progress, as worded while feat_sync_saved_simran is on (its default since a162e84,
// src/content.tsx; app/account.tsx shows S.guestTitleMore then, S.guestTitle only with the switch off).
const OFFER = 'This phone already has progress, saved items or Simran counts';

async function open(browser, { on, keys, width, scheme = 'light' }) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 800 : 900 }, colorScheme: scheme });
  const sent = { signin: [], sync: 0, remove: null, google: null };
  let methods = ['google'];
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => {
    const u = new URL(r.request().url()), method = r.request().method();
    if (u.host === 'accounts.google.com') {
      sent.google = Object.fromEntries(u.searchParams);
      const back = `${u.searchParams.get('redirect_uri')}#id_token=header.claims.sig&state=${encodeURIComponent(u.searchParams.get('state'))}`;
      return r.fulfill({ status: 200, contentType: 'text/html', body: `<script>location.replace(${JSON.stringify(back)})</script>` });
    }
    if (u.host !== 'api.test') return r.abort();
    if (method === 'OPTIONS') return r.fulfill(json({}));
    const p = u.pathname.replace('/api/account', '');
    if (u.pathname === '/api/content') return r.fulfill(json({ version: 1, config: { feat_onboarding: 'on', feat_accounts: 'on', feat_social_login: on ? 'on' : 'off', onboarding_welcome: 'once' } }));
    if (p === '/social') return r.fulfill(json({ on, google: keys ? { web: 'web-client', ios: '', android: '' } : null, apple: false }));
    if (p === '/social/nonce') return r.fulfill(json({ nonce: 'one-time-number' }));
    if (p === '/social/signin') { sent.signin.push(r.request().postDataJSON()); return r.fulfill(json({ token: 'session-token', expiresAt: Date.now() + 3600000, username: 'Google account', account: 'a1' })); }
    if (p === '/sync') { sent.sync++; return r.fulfill(json({ progress: r.request().postDataJSON().progress, syncedAt: Date.now() })); }
    if (p === '/me') return r.fulfill(json({ username: 'Google account', syncedAt: 0, summary: {}, methods }));
    if (p === '' && method === 'DELETE') { sent.remove = r.request().postDataJSON(); return r.fulfill(json({ ok: true })); }
    return r.fulfill({ status: 404, body: '{}' });
  });
  // The welcome tour has been seen already.
  await ctx.addInitScript(() => localStorage.setItem('sangat-saathi:onboarding:v1', JSON.stringify({ done: true, lang: 'en', permissions: [] })));
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/api\.test|net::ERR|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('dialog', (d) => d.accept());
  return { ctx, page, errors, sent };
}
const btn = (page, name) => page.getByRole('button', { name, exact: false }).first();
const noSideScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const shot = (page, name) => (process.env.SOCIAL_SHOTS ? page.screenshot({ path: join(process.env.SOCIAL_SHOTS, `${name}.png`), fullPage: true }) : null);
const settle = (page, ms = 900) => page.waitForTimeout(ms);
async function welcome(page) {
  // The switches arrive with the content: load it once, then open Welcome.
  await page.goto(origin + '/', { waitUntil: 'load' });
  await settle(page, 2500);
  await page.goto(origin + '/welcome', { waitUntil: 'load' });
  await page.getByText('Continue as guest').waitFor({ timeout: 20000 });
  await settle(page, 1500);
}

const browser = await chromium.launch();
try {
  for (const width of [390, 1280]) {
    console.log(`\n== width ${width} ==`);
    for (const [on, keys, what] of [[false, true, 'switch off'], [true, false, 'no keys']]) {
      const { ctx, page, errors } = await open(browser, { on, keys, width });
      await welcome(page);
      check(await btn(page, 'Sign in with Google').count() === 0 && await page.getByText('Coming soon').count() === 0, `${what}: no Google button and no "Coming soon" on Welcome`);
      await page.goto(origin + '/account'); await page.getByText('I already have an account').waitFor(); await settle(page);
      check(await btn(page, 'Continue with Google').count() === 0, `${what}: no Google button on the account screen`);
      check(errors.length === 0, `${what}: no console errors ${errors.join(' | ')}`);
      await ctx.close();
    }

    const { ctx, page, errors, sent } = await open(browser, { on: true, keys: true, width, scheme: width < 600 ? 'dark' : 'light' });
    await page.goto(origin + '/', { waitUntil: 'load' });
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ v: 1, passed: ['H1'], reached: 2 })), HARMONIUM);
    await welcome(page);
    const google = btn(page, 'Sign in with Google');
    check(await google.isEnabled(), 'with keys and the switch on, Sign in with Google works');
    check(await noSideScroll(page), 'Welcome does not scroll sideways');
    await shot(page, `${width}-1-welcome`);
    await google.click();
    await page.waitForURL(/\/account/, { timeout: 15000 });
    await page.getByText(OFFER).waitFor({ timeout: 15000 });
    check(sent.google.client_id === 'web-client' && sent.google.scope === 'openid' && sent.google.nonce === 'one-time-number' && sent.google.redirect_uri === `${origin}/account`, 'Google is asked for the id only, with the one-time number and our address');
    check(sent.signin.length === 1 && sent.signin[0].idToken === 'header.claims.sig' && sent.signin[0].nonce === 'one-time-number', 'the token goes to the server to be checked');
    check(await page.getByText('Signed in with Google').isVisible(), 'the account screen shows the sign-in method');
    await settle(page);
    check(sent.sync === 0, 'nothing is sent before the person agrees');
    check(await noSideScroll(page), 'account screen does not scroll sideways');
    await shot(page, `${width}-2-offer`);
    await page.reload(); await page.getByText(OFFER).waitFor({ timeout: 15000 });
    await settle(page);
    check(sent.sync === 0, 'after a reload it still waits');
    await btn(page, 'Add this phone').click(); await settle(page);
    check(sent.sync >= 1 && await page.getByText(OFFER).count() === 0, 'Add this phone\'s progress joins it to the account');
    check((await page.evaluate((k) => localStorage.getItem(k), HARMONIUM)).includes('H1'), 'the progress is still on the phone');
    await shot(page, `${width}-3-signed-in`);
    await page.getByText('Delete my account').first().click(); await settle(page, 1500);
    check(await page.getByText('Sign in with Google once more').isVisible() && await page.getByRole('textbox').count() === 0, 'deleting asks for Google again, not a password');
    await shot(page, `${width}-4-delete`);
    await btn(page, 'Continue with Google').click(); await settle(page, 2500);
    check(sent.remove?.provider === 'google' && !!sent.remove.idToken, 'delete is sent with a fresh Google token');
    check(await page.getByText('I already have an account').isVisible(), 'and the phone is signed out');
    check((await page.evaluate((k) => localStorage.getItem(k), HARMONIUM)).includes('H1'), 'progress on the phone is not touched');
    check(await btn(page, 'Continue with Google').isVisible(), 'the account screen offers Google');
    await shot(page, `${width}-5-signed-out`);
    check(errors.length === 0, `no console errors ${errors.join(' | ')}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`\n${n - failed} of ${n} checks passed`);
process.exit(failed ? 1 : 0);
