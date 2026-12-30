// The real app in a real browser on this computer, with the real server on a private copy of test data. Outside sites are a
// local stand-in (standin.mjs). Use: const k = await kit({ repo, web }); const p = await k.page({ lang:'pa', w:390, h:844, dark:false, big:false, tour:true }); await p.go('/gurdwaras'); await p.shot('name'); await k.stop();
import { createServer } from 'node:http'; import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/kit/smoke/tools/package.json')('playwright');
const API = 'http://api.test', T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
const freePort = () => new Promise((ok) => { const s = createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });
export const PW = 'private-test-owner-words';
export async function kit({ repo = '/home/user/sikhsangat', web = '/home/user/kit/web', data = '/home/user/kit/data', shots = '/home/user/kit/shots', flags = {} } = {}) {
  fs.mkdirSync(shots, { recursive: true });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-')); fs.cpSync(data, dir, { recursive: true });
  if (Object.keys(flags).length) { const f = dir + '/config.json'; fs.writeFileSync(f, JSON.stringify({ ...JSON.parse(fs.readFileSync(f)), ...flags })); }
  const port = await freePort(); let log = '';
  const kid = spawn(process.execPath, ['--require', '/home/user/kit/driver/block.cjs', repo + '/backend/server.js'], { cwd: repo + '/backend', env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW, STANDIN_PORT: '8442', HUKAMNAMA_SCHEDULER: 'off', RADIO_CHECK: 'off', LIBRARY_CHECK: 'off', GURDWARA_WARM: 'off', REMIND_PUSH_NO_TICK: '1', ALERTS_NO_TICK: '1', NEWS_FIRST_POLL_MS: '86400000', TRUST_PROXY: '1', HTTPS_PROXY: '', HTTP_PROXY: '', https_proxy: '', http_proxy: '', NODE_USE_ENV_PROXY: '' }, stdio: ['ignore', 'pipe', 'pipe'] });
  kid.stdout.on('data', (d) => { log += d; }); kid.stderr.on('data', (d) => { log += d; }); process.on('exit', () => { try { kid.kill('SIGKILL'); } catch {} });
  const backend = `http://127.0.0.1:${port}`;
  for (let i = 0; ; i++) { try { if ((await fetch(backend + '/api/content')).ok) break; } catch {} if (i > 200) throw new Error('server did not start\n' + log.slice(-2000)); await new Promise((r) => setTimeout(r, 200)); }
  const srv = createServer((q, r) => { const p = decodeURIComponent((q.url || '/').split('?')[0]); let f = path.join(web, p); if (!f.startsWith(web) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { if (path.extname(p)) { r.writeHead(404); return r.end(); } f = path.join(web, 'index.html'); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const origin = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch({});
  // Private replies of the API keep the visitor apart, so the server's own per-visitor limits do not stop a long run.
  let visitor = 1;
  async function context({ lang = 'en', w = 390, h = 844, dark = false, tour = true, location = null, storage = {}, offline = false } = {}) {
    // The app follows its own setting, not the phone's: dark is that setting.
    if (dark) { const K = 'sangat-saathi:v1', old = typeof storage[K] === 'string' ? JSON.parse(storage[K]) : storage[K]; storage = { ...storage, [K]: { version: 2, ...old, settings: { ...old?.settings, dark: true } } }; }
    const ip = `10.1.${Math.floor(visitor / 250)}.${(visitor++ % 250) + 1}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 700 ? 1.5 : 1, hasTouch: w < 900, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light', timezoneId: 'Asia/Kolkata', locale: lang === 'pa' ? 'pa-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN', ...(location ? { geolocation: location, permissions: ['geolocation'] } : {}) });
    await ctx.addInitScript(({ tour, lang, storage }) => {
      if (tour && !localStorage.getItem('sangat-saathi:onboarding:v1')) localStorage.setItem('sangat-saathi:onboarding:v1', JSON.stringify({ done: true, lang, permissions: ['notifications', 'location', 'microphone'] }));
      if (!sessionStorage.getItem('__kit')) { sessionStorage.setItem('__kit', '1'); for (const [k, v] of Object.entries(storage)) if (localStorage.getItem(k) === null) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }
      if (!sessionStorage.getItem('__open')) { window.__opened = []; window.open = (u) => { window.__opened.push(String(u)); return null; }; }
    }, { tour, lang, storage });
    await ctx.route((u) => u.href.startsWith(API), async (r) => {
      if (offline) return r.abort('internetdisconnected');
      const q = r.request(), m = q.method(), h2 = { ...q.headers(), 'x-forwarded-for': ip }; delete h2.host; delete h2['content-length'];
      try { const res = await fetch(backend + q.url().slice(API.length), { method: m, headers: h2, body: m === 'GET' || m === 'HEAD' ? undefined : q.postDataBuffer(), redirect: 'manual' });
        const out = Object.fromEntries(res.headers); delete out['content-encoding']; delete out['content-length']; delete out['transfer-encoding'];
        return r.fulfill({ status: res.status, body: Buffer.from(await res.arrayBuffer()), headers: { ...out, 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }); } catch { return r.abort().catch(() => {}); }
    });
    if (offline) await ctx.route((u) => !u.href.startsWith(origin), (r) => r.abort('internetdisconnected'));
    return ctx;
  }
  async function page(o = {}) {
    const ctx = await context(o), p = await ctx.newPage(); p.errors = [];
    p.on('pageerror', (e) => p.errors.push('page error: ' + e.message.slice(0, 200))); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) p.errors.push('console: ' + m.text().slice(0, 200)); });
    p.go = async (r, wait = 900) => { await p.goto(origin + r, { waitUntil: 'load', timeout: 45000 }); await p.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(wait); const b = p.getByRole('button', { name: /^(I understand|ਮੈਂ ਸਮਝ ਗਿਆ|मैं समझ गया|ਸਮਝ ਗਿਆ|समझ गया|ਮੈਂ ਸਮਝ|मैं समझ)/ }).first(); if (o.respect !== false && await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await p.waitForTimeout(300); } };
    p.shot = async (n, full = false) => { const f = `${shots}/${n}.png`; if (!full) { await p.screenshot({ path: f }); return f; } // the whole length of the page's own scroller
      const vp = p.viewportSize(), need = await p.evaluate(() => { let m = document.documentElement.scrollHeight; for (const e of document.querySelectorAll('div')) { const s = getComputedStyle(e); if (/auto|scroll/.test(s.overflowY) && e.clientWidth > innerWidth * 0.6) m = Math.max(m, e.scrollHeight + innerHeight - e.clientHeight); } return m; });
      await p.setViewportSize({ width: vp.width, height: Math.min(Math.max(need, vp.height), typeof full === 'number' ? full : 4000) }); await p.waitForTimeout(500); await p.screenshot({ path: f }); await p.setViewportSize(vp); return f; };
    p.text = async () => (await p.evaluate(() => document.body.innerText)).replace(/\n{2,}/g, '\n');
    p.controls = () => p.evaluate(() => [...document.querySelectorAll('[role=button],[role=link],[role=tab],[role=switch],[role=checkbox],[role=radio],[role=menuitem],a[href],button,input,textarea,summary')].flatMap((e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(e).visibility === 'hidden') return []; return [`${e.getAttribute('role') || e.tagName.toLowerCase()} "${(e.getAttribute('aria-label') || e.innerText || e.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 90)}" ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`]; }));
    p.press = async (name, o2 = {}) => { const l = p.getByRole('button', { name }).or(p.getByRole('link', { name })).or(p.getByRole('tab', { name })).or(p.getByRole('switch', { name })).or(p.getByRole('radio', { name })).or(p.getByRole('checkbox', { name })).first(); await l.click({ timeout: 6000, ...o2 }); await p.waitForTimeout(700); };
    p.path = () => p.url().replace(origin, '');
    return p;
  }
  return { page, context, browser, backend, origin, dir, log: () => log, stop: async () => { await browser.close().catch(() => {}); srv.close(); kid.kill('SIGKILL'); fs.rmSync(dir, { recursive: true, force: true }); } };
}
