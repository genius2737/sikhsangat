// Presses every button and goes through every lesson of Learn Gurmukhi / Punjabi and Learn Harmonium. See README.md.
//   node press.mjs <repo> [outfile.json] [--only learn-steps,harm-steps,explore,...] [--lang en,pa,hi]
import fs from 'node:fs'; import path from 'node:path'; import { fork } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import os from 'node:os';
import { bundle } from './build.mjs'; import { open, SHABADS } from './run.mjs'; import { flat, textOf } from './layout.mjs';
import { answer, buttons, ev, FORWARD, forward, goThrough, keyboard, nameOf, playKey, press, question, says, scope, sign, walk } from './walk.mjs';
const ME = fileURLToPath(import.meta.url);
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const root = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'));
const DAY = '2026-12-26';

// ---------- what is written down ----------
const ENGLISH = /\b(the|and|is|are|to|of|for|your|you|step|steps|page|next|back|not|this|that|with|play|show|open|close|settings|lesson|lessons|practice|practise|level|start|again|from|one|when|done|try|more|read|hear|listen|notes?|keys?|day|days|week|today|score|clear|change|here|tap|press)\b/gi;
const leftover = (s) => { const m = s.match(ENGLISH); const letters = (s.match(/[A-Za-z]/g) ?? []).length; return m && letters > 5 && letters > (s.match(/[\u0900-\u097F\u0A00-\u0A7F]/g) ?? []).length * 0.5; };
class Notes {
  constructor(job) { this.job = job; this.issues = []; this.seen = new Set(); this.navs = new Set(); this.pressed = 0; this.english = new Set(); this.lessons = []; }
  add(kind, where, what) { const k = kind + '|' + where + '|' + what; if (this.seen.has(k)) return; this.seen.add(k); this.issues.push({ kind, where, what, lang: this.job.lang, age: this.job.age }); }
  page(p, where) { for (const e of p.errors.splice(0)) this.add(/^CRASH/.test(e) ? 'crash' : 'error', where, e.slice(0, 500)); for (const [, to] of p.navs) if (to) this.navs.add(to); }
  words(p, where) { if (p.lang === 'en') return; const add = (s) => { s = String(s ?? '').trim(); if (s && leftover(s)) this.english.add(where + ' :: ' + s.slice(0, 160)); }; walk(p.tree(), (n) => { if (n.type === 'RnText') add(textOf(n)); if (n.type === 'RnHeader') add(n.props.title); if (n.props?.accessibilityLabel) add(n.props.accessibilityLabel); }); }
}
// Sizes: a button smaller than 48 either way, or one that stands partly outside the window.
async function sizes(p, notes, where) {
  const l = await p.measure(); const up = new Map(); l.all.forEach((b) => b.kids.forEach((k) => up.set(k, b)));
  for (const b of l.all) {
    if (b.type !== 'RnPressable' || !b.node.props.onPress || b.w === 0) continue;
    const hs = b.node.props.hitSlop, h = typeof hs === 'number' ? { left: hs, right: hs, top: hs, bottom: hs } : hs ?? {};
    const w = b.w + (h.left ?? 0) + (h.right ?? 0), hh = b.h + (h.top ?? 0) + (h.bottom ?? 0), name = nameOf(b.node).slice(0, 60);
    if (w < 47.5 || hh < 47.5) notes.add('small', where, `${name || '(no name)'} ${Math.round(w)}x${Math.round(hh)}`);
    let side = false, off = false; for (let u = up.get(b); u; u = up.get(u)) { if (u.type === 'RnScrollView' && u.node.props.horizontal) side = true; if (num(u.s.left) < 0) off = true; }
    if (!side && !off && (b.x + b.w > p.width + 1 || b.x < p.side - 1)) notes.add('outside', where, `${name} from ${Math.round(b.x)} to ${Math.round(b.x + b.w)} of ${p.width}`);
  }
  // Words that run past the box they stand in (a long Punjabi label on a narrow button).
  for (const b of l.all) if (b.runs && b.w > 2) { let u = up.get(b); while (u && u.type !== 'RnPressable' && u.type !== 'RnScrollView') u = up.get(u); if (u?.type === 'RnPressable' && (b.x < u.x - 1 || b.x + b.w > u.x + u.w + 1) && u.w > 0) notes.add('overflow', where, `"${textOf(b.node).slice(0, 60)}" is ${Math.round(b.w)} wide in a button of ${Math.round(u.w)}`); }
}
const num = (v) => (typeof v === 'number' ? v : 0);

