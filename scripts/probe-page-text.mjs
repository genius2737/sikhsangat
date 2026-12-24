// Read-only: prints the visible text of pages of a site (after skipping onboarding). node scripts/probe-page-text.mjs <origin> <path> [...]
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
const req = createRequire(join(WORK, 'tools', 'package.json'));
const pw = await import(pathToFileURL(req.resolve('playwright')).href);
const { chromium } = pw.chromium ? pw : pw.default;
const [origin, ...paths] = process.argv.slice(2);
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 420, height: 900 }, serviceWorkers: 'block' });
const page = await context.newPage();
await page.goto(origin + '/', { waitUntil: 'networkidle', timeout: 90000 });
const skip = page.getByRole('button', { name: /skip/i }).first();
if (await skip.isVisible().catch(() => false)) await skip.click();
for (const p of paths) {
  await page.goto(origin + '/' + p.replace(/^\/+/, ''), { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(2500);
  console.log('\n==', p, '\n', (await page.evaluate(() => document.body.innerText)).replace(/\n+/g, ' | ').slice(0, 1800));
}
await browser.close();
