// Lays out the rendered tree the way a phone does (yoga, React Native's own engine), with real fonts measuring the text.
import Yoga, { Align, Direction, Display, Edge, FlexDirection, Gutter, Justify, MeasureMode, Overflow, PositionType, Wrap } from 'yoga-layout';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import fs from 'node:fs'; import path from 'node:path';

export const HEADER = 56, STATUS = 28;
let fontsFrom = null;
export function useFonts(root) {
  if (fontsFrom) return; fontsFrom = root;
  const dir = path.join(root, 'assets/fonts');
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.ttf')) GlobalFonts.registerFromPath(path.join(dir, f), f.slice(0, -4));
}
const ctx = createCanvas(10, 10).getContext('2d');
export const flat = (s) => (Array.isArray(s) ? Object.assign({}, ...s.map(flat)) : s && typeof s === 'object' ? s : {});
const FALLBACK = 'MuktaMahee_400Regular, Mukta_400Regular, TiroGurmukhi_400Regular, TiroDevanagariHindi_400Regular';
export const fontOf = (st) => {
  const fam = st.fontFamily ?? 'DejaVu Sans';
  const bold = !st.fontFamily && Number(st.fontWeight ?? 400) >= 600 ? 'bold ' : '';
  return `${bold}${st.fontStyle === 'italic' ? 'italic ' : ''}${st.fontSize ?? 14}px ${fam}, ${FALLBACK}`;
};
const widths = new Map();
export function widthOf(text, st) {
  const f = fontOf(st), k = f + '|' + (st.letterSpacing ?? 0) + '|' + text;
  let w = widths.get(k);
  if (w === undefined) { ctx.font = f; w = ctx.measureText(text).width + (st.letterSpacing ?? 0) * Array.from(text).length; widths.set(k, w); }
  return w;
}
// The words of a Text with everything nested in it: [{ text, style }], each piece in its own style.
export function runsOf(node, inherit = {}) {
  const st = { ...inherit, ...flat(node.props?.style) }, out = [];
  for (const c of node.children ?? []) {
    if (typeof c === 'string') { if (c) out.push({ text: st.textTransform === 'uppercase' ? c.toUpperCase() : c, style: st }); }
    else if (c.type === 'RnText') out.push(...runsOf(c, st));
    else out.push({ box: c, style: st, text: '' });
  }
  return out;
}
export const textOf = (node) => (typeof node === 'string' ? node : (node.children ?? []).map(textOf).join(''));
const lineHeightOf = (st) => st.lineHeight ?? Math.round((st.fontSize ?? 14) * 1.35);
// Breaks the pieces into lines no wider than `max`; a word that is wider than a line is broken by its clusters.
export function breakText(runs, max, limit) {
  const lines = []; let line = { parts: [], w: 0, h: 0 };
  const push = () => { lines.push(line); line = { parts: [], w: 0, h: 0 }; };
  const seg = new Intl.Segmenter('pa', { granularity: 'grapheme' });
  const put = (text, style, w) => { const last = line.parts[line.parts.length - 1]; if (last && last.style === style) { last.text += text; last.w = widthOf(last.text, style); line.w = line.parts.reduce((a, p) => a + p.w, 0); } else { line.parts.push({ text, style, w }); line.w += w; } line.h = Math.max(line.h, lineHeightOf(style)); };
  // Words may run on over two pieces ("Now" + "."), so a piece only breaks where there is a space.
  for (const r of runs) {
    if (r.box) { const s = flat(r.box.props?.style); line.parts.push({ box: r.box, w: s.width ?? 0, style: r.style }); line.w += s.width ?? 0; continue; }
    r.text.split('\n').forEach((para, pi) => {
      if (pi) { if (!line.h) line.h = lineHeightOf(r.style); push(); }
      for (const tok of para.match(/ +|[^ ]+/g) ?? []) {
        const w = widthOf(tok, r.style);
        if (tok[0] === ' ') { if (line.parts.length) put(tok, r.style, w); continue; }
        if (line.w + w > max + 0.5 && line.parts.length && line.parts.some((p) => p.text?.trim())) push();
        if (w > max + 0.5) { let cur = ''; for (const { segment } of seg.segment(tok)) { if (cur && widthOf(cur + segment, r.style) > max) { put(cur, r.style, widthOf(cur, r.style)); push(); cur = ''; } cur += segment; } if (cur) put(cur, r.style, widthOf(cur, r.style)); continue; }
        put(tok, r.style, w);
      }
    });
  }
  if (line.parts.length || !lines.length) { if (!line.h) line.h = lineHeightOf(runs[0]?.style ?? {}); push(); }
  for (const l of lines) { const p = l.parts[l.parts.length - 1]; if (p?.text) { const cut = p.text.replace(/ +$/, ''); if (cut !== p.text) { l.w -= p.w; p.text = cut; p.w = widthOf(cut, p.style); l.w += p.w; } } }
  let cut = false;
  if (limit && lines.length > limit) { lines.length = limit; cut = true; const l = lines[limit - 1]; let p = l.parts[l.parts.length - 1]; if (p) { while (p.text && l.w + widthOf('…', p.style) > max) { l.w -= p.w; p.text = Array.from(p.text).slice(0, -1).join(''); p.w = widthOf(p.text, p.style); l.w += p.w; } l.w -= p.w; p.text += '…'; p.w = widthOf(p.text, p.style); l.w += p.w; } }
  return { lines, w: Math.max(0, ...lines.map((l) => l.w)), h: lines.reduce((a, l) => a + l.h, 0), cut };
}

