// Hands for the lab: finds buttons by walking the tree, presses them as a finger does, and goes through a lesson.
import { flat, textOf } from './layout.mjs';

// ---------- the words of the app, in the language on the screen ----------
/** Every way the app may write this English in the page's language, as one test. {holes} match anything. */
export function says(page, en) {
  const w = page.exports.words, l = page.lang, out = new Set([en]);
  if (l !== 'en') for (const f of [() => w.chromeText(l, en), () => w.saidIn(l, en, 'learn'), () => w.courseText(l, en), () => w.harmText(l, en)]) { try { const v = f(); if (typeof v === 'string' && v) out.add(v); } catch {} }
  return new RegExp('^(' + [...out].map((s) => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{\w+\\?\}/g, '.+')).join('|') + ')$', 's');
}
// The controls that move a lesson on, in the order they are looked for. Add a new design's words here.
export const FORWARD = [
  'Now you try', 'Try it', 'Next', 'Next page', 'Carry on', 'Continue', 'See how I did', 'Got it', 'I have read it',
  'Start the quick check', 'Take the quick check again', 'Quick check', 'I have read along',
  'Next: step {n}', 'Next: step {n}, {title}', 'Next lesson', 'Next lesson: {title}', 'Next step', 'Finish', 'Done',
  'All steps done: back to Start here', 'All steps', 'All lessons', 'Back to all lessons',
];

// ---------- the tree ----------
export const nameOf = (n) => n.props?.accessibilityLabel ?? textOf(n).trim();
export function walk(tree, f, path = '', up = []) { (Array.isArray(tree) ? tree : [tree]).forEach((n, i) => { if (!n || typeof n === 'string') return; f(n, path + '/' + i, up); walk(n.children ?? [], f, path + '/' + i, [...up, n]); }); }
export function scope(tree) { let modal = null; walk(tree, (n) => { if (n.type === 'RnModal') modal = n; }); return modal ? [modal] : tree; }
export function buttons(page) {
  const out = [];
  walk(scope(page.tree()), (n, path, up) => { if (n.type === 'RnPressable' || (n.type === 'RnText' && n.props.onPress)) out.push({ node: n, path, name: nameOf(n), disabled: !!n.props.disabled || !n.props.onPress, header: up.some((u) => u.type === 'RnHeader') }); });
  return out;
}
export function sign(page) { // what a person could see or hear about the page, as one string
  const out = []; walk(page.tree(), (n) => { const s = flat(n.props?.style), a = n.props ?? {}; out.push(n.type, a.accessibilityLabel ?? '', JSON.stringify(a.accessibilityState ?? ''), a.accessibilityValue ? JSON.stringify(a.accessibilityValue) : '', s.backgroundColor ?? '', s.borderColor ?? '', s.width ?? '', s.opacity ?? '', a.value ?? '', a.d ?? '', a.title ?? ''); (n.children ?? []).forEach((c) => typeof c === 'string' && out.push(c)); }); return out.join('|');
}
export const ev = (x = 5, y = 5, extra = {}) => ({ nativeEvent: { locationX: x, locationY: y, pageX: x, pageY: y, touches: [{ pageX: x, pageY: y, locationX: x, locationY: y, identifier: 0 }], changedTouches: [], timestamp: 0 }, stopPropagation() {}, preventDefault() {}, persist() {}, ...extra });
export async function press(page, b, wait = 60) { const p = (b.node ?? b).props; await page.act(() => { p.onPressIn?.(ev()); p.onPress?.(ev()); p.onPressOut?.(ev()); }); await page.tick(wait); }

