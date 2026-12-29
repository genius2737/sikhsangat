#!/usr/bin/env node
// Every drop-down list can be read to its last row, in a browser (owner, 29 Dec 2026: on the Library's artists page the open list ran
// past the bottom of the window and nothing scrolled it). The list on a page that is itself a scrolling list (FlatList) and on an
// ordinary page; with the wheel, a finger and the keys; while a search is typed; in a short window and on two phones.
// And the artists page itself: the names stand on it. No internet needed.
//   npm run test:dropdown-web      (after npm run test:smoke once, for Playwright; PLAYER_SKIP_BUILD=1 reuses the build)
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..'), WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke')), WEB = join(WORK, 'web-dropdown'), API = 'http://api.test';
// The build has one page more than the app: a FlatList with the shared Dropdown in its header, the place where the fault was.
const PROBE = join(ROOT, 'routes', 'dropdown-probe.tsx');
if (!(process.env.PLAYER_SKIP_BUILD === '1' && existsSync(join(WEB, 'index.html')))) {
  const clear = () => rmSync(PROBE, { force: true });
  process.on('exit', clear);
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
  writeFileSync(PROBE, `import React, { useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { Dropdown } from '@/dropdown/Dropdown';
const many = Array.from({ length: 40 }, (_, i) => ({ value: 'v' + i, label: (i % 2 ? 'Singh ' : 'Kaur ') + (i + 1) }));
export default function Probe() {
  const [v, setV] = useState<string | null>(null);
  const box = (label: string, choices: typeof many) => <View style={{ margin: 20 }}><Dropdown label={label} placeholder={label} value={v} choices={choices} onChange={setV} searchable={choices.length > 20} /></View>;
  return <FlatList data={[1]} renderItem={() => <Text>{'chosen ' + v}</Text>} ListHeaderComponent={<>{box('Forty', many)}{box('Fifteen', many.slice(0, 15))}<View style={{ height: 260 }} />{box('Low', many)}</>} />;
}
`);
  try { mkdirSync(WEB, { recursive: true }); execFileSync(`npx expo export --platform web --output-dir "${WEB}" --clear`, { stdio: 'inherit', shell: true, cwd: ROOT, env: { ...process.env, EXPO_PUBLIC_API_URL: API } }); } finally { clear(); }
}
process.env.PLAYWRIGHT_BROWSERS_PATH ||= join(WORK, 'browsers');
const pw = createRequire(join(WORK, 'tools', 'package.json'))('playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.css': 'text/css' };
const web = createServer((req, res) => { let f = join(WEB, decodeURIComponent(req.url.split('?')[0])); if (!f.startsWith(WEB) || !existsSync(f) || statSync(f).isDirectory()) f = join(WEB, 'index.html'); res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise((ok) => web.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${web.address().port}`;
const artists = Array.from({ length: 23 }, (_, i) => ({ id: `ar${i}`, name: `${i % 2 ? 'Amrik' : 'Bakshish'} Singh ${i + 1}`, gurmukhi: '', count: i + 1, albums: 1 }));
let bad = 0;
const step = async (name, fn) => { try { await fn(); console.log('ok  :', name); } catch (e) { bad++; console.error('FAIL:', name, String(e.message).slice(0, 700)); } };

// What is on screen of the open list: is it inside the window, and is its last row in it.
const look = (page) => page.evaluate(() => {
  const l = document.querySelector('[role=listbox]'); if (!l) return null;
  const box = l.getBoundingClientRect(), rows = [...l.querySelectorAll('[role=option]')];
  const seen = rows.filter((r) => { const b = r.getBoundingClientRect(); return b.top >= box.top - 1 && b.bottom <= box.bottom + 1; }).map((r) => r.innerText.trim());
  return { top: box.top, bottom: box.bottom, high: innerHeight, seen };
});
const inside = (l) => assert.ok(l && l.top >= 0 && l.bottom <= l.high, `inside the window: ${JSON.stringify(l)}`);
for (const name of ['chromium', 'firefox']) {
  let browser;
  try { browser = await pw[name].launch(); } catch { if (name === 'chromium') throw new Error('Chromium is needed'); console.log(`skip: ${name} is not installed here`); continue; }
  for (const [w, h, touch] of [[1360, 640, false], [900, 360, false], [412, 915, true], [360, 640, true]]) {
    const at = `${name} ${w}x${h}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', hasTouch: touch, ...(name === 'chromium' ? { isMobile: touch } : {}) });
    await ctx.addInitScript(() => localStorage.setItem('sangat-saathi:onboarding:v1', JSON.stringify({ done: true, lang: 'en' })));
    await ctx.route((u) => !u.href.startsWith(origin), async (r) => {
      const u = new URL(r.request().url()), json = (j) => r.fulfill({ json: j, headers: { 'Access-Control-Allow-Origin': '*' } });
      if (u.pathname === '/api/library/artists') return json({ version: 'v', artists });
      if (u.pathname === '/api/library/headings') return json({ version: 'v', headings: [{ name: 'Nitnem and Paths', count: 195 }] });
      return r.abort();
    });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message));
    const finger = touch && name === 'chromium' ? await ctx.newCDPSession(page) : null;
    const scroll = async () => {
      const b = await page.locator('[role=listbox]').boundingBox(), x = b.x + 60;
      if (!finger) { await page.mouse.move(x, b.y + b.height - 20); for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 300); await page.waitForTimeout(40); } }
      else for (let i = 0; i < 16; i++) {
        const from = b.y + b.height - 15, to = b.y + 65, move = (type, y) => finger.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x, y }] });
        await move('touchStart', from); for (let k = 1; k <= 5; k++) await move('touchMove', from + ((to - from) * k) / 5); await move('touchEnd'); await page.waitForTimeout(40);
      }
      await page.waitForTimeout(250);
    };
    const closed = () => page.locator('[role=listbox]').waitFor({ state: 'detached' });
    await page.goto(`${origin}/dropdown-probe`); await page.getByText('chosen null').waitFor({ timeout: 40000 });
    for (const [label, count] of [['Forty', 40], ['Fifteen', 15], ['Low', 40]]) await step(`${at}: ${label}: inside the window, and scrolls to its last row, which can be chosen`, async () => {
      await page.getByRole('button', { name: `${label}: ` }).click();
      await page.waitForTimeout(200); inside(await look(page));
      await scroll();
      const l = await look(page), last = (count % 2 ? 'Kaur ' : 'Singh ') + count;
      inside(l); assert.ok(l.seen.includes(last), `${last} is in sight: ${l.seen}`);
      await page.getByRole('option', { name: last, exact: true }).click(); await page.getByText(`chosen v${count - 1}`).waitFor({ timeout: 3000 });
      await closed();
    });
    await step(`${at}: a search: its matches from the first, and to the last`, async () => {
      await page.getByRole('button', { name: /^Forty: / }).click(); await scroll();
      await page.keyboard.type('kaur'); await page.waitForTimeout(300);
      let l = await look(page); inside(l); assert.equal(l.seen[0], 'Kaur 1');
      await scroll(); l = await look(page); inside(l); assert.ok(l.seen.includes('Kaur 39'), String(l.seen));
    });
    await step(`${at}: keys: End, Home, arrows and Enter, from the search box`, async () => {
      await page.keyboard.press('End'); await page.waitForTimeout(150); assert.ok((await look(page)).seen.includes('Kaur 39'));
      await page.keyboard.press('Home'); await page.waitForTimeout(150); assert.ok((await look(page)).seen.includes('Kaur 1'));
      await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await page.getByText('chosen v2').waitFor({ timeout: 3000 });
      await closed();
    });
    await step(`${at}: keys: the list without a search box, and Escape closes it`, async () => {
      await page.getByRole('button', { name: /^Fifteen: / }).focus(); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(150);
      for (let i = 0; i < 14; i++) { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(30); }
      await page.waitForTimeout(150); assert.ok((await look(page)).seen.includes('Kaur 15'));
      await page.keyboard.press('Escape'); await closed();
    });
    await page.goto(`${origin}/library/artists?heading=Nitnem%20and%20Paths`);
    await step(`${at}: the artists stand on their page, and the box above finds one`, async () => {
      await page.getByText('Bakshish Singh 1', { exact: true }).waitFor({ timeout: 40000 });
      const names = page.getByText(/^(Amrik|Bakshish) Singh \d+$/); assert.ok(await names.count() > 5);
      assert.equal(await page.locator('[aria-haspopup=listbox]').filter({ hasText: 'Find an artist' }).count(), 0);
      await page.getByPlaceholder('Find an artist (23)').fill('singh 22'); await page.waitForTimeout(300);
      assert.deepEqual(await names.allInnerTexts(), ['Amrik Singh 22']);
      await names.first().click(); await page.waitForURL(/\/library\/artist\?/);
    });
    await step(`${at}: no page error`, async () => assert.deepEqual(errors, []));
    await ctx.close();
  }
  await browser.close();
}
web.close(); console.log(bad ? `${bad} failed` : 'All passed'); process.exit(bad ? 1 : 0);
