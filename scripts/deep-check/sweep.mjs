// Presses every control on every page of the real app, one by one, each from a freshly opened page, then the controls that a
// press brought out (sheets, menus, dialogs, tabs), up to three presses deep. One JSON line per page in OUT.
//   node sweep.mjs --out=f.jsonl [--jobs=4] [--part=3] [--only=/a,/b*] [--skip=/x] [--kind=press] [--shard=0/8] [--lang=en] [--w=390] [--dark=1]
import fs from 'node:fs'; import { kit } from './kit.mjs'; import { routes, args } from './routes.mjs';
const A = args();
const OUT = A.out, repo = A.repo || '/home/user/sikhsangat', W = +(A.w || 390), H = W < 700 ? 844 : 900, MAXD = +(A.depth || 3), CAP = +(A.cap || 1e9), DEEPCAP = +(A.deepcap || 12);
const listed = routes(A);
const done = new Set(fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).route) : []);
const jobs = listed.map((r) => r.route).filter((r) => !done.has(r)); const partOf = Object.fromEntries(listed.map((r) => [r.route, r.part]));
function instrument() {
  window.__acts = []; const note = (w) => window.__acts.push(w);
  window.open = (u) => { note('window.open ' + u); return null; }; window.print = () => note('print');
  const wrap = (o, n, res) => { if (o && n in o) try { const f = o[n]; Object.defineProperty(o, n, { configurable: true, value: function (...a) { note(n); return res ? res(...a) : f.apply(this, a); } }); } catch {} };
  wrap(navigator, 'share', () => Promise.resolve()); wrap(navigator, 'vibrate', () => true); if (navigator.clipboard) { wrap(navigator.clipboard, 'writeText', () => Promise.resolve()); wrap(navigator.clipboard, 'write', () => Promise.resolve()); }
  wrap(HTMLMediaElement.prototype, 'play'); wrap(HTMLMediaElement.prototype, 'pause'); wrap(window.speechSynthesis, 'speak', () => {}); wrap(window.speechSynthesis, 'cancel', () => {});
  if (window.Notification) wrap(window.Notification, 'requestPermission', () => Promise.resolve('denied')); wrap(navigator.geolocation, 'getCurrentPosition');
  for (const C of [window.OscillatorNode, window.AudioBufferSourceNode]) if (C) { const s = C.prototype.start; C.prototype.start = function (...a) { note('sound'); return s.apply(this, a); }; }
}
const snapshot = () => { const sc = [...document.querySelectorAll('*')].filter((e) => e.scrollTop || e.scrollLeft).map((e) => `${Math.round(e.scrollTop)},${Math.round(e.scrollLeft)}`).join(';'); const v = [...document.querySelectorAll('input,textarea,select')].map((e) => `${e.value}:${e.checked}`).join('|'); const f = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) ? document.activeElement.outerHTML.slice(0, 80) : ''; return JSON.stringify([location.href, document.body.innerHTML.replace(/ (tabindex|data-sweep)="[^"]*"/g, ''), v, f, sc, { ...localStorage }, window.__acts.length]); };
const collect = () => {
  const SEL = '[role=button],[role=link],[role=tab],[role=switch],[role=checkbox],[role=radio],[role=menuitem],[role=option],[role=slider],a[href],button,input[type=checkbox],input[type=radio],input[type=button],input[type=submit],summary,[tabindex="0"]';
  const n = {}; return [...document.querySelectorAll(SEL)].flatMap((e, i) => {
    if (/^(TEXTAREA|SELECT)$/.test(e.tagName) || (e.tagName === 'INPUT' && !/checkbox|radio|button|submit/.test(e.type))) return [];
    const box = e.tagName === 'INPUT' ? e.parentElement : e, r = box.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(box).visibility === 'hidden' || e.closest('[aria-hidden="true"]')) return [];
    if (!e.getAttribute('role') && e.tagName === 'DIV' && e.querySelector(SEL)) return []; e.setAttribute('data-sweep', String(i));
    const role = e.getAttribute('role') || e.tagName.toLowerCase(), named = !!(e.getAttribute('aria-label') || e.innerText || e.title || '').trim(), label = (e.getAttribute('aria-label') || e.innerText || e.title || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 110);
    const off = e.disabled || e.getAttribute('aria-disabled') === 'true' || !!e.closest('[aria-disabled="true"]'), chosen = ['aria-selected', 'aria-pressed', 'aria-checked', 'aria-current'].some((a) => /true|page/.test(e.getAttribute(a) || ''));
    let why = ''; if (off) for (let a = e.parentElement, k = 0; a && k < 3 && !why; a = a.parentElement, k++) { const t = (a.innerText || '').replace(/\s+/g, ' ').trim(); if (t.length > label.length + 8) why = t.slice(0, 220); }
    const key = role + '|' + label, nth = (n[key] = (n[key] ?? -1) + 1); return [{ i, role, label, named, off, chosen, why, nth, w: Math.round(r.width), h: Math.round(r.height), y: Math.round(r.y), kind: `${role}|${Math.round(r.height / 12)}|${Math.round(r.width / 8)}|${Math.round(r.x / 8)}` }]; }); };
const words = () => document.body.innerText.replace(/[ \t]+/g, ' ');
const k = await kit({ repo, web: A.web || '/home/user/kit/web', data: A.data || '/home/user/kit/data' });
async function sweep(route) {
  const t0 = Date.now(), R = { part: partOf[route], route, w: W, dark: A.dark === '1', lang: A.lang || 'en', controls: 0, pressed: 0, rows: [], capped: 0, open: null };
  const ctx = await k.context({ lang: A.lang || 'en', w: W, h: H, dark: A.dark === '1', tour: !/^\/(onboarding|welcome)/.test(route), location: { latitude: 31.62, longitude: 74.877 } });
  await ctx.addInitScript(instrument); await ctx.addInitScript(() => { if (!window.name.includes('kept')) { const o = localStorage.getItem('sangat-saathi:onboarding:v1'); localStorage.clear(); if (o) localStorage.setItem('sangat-saathi:onboarding:v1', o); window.name = 'kept'; } });
  const page = await ctx.newPage(); let sent = 0, extra = [], errs = [];
  page.on('request', (q) => { if (!/\.(js|ttf|png|ico)(\?|$)/.test(q.url())) sent++; }); page.on('pageerror', (e) => errs.push(e.message.slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push('console: ' + m.text().slice(0, 200)); });
  page.on('dialog', (d) => { extra.push('dialog: ' + d.message().slice(0, 160)); d.accept().catch(() => {}); }); page.on('filechooser', () => extra.push('file chooser')); page.on('download', (d) => extra.push('download ' + d.suggestedFilename())); page.on('popup', (x) => { extra.push('popup'); x.close().catch(() => {}); });
  const settle = async (ms = 2500) => { let a = -1, same = 0; for (const end = Date.now() + ms; Date.now() < end;) { const b = await page.evaluate(() => document.body.innerHTML.length).catch(() => -2); same = b === a ? same + 1 : 0; if (same >= 2) return; a = b; await page.waitForTimeout(130); } };
  const open = async () => {
    await page.evaluate(() => { window.name = ''; }).catch(() => {}); await page.goto(k.origin + route.split('#')[0], { waitUntil: 'load', timeout: 45000 }); await page.waitForTimeout(250); await settle(4000);
    for (let n = 1; n < Number(route.split('#step')[1] || 1); n++) { await page.getByRole('button', { name: 'Next', exact: true }).first().click({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(250); }
    if (route.endsWith('#upright')) await page.getByRole('button', { name: 'Play upright anyway' }).click({ timeout: 4000 }).catch(() => {});
    const b = page.getByRole('button', { name: /^(I understand|ਮੈਂ ਸਮਝ|मैं समझ|ਸਮਝ|समझ)/ }).first(); if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await settle(1200); }
  };
  const find = async (c) => { const all = await page.evaluate(collect); return all.find((x) => x.role === c.role && x.label === c.label && x.nth === c.nth) || null; };
  const click = async (c) => { const el = page.locator(`[data-sweep="${c.i}"]`).first(); await el.scrollIntoViewIfNeeded({ timeout: 1500 }).catch(() => {}); await el.click({ timeout: 2200, force: /switch|checkbox|radio|slider/.test(c.role) }); };
  const seen = new Set(), kinds = {}, queue = [];
  const add = (list, path, depth) => { for (const c of list) { const key = c.role + '|' + (depth ? c.label.replace(/\d+/g, '#') : c.label) + '|' + (depth ? 0 : c.nth); if (seen.has(key)) continue; seen.add(key); R.controls++; const kk = path.map((x) => x.label).join('>') + c.kind; kinds[kk] = (kinds[kk] || 0) + 1; if (kinds[kk] > (depth ? DEEPCAP : CAP)) { R.capped++; continue; } queue.push({ c, path, depth }); } };
  await open(); R.open = { text: (await page.evaluate(words)).slice(0, 1500), errs: errs.splice(0) }; add(await page.evaluate(collect), [], 0);
  let fresh = true;
  while (queue.length) {
    const { c, path, depth } = queue.shift(), row = { from: path.map((x) => x.label), role: c.role, label: c.label, w: c.w, h: c.h, named: c.named }; R.rows.push(row);
    if (c.off) { row.result = 'switched off'; row.why = c.why; continue; }
    try {
      if (!fresh || path.length) { await open(); for (const s of path) { const f = await find(s); if (!f) throw new Error('step gone: ' + s.label); await click(f); await page.waitForTimeout(200); await settle(1500); } }
      fresh = false; const now = await find(c); if (!now) { row.result = 'gone'; continue; }
      const el = page.locator(`[data-sweep="${now.i}"]`).first(); await el.scrollIntoViewIfNeeded({ timeout: 1500 }).catch(() => {});
      const url0 = page.url(), before = await page.evaluate(snapshot), t1 = await page.evaluate(words), s0 = sent, a0 = await page.evaluate(() => window.__acts.length); extra = []; errs = [];
      await click(now); R.pressed++; await page.waitForTimeout(220); let after = await page.evaluate(snapshot).catch(() => 'moved'); if (after === before && sent === s0 && !extra.length) { await page.waitForTimeout(1100); after = await page.evaluate(snapshot).catch(() => 'moved'); }
      await settle(1800); const acts = await page.evaluate((n) => (window.__acts.length < n ? window.__acts : window.__acts.slice(n)).slice(0, 6), a0).catch(() => []), t2 = await page.evaluate(words).catch(() => '');
      const same = after === before && sent === s0 && !extra.length && !acts.length;
      const old = new Set(t1.split('\n')), neu = t2.split('\n').filter((l) => l.trim() && !old.has(l)).join(' / ').slice(0, 260);
      row.result = same ? (now.chosen ? 'already chosen' : 'nothing happened') : 'did something'; if (page.url() !== url0) row.to = page.url().replace(k.origin, '').slice(0, 160); if (acts.length) row.acts = acts; if (extra.length) row.extra = extra; if (neu) row.now = neu; if (errs.length) row.errs = [...new Set(errs)].slice(0, 3);
      if (page.url() === url0 && !same && depth < MAXD - 1) { const l = await page.evaluate(collect); add(l, [...path, c], depth + 1); }
    } catch (e) { row.result = 'could not press'; row.error = String(e.message).split('\n').filter((l) => /intercepts|step gone|not visible|outside|Timeout|stable|Error/.test(l)).slice(0, 2).join(' ').slice(0, 260); }
  }
  R.secs = Math.round((Date.now() - t0) / 1000); await ctx.close(); fs.appendFileSync(OUT, JSON.stringify(R) + '\n');
  const cnt = (s) => R.rows.filter((r) => r.result === s).length; console.log(`${route}: ${R.controls} controls, ${R.pressed} pressed, nothing ${cnt('nothing happened')}, could not ${cnt('could not press')}, off ${cnt('switched off')}, capped ${R.capped}, ${R.secs}s`);
}
await Promise.all(Array.from({ length: +(A.jobs || 5) }, async () => { for (let r = jobs.shift(); r; r = jobs.shift()) await sweep(r).catch((e) => { console.log('FAILED ' + r + ': ' + String(e.message).split('\n')[0]); }); }));
await k.stop(); process.exit(0);
