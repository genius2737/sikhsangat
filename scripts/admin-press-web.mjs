#!/usr/bin/env node
// Presses every kind of button on every page of the dashboard, in a real browser, against a server with a throwaway data
// folder. For each: did anything happen (a request, a window, a message, a change on the page), and did the page throw?
//   node scripts/admin-press-web.mjs            (SMOKE_DIR as for npm run test:smoke; ONLY=navNews for one page;
//                                                IN_PUNJABI=1 with the dashboard in Punjabi;
//                                                WORDS=<file.json> also writes down every word of the pages' own parts;
//                                                with IN_PUNJABI, the lines of the dashboard's own that stayed in English,
//                                                messages too, and beside them what stands in the rows of tables)
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORK = resolve(process.env.SMOKE_DIR || join(tmpdir(), 'sangat-saathi-smoke'));
process.env.PLAYWRIGHT_BROWSERS_PATH = join(WORK, 'browsers');
const { chromium } = createRequire(join(WORK, 'tools', 'package.json'))('playwright'); // npm run test:smoke puts it there
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const PW = randomUUID(), dir = mkdtempSync(join(tmpdir(), 'ss-press-')), port = 7500 + Math.floor(Math.random() * 90), base = `http://localhost:${port}`;
const track = (n) => ({ id: `aaaaaaaaaaa${n}`, heading: 'Kirtan and Shabads', artist: 'Bhai Test', album: 'Morning', title: 'Test track ' + n, url: `https://sikhlive.com/a/${n}.mp3`, page: '', credit: 'Source: SikhLive.com', license: 'owner to ask', approved: true });
writeFileSync(join(dir, 'library.json'), JSON.stringify({ format: 'sangat-saathi-library', importedAt: '2026-12-08T00:00:00Z', source: 'test', count: 3, tracks: [track(1), track(2), track(3)] }));
// The owner's private list and the Trust's folder, with files that hold no sound.
const mine = join(dir, 'mine'), trust = join(dir, 'amritvela-audio'); for (const d of [mine, trust]) mkdirSync(d);
for (const f of [join(mine, 'one.mp3'), join(mine, 'two.mp3'), join(trust, 'good.mp3')]) writeFileSync(f, Buffer.alloc(64));
writeFileSync(join(dir, 'local-library.json'), JSON.stringify({ format: 'sangat-saathi/local-library@1', root: mine, items: [{ id: 'aaaaaaaaaaaaaaa1', file: 'one.mp3', ragi: 'Bhai Test Singh', title: 'One', bytes: 64 }], paath: [{ id: 'aaaaaaaaaaaaaaa2', file: 'two.mp3', baniId: 2, reciter: 'Bhai Test Singh', title: 'Two', bytes: 64 }] }));
writeFileSync(join(trust, 'amritvela-index.csv'), 'Title,Artist,RecordingDate,DurationSec,Bytes,SHA256,SourcePage,DownloadLink,File,Status,LicenceNote,ProofKept\nGood,Test,2026-01-01,120,64,,,,good.mp3,Not approved,,\n');
const start = () => spawn(process.execPath, ['server.js'], { cwd: join(ROOT, 'backend'), env: { ...process.env, PORT: String(port), DATA_DIR: dir, ADMIN_PASSWORD: PW, HUKAMNAMA_SCHEDULER: 'off' }, stdio: 'ignore' });
const srv = start();
const api = async (m, p, b, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b && JSON.stringify(b) }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const seed = async (p, b) => { const r = await api('POST', p, b); if (r.s >= 300) console.log('NOT SEEDED', p, r.s, JSON.stringify(r.j).slice(0, 200)); };
const results = [], words = {};
let browser;
try {
  for (let i = 0; i < 300; i++) { try { await fetch(base + '/api/version'); break; } catch { await wait(200); } }
  let tok = (await api('POST', '/api/admin/login', { password: PW })).j.token;
  const cfg = (await api('GET', '/api/admin/config', null, tok)).j;
  const on = {}; for (const f of Object.keys(cfg.config || cfg)) if (f.startsWith('feat_')) on[f] = 'on';
  await api('PUT', '/api/admin/config', on, tok);
  await api('POST', '/api/admin/announcements', { title: 'Test note', body: 'Test words' }, tok);
  for (const text of ['A test message for the owner', 'A second test message']) await seed('/api/feedback', { category: 'gurbani', text, contact: '', screen: 'bani', appVersion: '1.0.0', language: 'en' });
  for (const title of ['Cook needed', 'Tabla teacher needed', 'Driver needed']) await seed('/api/kirat/posts', { type: 'hiring', title, description: 'Part time, weekends. Experience preferred.', category: 'food', city: 'Surrey', country: 'Canada', contactName: 'Test Singh', phone: '+1 604 555 0123', whatsapp: '', email: '', consent: true });
  for (const [i, status] of ['', 'approve', 'hide', 'reject'].entries()) {
    const r = await api('POST', '/api/professionals', { name: 'Test Person ' + i, profession: 'doctor', city: 'Surrey', experience: i, languages: ['pa'], phone: '900000000' + i, registration: 'TEST-' + i, consent: true });
    if (r.s !== 201) console.log('NOT SEEDED professionals', r.s); else if (status) await api('POST', `/api/admin/professionals/${r.j.id}/${status}`, null, tok);
  }
  await seed('/api/account/signup', { username: 'testperson', password: 'a-test-password-1' });
  browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await context.route((u) => u.hostname !== 'localhost', (r) => r.abort());
  if (process.env.IN_PUNJABI) await context.addInitScript(() => { try { localStorage.setItem('ss_admin_lang', 'pa'); } catch {} });
  // In Punjabi the page itself tells which of its lines it has no Punjabi for (AdminPageWords.missed), messages included.
  if (process.env.IN_PUNJABI && process.env.WORDS) await context.addInitScript(() => {
    let words; window.leftInEnglish = new Map();
    Object.defineProperty(window, 'AdminPageWords', { configurable: true, get: () => words, set: (w) => { words = w; w.missed = (en, node, pa, how) => { if (how !== 'line') window.leftInEnglish.set(en, pa || ''); }; } });
  });
  const page = await context.newPage();
  let errors = [], reqs = 0, busy = 0, extra = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => { reqs++; busy++; }); const less = () => { busy = Math.max(0, busy - 1); };
  page.on('response', (r) => { if (r.status() >= 500 && r.url().startsWith(base)) errors.push(`${r.status()} from ${r.url().slice(base.length)}`); });
  page.on('requestfinished', less); page.on('requestfailed', less);
  page.on('dialog', (d) => { extra.push('browser question'); d.accept().catch(() => {}); });
  page.on('download', (d) => { extra.push('download'); d.cancel().catch(() => {}); });
  page.on('filechooser', () => extra.push('file chooser'));
  context.on('page', (p) => { if (p !== page) { extra.push('new tab'); p.close().catch(() => {}); } });
  const calm = async (min = 150) => { await wait(min); for (let i = 0; i < 40 && busy; i++) await wait(100); busy = 0; await wait(60); };
  const signIn = async () => { await page.goto(base + '/admin', { waitUntil: 'load' }); await calm(); if (await page.isVisible('#pw')) { await page.fill('#pw', PW); await page.click('#loginBtn'); await page.waitForSelector('#app nav', { state: 'visible' }); await calm(400); } };
  const open = async (nav) => {
    if (!(await page.isVisible('#app').catch(() => false))) await signIn();
    await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelectorAll('details.grp').forEach((d) => { d.open = true; }); const p = document.querySelector('#plStop'); if (p && p.offsetParent) p.click(); });
    await page.evaluate((s) => { const e = document.querySelectorAll('nav .item')[s]; e && e.click(); }, nav); await calm(200);
    const q = await page.isVisible('#askDlg'); if (q) { await page.click('#askYes'); await calm(); }
  };
  // One of each kind: same id without its number, or same data names and same words without numbers.
  const kinds = (scope) => page.evaluate((scope) => {
    const seen = new Set(), out = []; const root = document.querySelector(scope); if (!root) return out;
    const all = [...root.querySelectorAll('button, summary, a.btn, [role=tab], input[type=checkbox], select')].filter((e) => e.offsetParent && !e.disabled);
    all.forEach((e, i) => {
      const data = Object.keys(e.dataset).filter((k) => k !== 'k').map((k) => k + (/^[a-z][a-z-]{1,14}$/.test(e.dataset[k]) && e.tagName === 'BUTTON' && !/^(list|kind|id)$/.test(k) ? '=' + e.dataset[k] : '')).join(','), text = (e.getAttribute('aria-label') || e.innerText || '').trim();
      const sig = [e.tagName, e.id || '', data, (e.id || data) ? '' : text.replace(/\d+/g, '#').slice(0, 40)].join('|');
      if (!seen.has(sig)) { seen.add(sig); out.push({ sig, i, text: text.replace(/\s+/g, ' ').slice(0, 60) }); }
    });
    return out.sort((a, b) => a.sig.startsWith('SELECT') - b.sig.startsWith('SELECT')); // a filter is kept, so it goes last
  }, scope);
  const press = (scope, i) => page.evaluate(([scope, i]) => {
    const all = [...document.querySelectorAll(scope + ' button,' + scope + ' summary,' + scope + ' a.btn,' + scope + ' [role=tab],' + scope + ' input[type=checkbox],' + scope + ' select')].filter((e) => e.offsetParent && !e.disabled);
    const e = all[i]; if (!e) return false; e.scrollIntoView({ block: 'center' });
    if (e.tagName === 'SELECT') { if (e.options.length < 2) return true; e.selectedIndex = (e.selectedIndex + 1) % e.options.length; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } else e.click();
    return true;
  }, [scope, i]);
  const state = () => page.evaluate(() => ({ dialogs: [...document.querySelectorAll('dialog[open]')].map((d) => d.id).join(), html: document.body.innerHTML.length + '|' + document.querySelector('#main').innerHTML.length, toast: document.querySelector('#toast').className + document.querySelector('#toast').textContent, checked: [...document.querySelectorAll('#main input[type=checkbox], dialog input[type=checkbox]')].map((e) => +e.checked).join(''), open: [...document.querySelectorAll('details')].map((e) => +e.open).join(''), focus: document.activeElement?.id || '', scroll: scrollY, attrs: [...document.querySelectorAll('button')].map((e) => (e.getAttribute('aria-pressed') || '') + (e.getAttribute('aria-expanded') || '') + +e.disabled).join(''), vals: [...document.querySelectorAll('select')].map((e) => e.selectedIndex).join() }));
  const one = async (where, scope, k) => {
    errors = []; reqs = 0; extra = []; const a = await state(); const did = await press(scope, k.i).catch((e) => String(e)); await calm();
    const b = await state().catch(() => null); const changed = !b ? ['left the page'] : Object.keys(a).filter((x) => a[x] !== b[x]);
    const row = { where, button: k.text || k.sig, sig: k.sig, happened: [...changed, ...(reqs ? ['request'] : []), ...extra], errors: [...new Set(errors)] };
    if (did !== true) row.missing = String(did); results.push(row);
    if (row.errors.length || row.missing || !row.happened.length) console.log((row.errors.length ? 'ERROR ' : row.missing ? 'MISSING ' : 'NOTHING ') + where + ' > ' + row.button + ' [' + k.sig + '] ' + row.errors.join(' / ').slice(0, 300));
    return b;
  };
  const left = (where) => page.evaluate(() => {
    const own = [...window.leftInEnglish.keys()].filter((en) => { const pa = AdminPageWords.say(en); return pa === null || /[A-Za-z]{2}/.test(pa); }); window.leftInEnglish.clear();
    const rows = new Set(); for (const b of document.querySelectorAll('#main tbody, dialog[open] tbody')) { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); while (w.nextNode() && rows.size < 80) { const t = w.currentNode.data.replace(/\s+/g, ' ').trim(); if (/[A-Za-z]{2}/.test(t) && !w.currentNode.parentElement.closest('button, code, [lang]:not(html)')) rows.add(t); } }
    return { own, rows: [...rows] };
  }).then(({ own, rows }) => { for (const [k, l] of [[where, own], [where + ' (in tables)', rows]]) words[k] = [...new Set([...(words[k] || []), ...l])]; });
  const collect = (where) => (process.env.IN_PUNJABI ? left(where) : page.evaluate(() => { const out = new Set(); const add = (t) => { t = (t || '').replace(/\s+/g, ' ').trim(); if (/[A-Za-z]{2}/.test(t) && t.length < 400) out.add(t); };
    for (const s of ['nav', '#main', 'dialog[open]', '#pvPanel']) document.querySelectorAll(s).forEach((r) => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const p = w.currentNode.parentElement; if (p.closest('td .cell, tbody, .pv-phone, script, [data-value]') && !p.closest('button')) continue; add(w.currentNode.data); } r.querySelectorAll('[placeholder],[aria-label],[title]').forEach((e) => { if (!e.closest('tbody')) ['placeholder', 'aria-label', 'title'].forEach((n) => add(e.getAttribute(n))); }); }); return [...out]; }).then((l) => { words[where] = [...new Set([...(words[where] || []), ...l])]; }));

  await signIn();
  await page.evaluate(() => document.querySelectorAll('details.grp').forEach((d) => { d.open = true; }));
  const navs = await page.evaluate(() => [...document.querySelectorAll('nav .item')].map((e, i) => ({ i, id: e.id || e.dataset.k || '', text: (e.querySelector('.lbl') || e).innerText.trim(), hidden: e.hidden })).filter((e) => !e.hidden && !['navOut', 'navOutAll', 'navExport', 'navImport'].includes(e.id)));
  for (const n of navs) {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(n.id)) continue;
    errors = []; await open(n.i); const main = '#main'; if (errors.length) console.log('ERROR opening ' + n.text + ': ' + errors.join(' / ').slice(0, 300)), results.push({ where: n.text, button: '(open)', happened: ['x'], errors });
    if (process.env.WORDS) await collect(n.text);
    const list = await kinds(main); let count = list.length; if (!count) console.log('EMPTY ' + n.text + ': ' + (await page.innerText(main)).replace(/\s+/g, ' ').slice(0, 260));
    for (const k of list) {
      await open(n.i); const now = (await kinds(main)).find((x) => x.sig === k.sig); if (!now) { results.push({ where: n.text, button: k.text, sig: k.sig, happened: ['not there any more'], errors: [] }); continue; }
      const b = await one(n.text, main, now); if (!b) { await signIn(); continue; }
      if (process.env.WORDS && process.env.IN_PUNJABI) await collect(n.text);
      const dlg = b.dialogs.split(',').filter(Boolean).pop(); if (!dlg) continue;
      if (process.env.WORDS) await collect(n.text + ' > window');
      const inner = await kinds('#' + dlg); count += inner.length;
      for (const q of inner) {
        if (!(await page.isVisible('#' + dlg))) { await open(n.i); const again = (await kinds(main)).find((x) => x.sig === k.sig); if (!again) break; await press(main, again.i); await calm(); if (!(await page.isVisible('#' + dlg))) break; }
        const nq = (await kinds('#' + dlg)).find((x) => x.sig === q.sig); if (!nq) continue;
        await one(n.text + ' > ' + (k.text || k.sig).slice(0, 30), '#' + dlg, nq);
        if (await page.isVisible('#askDlg') && dlg !== 'askDlg') { await page.click('#askYes').catch(() => {}); await calm(); if (errors.length) { console.log('ERROR after Yes: ' + n.text + ' > ' + q.text + ': ' + errors.join(' / ').slice(0, 300)); results.push({ where: n.text, button: q.text + ' > Yes', happened: ['x'], errors: [...errors] }); } }
      }
    }
    console.log(`page ${n.text}: ${count} kinds`);
  }
  const bad = results.filter((r) => r.errors.length), none = results.filter((r) => !r.happened.length && !r.errors.length);
  console.log(`\npressed ${results.length}, errors ${bad.length}, nothing happened ${none.length}`);
  if (process.env.WORDS) writeFileSync(process.env.WORDS, JSON.stringify(words, null, 1));
  if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(results, null, 1));
  process.exitCode = bad.length ? 1 : 0;
} finally { await browser?.close().catch(() => {}); srv.kill(); await wait(500); rmSync(dir, { recursive: true, force: true }); }