// ---------- every button of a page ----------
async function explore(make, notes, where, cap = 140) {
  let p = await make(); const done = new Set(), known = new Map(); let opens = 1;
  const key = (b) => (b.header ? 'H:' : '') + b.name + '#' + b.path.split('/').length;
  const look = async () => { notes.page(p, where); notes.words(p, where); await sizes(p, notes, where); for (const b of buttons(p)) { if (!b.name) notes.add('noname', where, 'a button with no name: ' + JSON.stringify(flat(b.node.props.style)).slice(0, 120)); if (!b.disabled && !known.has(key(b))) known.set(key(b), true); } };
  await look();
  if (!p.tree().length && !p.crashed) notes.add('empty', where, 'nothing is drawn');
  // Things to slide: the bellows, the strip under the keys, a tracing pad. They must not break when touched.
  const slides = []; walk(scope(p.tree()), (n) => { if (n.type === 'RnView' && (n.props.onAccessibilityAction || n.props.onResponderGrant)) slides.push(n); if (n.type === 'RnTextInput' && n.props.onChangeText) slides.push(n); });
  for (const n of slides) { const q = n.props; await p.act(() => { if (q.onChangeText) { q.onFocus?.(ev()); q.onChangeText('ਸ'); } q.onAccessibilityAction?.({ nativeEvent: { actionName: 'increment' } }); q.onResponderGrant?.(ev(30, 20)); q.onResponderMove?.(ev(80, 20)); q.onResponderRelease?.({ nativeEvent: { ...ev(80, 20).nativeEvent, touches: [] } }); }); await p.tick(60); notes.page(p, where + ' (slide or type)'); if (n.type === 'RnTextInput') { await p.tick(600); notes.words(p, where); } if (p.crashed) { await p.close(); p = await make(); } }
  for (let k = 0; k < cap; k++) {
    if (p.crashed) { await p.close(); p = await make(); opens++; }
    let b = buttons(p).find((y) => !y.disabled && !done.has(key(y)));
    if (!b) { // a button seen earlier that is not on the page now: open the page again and look for it
      if (![...known.keys()].some((y) => !done.has(y)) || opens > 8) break;
      await p.close(); p = await make(); opens++; b = buttons(p).find((y) => !y.disabled && !done.has(key(y))); if (!b) break;
    }
    done.add(key(b)); notes.pressed++;
    const before = sign(p), navs = p.navs.length, calls = p.calls.length;
    await press(p, b, 80);
    let did = p.navs.length > navs || p.calls.length > calls || p.crashed || sign(p) !== before;
    if (!did) { await p.tick(1500); did = p.navs.length > navs || p.calls.length > calls || sign(p) !== before; }
    const chosen = b.node.props.accessibilityState?.selected || b.node.props.accessibilityState?.checked || b.node.props['aria-pressed'];
    if (!did && !chosen) notes.add('dead', where, b.name.slice(0, 100));
    notes.page(p, where + ' > ' + b.name.slice(0, 60)); notes.words(p, where);
    for (const y of buttons(p)) if (!y.disabled) known.set(key(y), true);
    if (sign(p) !== before) await sizes(p, notes, where + ' > ' + b.name.slice(0, 40));
  }
  notes.page(p, where); await p.close();
  return p;
}