const A = { 'flex-start': Align.FlexStart, 'flex-end': Align.FlexEnd, center: Align.Center, stretch: Align.Stretch, baseline: Align.Baseline, auto: Align.Auto, 'space-between': Align.SpaceBetween, 'space-around': Align.SpaceAround, 'space-evenly': Align.SpaceEvenly };
const J = { 'flex-start': Justify.FlexStart, 'flex-end': Justify.FlexEnd, center: Justify.Center, 'space-between': Justify.SpaceBetween, 'space-around': Justify.SpaceAround, 'space-evenly': Justify.SpaceEvenly };
const D = { row: FlexDirection.Row, column: FlexDirection.Column, 'row-reverse': FlexDirection.RowReverse, 'column-reverse': FlexDirection.ColumnReverse };
const cfg = Yoga.Config.create(); cfg.setUseWebDefaults(false); cfg.setPointScaleFactor(0);
const ok = (v) => typeof v === 'number' ? Number.isFinite(v) : typeof v === 'string' && /^(-?[\d.]+%?|auto)$/.test(v);
const val = (v) => (typeof v === 'string' && /^-?[\d.]+$/.test(v) ? Number(v) : v);

function apply(y, s) {
  const set = (k, f) => { if (s[k] !== undefined && s[k] !== null) f(val(s[k])); };
  const len = (k, f) => { if (s[k] !== undefined && s[k] !== null && ok(s[k])) f(val(s[k])); };
  if (s.flex !== undefined) y.setFlex(Number(s.flex));
  len('flexGrow', (v) => y.setFlexGrow(v)); len('flexShrink', (v) => y.setFlexShrink(v)); len('flexBasis', (v) => y.setFlexBasis(v));
  len('width', (v) => y.setWidth(v)); len('height', (v) => y.setHeight(v));
  for (const [k, f] of [['minWidth', 'setMinWidth'], ['minHeight', 'setMinHeight'], ['maxWidth', 'setMaxWidth'], ['maxHeight', 'setMaxHeight']]) len(k, (v) => y[f](v));
  set('flexDirection', (v) => y.setFlexDirection(D[v])); set('flexWrap', (v) => y.setFlexWrap(v === 'wrap' ? Wrap.Wrap : Wrap.NoWrap));
  set('alignItems', (v) => y.setAlignItems(A[v])); set('alignSelf', (v) => y.setAlignSelf(A[v])); set('alignContent', (v) => y.setAlignContent(A[v])); set('justifyContent', (v) => y.setJustifyContent(J[v]));
  for (const [k, f] of [['margin', 'setMargin'], ['padding', 'setPadding']]) for (const [suffix, e] of [['', Edge.All], ['Horizontal', Edge.Horizontal], ['Vertical', Edge.Vertical], ['Top', Edge.Top], ['Bottom', Edge.Bottom], ['Left', Edge.Left], ['Right', Edge.Right], ['Start', Edge.Start], ['End', Edge.End]]) len(k + suffix, (v) => y[f](e, v));
  for (const [k, e] of [['borderWidth', Edge.All], ['borderTopWidth', Edge.Top], ['borderBottomWidth', Edge.Bottom], ['borderLeftWidth', Edge.Left], ['borderRightWidth', Edge.Right]]) len(k, (v) => y.setBorder(e, Number(v)));
  if (s.position === 'absolute') y.setPositionType(PositionType.Absolute);
  for (const [k, e] of [['top', Edge.Top], ['bottom', Edge.Bottom], ['left', Edge.Left], ['right', Edge.Right], ['start', Edge.Start], ['end', Edge.End]]) len(k, (v) => y.setPosition(e, v));
  set('aspectRatio', (v) => y.setAspectRatio(typeof v === 'string' ? v.split('/').map(Number).reduce((a, b) => a / b) : v));
  len('gap', (v) => y.setGap(Gutter.All, v)); len('rowGap', (v) => y.setGap(Gutter.Row, v)); len('columnGap', (v) => y.setGap(Gutter.Column, v));
  if (s.overflow === 'hidden') y.setOverflow(Overflow.Hidden);
  if (s.display === 'none') y.setDisplay(Display.None);
}

