// Paints a laid-out page to a canvas: boxes, borders, words in the app's fonts, and the app's line drawings.
import { createCanvas, loadImage, Path2D } from '@napi-rs/canvas';
import { breakText, flat, fontOf, HEADER, STATUS, textOf } from './layout.mjs';

const num = (v, d = 0) => (typeof v === 'string' ? (parseFloat(v) || d) : v ?? d);
const radii = (s, w, h) => { const all = s.borderRadius; const r = [s.borderTopLeftRadius ?? s.borderTopStartRadius ?? all, s.borderTopRightRadius ?? s.borderTopEndRadius ?? all, s.borderBottomRightRadius ?? s.borderBottomEndRadius ?? all, s.borderBottomLeftRadius ?? s.borderBottomStartRadius ?? all].map((v) => (typeof v === 'string' && v.endsWith('%') ? (parseFloat(v) / 100) * Math.min(w, h) : num(v)));
  const k = Math.min(1, w / Math.max(1, r[0] + r[1]), w / Math.max(1, r[2] + r[3]), h / Math.max(1, r[0] + r[3]), h / Math.max(1, r[1] + r[2])); return r.map((v) => v * k); };
function rr(p, x, y, w, h, [a, b, c, d]) { p.moveTo(x + a, y); p.lineTo(x + w - b, y); p.arcTo(x + w, y, x + w, y + b, b); p.lineTo(x + w, y + h - c); p.arcTo(x + w, y + h, x + w - c, y + h, c); p.lineTo(x + d, y + h); p.arcTo(x, y + h, x, y + h - d, d); p.lineTo(x, y + a); p.arcTo(x, y, x + a, y, a); p.closePath(); }

function box(c, b) {
  const s = b.s, { x, yy: y, w, h } = b; if (w <= 0 || h <= 0) return;
  const r = radii(s, w, h), bw = ['Top', 'Right', 'Bottom', 'Left'].map((e) => num(s['border' + e + 'Width'], num(s.borderWidth))), bc = ['Top', 'Right', 'Bottom', 'Left'].map((e) => s['border' + e + 'Color'] ?? s.borderColor ?? '#000');
  const any = bw.some((v) => v > 0);
  const inner = [x + bw[3], y + bw[0], Math.max(0, w - bw[1] - bw[3]), Math.max(0, h - bw[0] - bw[2])];
  const ir = [Math.max(0, r[0] - Math.max(bw[0], bw[3])), Math.max(0, r[1] - Math.max(bw[0], bw[1])), Math.max(0, r[2] - Math.max(bw[1], bw[2])), Math.max(0, r[3] - Math.max(bw[2], bw[3]))];
  if (s.backgroundColor && s.backgroundColor !== 'transparent') { const p = new Path2D(); rr(p, x, y, w, h, r); c.fillStyle = s.backgroundColor; c.fill(p); }
  if (!any) return;
  if (s.borderStyle === 'dashed' || s.borderStyle === 'dotted') { const p = new Path2D(), m = bw[0] / 2; rr(p, x + m, y + m, w - 2 * m, h - 2 * m, r.map((v) => Math.max(0, v - m))); c.save(); c.setLineDash([bw[0] * 3, bw[0] * 2]); c.lineWidth = bw[0]; c.strokeStyle = bc[0]; c.stroke(p); c.restore(); return; }
  const ring = new Path2D(); rr(ring, x, y, w, h, r); rr(ring, ...inner, ir);
  if (new Set(bc.filter((_, i) => bw[i])).size === 1) { c.fillStyle = bc[bw.findIndex((v) => v > 0)]; c.fill(ring, 'evenodd'); return; }
  // Sides of different colours: each side fills the ring inside its own wedge, as a phone does.
  const mx = Math.max(r[0], r[3], bw[3]), nx = Math.max(r[1], r[2], bw[1]), my = Math.max(r[0], r[1], bw[0]), ny = Math.max(r[2], r[3], bw[2]);
  const P = [[[x, y], [x + w, y], [x + w - nx, y + my], [x + mx, y + my]], [[x + w, y], [x + w, y + h], [x + w - nx, y + h - ny], [x + w - nx, y + my]], [[x + w, y + h], [x, y + h], [x + mx, y + h - ny], [x + w - nx, y + h - ny]], [[x, y + h], [x, y], [x + mx, y + my], [x + mx, y + h - ny]]];
  P.forEach((poly, i) => { if (!bw[i]) return; c.save(); c.beginPath(); poly.forEach(([a, bb], k) => (k ? c.lineTo(a, bb) : c.moveTo(a, bb))); c.closePath(); c.clip(); c.fillStyle = bc[i]; c.fill(ring, 'evenodd'); c.restore(); });
}