// ---------- the jobs ----------
const S = (job, extra = {}) => ({ root, file: process.env.LAB_FILE, lang: job.lang, age: job.age, ...extra });
const done = (ids) => ({ 'sangat-saathi:harmonium:v1': { v: 1, reached: 10, passed: [], pieces: {}, steps: ids, days: [DAY], settings: {} } });
const coursePassed = (ids, items = {}) => ({ 'sangat-saathi:learn:course:v1': { v: 1, passed: ids, page: {}, items, best: {} } });
const spot = async (p, notes, where) => { notes.page(p, where); notes.words(p, where); };
const JOBS = {
  async 'learn-steps'(job, notes) { // every step, first page to finished check
    const p0 = await open(S(job, { path: '/learn' })), steps = p0.exports.course.COURSE; await p0.close();
    for (let i = job.from; i < Math.min(steps.length, job.to); i++) {
      const id = steps[i].id, where = `/learn/step?n=${i} (${id})${job.wrong ? ' wrong answers' : ''}`;
      const p = await open(S(job, { path: `/learn/step?n=${i}`, storage: coursePassed(steps.slice(0, i).map((s) => s.id)) }));
      const table = job.wrong ? [...FORWARD, 'Try the check again'] : FORWARD; let tries = 0, asked = 0;
      const r = await goThrough(p, { wrong: job.wrong, table: FORWARD, on: async (q) => { await spot(q, notes, where); if (question(q)) asked++; }, until: job.wrong ? (q) => { const b = forward(q, ['Try the check again']); return !!b; } : undefined });
      const saved = JSON.parse(p.storage.get('sangat-saathi:learn:course:v1') ?? '{}');
      const passed = (saved.passed ?? []).includes(id);
      if (!r.ok) notes.add('stuck', where, r.why + ' after ' + r.log.slice(-3).join(', '));
      else if (!job.wrong && !passed) notes.add('stuck', where, 'gone through to the end, but the step is not saved as passed');
      if (job.wrong && r.to === 'end') { await sizes(p, notes, where + ' not yet'); }
      notes.page(p, where); notes.lessons.push({ where, ok: r.ok, passed, did: r.log.length, questions: r.log.filter((l) => /^answered/.test(l)).length, to: r.to }); await p.close();
    }
  },
  async 'harm-steps'(job, notes) { // every step, learn to recap, on the keys
    const p0 = await open(S(job, { path: '/harmonium' })), steps = p0.exports.harmCourse.courseFor(true); await p0.close();
    for (let i = job.from; i < Math.min(steps.length, job.to); i++) {
      const id = steps[i].id, where = `/harmonium/step?id=${id} (${i + 1})${job.wrong ? ' wrong keys' : ''}`;
      const p = await open(S(job, { path: `/harmonium/step?id=${id}`, storage: done(steps.slice(0, i).map((s) => s.id)) }));
      let last = ''; const r = await goThrough(p, { wrong: job.wrong, hold: 9000, on: async (q) => { const f = sign(q).length + ''; if (f !== last) { last = f; await spot(q, notes, where); } } });
      const saved = JSON.parse(p.storage.get('sangat-saathi:harmonium:v1') ?? '{}'), passed = (saved.steps ?? []).includes(id);
      if (!r.ok) notes.add('stuck', where, r.why + ' after ' + r.log.slice(-3).join(', '));
      else if (!passed) notes.add('stuck', where, 'gone through to the end, but the step is not saved as done');
      notes.page(p, where); notes.lessons.push({ where, ok: r.ok, passed, did: r.log.length, to: r.to }); await p.close();
    }
  },
  async rounds(job, notes) { // levels, games, placement, review, missed
    const p0 = await open(S(job, { path: '/learn' })), steps = p0.exports.course.COURSE, games = p0.exports.learnLogic.GAMES.map((g) => g.id); await p0.close();
    const all = steps.map((s) => s.id), weak = { 'letter:ਕ': { box: 0, due: DAY, seen: 3, right: 1 }, 'vowel:kanna': { box: 0, due: DAY, seen: 2, right: 0 }, 'letter:ਖ': { box: 0, due: DAY, seen: 2, right: 0 } };
    const list = [...Array.from({ length: 10 }, (_, i) => `/learn/play?level=${i + 1}`), ...games.map((g) => `/learn/play?game=${g}`), ...games.flatMap((g) => [6, 20].map((n) => `/learn/play?step=${n}&game=${g}`)), '/learn/placement', '/learn/play?review=1&step=20', '/learn/missed'];
    for (const url of list.filter((_, i) => i % job.of === job.part)) {
      const p = await open(S(job, { path: url, learn: { reached: 10, answers: {}, items: {}, days: [], today: { day: '', answered: 0, right: 0 } }, storage: { ...coursePassed(all.slice(0, 22), weak), 'sangat-saathi:learn:coach:v1': { v: 1, miss: { 'L:ਕ': { n: 2, last: DAY }, 'L:ਖ': { n: 1, last: DAY }, 'V:kanna': { n: 1, last: DAY } } } } }));
      let slip = 0; const table = ['Start', 'Begin', 'Start the check', 'Start the short check', 'Ready', ...FORWARD.filter((f) => f !== 'Done')];
      const r = await goThrough(p, { max: 160, table, on: (q) => spot(q, notes, url), until: (q) => !!forward(q, ['Play again', 'Start at Level {n}', 'Practise again', 'Go to Level {n}', 'Start Level {n}', 'Open Level {n}']) });
      const here = p.tree().map(textOf).join(' ').slice(0, 160);
      if (!r.ok) notes.add('stuck', url, r.why + ' | ' + here); notes.page(p, url);
      notes.lessons.push({ where: url, ok: r.ok, did: r.log.length, questions: r.log.filter((l) => /^answered/.test(l)).length, to: r.to }); await p.close();
    }
  },
  async keys(job, notes) { // the tutor's levels, every piece, the falling notes
    const p0 = await open(S(job, { path: '/harmonium' })); const E = p0.exports; const levels = E.tutorLessons.LEVELS.map((l) => l.id); await p0.close();
    const list = [...levels.map((l) => `/harmonium/tutor-play?level=${l}`), `/harmonium/tutor-play?level=${levels[3]}&practice=1`, ...job.pieces.map((id) => `/harmonium/play?id=${id}`)];
    for (const url of list.filter((_, i) => i % job.of === job.part)) {
      const p = await open(S(job, { path: url, net: { '/api/harmonium/shabads': SHABADS }, storage: { ...done(E.harmCourse.courseFor(true).map((s) => s.id)), 'sangat-saathi:harmonium:tutor:v1': { v: 1, reached: 15, best: {}, weak: { v: 1, notes: { 4: 3, 16: 2 }, steps: {} } } } }));
      const end = ['Play again', 'Play this level again', 'Try again', 'Practise again', 'Next: level {n}, {title}', 'Try level {n}: {title}']; const start = forward(p, ['Start', 'Start practice']); if (start) await press(p, start, 4500);
      let last = 0; const r = await goThrough(p, { hold: 200, max: 500, table: [], on: async (q) => { if (last++ % 40 === 0) await spot(q, notes, url); }, until: (q) => !!forward(q, end) });
      if (!r.ok) notes.add('stuck', url, r.why); else { await spot(p, notes, url); await sizes(p, notes, url + ' result'); }
      notes.page(p, url); notes.lessons.push({ where: url, ok: r.ok, did: r.log.length }); await p.close();
    }
  },
  async days(job, notes) { // the 30-day course: each day opens, and can be finished once its pieces are played
    const pieces = Object.fromEntries(job.pieces.map((id) => [id, { passed: true, tries: 1, best: 1 }]));
    for (let n = job.from; n <= job.to; n++) {
      const url = `/harmonium/day?n=${n}`, before = Object.fromEntries(Array.from({ length: n - 1 }, (_, i) => [i + 1, '2026-12-01'])), store = done([]); store['sangat-saathi:harmonium:v1'].pieces = pieces;
      const p = await open(S(job, { path: url, storage: { ...store, 'sangat-saathi:harmcourse:v1': { v: 1, done: before } } }));
      await spot(p, notes, url); await sizes(p, notes, url);
      const others = buttons(p).filter((b) => !b.disabled && !b.header), f = forward(p, ['Finish day {n}', 'I practised this']);
      for (const b of others) if (b.name !== f?.name) { const c = p.navs.length; await press(p, b); notes.pressed++; if (p.navs.length === c) notes.add('dead', url, b.name); }
      if (!f) notes.add('stuck', url, 'the day cannot be finished: ' + others.map((b) => b.name).join(' / ')); else { await press(p, f); notes.pressed++; if (!JSON.parse(p.storage.get('sangat-saathi:harmcourse:v1')).done[n]) notes.add('stuck', url, 'finishing the day is not saved'); }
      notes.page(p, url); notes.lessons.push({ where: url, ok: !!f }); await p.close();
    }
  },
  async explore(job, notes) { const sc = PAGES[job.page]; await explore(() => open(S(job, { net: { '/api/harmonium/shabads': SHABADS }, ...sc, age: sc.age === null ? undefined : job.age })), notes, job.page); },
  async follow(job, notes) { // every address a button led to: the route is there and the page opens
    for (const to of job.urls) {
      const u = to.split('#')[0], p = u.split('?')[0].replace(/\/$/, '') || '/';
      if (!routeExists(p)) { notes.add('route', to, 'no page in routes/ for this address'); continue; }
      if (!/^\/(learn|harmonium)(\/|$)/.test(p)) continue;
      const pg = await open(S(job, { path: u, net: { '/api/harmonium/shabads': SHABADS }, learn: { reached: 10, answers: {}, items: {}, days: [], today: { day: '', answered: 0, right: 0 } }, storage: { ...done(['what', 'parts', 'sit', 'pump', 'find-sa', 'octaves', 'sa-re-ga', 'ma-to-ni', 'all-seven', 'komal', 'tivra', 'twelve', 'aroh', 'avroh', 'up-down', 'fingers', 'three-notes', 'five-notes', 'drone-sa', 'drone-pa', 'beat', 'hold', 'clicks', 'stepping', 'echo', 'read']), 'sangat-saathi:harmcourse:v1': { v: 1, done: Object.fromEntries(Array.from({ length: 29 }, (_, i) => [i + 1, '2026-12-01'])) }, 'sangat-saathi:harmonium:tutor:v1': { v: 1, reached: 15, best: {}, weak: { notes: {} } } } }));
      const t = pg.tree().map(textOf).join(' '); if (/is not available|not switched on|cannot be found/i.test(t)) notes.add('route', to, 'opens a page that says: ' + t.slice(0, 100)); if (!t.trim()) notes.add('empty', to, 'nothing is drawn');
      notes.page(pg, to); notes.lessons.push({ where: to, ok: true }); await pg.close();
    }
  },
};
const routeExists = (p) => { const base = path.join(root, 'routes'); const parts = p.split('/').filter(Boolean); const rec = (dir, i) => { if (!fs.existsSync(dir)) return false; const names = fs.readdirSync(dir); if (i === parts.length) return names.includes('index.tsx') || names.filter((n) => /^\(/.test(n)).some((g) => rec(path.join(dir, g), i)); const want = parts[i], lastOne = i === parts.length - 1; if (lastOne && names.includes(want + '.tsx')) return true; if (names.includes(want) && rec(path.join(dir, want), i + 1)) return true; if (lastOne && names.some((n) => /^\[.*\]\.tsx$/.test(n))) return true; return names.filter((n) => /^\(|^\[[^\]]+\]$/.test(n) && !n.endsWith('.tsx')).some((g) => rec(path.join(dir, g), /^\(/.test(g) ? i : i + 1)); }; return rec(base, 0); };

const some = coursePassed(['intro', 'carriers', 'row-1', 'row-2'], { 'letter:ਕ': { box: 0, due: DAY, seen: 3, right: 1 }, 'letter:ਖ': { box: 0, due: DAY, seen: 2, right: 0 } });
const FIRST = ['what', 'parts', 'sit', 'pump', 'find-sa', 'octaves', 'sa-re-ga'];
const missH = { 'sangat-saathi:harmonium:misses:v1': { v: 1, notes: { 4: 3, 16: 2 }, steps: { 'sa-re-ga': 2 } } };
/** Pages pressed all over. A new page or state of a page: one line here. */
const toCheck = async (p) => { for (let i = 0; i < 40 && !question(p); i++) { const f = forward(p, ['Start the quick check', 'Quick check', 'Next page', 'Next']); if (!f) return; await press(p, f); } };
const PAGES = {
  '/learn': { path: '/learn' }, '/learn first open': { path: '/learn', age: null }, '/learn under way': { path: '/learn', storage: some, learn: { reached: 3, placed: 2, mode: 'normal', answers: { 1: [1, 1, 1, 0, 1, 1] }, items: {}, days: [DAY], today: { day: DAY, answered: 6, right: 5 } } },
  '/learn finished': { path: '/learn', learn: { reached: 8, placed: 6, answers: {}, items: {}, days: [], today: { day: '', answered: 0, right: 0 } } },
  '/learn/course': { path: '/learn/course', storage: some }, '/learn/letters': { path: '/learn/letters' }, '/learn/barakhadi': { path: '/learn/barakhadi' }, '/learn/progress': { path: '/learn/progress' }, '/learn/record': { path: '/learn/record' },
  '/learn/level 1': { path: '/learn/level?n=1' }, '/learn/level 5': { path: '/learn/level?n=5', learn: { reached: 6, answers: {}, items: {}, days: [], today: { day: '', answered: 0, right: 0 } } }, '/learn/placement': { path: '/learn/placement' }, '/learn/missed': { path: '/learn/missed' }, '/learn/missed some': { path: '/learn/missed', storage: { 'sangat-saathi:learn:coach:v1': { v: 1, miss: { 'L:ਕ': { n: 2, last: DAY }, 'V:kanna': { n: 1, last: DAY } } } } }, '/learn/play': { path: '/learn/play?game=letter-pop' },
  '/learn/step 1': { path: '/learn/step?n=0' }, '/learn/step 2': { path: '/learn/step?n=1' }, '/learn/step 12': { path: '/learn/step?n=11' }, '/learn/step 27': { path: '/learn/step?n=26' }, '/learn/step check': { path: '/learn/step?n=2', then: toCheck },
  '/learn no voice': { path: '/learn/step?n=1', voices: ['en-IN'] },
  '/harmonium': { path: '/harmonium' }, '/harmonium first open': { path: '/harmonium', age: null }, '/harmonium under way': { path: '/harmonium', storage: { ...done(FIRST), ...missH } },
  '/harmonium/step what': { path: '/harmonium/step?id=what' }, '/harmonium/step pump': { path: '/harmonium/step?id=pump', storage: done(FIRST) }, '/harmonium/step sa-re-ga': { path: '/harmonium/step?id=sa-re-ga', storage: done(FIRST) }, '/harmonium/step locked': { path: '/harmonium/step?id=read' }, '/harmonium/step unknown': { path: '/harmonium/step?id=nothing' },
  '/harmonium/step try': { path: '/harmonium/step?id=sa-re-ga', storage: done(FIRST), then: async (p) => { const f = forward(p, ['Now you try', 'Try it']); if (f) await press(p, f); } },
  '/harmonium/instrument': { path: '/harmonium/instrument' }, '/harmonium/instrument sideways': { path: '/harmonium/instrument', width: 844, height: 390 }, '/harmonium/practice': { path: '/harmonium/practice' }, '/harmonium/play': { path: '/harmonium/play?id=__first' }, '/harmonium/lesson': { path: '/harmonium/lesson?code=H4', storage: done(FIRST) }, '/harmonium/missed': { path: '/harmonium/missed', storage: missH },
  '/harmonium/game': { path: '/harmonium/game' }, '/harmonium/game-play': { path: '/harmonium/game-play?id=__first' }, '/harmonium/drone': { path: '/harmonium/drone' }, '/harmonium/key': { path: '/harmonium/key' }, '/harmonium/glossary': { path: '/harmonium/glossary' }, '/harmonium/shabads': { path: '/harmonium/shabads' }, '/harmonium/shabads offline': { path: '/harmonium/shabads', net: {} }, '/harmonium/shabad': { path: '/harmonium/shabad?id=sh-123' },
  '/harmonium/days': { path: '/harmonium/days', storage: { 'sangat-saathi:harmcourse:v1': { v: 1, done: { 1: '2026-12-24', 2: '2026-12-25' } } } }, '/harmonium/tutor': { path: '/harmonium/tutor' }, '/harmonium/tutor-play': { path: '/harmonium/tutor-play?level=__first' },
};

if (process.env.LAB_WORKER) {
  process.on('message', async (job) => {
    const t = Date.now(), notes = new Notes(job);
    if (job.first) for (const s of Object.values(PAGES)) s.path = s.path.replace(/play\?id=__first/, 'play?id=' + job.first.piece).replace('level=__first', 'level=' + job.first.level);
    for (const s of Object.values(PAGES)) if (s.then && !s.wrapped) s.wrapped = true;
    try { await JOBS[job.kind](job, notes); } catch (e) { notes.add('lab', job.kind + ' ' + (job.page ?? job.from ?? ''), 'the lab itself failed: ' + e.stack.split('\n').slice(0, 4).join(' ')); }
    process.send({ job: { ...job, pieces: undefined, urls: undefined }, ms: Date.now() - t, issues: notes.issues, navs: [...notes.navs], pressed: notes.pressed, english: [...notes.english], lessons: notes.lessons });
  });
  process.send('ready');
} else if (process.argv[1] === ME) {
  const t0 = Date.now(), file = await bundle(root), out = path.resolve(process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : path.join(path.dirname(ME), 'out', path.basename(root), 'press.json'));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const p = await open({ root, file, path: '/harmonium/practice', age: 'adults' });
  const pieces = readPieces(), level = p.exports.tutorLessons.LEVELS[0].id, nL = p.exports.course.COURSE.length, nH = p.exports.harmCourse.courseFor(true).length; await p.close();
  const who = [['en', 'adults'], ['pa', 'seniors'], ['hi', 'little']].filter(([l]) => !arg('lang') || arg('lang').split(',').includes(l));
  const jobs = []; const only = arg('only')?.split(',');
  const push = (j) => { if (!only || only.includes(j.kind)) jobs.push({ first: { piece: pieces[0], level }, ...j }); };
  for (const [lang, age] of who) {
    for (let a = 0; a < nL; a += 5) { push({ kind: 'learn-steps', lang, age, from: a, to: a + 5 }); if (lang !== 'hi') push({ kind: 'learn-steps', lang, age, from: a, to: a + 5, wrong: true }); }
    for (let a = 0; a < nH; a += 6) { push({ kind: 'harm-steps', lang, age, from: a, to: a + 6 }); if (lang === 'en') push({ kind: 'harm-steps', lang, age, from: a, to: a + 6, wrong: true }); }
    for (let k = 0; k < 3; k++) push({ kind: 'rounds', lang, age, part: k, of: 3 });
    const some2 = lang === 'en' ? pieces : pieces.filter((_, i) => i % 9 === 0); const of = lang === 'en' ? 8 : 2; for (let k = 0; k < of; k++) push({ kind: 'keys', lang, age, part: k, of, pieces: some2 });
    for (let a = 1; a <= 30; a += 10) push({ kind: 'days', lang, age, from: a, to: a + 9, pieces });
    for (const page of Object.keys(PAGES)) push({ kind: 'explore', lang, age, page });
  }
  const results = await pool(jobs, file);
  const urls = [...new Set(results.flatMap((r) => r.navs))].sort();
  if (!only) { const N = 6; results.push(...await pool(Array.from({ length: N }, (_, k) => ({ kind: 'follow', lang: 'en', age: 'adults', urls: urls.filter((_, i) => i % N === k), first: { piece: pieces[0], level } })), file)); }
  report(results, urls, out, t0);
  process.exit(0);
}
// The practice pieces the app carries (src/data/seed): their ids open /harmonium/play.
function readPieces() { const dir = path.join(root, 'src/data/seed'), ids = []; for (const f of ['harmonium_exercises.json', 'harmonium_melodies.json']) ids.push(...JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).map((x) => x.id)); return ids; }
async function pool(jobs, file) {
  const N = Math.max(1, Math.min(Number(arg('procs', os.cpus().length)), jobs.length)), out = [], q = [...jobs].sort((a, b) => weight(b) - weight(a));
  await Promise.all(Array.from({ length: N }, () => new Promise((ok) => {
    let c, cur = null, n = 0;
    const start = () => { c = fork(ME, [root, '--'], { env: { ...process.env, LAB_WORKER: '1', LAB_FILE: file }, execArgv: ['--max-old-space-size=1800'], stdio: ['ignore', 'inherit', 'inherit', 'ipc'] });
      c.on('message', (m) => { if (m !== 'ready') { out.push(m); cur = null; if (++n % 14 === 0) { c.removeAllListeners('exit'); c.kill(); return start(); } } cur = q.shift() ?? null; if (cur) c.send(cur); else { c.removeAllListeners('exit'); c.kill(); ok(); } });
      c.on('exit', (code) => { if (cur) out.push({ job: cur, ms: 0, issues: [{ kind: 'lab', where: cur.kind + ' ' + (cur.page ?? ''), what: 'the process ended with ' + code, lang: cur.lang }], navs: [], pressed: 0, english: [], lessons: [] }); cur = null; if (q.length) start(); else ok(); }); };
    start();
  })));
  return out;
}
function weight(j) { return ({ keys: 6, 'learn-steps': 5, rounds: 5, 'harm-steps': 4, explore: 2, days: 1, follow: 3 }[j.kind] ?? 1); }
function report(results, urls, out, t0) {
  const issues = results.flatMap((r) => r.issues), by = {}; for (const i of issues) { const k = `${i.kind}|${i.where}|${i.what}`; (by[k] ??= { kind: i.kind, where: i.where, what: i.what, in: [] }).in.push(i.lang); }
  const list = Object.values(by).map((x) => ({ ...x, in: [...new Set(x.in)].join(',') })), count = {}; list.forEach((x) => (count[x.kind] = (count[x.kind] ?? 0) + 1));
  const english = {}; results.forEach((r) => r.english.forEach((e) => { const [w, s] = e.split(' :: '); (english[s] ??= { in: new Set(), where: w }).in.add(r.job.lang); }));
  const lessons = results.flatMap((r) => r.lessons.map((l) => ({ ...l, lang: r.job.lang }))), pressed = results.reduce((a, r) => a + r.pressed, 0);
  const sum = { repo: root, seconds: Math.round((Date.now() - t0) / 1000), buttonsPressed: pressed, lessonsGoneThrough: lessons.length, lessonsNotFinished: lessons.filter((l) => !l.ok).length, addresses: urls.length, counts: count, englishLeft: Object.keys(english).length };
  fs.writeFileSync(out, JSON.stringify({ ...sum, issues: list, english: Object.entries(english).map(([s, v]) => ({ text: s, in: [...v.in].join(','), where: v.where })), lessons, urls, slowest: [...results].sort((a, b) => b.ms - a.ms).slice(0, 12).map((r) => [r.job.kind, r.job.page ?? r.job.from ?? r.job.part, r.job.lang, r.ms]) }, null, 1));
  const order = ['lab', 'crash', 'error', 'stuck', 'route', 'empty', 'dead', 'noname', 'small', 'outside', 'overflow'];
  const text = [`${JSON.stringify(sum)}`, ...order.flatMap((k) => { const l = list.filter((x) => x.kind === k); return l.length ? [`\n${k} (${l.length})`, ...l.slice(0, 40).map((x) => `  [${x.in}] ${x.where}: ${x.what}`)] : []; }), Object.keys(english).length ? `\nstill in English (${Object.keys(english).length})` : '', ...Object.entries(english).slice(0, 60).map(([s, v]) => `  [${[...v.in].join(',')}] ${v.where}: ${s}`)].join('\n');
  fs.writeFileSync(out.replace(/\.json$/, '.txt'), text + '\n'); console.log(text.slice(0, 9000)); console.log('-> ' + out);
}