const HOLD = new Set(['RnView', 'RnPressable', 'RnScrollView', 'RnModal', 'RnSwitch', 'RnImage', 'RnTextInput', 'RnActivityIndicator', 'SvgSvg', 'RnText', 'LabRoot']);
function make(node, all) {
  const y = Yoga.Node.createWithConfig(cfg), p = node.props ?? {}, s = flat(p.style);
  const b = { node, y, s, kids: [], type: node.type };
  all.push(b);
  if (node.type === 'RnText') {
    apply(y, s);
    const runs = runsOf(node); b.runs = runs;
    y.setMeasureFunc((w, wm) => { const m = breakText(runs, wm === MeasureMode.Undefined ? 1e6 : w, p.numberOfLines); b.cut = m.cut; return { width: Math.ceil(wm === MeasureMode.Exactly ? w : Math.min(m.w, wm === MeasureMode.Undefined ? 1e6 : w)), height: Math.ceil(m.h) }; });
    return b;
  }
  if (node.type === 'SvgSvg') { apply(y, { ...s, width: s.width ?? p.width, height: s.height ?? p.height, ...(p.preserveAspectRatio ? {} : {}) }); return b; }
  if (node.type === 'RnImage') { apply(y, { ...(p.width ? { width: p.width, height: p.height } : {}), ...s }); return b; }
  if (node.type === 'RnActivityIndicator') { apply(y, { width: 24, height: 24, ...s }); return b; }
  if (node.type === 'RnSwitch') { apply(y, { width: 48, height: 28, ...s }); return b; }
  if (node.type === 'RnTextInput') { apply(y, { minHeight: 48, ...s }); return b; }
  if (node.type === 'RnScrollView') { y.setFlexGrow(1); y.setFlexShrink(1); y.setOverflow(Overflow.Scroll); y.setFlexDirection(p.horizontal ? FlexDirection.Row : FlexDirection.Column); }
  if (node.type === 'RnModal') { y.setPositionType(PositionType.Absolute); for (const e of [Edge.Top, Edge.Bottom, Edge.Left, Edge.Right]) y.setPosition(e, 0); }
  apply(y, s);
  if (p.__content) { if (p.__horizontal) y.setFlexDirection(FlexDirection.Row); y.setFlexShrink(0); }
  for (const c of node.children ?? []) { if (typeof c === 'string' || !HOLD.has(c.type)) continue; const k = make(c, all); y.insertChild(k.y, b.kids.length); b.kids.push(k); }
  return b;
}
// The top bar's part of the page (its name, its buttons), wherever the page wrote it.
export function headerOf(tree) { let last = null; const walk = (n) => { if (!n || typeof n === 'string') return; if (Array.isArray(n)) return n.forEach(walk); if (n.type === 'RnHeader') last = { ...(last ?? {}), ...n, props: { ...(last?.props ?? {}), ...Object.fromEntries(Object.entries(n.props).filter(([, v]) => v !== undefined)) } }; (n.children ?? []).forEach(walk); }; walk(tree); return last; }

// layout(tree, { width, height }) -> { root, all } with x, y, w, h on every box, from the top left of the window.
export function layout(tree, { width, height, side = 0 }) {
  const list = (Array.isArray(tree) ? tree : [tree]).filter((n) => n && typeof n !== 'string');
  const head = headerOf(list), top = head && head.props.shown === false ? 0 : HEADER + STATUS;
  const all = [];
  const root = make({ type: 'LabRoot', props: { style: { width: width - side, height: height - top } }, children: list }, all);
  root.y.calculateLayout(width - side, height - top, Direction.LTR);
  const place = (b, x, yy) => { const l = b.y.getComputedLayout(); b.x = x + l.left; b.yy = yy + l.top; b.w = l.width; b.h = l.height; b.pad = b.runs ? { l: b.y.getComputedPadding(Edge.Left) + b.y.getComputedBorder(Edge.Left), r: b.y.getComputedPadding(Edge.Right) + b.y.getComputedBorder(Edge.Right), t: b.y.getComputedPadding(Edge.Top) + b.y.getComputedBorder(Edge.Top) } : null; const at = b.type === 'RnScrollView' && b.node.props.horizontal ? Math.max(0, Math.min(b.node.props.__at?.x ?? 0, (b.kids[0]?.y.getComputedLayout().width ?? 0) - b.w)) : 0; b.kids.forEach((k) => place(k, b.x - at, b.yy)); };
  place(root, side, top);
  root.y.freeRecursive();
  return { root, all, head, top };
}
