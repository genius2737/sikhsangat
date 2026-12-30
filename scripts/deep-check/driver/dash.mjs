// The REAL dashboard page of the REAL private server, run in jsdom (a DOM in Node). It has no layout, no sound and no
// pictures: what a person sees (covered, cut, too small) is not checked here.
import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { ask } from './server.mjs';
const require = createRequire(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'x.js')); const { JSDOM, VirtualConsole } = require('jsdom');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); let live = null;
process.on('unhandledRejection', (e) => { live?.errors.push('unhandled: ' + (e?.stack || e)); });
export class Dash {
  // look(d) is called whenever the page has come to rest: the inventory is made there.
  constructor(srv, { look = () => {}, touch = () => {} } = {}) { this.srv = srv; this.look = look; this.touch = touch; this.local = {}; this.session = {}; this.requests = []; this.errors = []; this.outside = []; this.saved = []; this.net = 'up'; this.delay = 0; this.jumps = []; this.played = []; this.clip = []; }
  async load() {
    this.close(); live = this; const self = this, base = this.srv.base; let html; for (let i = 0; ; i++) { try { html = (await ask(base + '/admin')).buf.toString(); break; } catch (e) { if (i > 50) throw e; await sleep(100); } }
    const vc = new VirtualConsole(); vc.on('jsdomError', (e) => { if (!/Not implemented|Could not parse CSS/.test(e.message)) this.errors.push('page error: ' + e.message + ' ' + String(e.cause?.stack || e.detail?.stack || '').slice(0, 600)); }); vc.on('error', (...a) => this.errors.push('console: ' + a.map(String).join(' ').slice(0, 300)));
    this.pending = 0;
    this.dom = new JSDOM(html, { url: base + '/admin', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
      w.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
      w.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }; w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
      w.CSS ??= {}; w.CSS.escape ??= (s) => String(s).replace(/[^a-zA-Z0-9_\u0080-\uffff-]/g, (c) => '\\' + c).replace(/^(-?)(\d)/, (m, a, b) => `${a}\\3${b} `);
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () { self.jumps.push(this); }; w.Element.prototype.scrollTo = function () {};
      const D = w.HTMLDialogElement.prototype; D.showModal = function () { if (this.open && this._modal) return; if (this.open) throw new w.DOMException('already open', 'InvalidStateError'); this.setAttribute('open', ''); this._modal = true; self.stack.push(this); }; D.close = function () { if (!this.open) return; this.removeAttribute('open'); this._modal = false; self.stack = self.stack.filter((x) => x !== this); this.dispatchEvent(new w.Event('close')); };
      // Sound: play() asks for the address like a browser would when it is on this computer; other sites are never asked.
      const M = w.HTMLMediaElement.prototype; Object.defineProperty(M, 'paused', { get() { return this._on !== true; }, configurable: true }); Object.defineProperty(M, 'duration', { get() { return this._dur ?? NaN; }, configurable: true }); Object.defineProperty(M, 'currentTime', { get() { return this._at ?? 0; }, set(v) { this._at = v; }, configurable: true });
      const ready = async (a) => { const src = a.getAttribute('src'); if (!src) throw new w.DOMException('no source', 'NotSupportedError'); const u = new URL(src, base); const p = { src: u.href, el: a, ok: true }; self.played.push(p); if (u.protocol === 'blob:') p.ok = self.blobs.has(src); else if (u.origin === base) { const r = await ask(u.href); p.status = r.status; p.ok = r.status < 400 && r.buf.length > 0; } else p.outside = true; if (!p.ok) { a.dispatchEvent(new w.Event('error')); throw new w.DOMException('cannot play', 'NotSupportedError'); } a._dur = 100; a.dispatchEvent(new w.Event('durationchange')); };
      M.play = async function () { await ready(this); if (this._on) return; this._on = true; this.dispatchEvent(new w.Event('play')); this.dispatchEvent(new w.Event('playing')); }; M.pause = function () { if (this._on) { this._on = false; this.dispatchEvent(new w.Event('pause')); } }; M.load = function () { this._on = false; };
      const RealAudio = w.Audio; w.Audio = function (src) { const a = new RealAudio(src); if (src) setTimeout(() => ready(a).then(() => a.dispatchEvent(new w.Event('loadedmetadata')), () => {}), 0); return a; };
      const node = () => ({ connect() {}, disconnect() {}, start() {}, stop() {}, gain: { value: 0, setValueAtTime(v) { this.value = v; }, linearRampToValueAtTime() {}, cancelScheduledValues() {} }, frequency: { value: 0 } }); const t0 = performance.now();
      w.AudioContext = class { constructor() { this.state = 'running'; this.destination = {}; self.sound = true; } get currentTime() { return (performance.now() - t0) / 1000; } resume() { return Promise.resolve(); } createBuffer() { return { copyToChannel() {} }; } createGain() { return node(); } createBufferSource() { return node(); } createBiquadFilter() { return node(); } };
      w.speechSynthesis = { cancel() {}, speak(u) { self.said = u.text; } }; w.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
      self.blobs = new Map(); let nb = 0; w.URL.createObjectURL = (b) => { const u = `blob:${base}/${++nb}`; self.blobs.set(u, b); return u; }; w.URL.revokeObjectURL = (u) => self.blobs.delete(u);
      Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: async (t) => { self.clip.push(t); } }, configurable: true });
      w.TextEncoder = TextEncoder; w.structuredClone = structuredClone; w.AbortSignal.timeout ??= () => new w.AbortController().signal;
      w.fetch = (u, o = {}) => self.fetch(w, String(u), o);
      for (const [k, v] of Object.entries(self.local)) w.localStorage.setItem(k, v); for (const [k, v] of Object.entries(self.session)) w.sessionStorage.setItem(k, v);
      w.document.addEventListener('click', (e) => { const a = e.target.closest?.('a[download]'); if (a) { e.preventDefault(); self.saved.push({ name: a.download, blob: self.blobs.get(a.href) }); return; } const l = e.target.closest?.('a[href]'); if (l && !e.defaultPrevented && !/^#/.test(l.getAttribute('href'))) setTimeout(() => { if (!e.defaultPrevented) self.leaves = l.href; }, 0); });
    } });
    this.stack = []; this.w = this.dom.window; this.d = this.w.document; this.changes = 0; new this.w.MutationObserver(() => { this.changes++; }).observe(this.d, { subtree: true, childList: true, attributes: true, characterData: true }); this.said ||= []; const t = this.d.querySelector('#toast'); if (t) new this.w.MutationObserver(() => { const x = t.textContent.trim(); if (x) this.said.push(x); }).observe(t, { subtree: true, childList: true, characterData: true }); await this.rest(); return this;
  }
  // A true reload in the same tab: what the browser keeps is kept.
  async reload() { this.keep(); await this.load(); }
  keep() { if (!this.w) return; const dump = (s) => Object.fromEntries(Array.from({ length: s.length }, (_, i) => [s.key(i), s.getItem(s.key(i))])); this.local = dump(this.w.localStorage); this.session = dump(this.w.sessionStorage); }
  close() { if (this.w) { const w = this.w; this.w = null; try { w.eval('for (let i = 1; i < 1e4; i++) { clearInterval(i); clearTimeout(i); }'); } catch {} w.close(); } }
  async fetch(w, u, o) {
    const full = new URL(u, this.srv.base + '/admin').href, method = o.method || 'GET', r = { url: full, path: full.replace(this.srv.base, ''), method, body: typeof o.body === 'string' ? o.body : o.body ? String(o.body) : undefined }; this.requests.push(r); this.pending++;
    try {
      if (this.delay) await sleep(this.delay);
      if (this.net === 'down') { r.status = 'down'; throw new w.TypeError('Failed to fetch'); }
      let target = full, headers = { ...(o.headers || {}) }; if (!full.startsWith(this.srv.base)) { r.outside = true; this.outside.push(full); target = `http://127.0.0.1:${this.srv.standin}/?u=${encodeURIComponent(full)}`; } else { Object.assign(headers, { Origin: this.srv.base, 'Sec-Fetch-Site': 'same-origin' }); }
      if (this.net === 'ended' && headers.Authorization) headers.Authorization = 'Bearer ended.session.token';
      const a = await ask(target, { method, headers, body: r.body }); r.status = a.status; if (o.signal?.aborted) throw Object.assign(new w.Error('aborted'), { name: 'AbortError' });
      const buf = a.buf, H = new Map(Object.entries(a.headers).map(([k, v]) => [k.toLowerCase(), String(v)])); r.answer = buf.length < 3000 ? buf.toString() : '';
      return { ok: a.status >= 200 && a.status < 300, status: a.status, headers: { get: (k) => H.get(k.toLowerCase()) ?? null }, json: async () => w.JSON.parse(buf.toString()), text: async () => buf.toString(), blob: async () => new w.Blob([w.Uint8Array.from(buf)], { type: H.get('content-type') || '' }) };
    } finally { this.pending--; }
  }
  $(s) { return typeof s === 'string' ? this.d.querySelector(s) : s; } $$(s) { return [...this.d.querySelectorAll(s)]; }
  run(code) { return this.w.eval(code); }
  get page() { try { return this.run('current') || (this.$('#login').style.display === 'none' ? '' : 'sign in'); } catch { return ''; } }
  get main() { return this.$('#main').textContent.replace(/\s+/g, ' '); }
  toast() { const t = this.$('#toast'); return t?.classList.contains('show') ? t.textContent.trim() : ''; }
  async until(f, ms = 15000) { for (const end = Date.now() + ms; ; await sleep(10)) { let v; try { v = f(); } catch {} if (v) return v; if (Date.now() > end) return null; } }
  // Waits until no request is open and the page has stopped changing.
  async rest(quiet = 30, max = 30000) { let n = -1, since = Date.now(); for (const end = Date.now() + max; Date.now() < end; await sleep(8)) { if (!this.w) return; const k = this.requests.length + this.pending * 1e6 + this.changes; if (this.pending || k !== n) { n = k; since = Date.now(); } else if (Date.now() - since >= quiet) break; } this.look(this); }
  // Why a person could not press it now ('' when they could, as far as the page's own marks say).
  why(el) {
    if (!el) return 'it is not there'; if (!el.isConnected) return 'it has left the page'; if (el.disabled) return 'it is greyed out'; const top = this.stack.at(-1); if (top && !top.contains(el)) return `a question covers it (${top.id})`;
    for (let x = el; x && x !== this.d; x = x.parentElement) { if (x.hidden && x.type !== 'file') return 'it is hidden'; if (x.style?.display === 'none') return 'it is hidden'; if (x.tagName === 'DIALOG' && !x.open) return 'its window is closed'; if (x.tagName === 'DETAILS' && !x.open && !(el.closest('summary')?.parentElement === x)) return 'its group is closed'; if (x.classList?.contains('mhide')) return 'it is filtered out'; }
    return '';
  }
  click(el, more = {}) { if (typeof el === 'string') el = this.$(el); const no = this.why(el); if (no) throw new Error(`cannot press ${this.name(el)}: ${no}`); this.touch(el); el.focus?.(); for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) if (el.isConnected || t === 'click') el.dispatchEvent(new this.w.MouseEvent(t, { bubbles: true, cancelable: true, button: 0, ...more })); }
  async press(el, more) { this.click(el, more); await this.rest(); }
  async key(el, key, more = {}) { el = this.$(el); const e = new this.w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more }); el.dispatchEvent(e); if (key === 'Enter' && !e.defaultPrevented && el.form && el.tagName === 'INPUT') { const b = el.form.querySelector('button:not([type]),button[type="submit"]'); if (b) b.click(); } await this.rest(); return e; }
  // Types over what is there, as a person would: the box's own input event, then change when it is left.
  type(el, text, change = true) { if (typeof el === 'string') el = this.$(el); const no = this.why(el); if (no) throw new Error(`cannot type in ${this.name(el)}: ${no}`); this.touch(el); el.focus?.(); el.value = text; el.dispatchEvent(new this.w.Event('input', { bubbles: true })); if (change && el.isConnected) el.dispatchEvent(new this.w.Event('change', { bubbles: true })); }
  // The small cross of a search box: a browser sends "search", which jsdom has no handler for.
  async clear(el) { el = this.$(el); el.value = ''; el.dispatchEvent(new this.w.Event('input', { bubbles: true })); el.onsearch?.({ target: el }); await this.rest(); }
  choose(el, value) { if (typeof el === 'string') el = this.$(el); const no = this.why(el); if (no) throw new Error(`cannot choose in ${this.name(el)}: ${no}`); this.touch(el); el.focus?.(); if (![...el.options].some((o) => o.value === value)) throw new Error(`no choice "${value}" in ${this.name(el)}`); el.value = value; el.dispatchEvent(new this.w.Event('input', { bubbles: true })); el.dispatchEvent(new this.w.Event('change', { bubbles: true })); }
  tick(el, on) { if (typeof el === 'string') el = this.$(el); if (el.checked !== on) this.click(el); }
  file(el, files) { if (typeof el === 'string') el = this.$(el); this.touch(el); const list = files.map((f) => { const x = new this.w.File([typeof f.data === 'string' ? f.data : this.w.Uint8Array.from(f.data)], f.name, { type: f.type || '' }); if (f.path) Object.defineProperty(x, 'webkitRelativePath', { value: f.path }); return x; }); el.files = this.fileList(list); el.dispatchEvent(new this.w.Event('change', { bubbles: true })); }
  // jsdom's own FileList, as a browser gives it (its idl files are not exported, so they are read by their place).
  fileList(files) { const at = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'node_modules/jsdom/lib/generated/idl/'), F = require(at + 'FileList.js'), U = require(at + 'webidl2js-internals.js'), l = F.create(this.w, [], {}); for (const x of files) U.implForWrapper(l).push(U.implForWrapper(x)); return l; }
  asked() { return this.$('#askDlg')?.open ? { title: this.$('#askTitle').textContent, text: this.$('#askBody').textContent, yes: this.$('#askYes') } : null; }
  async answer(yes) { this.click(yes ? '#askYes' : '#askNo'); await this.rest(); }
  name(el) { return el ? (el.getAttribute?.('aria-label') || el.labels?.[0]?.textContent || el.textContent || el.getAttribute?.('placeholder') || el.id || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 90) : 'nothing'; }
  async signIn({ name = '', password }) { if (name) this.type('#who', name); else this.type('#who', ''); this.type('#pw', password); this.click('#loginBtn'); await this.rest(); await this.until(() => !this.$('#loginBtn').disabled); await this.rest(); }
}