function words(c, b) {
  const s = b.s, x = b.x + b.pad.l, max = b.w - b.pad.l - b.pad.r; let y = b.yy + b.pad.t;
  const m = breakText(b.runs, max + 1, b.node.props.numberOfLines);
  for (const l of m.lines) {
    let at = x + (s.textAlign === 'center' ? (max - l.w) / 2 : s.textAlign === 'right' ? max - l.w : 0);
    // One baseline for the whole line, taken from its largest font.
    let asc = 0, desc = 0; for (const p of l.parts) { if (p.box) continue; c.font = fontOf(p.style); const q = c.measureText('ਅhg'); asc = Math.max(asc, q.fontBoundingBoxAscent || p.style.fontSize || 14); desc = Math.max(desc, q.fontBoundingBoxDescent || (p.style.fontSize ?? 14) * 0.3); }
    const base = y + (l.h - asc - desc) / 2 + asc;
    for (const p of l.parts) {
      if (p.box) { at += p.w; continue; }
      c.font = fontOf(p.style); c.fillStyle = p.style.color ?? '#000'; c.letterSpacing = `${p.style.letterSpacing ?? 0}px`; c.textBaseline = 'alphabetic'; c.fillText(p.text, at, base); c.letterSpacing = '0px';
      if (/underline/.test(p.style.textDecorationLine ?? '')) c.fillRect(at, base + 2, p.w, 1.2);
      if (/line-through/.test(p.style.textDecorationLine ?? '')) c.fillRect(at, base - (p.style.fontSize ?? 14) * 0.3, p.w, 1.2);
      at += p.w;
    }
    y += l.h;
  }
}