// ---------- answering a question ----------
const inst = (page, test) => page.root.findAll((n) => typeof n.type !== 'string' && test(n), { deep: true });
/** The question on the screen that waits for an answer (any game of src/learn/games.tsx, wherever it stands). */
export function question(page) { const f = inst(page, (n) => n.props?.q && typeof n.props.onSolved === 'function' && !n.props.solved); return f[f.length - 1] ?? null; }
const hosts = (i, type) => i.findAll((n) => n.type === type, { deep: true });
const bubble = (g, text, test = () => true) => inst({ root: g }, (n) => /^Bubble\d*$/.test(n.type?.name ?? '') && n.props.text === text && typeof n.props.onPress === 'function' && !['right', 'faded', 'tried', 'chosen'].includes(n.props.state ?? 'idle') && test(n))[0];
async function tapInst(page, b) { const h = b && hosts(b, 'RnPressable')[0]; if (!h) return false; await press(page, { node: h }); return true; }
export async function answer(page, g, { wrong = false } = {}) {
  const q = g.props.q;
  const again = () => question(page) ?? g;
  if (q.kind === 'pick') {
    const order = q.options.findIndex((o) => o.id === q.answer);
    const at = (gg, i) => inst({ root: gg }, (n) => /^Bubble\d*$/.test(n.type?.name ?? ''))[i];
    if (wrong) { await tapInst(page, at(g, order ? 0 : 1)); if (question(page) !== null) await tapInst(page, at(again(), order === q.options.length - 1 ? Math.max(0, order - 1) : q.options.length - 1)); }
    if (question(page)?.props.q === q) return tapInst(page, at(again(), order));
    return true;
  }
  if (q.kind === 'build') {
    if (wrong && q.answer.length > 1) for (const t of [...q.answer].reverse()) { const b = bubble(again(), t); if (!b || question(page)?.props.q !== q) break; await tapInst(page, b); }
    for (let k = 0; k < 40 && question(page)?.props.q === q; k++) {
      const gg = again(), placed = inst({ root: gg }, (n) => /^Bubble\d*$/.test(n.type?.name ?? '') && n.props.state === 'chosen').map((n) => n.props.text);
      const next = q.answer[placed.length]; if (next === undefined || placed.some((t, i) => t !== q.answer[i])) { const re = buttons(page).find((b) => says(page, 'Start again').test(b.name) && !b.disabled); if (!re) return false; await press(page, re); continue; }
      if (!(await tapInst(page, bubble(gg, next)))) return false;
    }
    return true;
  }
  if (q.kind === 'match') {
    if (wrong && q.pairs.length > 1) { const L = inst({ root: again() }, (n) => /^Bubble\d*$/.test(n.type?.name ?? '')); await tapInst(page, L[0]); const R = inst({ root: again() }, (n) => /^Bubble\d*$/.test(n.type?.name ?? '')).slice(q.pairs.length); await tapInst(page, R.find((b) => b.props.text !== q.pairs[0].right && b.props.gurmukhi === q.pairs[0].rightG) ?? R[1]); }
    // The partner is found by trying: a translated meaning may read in another way than the question's own English.
    for (const [i, p] of q.pairs.entries()) for (let k = 0; k < q.pairs.length; k++) {
      if (question(page)?.props.q !== q) return true;
      const all = inst({ root: again() }, (n) => /^Bubble\d*$/.test(n.type?.name ?? '')), l = all[i], R = all.slice(q.pairs.length);
      if (l.props.state === 'right') break;
      const best = R.findIndex((b) => b.props.text === p.right && b.props.state !== 'right');
      const r = R[best >= 0 && k === 0 ? best : k]; if (!r || r.props.state === 'right') continue;
      if (l.props.state !== 'chosen') await tapInst(page, l);
      await tapInst(page, inst({ root: again() }, (n) => /^Bubble\d*$/.test(n.type?.name ?? '')).slice(q.pairs.length)[R.indexOf(r)]);
    }
    return question(page)?.props.q !== q;
  }
  if (q.kind === 'trace') {
    const pad = hosts(g, 'RnView').find((n) => n.props.onResponderGrant && n.props.onResponderMove); const s = flat(pad.props.style);
    if (wrong) { const done = buttons(page).find((b) => says(page, 'Done').test(b.name)); await page.act(() => { pad.props.onResponderGrant(ev(5, 5)); pad.props.onResponderMove(ev(20, 20)); pad.props.onResponderRelease(ev(20, 20)); }); if (done) await press(page, buttons(page).find((b) => says(page, 'Done').test(b.name))); }
    await page.act(() => { for (let y = 0.06; y < 0.96; y += 0.08) { pad.props.onResponderGrant(ev(s.width * 0.08, s.height * y)); for (let x = 0.08; x < 0.95; x += 0.04) pad.props.onResponderMove(ev(s.width * x, s.height * y)); pad.props.onResponderRelease(ev(0, 0)); } });
    const d = buttons(page).find((b) => says(page, 'Done').test(b.name) && !b.disabled); if (!d) return false; await press(page, d);
    return question(page)?.props.q !== q;
  }
  return false; // speak and read: their own button ("Carry on", "I have read it") moves on
}

