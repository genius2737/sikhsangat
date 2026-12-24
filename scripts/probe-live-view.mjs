// Read-only reproduction on the live website: opens /view?url=<SikhNet Play page> in headless Chromium and logs what
// the page asks the server, the answers, console errors and what the screen shows. Nothing is clicked except Try again.
//   node scripts/probe-live-view.mjs <site origin> <sikhnet url> [...]
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
const req = createRequire(join(WORK, 'tools', 'package.json'));
const pw = await import(pathToFileURL(req.resolve('playwright')).href);
const { chromium } = pw.chromium ? pw : pw.default;

const [origin, ...pages] = process.argv.slice(2);
const browser = await chromium.launch({ headless: true });
for (const p of pages) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const page = await context.newPage();
  const log = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') log.push(`console.${m.type()}: ${m.text().slice(0, 300)}`); });
  page.on('pageerror', (e) => log.push(`pageerror: ${String(e.message).slice(0, 300)}`));
  page.on('requestfailed', (r) => { if (/page-audio|play\.sikhnet/.test(r.url())) log.push(`requestfailed: ${r.url().slice(0, 140)} ${r.failure()?.errorText}`); });
  page.on('response', async (r) => {
    if (/page-audio/.test(r.url())) {
      let b = ''; try { b = (await r.text()).slice(0, 200); } catch { b = '(no body)'; }
      log.push(`response: ${r.status()} ${r.url().slice(0, 160)} :: ${b}`);
    }
  });
  page.on('request', (r) => { if (/page-audio/.test(r.url())) log.push(`request: ${r.url().slice(0, 200)}`); });
  const target = `${origin}/view?url=${encodeURIComponent(p)}`;
  console.log('\n== ' + target);
  // A first visit shows onboarding; skip it as a person would, then open the page.
  await page.goto(origin + '/', { waitUntil: 'networkidle', timeout: 90000 });
  const skip = page.getByRole('button', { name: /skip/i }).first();
  if (await skip.isVisible().catch(() => false)) await skip.click();
  await page.goto(target, { waitUntil: 'networkidle', timeout: 90000 });
  try { await page.getByText(/could not be read just now|Recordings ·|Play all|no recordings/).first().waitFor({ timeout: 60000 }); } catch { log.push('screen: nothing settled in 60 s'); }
  const shown = await page.evaluate(() => document.body.innerText.slice(0, 500).replace(/\s+/g, ' '));
  console.log(log.join('\n'));
  console.log('screen:', shown);
  await context.close();
}
await browser.close();
