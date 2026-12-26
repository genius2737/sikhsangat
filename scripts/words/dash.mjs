// Every line the dashboard itself can show, read from its code: the pages (backend/admin.html and the admin*.js files it
// takes in), the labels it gets from the server (App settings, the sections and their boxes, the review switches) and the
// answers of the server that a page shows as a message. Used by scripts/words/dash.test.mjs, which fails when one has no
// Punjabi (backend/adminwordspage.js, backend/adminwordslong.js).
//   node scripts/words/dash.mjs            what is still in English, and where
//   node scripts/words/dash.mjs --all      every line
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), BACK = path.join(ROOT, 'backend');
const W = require(path.join(BACK, 'adminwordspage.js'));
if (fs.existsSync(path.join(BACK, 'adminwordslong.js'))) W.add(require(path.join(BACK, 'adminwordslong.js')));

// ---------- a small page made from a template, with what W.lines needs ----------
const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/i;
class Node0 {
  constructor(type, name = '', attrs = {}) { this.nodeType = type; this.tagName = name.toUpperCase(); this.attrs = attrs; this.childNodes = []; this.data = ''; this.parent = null; }
  add(n) { n.parent = this; this.childNodes.push(n); return n; }
  get textContent() { return this.nodeType === 3 ? this.data : this.childNodes.map((n) => n.textContent).join(''); }
  matches(sel) {
    return sel.split(',').some((s) => {
      const m = /^([a-z0-9]*)((?:\.[\w-]+)*)((?:\[[^\]]+\])*)$/i.exec(s.trim()); if (!m || this.nodeType !== 1) return false;
      return (!m[1] || m[1].toUpperCase() === this.tagName) && m[2].split('.').filter(Boolean).every((c) => (this.attrs.class || '').split(/\s+/).includes(c))
        && [...m[3].matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)].every(([, k, v]) => k in this.attrs && (v === undefined || this.attrs[k] === v));
    });
  }
  closest(sel) { for (let e = this; e; e = e.parent) if (e.matches(sel)) return e; return null; }
  querySelector(sel) { for (const n of this.childNodes) { if (n.matches(sel)) return n; const q = n.querySelector(sel); if (q) return q; } return null; }
}
const entity = (t) => t.replace(/&(amp|lt|gt|quot|nbsp|middot|times|hellip|#39);/g, (_, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', middot: '·', times: '×', hellip: '…', '#39': "'" }[k]));
function parse(html) {
  const root = new Node0(1, 'root'); let at = root; const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|[^<]+|</g;
  for (const m of html.matchAll(re)) {
    if (m[0].startsWith('<!--')) continue;
    if (!m[2]) { const n = new Node0(3); n.data = entity(m[0]); at.add(n); continue; }
    if (m[1]) { let e = at; while (e && e.tagName !== m[2].toUpperCase()) e = e.parent; if (e) at = e.parent || root; continue; }
    const attrs = {}; for (const a of m[3].matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) attrs[a[1]] = entity(a[2] ?? a[3] ?? a[4] ?? '');
    const e = at.add(new Node0(1, m[2], attrs));
    if (/^(td|th|tr)$/i.test(m[2]) && !e.closest('tbody, thead')) { if (/^td$/i.test(m[2]) || /<td\b/i.test(html)) e.inBody = true; }
    if (!VOID.test(m[2]) && !/\/$/.test(m[3])) at = e;
  }
  return root;
}
const inBody = (e) => { for (let x = e; x; x = x.parent) if (x.inBody || x.tagName === 'TBODY') return true; return false; };
const ours = (e) => !e.closest(W.OWN) && (!inBody(e) || !!e.closest('button, summary, label, [data-ours]'));

// ---------- the lines of one template ----------
const HOLE = /[\uE000-\uE0FF]/g, WORD = /[A-Za-z]{2}/;
const letters = (t) => t.replace(HOLE, '').replace(/<\/?\d\/?>/g, '');
const shown = (t) => { const seen = new Map(); return t.replace(HOLE, (c) => { if (!seen.has(c)) seen.set(c, seen.size + 1); return `{x${seen.get(c)}}`; }); };
function linesOf(html) {
  const out = []; const add = (t) => { const s = t.replace(/\s+/g, ' ').trim(); if (WORD.test(letters(s))) out.push(s); };
  const go = (e) => {
    const inRun = new Set();
    if (e.tagName !== 'ROOT' ? ours(e) : true) for (const run of W.lines(e)) { const whole = W.lineOf(run); if (!WORD.test(letters(whole))) continue; const parts = run.map((n) => (n.nodeType === 3 ? n : n.childNodes.length === 1 && n.childNodes[0].nodeType === 3 ? n.childNodes[0] : null)).filter(Boolean); add('\u0001' + whole + '\u0001' + parts.filter((n) => WORD.test(letters(n.data)) && ours(n.parent)).map((n) => n.data.trim()).join('\u0002')); parts.forEach((n) => inRun.add(n)); }
    for (const n of e.childNodes) { if (n.nodeType === 3) { if (!inRun.has(n) && (e.tagName === 'ROOT' || ours(e))) add(n.data); } else go(n); }
    if (e.tagName !== 'ROOT' && ours(e)) for (const k of W.NAMES) if (e.attrs[k]) add(e.attrs[k]);
  };
  go(parse(html)); return out;
}

// ---------- the strings of the code ----------
const isText = (n) => ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateExpression(n);
const isJoin = (n) => ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken;
const joinsText = (n) => isText(n) || (isJoin(n) && (joinsText(n.left) || joinsText(n.right)));
// Strings that are never words on the screen: names of things in the code, addresses, places on the page.
const CODE_CALL = /^(\$|\$\$|api|fetch|querySelector(All)?|getElementById|closest|matches|addEventListener|removeEventListener|createElement(NS)?|toggle|add|remove|contains|removeAttribute|getAttribute|hasAttribute|getItem|setItem|removeItem|startsWith|endsWith|includes|indexOf|split|replace|replaceAll|padStart|padEnd|setProperty|matchMedia|require|test|get|set|has|log|warn|createTreeWalker|getContext|canPlayType|dispatchEvent|Event|RegExp|toLocaleString|toLocaleDateString|toLocaleTimeString|append(Field)?|redraw|mark|wireFind|tableSearch|picked|tr|lsGet|lsSet|localeCompare|URL|importScripts|postMessage|find)$/;
const calleeName = (n) => (ts.isPropertyAccessExpression(n.expression) ? n.expression.name.text : ts.isIdentifier(n.expression) ? n.expression.text : '');
const looksCode = (t) => !/\s/.test(t.trim()) ? !/^[A-Z][a-z]+[.…:!?]?$/.test(t.trim()) : /^[.#[][\w[#.]/.test(t.trim()) || /^\s*(\/|https?:|data:|audio\/|video\/|text\/|image\/)/.test(t) || /^[a-z-]+\s*:\s*[^ ]+;?/.test(t.trim()) && /[;:]\S*(px|rem|%|var\(|none|flex)/.test(t) || /[{};]\s*$/.test(t.trim()) || /^(M|m)[\d ., -]/.test(t);
function stringsOf(file, src, want = () => true) {
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS), out = [];
  const line = (n) => sf.getLineAndCharacterOfPosition(n.getStart()).line + 1;
  const read = (n, holes) => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
    if (ts.isTemplateExpression(n)) return n.head.text + n.templateSpans.map((s) => hole(s.expression, holes) + s.literal.text).join('');
    if (isJoin(n)) return read(n.left, holes) + read(n.right, holes);
    if (ts.isParenthesizedExpression(n)) return read(n.expression, holes);
    return hole(n, holes);
  };
  const hole = (n, holes) => { holes.push(n); return String.fromCharCode(0xE000 + ((holes.length - 1) % 256)); };
  const visit = (n) => {
    if (joinsText(n) && !ts.isPropertyAssignment(n.parent) || joinsText(n) && n.parent.initializer === n) {
      const holes = []; const text = read(n, holes);
      if (codeAt(n) || !want(n, sf)) { holes.forEach(visit); return; }
      if (/</.test(text) || !looksCode(text.replace(HOLE, 'x'))) for (const l of linesOf(text)) out.push({ en: l, at: `${file}:${line(n)}` });
      holes.forEach(visit); return;
    }
    ts.forEachChild(n, visit);
  };
  const codeAt = (n) => {
    const p = n.parent;
    if (ts.isCallExpression(p) || ts.isNewExpression(p)) return CODE_CALL.test(calleeName(p)) && !(calleeName(p) === 'setAttribute');
    if (ts.isElementAccessExpression(p) || ts.isCaseClause(p) || ts.isImportDeclaration(p)) return true;
    if (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(p.operatorToken.kind)) return true;
    if (ts.isPropertyAssignment(p) && p.name === n) return false;
    return false;
  };
  visit(sf); return out;
}

export const PAGES = ['adminplay.js', 'adminpreview.js', 'adminstructure.js', 'admintreemore.js', 'adminpeople.js', 'adminhealth.js', 'admingurdwaras.js', 'adminappwords.js', 'adminkeyboard.js', 'audiocleanpage.js'];
const readFile = (f) => fs.readFileSync(path.join(BACK, f), 'utf8').replace(/\r\n/g, '\n');
export function sweep() {
  const all = [], html = readFile('admin.html');
  const cut = html.lastIndexOf('<script>'), body = html.slice(html.indexOf('<body'), cut), before = html.slice(0, cut + 8).split('\n').length - 1;
  for (const l of linesOf(body.replace(/<script[\s\S]*?<\/script>/g, ''))) all.push({ en: l, at: 'admin.html (page)' });
  for (const l of stringsOf('admin.html', '\n'.repeat(before) + html.slice(cut + 8, html.lastIndexOf('</script>')))) all.push(l);
  for (const f of PAGES) all.push(...stringsOf(f, readFile(f)));
  return all;
}
// The labels the server gives the dashboard: App settings, the sections with their boxes and choices.
const LABELS = new Set(['label', 'hint', 'help', 'what', 'placeholder', 'title', 'note', 'desc', 'name']);
export function labels() {
  const inside = (names) => (n) => { let p = n, key = ''; for (; p; p = p.parent) { if (!key && ts.isPropertyAssignment(p)) key = p.name.text; if (ts.isVariableDeclaration(p) && names.includes(p.name.text)) return LABELS.has(key); } return false; };
  return [...stringsOf('server.js', readFile('server.js'), inside(['SCHEMA', 'CONFIG_FIELDS', 'ORDERABLE'])), ...stringsOf('review.js', readFile('review.js'), inside(['FLAGS']))].map((l) => ({ ...l, en: l.en.replace(/^Feature: /, '') }));
}
// What the server answers when something is refused.
export function answers() {
  const files = fs.readdirSync(BACK).filter((f) => f.endsWith('.js') && !/\.test\.js$|^admin|^run-tests|adminwords/.test(f));
  const want = (n) => { const p = n.parent; if ((ts.isCallExpression(p) || ts.isNewExpression(p)) && /^(Error|HttpError|httpError|bad|fail|refuse|err|oops|problem)$/.test(calleeName(p))) return true; for (let q = p, i = 0; q && i < 4; q = q.parent, i++) if (ts.isPropertyAssignment(q)) return /^(error|message|problem|why)$/.test(q.name.text || ''); return false; };
  return files.flatMap((f) => stringsOf(f, readFile(f), want));
}

// ---------- is there Punjabi for it? ----------
// Left in Latin letters on purpose: names of products, sites, files and formats, and codes.
export const KEEP = /\b(SikhNet|SikhLive|SikhSong|YouTube|SoundCloud|Spotify|Apple|Google|BaniDB|SGPC|OpenStreetMap|Shabad ?OS|CSV|JSON|MP3|mp3|https?|RSS|URL|API|PIN|PC|TV|Ctrl|Enter|Tab|Esc|Shift|Windows|Android|iPhone|Chrome|Edge|Wi-Fi|A\/B|AI|Claude|Whisper|XX|KEEPME)\b/g;
const SAMPLES = ['12', 'KEEPME', ''];
export function left(en) { // what stays in English of a line, or '' when none of it does
  const one = (t) => {
    const holes = [...new Set(t.match(HOLE) || [])]; let best = null;
    const tries = holes.length ? [...SAMPLES.map(() => null), null] : [null];
    for (let i = 0; i < tries.length; i++) {
      const line = holes.reduce((s, h, k) => s.replaceAll(h, i < 3 ? SAMPLES[i] : SAMPLES[k % 2]), t).replace(/<(\d)><\/\1>/g, '<$1>KEEPME</$1>').replace(/\s+/g, ' ').trim();
      if (!WORD.test(line.replace(KEEP, ''))) { best = ''; break; }
      const pa = W.say(line); const rest = pa === null ? line : pa.replace(KEEP, '').replace(/<\/?\d\/?>/g, '').match(/[A-Za-z]{2,}[^\u0A00-\u0A7F]*/g)?.join(' … ') || '';
      if (best === null || rest.length < best.length) best = rest; if (!best) break;
    }
    return best;
  };
  if (!en.startsWith('\u0001')) return one(en);
  const [, whole, parts] = en.split('\u0001'); const w = one(whole); if (!w) return '';
  const p = parts.split('\u0002').filter(Boolean).map(one).filter(Boolean); return p.length ? w : '';
}
export const plain = (en) => shown(en.startsWith('\u0001') ? en.split('\u0001')[1] : en);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const all = process.argv.includes('--all'), seen = new Map();
  for (const [part, rows] of [['pages', sweep()], ['labels', labels()], ['answers', answers()]]) for (const r of rows) { const k = plain(r.en); if (!seen.has(k)) seen.set(k, { part, ...r, rest: left(r.en) }); }
  const rows = [...seen].filter(([, r]) => all || r.rest);
  for (const [k, r] of rows) console.log(`${r.part}\t${r.at}\t${k}`);
  console.error(`${seen.size} lines, ${rows.length} ${all ? 'shown' : 'with no Punjabi'}`);
}