// ---------- the keys ----------
export function keyboard(page) { const f = inst(page, (n) => typeof n.type === 'function' && n.props?.whiteW > 0 && n.props.keyH > 0 && typeof n.props.onDown === 'function'); return f[0] ?? null; }
export async function playKey(page, kb, k, hold = 120) {
  const ks = [].concat(k); k = ks[0];
  const pad = hosts(kb, 'RnView').find((n) => n.props.onResponderGrant); if (!pad) return false;
  const lay = page.exports.harmLogic.keyboardLayout(kb.props.whiteW, kb.props.keyH), r = lay.keys[k]; if (!r) return false;
  const spot = (q) => ({ pageX: q.x + q.w / 2, pageY: q.black ? q.h * 0.4 : kb.props.keyH * 0.85, locationX: q.x + q.w / 2, locationY: q.black ? q.h * 0.4 : kb.props.keyH * 0.85 });
  const s0 = spot(r), e = ev(s0.pageX, s0.pageY); e.nativeEvent.touches = ks.map((q, i) => ({ ...spot(lay.keys[q]), identifier: i }));
  await page.act(() => pad.props.onResponderGrant(e)); await page.tick(hold);
  const live = hosts(keyboard(page) ?? kb, 'RnView').find((n) => n.props.onResponderGrant) ?? pad;
  await page.act(() => (live.props.onResponderRelease ?? pad.props.onResponderRelease)({ ...e, nativeEvent: { ...e.nativeEvent, touches: [] } })); await page.tick(80);
  return true;
}
/** What a harmonium step asks for besides keys: a part to tap, a line to tick, a stroke, a beat. */
export async function handWork(page) {
  const by = (t) => inst(page, t)[0];
  const parts = by((n) => n.props?.glow && typeof n.props.onTap === 'function' && 'done' in n.props);
  if (parts) { const i = ['bellows', 'stops', 'drone', 'keys'].indexOf(parts.props.glow); const h = hosts(parts, 'RnPressable'); return h[i] ? (await press(page, { node: h[i] }), true) : false; }
  const list = by((n) => Array.isArray(n.props?.checks) && typeof n.props.onTap === 'function'); if (list) { const h = hosts(list, 'RnPressable')[list.props.at]; return h ? (await press(page, { node: h }), true) : false; }
  const pump = by((n) => typeof n.props?.onStroke === 'function' && 'total' in n.props); if (pump) { const v = hosts(pump, 'RnView').find((n) => n.props.onResponderGrant); await page.act(() => { v.props.onLayout?.({ nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 96 } } }); v.props.onResponderGrant(ev(20, 20)); }); const v2 = hosts(by((n) => typeof n.props?.onStroke === 'function' && 'total' in n.props), 'RnView').find((n) => n.props.onResponderGrant); await page.act(() => { v2.props.onResponderMove(ev(200, 20)); v2.props.onResponderRelease(ev(250, 20)); }); await page.tick(60); return true; }
  const taal = by((n) => Array.isArray(n.props?.beats) && typeof n.props.onBeat === 'function'); if (taal) { const want = taal.props.beats[taal.props.at]; const h = hosts(taal, 'RnPressable')[['clap', 'wave', 'tap'].indexOf(want)]; if (!h) return false; await press(page, { node: h }, 0); await page.tick(700); return true; }
  return false;
}

export const forward = (page, table = FORWARD) => { const bs = buttons(page).filter((b) => !b.disabled && !b.header); for (const en of table) { const re = says(page, en); const b = bs.find((y) => re.test(textOf(y.node).trim()) || re.test(y.name)); if (b) return { ...b, en }; } return null; };
/** Goes through a lesson as a learner does, until it leads to another page. Returns what happened on the way. */
export async function goThrough(page, { wrong = false, hold = 2600, max = 400, table, on, until } = {}) {
  const log = []; let still = 0, slips = 0;
  for (let k = 0; k < max && !page.crashed && !page.navs.length; k++) {
    await on?.(page, log);
    if (until?.(page)) return { log, ok: true, to: 'end' };
    const g = question(page);
    if (g && !['speak', 'read'].includes(g.props.q.kind)) { const q = g.props.q; if (!(await answer(page, g, { wrong }))) { log.push('could not answer: ' + q.kind + ' ' + q.key); return { log, ok: false, why: 'question' }; } log.push('answered ' + q.kind); still = 0; continue; }
    const f = forward(page, table);
    if (f) { log.push('pressed ' + f.en); await press(page, f); still = 0; continue; }
    const kb = keyboard(page), lit = kb?.props.lit ?? [];
    if (lit.length) { if (wrong && slips < 3) { slips++; await playKey(page, kb, (lit[0] + 2) % 36, 120); } else await playKey(page, kb, lit, hold); log.push('key ' + lit[0]); still = 0; continue; }
    if (await handWork(page)) { log.push('hand'); still = 0; continue; }
    if (++still > 14) return { log, ok: false, why: 'nothing leads on; buttons: ' + buttons(page).filter((b) => !b.disabled).map((b) => b.name).slice(0, 12).join(' / ') };
    await page.tick(500);
  }
  return { log, ok: !page.crashed && page.navs.length > 0, to: page.navs[0]?.[1], why: page.crashed ? 'crash' : page.navs.length ? undefined : 'too long' };
}
