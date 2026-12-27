// Opens a real page of the app in Node: its own stores, a virtual clock, no network. See README.md.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import vm from 'node:vm';
import { layout, useFonts } from './layout.mjs';
const require = createRequire(import.meta.url);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const React = require('react'), TR = require('react-test-renderer');
const real = { setTimeout, setImmediate };

// ---------- time ----------
export class Clock {
  constructor(at = Date.parse('2026-12-26T06:00:00+05:30')) { this.now = at; this.q = new Map(); this.id = 1; }
  api() {
    const c = this;
    const add = (f, ms, every, a) => { const id = c.id++; c.q.set(id, { at: c.now + Math.max(every ? 1 : 0, Number(ms) || 0), f, every: every ? Math.max(1, Number(ms) || 1) : 0, a, id }); return id; };
    class VDate extends Date { constructor(...a) { if (a.length) super(...a); else super(c.now); } static now() { return c.now; } }
    return { setTimeout: (f, ms, ...a) => add(f, ms, false, a), clearTimeout: (id) => c.q.delete(id), setInterval: (f, ms, ...a) => add(f, ms, true, a), clearInterval: (id) => c.q.delete(id),
      requestAnimationFrame: (f) => add(() => f(c.now), 16, false, []), cancelAnimationFrame: (id) => c.q.delete(id), Date: VDate, performance: { now: () => c.now, mark() {}, measure() {} } };
  }
  next(until) { let best = null; for (const t of this.q.values()) if (t.at <= until && (!best || t.at < best.at || (t.at === best.at && t.id < best.id))) best = t; return best; }
}

// ---------- the owner's switches ----------
const cfgs = new Map();
export function ownerConfig(root) {
  if (!cfgs.has(root)) {
    const src = fs.readFileSync(path.join(root, 'backend/server.js'), 'utf8');
    const on = [...src.match(/const MVP_ON = \[([\s\S]*?)\];/)[1].replace(/\/\/.*$/gm, '').matchAll(/'(feat_\w+)'/g)].map((m) => m[1]);
    const cfg = Object.fromEntries(on.map((k) => [k, 'on']));
    // Off in the starter settings, switched on by the owner's server.
    for (const k of ['feat_games', 'feat_gurmukhi', 'feat_harmonium']) cfg[k] = 'on';
    cfgs.set(root, cfg);
  }
  return { ...cfgs.get(root) };
}
// One made-up lesson in the server's shape. Test numbers and plain words: no Gurbani, no real shabad's notes.
export const SHABADS = { lessons: [{ id: 'sh-123', shabad: 123, track: 'abcdef123456', title: 'ਪਹਿਲੀ ਤੁਕ', ragi: 'Bhai Test Ji', raag: { id: 'sorath', en: 'Sorath', pa: 'ਸੋਰਠਿ' }, audioUrl: 'https://sikhlive.com/x.mp3', credit: 'Source: SikhLive.com', sa: { pc: 1, name: 'C#', shift: 1 }, bpm: 90, sungBy: 3,
  lines: [{ line_id: 1, gur: 'ਪਹਿਲੀ ਤੁਕ ॥', ang: 600, rahao: false, notation: 'S R G M:2', start: 10, end: 14, sure: true }, { line_id: 2, gur: 'ਦੂਜੀ ਤੁਕ ॥', ang: 601, rahao: true, notation: 'P D P:2', start: 15, end: 19, sure: false }, { line_id: 3, gur: 'ਤੀਜੀ ਤੁਕ ॥', rahao: false, notation: '', start: null, end: null, sure: false }],
  checked: false, checkedBy: '', checkedOn: '', edited: false }] };

