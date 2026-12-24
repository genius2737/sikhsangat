// Read-only: opens /view?url=<link> on a site, and says which frame the screen holds and whether any new tab or
// navigation leaves the site. node scripts/probe-embed-open.mjs <origin> <link> [...]
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
const req = createRequire(join(WORK, 'tools', 'package.json'));
const pw = await import(pathToFileURL(req.resolve('playwright')).href);
const { chromium } = pw.chromium ? pw : pw.default;
const [origin, ...links] = process.argv.slice(2);
const browser = await chromium.launch({ headless: true });
for (const link of links) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const page = await context.newPage();
  const popups = [];
  context.on('page', (p) => popups.push(p.url()));
  await page.goto(origin + '/', { waitUntil: 'networkidle', timeout: 90000 });
  const skip = page.getByRole('button', { name: /skip/i }).first();
  if (await skip.isVisible().catch(() => false)) await skip.click();
  await page.goto(`${origin}/view?url=${encodeURIComponent(link)}`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(4000);
  const frames = await page.evaluate(() => [...document.querySelectorAll('iframe')].map((f) => f.src));
  const text = await page.evaluate(() => document.body.innerText.slice(0, 300).replace(/\s+/g, ' '));
  console.log('\n==', link.slice(0, 90), '\n frames:', frames, '\n new tabs:', popups.length, 'page now:', page.url().slice(0, 90), '\n text:', text);
  await context.close();
}
await browser.close();
