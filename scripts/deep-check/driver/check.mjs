// One control at a time: pressed for real, answered No and Yes, with the server gone, with the sign-in ended, pressed twice,
// and the effect proved on the server, in the files, on the page and after a reload.
import fs from 'node:fs'; import path from 'node:path'; import { PW, HELPER } from './server.mjs'; import { Dash } from './dash.mjs';
const WHERE = { _overview: 'Overview', _changes: 'Changes', _helpers: 'Helpers', _library: 'Library (SikhLive)', _pothi: 'Kirtan Pothi tracks', _kirtanlib: 'Kirtan library', _avlocal: 'Amritvela (local files)', _locallib: 'My private library', _amritvela: 'Amritvela (YouTube)', _previews: 'App screens (Preview)', _accounts: 'Accounts', _tvcodes: 'TV codes', _points: 'Seva points', _feedback: 'Feedback', _kirat: 'Kirat', _onboarding: 'Welcome texts', _gsound: 'Gurmukhi sounds', _hshabads: 'Harmonium shabads', _ask: 'Ask Sangat Saathi', _hukam: 'Daily Hukamnama', _news: 'News and alerts', _reviewq: 'Review queue', _cannotplay: 'Cannot play inside', _titles: 'Titles in Punjabi and Hindi', _banigaps: 'Bani audio gaps', _tree: 'Structure editor', _parity: 'Parity check', _audioclean: 'Audio clean (A/B)', _settings: 'App settings', _features: 'Feature check', _search: 'Search (all lists)' };
const VALUED = new Set(['act', 'status', 'dec', 'hp', 'st', 'stbar', 'stf', 'one', 'picked', 'pttab', 'cmode', 'kllang', 'kltool', 'pstatus', 'kb', 'tpage', 'klpage', 'klrpage', 'kltp', 'ppage', 'cpage', 'gtree', 'kind', 'pthide', 'goal', 'reset']), SKIP = new Set(['id', 'col', 'from', 'label', 'find', 'title', 'name', 'end', 'plabel', 'i', 'key', 'hidden', 'kltitle', 'kbmode', 'newtab', 'latin', 'inapp', 'x']);
export const CONTROLS = 'button,a[href],a[tabindex],input:not([type=hidden]),select,textarea,summary,audio[controls],[role=button]';
// Boxes and links that differ only by the name in them are one kind.
export function norm(k) {
  const same = [[/^(Question box\|box |Kirtan library\|)input:.*#$/, 'input:name', 'One name in the list'], [/^(My private library\|)summary:.*/, 'summary:ragi', 'The name of one ragi (opens their recordings)'], [/^(Preview panel\|)goal=.*/, 'goal', 'Goal: 108, 324 or 1008'], [/^(Seva points\|)\.ptW:.*/, 'weight', 'Weight of a bani (one box for each)'], [/^(Seva points\|)\.ptS:.*/, 'shortest', 'Shortest time of a bani (one box for each)'], [/^(Question box\|box |Structure editor\|)input:.*/, 'input:row', 'One item of the list']];
  for (const [re, sig, label] of same) { const m = re.exec(k.key); if (m) return { ...k, key: m[1] + sig, sig, label }; }
  return k;
}
export function kindOf(dash, el) { return norm(kindName(dash, el)); }
function kindName(dash, el) {
  const page = dash.page, dlg = el.closest('dialog'), sc = (() => { try { return dash.run('schema'); } catch { return null; } })(), here = WHERE[page] || (sc?.collections[page] ? 'List: ' + sc.collections[page].label : page) || 'Sign in';
  const place = el.closest('#login') ? 'Sign in' : el.closest('#kbPanel,#kbGlobe') || el.id === 'kbGlobe' ? 'In-app keyboard' : dlg?.id === 'askDlg' ? 'Question box' : dlg?.id === 'viewDlg' ? 'Viewer' : el.closest('nav') ? 'Menu' : el.closest('#player') ? 'Player bar' : el.closest('#pvPanel') ? 'Preview panel' : el.closest('#undoBar') ? 'Undo bar' : el.id === 'goCalendar' ? 'Every page' : here;
  const text = (el.textContent || '').replace(/\s+/g, ' ').trim(), data = Object.keys(el.dataset).filter((k) => !SKIP.has(k)); let sig, label;
  const lab = (el.getAttribute('aria-label') || (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && el.labels?.[0]?.textContent) || el.placeholder || el.id || '').replace(/\s+/g, ' ').trim();
  const NEWS = { '_news': 1, '_hukam': 1 }; // links to other sites: one kind for a page, not one for every headline
  if (NEWS[page] && el.tagName === 'A' && 'inapp' in el.dataset && !el.id) { sig = 'a:other site'; label = 'Link to a paper, a headline or the source page (opens in the viewer here)'; }
  else if (/^sw-/.test(el.id)) { sig = '#sw-*'; label = 'Switch of a section (Preview build only, On for everyone, Off)'; }
  else if (el.classList?.contains('open') && page === '_search') { sig = '.open'; label = 'The name of a result'; }
  else if (place === 'In-app keyboard') sig = el.id || 'kb:' + el.dataset.kb;
  else if (/^c-feat_/.test(el.id)) { sig = el.tagName === 'SELECT' ? 'c-review' : 'c-switch'; label = el.tagName === 'SELECT' ? 'Choice of a section waiting for review' : 'Switch of one feature'; }
  else if (el.dataset.k && place === 'Menu') sig = 'menu:' + (el.id || el.dataset.k);
  else if (el.id) sig = '#' + el.id.replace(/(gs[SLF]_|hs(?:Sa|Bpm|L|By)_|nwPhC-|gsR|lic-|av[np]|bg-|ki-|ob_)(?:.*)/, (m, a) => (['ki-', 'bg-', 'gsR'].includes(a) ? m : a + '*')).replace(/^f\d+$/, 'field');
  else if (data.length) sig = data.map((k) => k + (VALUED.has(k) && el.dataset[k] ? '=' + el.dataset[k] : '')).join(',');
  else sig = (el.className && typeof el.className === 'string' && !/^(sm|primary|danger|btn|hint|sm danger|sm primary)$/.test(el.className) ? '.' + el.className.split(' ')[0] : el.tagName.toLowerCase()) + ':' + (['SELECT', 'INPUT', 'TEXTAREA', 'AUDIO'].includes(el.tagName) ? lab : text).replace(/\d+/g, '#').slice(0, 40);
  if (place === 'Question box' && !['#askYes', '#askNo'].includes(sig)) sig = 'box ' + sig;
  if (el.id === '' && el.closest('.hs-form,.gs-form')) sig = 'form ' + sig;
  label ??= ['SELECT', 'INPUT', 'TEXTAREA'].includes(el.tagName) ? lab || text : el.closest('tr,.fb-item,.gs-hit,li,.st-row') && text ? text : text || lab;
  return { key: place + '|' + sig, page: place, sig, label: label.slice(0, 90) || sig };
}
export class Checker {
  constructor(srv, role, group) { this.srv = srv; this.role = role; this.group = group; this.kinds = new Map(); this.pressed = 0; this.extra = []; this.d = new Dash(srv, { look: () => this.look(), touch: (el) => this.touch(el) }); this.marks = new WeakSet(); this.alike = new Set(); }
  look() { const page = this.d.page; for (const el of this.d.d.querySelectorAll(CONTROLS)) { if (this.marks.has(el)) continue; this.marks.add(el);
    // Rows of a long list are alike: only the first of each kind is looked at closely (an id's digits and a row's own values do not matter).
    const data = Object.entries(el.dataset).map(([k, v]) => (VALUED.has(k) ? k + '=' + v : k)).join(), like = data && !el.id && el.tagName === 'BUTTON' ? `${page}|${el.className}|${data}|${el.closest('dialog,nav,#player,#pvPanel,#undoBar,#kbPanel')?.id || ''}` : ''; if (like && this.alike.has(like)) continue; if (like) this.alike.add(like); this.kind(el); } }
  touch(el) { try { this.kind(el).used = true; } catch {} }
  kind(el) { const k = kindOf(this.d, el); let x = this.kinds.get(k.key); if (!x) this.kinds.set(k.key, x = { ...k, at: this.at, tag: el.tagName.toLowerCase(), seen: 0, results: [] }); x.seen++; return x; }
  who() { return this.role === 'helper' ? HELPER : { password: PW }; }
  async start() { await this.d.load(); await this.d.signIn(this.who()); if (this.d.page !== '_overview') throw new Error('not signed in: ' + this.d.$('#loginErr').textContent); }
  // Opens a page of the menu by pressing it. sel: a nav id or a list name.
  async open(sel) { this.at = sel;
    if (this.d.$('#login').style.display !== 'none') await this.d.signIn(this.who());
    while (this.d.stack.length) { const t = this.d.stack.at(-1); if (t.id === 'askDlg') await this.d.answer(false); else t.close(); }
    if (this.d.$('#mq')?.value) await this.d.clear('#mq');
    const el = this.d.$(/^nav/.test(sel) ? '#' + sel : `.menu [data-k="${sel}"]`); if (!el) throw new Error('no menu item ' + sel);
    for (let x = el.closest('details'); x; x = null) x.open = true; await this.d.press(el);
    if (this.d.asked()) await this.d.answer(true); // Leave without saving
    this.pressed++; return el;
  }
  files() { const out = new Map(), walk = (p) => { for (const f of fs.readdirSync(p, { withFileTypes: true })) { const q = path.join(p, f.name); if (f.isDirectory()) walk(q); else if (!/admin-log|version\.json|\.secret/.test(f.name)) { const s = fs.statSync(q); out.set(path.relative(this.srv.dir, q), `${s.size}:${s.mtimeMs}`); } } }; walk(this.srv.dir); return out; }
  json(f, or = null) { try { return JSON.parse(fs.readFileSync(path.join(this.srv.dir, f), 'utf8')); } catch { return or; } }
  boxes() { const out = {}; for (const el of this.d.$$('#main input,#main textarea,#main select,#dlg[open] input,#dlg[open] textarea,#dlg[open] select')) { if (['file', 'hidden', 'search'].includes(el.type)) continue; const k = el.id || Object.entries(el.dataset).map((x) => x.join('=')).join() || el.name; if (k) out[k] = el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value; } return out; }
  errorText() { const d = this.d, t = [d.toast()]; for (const el of d.$$('.err,.ferr,[role="alert"],#formErr,#loginErr,.hint')) if (!d.why(el) && el.textContent.trim()) t.push(el.textContent.trim()); return t.filter(Boolean).join(' | '); }
  stuck() { const d = this.d; if (d.$('#main').getAttribute('aria-busy') === 'true') return 'the page stays busy'; for (const el of d.$$('#main *')) if (!el.children.length && !d.why(el) && /^(Loading|Checking|Searching|Finding sources|Testing|Preparing)([^.]{0,60}(…|\.\.\.))?$/.test(el.textContent.trim())) return `"${el.textContent.trim()}" stays on the page`; return ''; }
  // The check. See README.md for the options.
  async check(o) {
    const line = (new Error().stack.split('\n').find((l) => /specs\/|lists\.mjs/.test(l)) || '').replace(/.*\/(\w[\w-]*\.mjs:\d+:\d+).*/, '$1');
    const d = this.d, faults = [], did = []; let kind = null, eff = '';
    const bad = (t) => faults.push(t), open = o.open || (async () => {}), get = () => (typeof o.el === 'function' ? o.el() : d.$(o.el));
    const act = async (el, more) => { this.pressed++; if (o.act) return o.act(el, more); if ('value' in o) return el.tagName === 'SELECT' ? d.choose(el, o.value) : d.type(el, o.value); if (o.key) return d.key(el, o.key); d.click(el, more); };
    const writes = (from) => d.requests.slice(from).filter((r) => r.method !== 'GET' && !r.outside && !/\/admin\/(login|probe)|points\/preview/.test(r.path));
    const errs = (n, when) => { for (const e of d.errors.slice(n)) bad(`${when}: the page broke (${e.slice(0, 260)})`); };
    const ready = async () => { await open(); let before = this.boxes(); if (o.fill) { await o.fill(); await d.rest(); } const now = this.boxes(), typed = Object.fromEntries(Object.entries(now).filter(([k, v]) => before[k] !== v)); const el = get(); if (!el) throw new Error('the control is not on the page'); kind = this.kind(el); const no = d.why(el); if (no) throw new Error(`cannot be pressed: ${no}`); return { el, typed }; };
    const kept = (typed, when) => { const now = this.boxes(), lost = Object.entries(typed).filter(([k, v]) => now[k] !== v); if (lost.length) bad(`${when}: the typed words are lost (${lost.slice(0, 3).map((x) => x[0]).join(', ')}${lost.length > 3 ? '...' : ''})`); };
    const yes = async () => { if (!o.ask) return; const q = await d.until(() => d.asked(), 5000); if (!q) throw new Error('no question is asked first'); if (!o.ask.test(q.title)) throw new Error(`another question is asked: ${q.title}`); if (o.inBox) { await o.inBox(); } };
    try {
      const isWrite = !!o.writes, e0 = d.errors.length;
      if (o.ask) { const { el } = await ready(), n = d.requests.length; await act(el); await d.rest(); const q = await d.until(() => d.asked(), 8000); if (!q) throw new Error('no question is asked first'); if (!o.ask.test(q.title)) throw new Error(`another question is asked: ${q.title}`); await d.answer(false); this.pressed++; if (writes(n).length) bad('answered No, and it was sent all the same'); if (d.asked()) bad('answered No, and the question stays'); did.push('No: nothing sent'); }
      if (isWrite && o.offline !== false) { const { el, typed } = await ready(), n = d.requests.length, m = d.said.length; d.net = 'down'; try { await act(el); await yes(); if (o.ask) await d.answer(true); await d.until(() => writes(n).length, 4000); await d.rest(); const t = [...d.said.slice(m), this.errorText()].join(' | '); if (!d.requests.slice(n).some((r) => r.status === 'down')) bad('server stopped: nothing was asked'); else if (!/Could not reach the server/i.test(t)) bad(`server stopped: no clear message (page says: "${t.slice(0, 160) || 'nothing'}")`); const s = this.stuck(); if (s) bad('server stopped: ' + s); const e = get(); if (e && e.disabled && !o.greyAfter) bad('server stopped: the button stays greyed out'); kept(typed, 'server stopped'); did.push('server stopped: told so'); } finally { d.net = 'up'; } await d.rest(); }
      if (isWrite && o.ended !== false) { const { el, typed } = await ready(), n = d.requests.length; d.net = 'ended'; try { await act(el); await yes(); if (o.ask) await d.answer(true); await d.until(() => writes(n).length, 4000); await d.rest(); } finally { d.net = 'up'; } const out = d.$('#login').style.display !== 'none'; if (!out) bad('sign-in ended: the sign-in box does not come'); else { if (!/sign in again/i.test(d.$('#loginErr').textContent + d.toast())) bad('sign-in ended: the sign-in box gives no reason'); const p = d.page; await d.signIn(this.who()); if (Object.keys(typed).length) { if (d.page !== p) bad('sign-in ended: after signing in again the page and the typed words are gone'); else kept(typed, 'sign-in ended'); } } while (d.stack.length) { const t = d.stack.at(-1); if (t.id === 'askDlg') await d.answer(false); else t.close(); } did.push('sign-in ended: asked to sign in'); }
      const { el } = await ready(), n = d.requests.length, m0 = d.said.length, files = isWrite ? this.files() : null, j = d.jumps.length, pl = d.played.length, sv = d.saved.length, mainWas = d.$('#main').innerHTML;
      if (o.before) await o.before();
      if (isWrite && o.twice !== false && !o.ask) { d.delay = 60; await act(el); if (el.isConnected && !d.why(el) && !d.asked()) await act(el).catch(() => {}); await d.rest(); d.delay = 0; } else { await act(el); await yes(); if (o.ask) { const b = d.$('#askYes'); d.delay = isWrite ? 60 : 0; d.click(b); if (!d.why(b)) d.click(b); await d.rest(); d.delay = 0; } }
      if (isWrite) await d.until(() => writes(n).length, 4000); if (o.wait) await d.until(o.wait, o.waitMs || 20000); await d.rest(o.quiet || 30);
      const w = writes(n); const info = { w, from: n, requests: d.requests.slice(n), el, mainWas, saved: d.saved.slice(sv), played: d.played.slice(pl), jumps: d.jumps.slice(j) };
      if (isWrite) { const hit = w.filter((r) => o.writes.test(`${r.method} ${r.path}`)); if (!hit.length) bad(`nothing was sent (${d.toast() || 'no message'})`); for (const r of hit) if (!(r.status < 400)) bad(`the server refused: ${r.status} ${r.answer?.slice(0, 160)}`); if (o.twice !== false && hit.length > (o.times || 1) && !o.many) bad(`a double press sends it ${hit.length} times`); if (hit.length) { const after = this.files(), ch = [...after].filter(([k, v]) => files.get(k) !== v).map(([k]) => k).concat([...files.keys()].filter((k) => !after.has(k)).map((k) => k + ' (gone)')); if (!ch.length && !o.noFile) bad('no file in the data folder changed'); eff = `${hit[0].method} ${hit[0].path.split('?')[0].replace(/^\/api/, '')} ${hit[0].status}${ch.length ? '; saved in ' + ch.slice(0, 3).join(', ') + (ch.length > 3 ? ` and ${ch.length - 3} more` : '') : ''}`; } }
      if (o.say) { const t = [...d.said.slice(m0), this.errorText()].join(' | '); if (!o.say.test(t)) bad(`the message is not what happened ("${t.slice(0, 140)}")`); }
      const s = this.stuck(); if (s && !o.mayWait) bad(s);
      if (o.proof) { try { let r, first; for (const end = Date.now() + 5000; ;) { try { r = await o.proof(info); break; } catch (e) { first ||= e; if (Date.now() > end) throw first; await new Promise((x) => setTimeout(x, 200)); await d.rest(); } } if (typeof r === 'string') eff = eff ? `${eff}; ${r}` : r; } catch (e) { bad(`no effect: ${e.message}`); } }
      if (isWrite && o.still !== false) { while (d.stack.length) d.stack.at(-1).close(); await d.reload(); await open(); await d.rest(); try { await (o.still || o.proof)?.(info); did.push('still there after a reload'); } catch (e) { bad(`after a reload: ${e.message}`); } }
      errs(e0, 'while pressing');
    } catch (e) { bad(e.message || String(e)); d.net = 'up'; d.delay = 0; }
    if (!kind) { const el = (() => { try { return get(); } catch { return null; } })(); kind = el ? this.kind(el) : null; }
    const res = { ok: !faults.length, faults, eff, did, note: o.note || '', status: o.status || '', as: o.as || '' };
    if (kind) kind.results.push(res); else this.extra.push({ page: o.page || WHERE[d.page] || d.page, label: o.as || line, ...res });
    if (faults.length && process.env.SHOW) console.log(`${this.role} ${kind?.key || o.as || line}: ${faults.join(' // ')}`);
    return res;
  }
  // Something the page must do that is not one button: written down beside the control it belongs to.
  async also(el, as, fn) { let faults = []; const n = this.d.errors.length; try { await fn(); } catch (e) { faults.push(e.message || String(e)); this.d.net = 'up'; this.d.delay = 0; } for (const e of this.d.errors.slice(n)) faults.push('the page broke: ' + e.slice(0, 260)); let k = null; try { k = typeof el === 'string' ? this.kinds.get(el) : el && this.kind(el); } catch {} const r = { ok: !faults.length, faults, eff: as, did: [], note: '', status: '', as }; if (k) k.results.push(r); else this.extra.push({ page: WHERE[this.d.page] || this.d.page, label: as, ...r }); if (faults.length && process.env.SHOW) console.log(`${this.role} ${as}: ${faults.join(' // ')}`); }
  // Every control that was seen and that no check above has pressed (a new button, say): pressed once by itself, its question
  // answered No and then Yes. Only plain faults are found this way: the page breaks, stays busy, or nothing at all happens.
  async sweep(todo) {
    const d = this.d; for (const k of todo) {
      if (!this.kinds.has(k.key)) this.kinds.set(k.key, { ...k, seen: 0, results: [] }); const find = () => d.$$(CONTROLS).find((el) => !d.why(el) && kindOf(d, el).key === k.key); let faults = [], eff = '';
      try {
        d.net = 'up'; d.delay = 0; let el = find(); if (!el && k.at) { await this.open(k.at); for (const x of d.$$('#main details:not([open])')) x.open = true; el = find(); } if (!el) { this.kinds.get(k.key).unseen = 'it was on the page only in a state that the driver did not get back to'; continue; }
        let picks = false; d.d.addEventListener('click', (e) => { if (e.target.type === 'file') picks = true; }, true); const e0 = d.errors.length, n = d.requests.length, html = d.d.body.innerHTML, p = d.played.length, j = d.jumps.length, sv = d.saved.length; this.pressed++; const go = async () => { if (el.tagName === 'SELECT') { const o = [...el.options].find((x) => x.value !== el.value); if (o) d.choose(el, o.value); } else if (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/checkbox|radio|file|button|submit/.test(el.type))) d.type(el, /number|date|time/.test(el.type) ? el.value || '1' : 'Test words'); else if (el.type === 'file') d.file(el, [{ name: 'test.json', data: '{}' }]); else if (el.tagName !== 'AUDIO') d.click(el); await d.rest(); if (el.type === 'search') await d.clear(el); };
        await go(); if (d.asked()) { eff = `asks "${d.asked().title}"; `; await d.answer(false); if ((el = find())) { await go(); if (d.asked()) await d.answer(true); } }
        for (const e of d.errors.slice(e0)) faults.push('the page broke (' + e.slice(0, 260) + ')'); const s = this.stuck(); if (s) faults.push(s); const bad = d.requests.slice(n).find((r) => r.status >= 500); if (bad) faults.push(`the server broke: ${bad.method} ${bad.path} ${bad.status}`);
        const did = [picks && 'opens the file window of the browser', d.requests.length > n && 'asks the server', d.played.length > p && 'plays', d.jumps.length > j && 'moves the page', d.saved.length > sv && 'saves a file', d.leaves && 'follows its address', el?.type === 'file' && 'takes a file', d.d.body.innerHTML !== html && 'the page changes'].filter(Boolean); d.leaves = ''; if (!did.length && !/INPUT|TEXTAREA|SELECT|AUDIO/.test(el?.tagName || k.tag.toUpperCase())) faults.push('nothing happens'); eff += did.join(', ') + (d.toast() ? ` (${d.toast().slice(0, 80)})` : ''); if (process.env.SHOW && faults.length) console.log(`${this.role} sweep ${k.key}: ${faults.join(' // ')}`);
        while (d.stack.length) { const t = d.stack.at(-1); if (t.id === 'askDlg') await d.answer(false); else t.close(); }
      } catch (e) { faults.push(e.message || String(e)); }
      this.kinds.get(k.key).results.push({ ok: !faults.length, faults, eff, did: [], note: '', status: '', as: '', auto: true });
    }
  }
  result() { return { role: this.role, group: this.group, pressed: this.pressed, kinds: [...this.kinds.values()], extra: this.extra, outside: [...new Set(this.d.outside)] }; }
}
export const must = (ok, msg) => { if (!ok) throw new Error(msg); };