const scripts = new Map();
const load = (file) => { if (!scripts.has(file)) { const src = fs.readFileSync(file, 'utf8'); scripts.set(file, { fn: new vm.Script(`(function (module, exports, require, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, Date, performance, fetch) {${src}\n})`, { filename: file }).runInThisContext(), lines: null, src }); } return scripts.get(file); };
/** Which file of the app a line of the bundle came from. */
export function whereIn(file, stack) {
  const s = load(file); s.lines ??= s.src.split('\n');
  const out = [];
  for (const m of String(stack).matchAll(/at (?:async )?(\S+)? ?\(?[^()\n]*\.cjs:(\d+):\d+/g)) { let i = +m[2] - 1; while (i > 0 && !/^\s*\/\/ \S+\.(tsx?|js|json|mjs)$/.test(s.lines[i] ?? '')) i--; out.push(`${m[1] ?? ''} ${(s.lines[i] ?? '').trim().slice(3)}`.trim()); if (out.length > 6) break; }
  return out;
}

/** open({ root, file, path, lang, dark, age, width, height, storage, ... }) -> a page that can be read, pressed and drawn. */
export async function open(o) {
  const { root, file, lang = 'en', dark = false, age, width = 390, height = 844, os = 'android', net = {}, screenReader = false, voices } = o;
  useFonts(root);
  const clock = new Clock(o.at), api = clock.api();
  const storage = new Map();
  const put = (k, v) => storage.set(k, typeof v === 'string' ? v : JSON.stringify(v));
  put('sangat-saathi:content:v1', { version: 1, config: { ...ownerConfig(root), ...(o.config ?? {}) } });
  put('sangat-saathi:onboarding:v1', { done: true, lang, permissions: ['microphone', 'notifications', 'location'] });
  put('sangat-saathi:v1', { version: 9, settings: { dark } });
  if (age) put('sangat-saathi:learn:v1', { v: 1, age, ...(o.learn ?? {}) });
  for (const [k, v] of Object.entries(o.storage ?? {})) put(k, v);
  const errors = [], calls = [], navs = [];
  const side = width >= 1024 ? 248 : 0;
  const L = { size: { width, height }, os, storage, path: o.path, params: o.params ?? {}, screenReader, voices, mic: o.mic, insets: o.insets ?? { top: 0, bottom: 0, left: 0, right: 0 }, header: {}, canGoBack: false, reduceMotion: !!o.reduceMotion,
    call: (k, v) => { calls.push([k, v]); }, nav: (how, to) => { navs.push([how, to]); }, setOptions(x) { Object.assign(L.header, x ?? {}); } };
  const fetchStub = async (url) => {
    const u = String(url).replace('http://lab.invalid', ''); calls.push(['fetch', u]);
    const hit = net[u.split('?')[0]] ?? { '/api/gurmukhi-sound': { items: [] }, '/api/harmonium/shabads': 404 }[u.split('?')[0]] ?? (u.startsWith('/api/content') ? { version: 1, config: { ...ownerConfig(root), ...(o.config ?? {}) } } : undefined);
    if (hit === undefined) throw new Error('offline (lab): ' + u);
    return { ok: hit !== 404, status: hit === 404 ? 404 : 200, json: async () => hit, text: async () => JSON.stringify(hit), headers: { get: () => null } };
  };
  globalThis.__lab = L;
  const keep = { error: console.error, warn: console.warn };
  console.error = (...a) => { const m = a.map(String).join(' '); if (/react-test-renderer is deprecated/.test(m)) return; let i = 1; errors.push('console.error: ' + String(a[0]).replace(/%[so]/g, () => String(a[i++])).slice(0, 400)); };
  console.warn = (...a) => { const m = a.map(String).join(' '); if (!/offline \(lab\)/.test(m)) errors.push('console.warn: ' + m.slice(0, 300)); };
  const s = load(file), mod = { exports: {} };
  const req = (n) => (n === 'react' ? React : n.startsWith('react/') ? require(n) : require(n));
  let r = null, dead = null, crashed = null;
  const settle = async () => { for (let i = 0; i < 12; i++) await null; await new Promise((ok) => real.setImmediate(ok)); };
  const act = async (f) => { globalThis.__lab = L; try { await React.act(async () => { await f?.(); await settle(); }); } catch (e) { crashed = e; errors.push('CRASH: ' + (e?.message ?? e) + ' @ ' + whereIn(file, e?.stack).join(' < ')); } };
  const page = {
    get root() { return r.root; },
    lang, file, lab: L, clock, calls, navs, errors, storage, file, width, height, side,
    get exports() { return mod.exports; }, get theme() { return L.theme; }, get crashed() { return crashed; },
    tree() { const t = r?.toJSON(); return t == null ? [] : Array.isArray(t) ? t : [t]; },
    act,
    async tick(ms, step = 0) { // moves the clock; timers fire in order, React draws after each batch
      const end = clock.now + ms;
      let guard = 0;
      while (guard++ < 20000) { const t = clock.next(end); if (!t) break;
        await act(() => { let k = 0; const at = Math.max(clock.now, t.at), upto = Math.min(end, at + step); let u;
          while (k++ < 500 && (u = clock.next(upto))) { clock.now = Math.max(clock.now, u.at); if (u.every) u.at = clock.now + u.every; else clock.q.delete(u.id); u.f(...u.a); } });
        if (crashed) break; }
      clock.now = end;
      await act();
    },
    layout(h = height) { return layout(page.tree(), { width, height: h, side }); },
    async measure(h = height) { // tells the page the size of its parts, as a phone does after drawing
      let l;
      for (let i = 0; i < 6; i++) {
        l = page.layout(h);
        const todo = l.all.filter((b) => typeof b.node.props?.onLayout === 'function').map((b) => [b, `${Math.round(b.w)}x${Math.round(b.h)}@${Math.round(b.x)},${Math.round(b.yy)}`]).filter(([b, k], n) => (page.sizes[n] ?? '') !== k);
        if (!todo.length) break;
        page.sizes = l.all.filter((b) => typeof b.node.props?.onLayout === 'function').map((b) => `${Math.round(b.w)}x${Math.round(b.h)}@${Math.round(b.x)},${Math.round(b.yy)}`);
        await act(() => todo.forEach(([b]) => b.node.props.onLayout({ nativeEvent: { layout: { x: b.x, y: b.yy, width: b.w, height: b.h } } })));
      }
      return l;
    },
    sizes: [],
    async close() { globalThis.__lab = L; try { await React.act(async () => { r?.unmount(); }); } catch (e) { errors.push('CRASH on leaving: ' + e.message); } console.error = keep.error; console.warn = keep.warn; clock.q.clear(); },
  };
  process.removeAllListeners('unhandledRejection'); process.on('unhandledRejection', (e) => { dead = e; if (!/offline \(lab\)/.test(String(e?.message))) errors.push('unhandled: ' + (e?.message ?? e)); });
  try { s.fn.call(mod.exports, mod, mod.exports, req, api.setTimeout, api.clearTimeout, api.setInterval, api.clearInterval, api.requestAnimationFrame, api.cancelAnimationFrame, api.Date, api.performance, fetchStub); }
  catch (e) { errors.push('CRASH on load: ' + e.message + ' @ ' + whereIn(file, e.stack).join(' < ')); crashed = e; }
  if (!crashed) {
    const ref = () => ({ scrollTo: () => calls.push(['scroll', '']), measure: (f) => f(0, 0, 100, 100, 0, 0), measureInWindow: (f) => f(0, 0, 100, 100), measureLayout: (_, f) => f(0, 0, 100, 100), focus() { calls.push(['focus', '']); }, blur() {}, setNativeProps() {} });
    await act(() => { r = TR.create(React.createElement(mod.exports.App, { page: o.path.split('?')[0] }), { createNodeMock: ref }); });
    for (let i = 0; i < 12 && !(page.tree().length); i++) await page.tick(200);
    await page.tick(o.wait ?? 700);
    await page.measure();
    if (o.then) await o.then(page);
  }
  return page;
}