function matrix(c, t) { for (const m of String(t).matchAll(/(\w+)\(([^)]*)\)/g)) { const a = m[2].split(/[\s,]+/).filter(Boolean).map(Number); if (m[1] === 'translate') c.translate(a[0], a[1] ?? 0); else if (m[1] === 'scale') c.scale(a[0], a[1] ?? a[0]); else if (m[1] === 'rotate') { if (a.length > 1) c.translate(a[1], a[2]); c.rotate((a[0] * Math.PI) / 180); if (a.length > 1) c.translate(-a[1], -a[2]); } else if (m[1] === 'matrix') c.transform(...a); } }
function shape(c, n, inh) {
  if (typeof n === 'string') return;
  const p = { ...inh, ...Object.fromEntries(Object.entries(n.props ?? {}).filter(([k, v]) => v !== undefined && k !== 'children')) };
  c.save();
  if (n.props?.transform) { if (typeof n.props.transform === 'string') matrix(c, n.props.transform); else for (const o of [].concat(n.props.transform)) { if (o.translateX) c.translate(o.translateX, 0); if (o.translateY) c.translate(0, o.translateY); if (o.scale) c.scale(o.scale, o.scale); if (o.rotate) c.rotate((parseFloat(o.rotate) * Math.PI) / 180); } }
  if (n.props?.x && /G$/.test(n.type)) c.translate(num(n.props.x), num(n.props.y));
  if (n.props?.rotation) { const [ox, oy] = [num(n.props.originX), num(n.props.originY)]; c.translate(ox, oy); c.rotate((num(n.props.rotation) * Math.PI) / 180); c.translate(-ox, -oy); }
  if (n.props?.opacity !== undefined) c.globalAlpha *= num(n.props.opacity, 1);
  const P = new Path2D(); let draw = true;
  switch (n.type) {
    case 'SvgPath': try { P.addPath(new Path2D(p.d ?? '')); } catch { draw = false; } break;
    case 'SvgCircle': P.arc(num(p.cx), num(p.cy), num(p.r), 0, Math.PI * 2); break;
    case 'SvgEllipse': P.ellipse(num(p.cx), num(p.cy), num(p.rx), num(p.ry), 0, 0, Math.PI * 2); break;
    case 'SvgRect': rr(P, num(p.x), num(p.y), num(p.width), num(p.height), Array(4).fill(Math.min(num(p.rx ?? p.ry), num(p.width) / 2, num(p.height) / 2))); break;
    case 'SvgLine': P.moveTo(num(p.x1), num(p.y1)); P.lineTo(num(p.x2), num(p.y2)); break;
    case 'SvgPolygon': case 'SvgPolyline': { const a = String(p.points).split(/[\s,]+/).filter(Boolean).map(Number); for (let i = 0; i < a.length; i += 2) (i ? P.lineTo(a[i], a[i + 1]) : P.moveTo(a[i], a[i + 1])); if (n.type === 'SvgPolygon') P.closePath(); break; }
    case 'SvgText': c.font = `${num(p.fontSize, 14)}px ${p.fontFamily ?? 'MuktaMahee_400Regular'}, MuktaMahee_400Regular, Mukta_400Regular`; c.fillStyle = p.fill ?? '#000'; c.textAlign = { middle: 'center', end: 'right' }[p.textAnchor] ?? 'left'; c.fillText(textOf(n), num(p.x), num(p.y)); draw = false; break;
    case 'SvgDefs': case 'SvgClipPath': case 'SvgMask': c.restore(); return;
    default: draw = false;
  }
  if (draw) {
    if (p.fill !== 'none') { c.save(); c.globalAlpha *= num(p.fillOpacity, 1); c.fillStyle = p.fill ?? '#000'; c.fill(P, p.fillRule === 'evenodd' ? 'evenodd' : 'nonzero'); c.restore(); }
    if (p.stroke && p.stroke !== 'none') { c.globalAlpha *= num(p.strokeOpacity, 1); c.strokeStyle = p.stroke; c.lineWidth = num(p.strokeWidth, 1); c.lineCap = p.strokeLinecap ?? 'butt'; c.lineJoin = p.strokeLinejoin ?? 'miter'; if (p.strokeDasharray) c.setLineDash(String(p.strokeDasharray).split(/[\s,]+/).map(Number)); c.stroke(P); }
  }
  const down = Object.fromEntries(['fill', 'stroke', 'strokeWidth', 'strokeLinecap', 'strokeLinejoin', 'fillOpacity', 'strokeOpacity', 'fillRule', 'strokeDasharray'].filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
  if (n.type !== 'SvgText') for (const k of n.children ?? []) shape(c, k, down);
  c.restore();
}
function svg(c, b) {
  const p = b.node.props, vb = String(p.viewBox ?? `0 0 ${b.w} ${b.h}`).split(/[\s,]+/).map(Number);
  const slice = /slice/.test(p.preserveAspectRatio ?? ''), k = (slice ? Math.max : Math.min)(b.w / vb[2], b.h / vb[3]);
  if (!Number.isFinite(k) || k <= 0) return;
  c.save(); c.beginPath(); c.rect(b.x, b.yy, b.w, b.h); c.clip();
  if (p.preserveAspectRatio === 'none') { c.translate(b.x, b.yy); c.scale(b.w / vb[2], b.h / vb[3]); } else { c.translate(b.x + (b.w - vb[2] * k) / 2, b.yy + (/YMax/.test(p.preserveAspectRatio ?? '') ? b.h - vb[3] * k : /YMin/.test(p.preserveAspectRatio ?? '') ? 0 : (b.h - vb[3] * k) / 2)); c.scale(k, k); }
  c.translate(-vb[0], -vb[1]);
  for (const n of b.node.children ?? []) shape(c, n, { fill: p.fill, stroke: p.stroke, strokeWidth: p.strokeWidth });
  c.restore();
}
const pics = new Map();
export async function warm(all) { for (const b of all) if (b.type === 'RnImage') { const s = b.node.props.source, u = typeof s === 'string' ? s : s?.default ?? s?.uri; if (u && !pics.has(u)) pics.set(u, String(u).startsWith('/') ? await loadImage(u).catch(() => null) : null); b.src = u; } }

function draw(c, b, seen) {
  const s = b.s;
  if (s.display === 'none' || s.opacity === 0) return;
  c.save();
  if (s.opacity !== undefined) c.globalAlpha *= num(s.opacity, 1);
  if (Array.isArray(s.transform)) { const cx = b.x + b.w / 2, cy = b.yy + b.h / 2; c.translate(cx, cy); for (const o of s.transform) { if (o.translateX) c.translate(typeof o.translateX === 'string' ? (parseFloat(o.translateX) / 100) * b.w : o.translateX, 0); if (o.translateY) c.translate(0, typeof o.translateY === 'string' ? (parseFloat(o.translateY) / 100) * b.h : o.translateY); if (o.scale !== undefined) c.scale(o.scale, o.scale); if (o.scaleX !== undefined) c.scale(o.scaleX, 1); if (o.scaleY !== undefined) c.scale(1, o.scaleY); if (o.rotate) c.rotate((parseFloat(o.rotate) * (/rad/.test(o.rotate) ? 1 : Math.PI / 180))); } c.translate(-cx, -cy); }
  if (b.type === 'SvgSvg') svg(c, b);
  else {
    if (b.type !== 'LabRoot') box(c, b);
    if (b.type === 'RnImage' && pics.get(b.src)) { const im = pics.get(b.src), k = (s.resizeMode ?? b.node.props.resizeMode) === 'contain' ? Math.min(b.w / im.width, b.h / im.height) : Math.max(b.w / im.width, b.h / im.height); c.save(); const p = new Path2D(); rr(p, b.x, b.yy, b.w, b.h, radii(s, b.w, b.h)); c.clip(p); c.drawImage(im, b.x + (b.w - im.width * k) / 2, b.yy + (b.h - im.height * k) / 2, im.width * k, im.height * k); c.restore(); }
    if (b.type === 'RnActivityIndicator') { c.beginPath(); c.arc(b.x + b.w / 2, b.yy + b.h / 2, 10, 0, 4.4); c.strokeStyle = b.node.props.color ?? '#999'; c.lineWidth = 3; c.stroke(); }
    if (b.type === 'RnSwitch') { const on = b.node.props.value; const p = new Path2D(); rr(p, b.x, b.yy + 4, b.w, 20, [10, 10, 10, 10]); const tc = b.node.props.trackColor ?? {}; c.fillStyle = (on ? tc.true : tc.false) ?? (on ? '#8a8' : '#ccc'); c.fill(p); c.beginPath(); c.arc(b.x + (on ? b.w - 14 : 14), b.yy + 14, 12, 0, 7); c.fillStyle = b.node.props.thumbColor ?? '#fff'; c.fill(); }
    if (b.type === 'RnTextInput') { const v = b.node.props.value || b.node.props.placeholder || ''; c.font = fontOf(s); c.fillStyle = b.node.props.value ? s.color ?? '#000' : b.node.props.placeholderTextColor ?? '#888'; c.textBaseline = 'middle'; c.fillText(v, b.x + num(s.paddingLeft ?? s.paddingHorizontal ?? s.padding, 12), b.yy + b.h / 2); }
    if (b.runs) words(c, b);
    if (s.overflow === 'hidden' || b.type === 'RnScrollView') { const p = new Path2D(); rr(p, b.x, b.yy, b.w, b.h, radii(s, b.w, b.h)); c.clip(p); }
    const kids = b.kids.map((k, i) => [k, num(k.s.zIndex), i]).sort((a, d) => a[1] - d[1] || a[2] - d[2]);
    for (const [k] of kids) draw(c, k, seen);
  }
  c.restore();
}

/** paint(page's layout, theme) -> PNG bytes. `scale` 2 keeps the words sharp. */
export async function paint(l, { width, height, theme, title, scale = 2, side = 0, back = 'chevron' }) {
  await warm(l.all);
  const cv = createCanvas(width * scale, Math.round(height * scale)), c = cv.getContext('2d'); c.scale(scale, scale);
  c.fillStyle = theme.bg; c.fillRect(0, 0, width, height);
  draw(c, l.root);
  if (side) { c.fillStyle = theme.card; c.fillRect(0, 0, side, height); c.fillStyle = theme.line; c.fillRect(side - 1, 0, 1, height); c.fillStyle = theme.sub; c.font = '14px MuktaMahee_400Regular'; c.textBaseline = 'alphabetic'; c.fillText('(side menu, not drawn here)', 20, 60); }
  if (l.top) { // the top bar, drawn plainly: Back, the page's own name, and its buttons as a mark
    c.fillStyle = theme.bg; c.fillRect(side, 0, width - side, l.top); c.fillStyle = theme.line; c.fillRect(side, l.top - 1, width - side, 1);
    c.strokeStyle = theme.ink; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; const my = STATUS + HEADER / 2; c.beginPath(); c.moveTo(side + 26, my - 8); c.lineTo(side + 18, my); c.lineTo(side + 26, my + 8); c.stroke();
    c.fillStyle = theme.ink; c.textBaseline = 'middle'; c.font = '19px TiroGurmukhi_400Regular, MuktaMahee_400Regular, TiroDevanagariHindi_400Regular'; let t = String(title ?? ''); while (t && c.measureText(t).width > width - side - 120) t = t.slice(0, -2) + '…'; c.fillText(t, side + 48, my + 1);
  }
  return cv.toBuffer('image/png');
}
