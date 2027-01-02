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
const W = require(path.join(BACK, 'adminwordspage.js')), AW = require(path.join(BACK, 'adminwords.js'));
if (fs.existsSync(path.join(BACK, 'adminwordslong.js'))) W.add(require(path.join(BACK, 'adminwordslong.js')));

// ---------- a small page made from a template, with what W.lines needs ----------
// Only these are tags; `<id>` in a sentence is words.
const TAG = /^(a|abbr|article|aside|audio|b|body|br|button|caption|circle|code|col|colgroup|datalist|details|dialog|div|dl|dt|dd|em|fieldset|figcaption|figure|form|g|h[1-6]|header|footer|hr|i|iframe|img|input|kbd|label|legend|li|main|mark|meta|nav|ol|optgroup|option|output|p|path|picture|polyline|pre|progress|rect|s|section|select|small|source|span|strong|style|sub|summary|sup|svg|table|tbody|td|template|textarea|tfoot|th|thead|time|title|tr|track|u|ul|use|video)$/i;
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
const ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', middot: '·', times: '×', hellip: '…', ndash: '–', larr: '←', rarr: '→', uarr: '↑', darr: '↓' };
const entity = (t) => t.replace(/&([a-z]+|#\d+);/g, (all, k) => ENTITY[k] ?? (k[0] === '#' ? String.fromCodePoint(+k.slice(1)) : all));
function parse(html) {
  const root = new Node0(1, 'root'); let at = root; const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|[^<]+|</g;
  for (const m of html.matchAll(re)) {
    if (m[0].startsWith('<!--')) continue;
    if (!m[2] || !TAG.test(m[2])) { const last = at.childNodes.at(-1), n = last?.nodeType === 3 ? last : at.add(new Node0(3)); n.data += entity(m[0]); continue; }
    if (m[1]) { let e = at; while (e && e.tagName !== m[2].toUpperCase()) e = e.parent; if (e) at = e.parent || root; continue; }
    const attrs = {}; for (const a of m[3].matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) attrs[a[1]] = entity(a[2] ?? a[3] ?? a[4] ?? '');
    const e = at.add(new Node0(1, m[2], attrs));
    if (/^(td|th|tr)$/i.test(m[2]) && !e.closest('tbody, thead')) { if (/^td$/i.test(m[2]) || /<td\b/i.test(html)) e.inBody = true; }
    if (!VOID.test(m[2]) && !/\/$/.test(m[3])) at = e;
  }
  return root;
}
const inBody = (e) => { for (let x = e; x; x = x.parent) if (x.inBody || x.tagName === 'TBODY') return true; return false; };
const ours = (e) => !e.closest(W.OWN) && (!inBody(e) || !!e.closest(W.OURS));

// ---------- the lines of one template ----------
const HOLE = /[\uE000-\uE0FF]/g, WORD = /[A-Za-z]{2}/;
const letters = (t) => t.replace(HOLE, '').replace(/<\/?\d\/?>/g, '');
// A hole in a template: {n1} a number, {s} the s of many, {x1} anything else.
const kindOf = (c) => 'xns'[Math.floor((c.charCodeAt(0) - 0xE000) / 80)];
const shown = (t) => { const seen = new Map(); return t.replace(HOLE, (c) => { if (kindOf(c) === 's') return '{s}'; if (!seen.has(c)) seen.set(c, seen.size + 1); return `{${kindOf(c)}${seen.get(c)}}`; }); };
function holeKind(n) {
  const words = (x) => (ts.isParenthesizedExpression(x) ? words(x.expression) : isText(x) ? [x.text] : ts.isConditionalExpression(x) ? [...words(x.whenTrue), ...words(x.whenFalse)] : [null]), t = n.getText();
  if (ts.isConditionalExpression(n) && words(n).every((w) => /^(|s|es|y|ies)$/.test(w ?? '-'))) return 2;
  return /^(n|num|fmt|Number|Math\.\w+)\(.*\)$|(\.length|Count|count|total|\.n|size|toLocaleString\(\))\)?$|^\w+(\.\w+)* [-+*/] [\w.]+$|^(n|i|k|total|left|done|max|min)$/.test(t) ? 1 : 0;
}
function linesOf(html) {
  const out = []; const add = (t) => { const s = t.replace(/\s+/g, ' ').trim(); if (WORD.test(letters(s))) out.push(s); };
  const inRun = new Set();
  const go = (e) => {
    if (e.tagName !== 'ROOT' ? ours(e) : true) for (const run of W.lines(e)) { const whole = W.lineOf(run); if (!WORD.test(letters(whole))) continue; const parts = run.map((n) => (n.nodeType === 3 ? n : n.childNodes.length === 1 && n.childNodes[0].nodeType === 3 ? n.childNodes[0] : null)).filter(Boolean); add('\u0001' + whole + '\u0001' + parts.filter((n) => WORD.test(letters(n.data)) && ours(n.parent)).map((n) => n.data.trim()).join('\u0002')); parts.forEach((n) => inRun.add(n)); }
    for (const n of e.childNodes) { if (n.nodeType === 3) { if (!inRun.has(n) && (e.tagName === 'ROOT' || ours(e))) add(n.data); else if (!inRun.has(n) && !e.closest(W.OWN)) add('\u0002' + n.data); } else go(n); }
    if (e.tagName !== 'ROOT') for (const k of W.NAMES) if (e.attrs[k] && (ours(e.tagName === 'TEXTAREA' ? e.parent : e) || k === 'data-label')) add(e.attrs[k]);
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
  // The words as they can stand: a choice between words ("on" or "off", a sentence that is there or not) is read both ways, so
  // the whole line is known in each of them.
  const words = (n) => (ts.isParenthesizedExpression(n) ? words(n.expression) : ts.isConditionalExpression(n) ? words(n.whenTrue) && words(n.whenFalse) : joinsText(n));
  const both = (l, r) => (l.length * r.length > 24 ? [l[0] + r[0], l[l.length - 1] + r[r.length - 1]] : l.flatMap((x) => r.map((y) => x + y)));
  const read = (n, holes) => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return [n.text];
    if (ts.isTemplateExpression(n)) return n.templateSpans.reduce((l, s) => both(l, read(s.expression, holes).map((t) => t + s.literal.text)), [n.head.text]);
    if (isJoin(n) && joinsText(n)) return both(read(n.left, holes), read(n.right, holes));
    if (ts.isParenthesizedExpression(n)) return read(n.expression, holes);
    if (ts.isConditionalExpression(n) && holeKind(n) !== 2 && words(n)) return [...new Set([...read(n.whenTrue, holes), ...read(n.whenFalse, holes)])];
    return [hole(n, holes)];
  };
  const hole = (n, holes) => { holes.push(n); return String.fromCharCode(0xE000 + holeKind(n) * 80 + ((holes.length - 1) % 80)); };
  const visit = (n) => {
    if (joinsText(n) && !ts.isPropertyAssignment(n.parent) || joinsText(n) && n.parent.initializer === n) {
      const holes = [], seen = new Set(); const texts = read(n, holes);
      if ((!want.all && codeAt(n)) || inPreview(n) || !want(n, sf)) { holes.forEach(visit); return; }
      for (const text of texts) if (!NOT_WORDS.test(text.trim()) && (/</.test(text) || !looksCode(text.replace(HOLE, 'x')))) for (const l of linesOf(text)) if (!seen.has(l)) { seen.add(l); out.push({ en: l, at: `${file}:${line(n)}` }); }
      holes.forEach(visit); return;
    }
    ts.forEachChild(n, visit);
  };
  const codeAt = (n) => {
    const p = n.parent;
    if (ts.isStringLiteral(n) && AW.PA[n.text]) { let q = p; while (ts.isConditionalExpression(q) || ts.isParenthesizedExpression(q)) q = q.parent; if (ts.isCallExpression(q) && /^(aw|w)$/.test(calleeName(q))) return true; } // adminwords.js has it
    if (ts.isCallExpression(p) || ts.isNewExpression(p)) return CODE_CALL.test(calleeName(p)) && !(calleeName(p) === 'setAttribute');
    if (ts.isElementAccessExpression(p) || ts.isCaseClause(p) || ts.isImportDeclaration(p)) return true;
    if (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(p.operatorToken.kind)) return true;
    if (ts.isPropertyAssignment(p) && p.name === n) return false;
    return false;
  };
  visit(sf); return out;
}

// Strings of more than one word that are no words: styles, headers, names of boxes.
const NOT_WORDS = /^(use strict|Mozilla\/.*|danger solid|card section|8px 0|dot \w+|# \uE000[^]*\||(autoplay; )?encrypted-media; .*|Bearer \uE000|GET \uE000|dot \uE000|\(ਪੰਜਾਬੀ, English, हिंदी\))$|^(class|id|type|inputmode|required)\b[^<]*="/;
// Not the dashboard's own words: what the app preview shows (adminpreview.js previewHtml, App screens in admin.html), and
// lists of names the app itself shows.
const APP_PREVIEW = /^(previewHtml|gurbaniScreen|simranScreen|gamesScreen|gurdwarasScreen|countdown|readingTime|gurushipLabel|LOCATION_NOTICE)$/;
const inPreview = (n) => { for (let p = n; p; p = p.parent) if ((ts.isFunctionDeclaration(p) && APP_PREVIEW.test(p.name?.text)) || (ts.isVariableDeclaration(p) && APP_PREVIEW.test(p.name.getText()))) return true; return false; };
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
const LABELS = new Set(['label', 'hint', 'help', 'what', 'placeholder', 'title', 'note', 'desc', 'name', 'notice', 'intro', 'blankLabel']);
export function labels() {
  const inside = (names) => (n) => { let p = n, key = ''; for (; p; p = p.parent) { if (!key && ts.isPropertyAssignment(p)) key = p.name.text; if (ts.isVariableDeclaration(p) && names.includes(p.name.text)) return LABELS.has(key); } return false; };
  // A section or a box, written in any file: { label, fields } or { key, label }.
  const box = (n) => { let p = n; while (p && !ts.isPropertyAssignment(p)) p = p.parent; if (!p || !LABELS.has(p.name.text) || !ts.isObjectLiteralExpression(p.parent)) return false; const has = p.parent.properties.map((x) => x.name?.text); return has.includes('fields') || (has.includes('key') && has.includes('label') && has.includes('type')); };
  const files = fs.readdirSync(BACK).filter((f) => /\.js$/.test(f) && !/test\.js$|^admin|^run-tests/.test(f) && /\b(fields|key): /.test(readFile(f)));
  return [...stringsOf('server.js', readFile('server.js'), inside(['SCHEMA', 'CONFIG_FIELDS', 'ORDERABLE'])), ...files.flatMap((f) => stringsOf(f, readFile(f), box)), ...stringsOf('structuremore.js', readFile('structuremore.js'), (n) => { for (let p = n; p; p = p.parent) if (ts.isVariableDeclaration(p)) return p.name.getText() === 'WHY'; return false; }), ...stringsOf('review.js', readFile('review.js'), inside(['FLAGS'])), ...LOGS.flatMap(([f, want]) => stringsOf(f, readFile(f), want)), ...affirmations()].map((l) => ({ ...l, en: l.en.replace(/^Feature: /, '') }));
}
// What the server writes down and a page then shows in a table: why a source cannot play, the news log and its sources, the
// attempts for the daily Hukamnama. And the names of the ready affirmations in App screens.
const upTo = (n, is) => { let p = n; for (let q = n.parent; q; p = q, q = q.parent) if (is(q, p)) return true; return false; };
const named = (q, p, re) => (ts.isPropertyAssignment(q) && q.initializer === p && re.test(q.name.text)) || (ts.isVariableDeclaration(q) && re.test(q.name.text)) || (ts.isBinaryExpression(q) && q.operatorToken.kind === ts.SyntaxKind.EqualsToken && q.right === p && re.test(ts.isPropertyAccessExpression(q.left) ? q.left.name.text : q.left.getText()));
const all = (f) => Object.assign(f, { all: true }); // these calls are read though their name (add) is one of the page's own
const LOGS = [
  ['cannotplay.js', (n) => upTo(n, (q, p) => named(q, p, /^(WHY|shownAs)$/))],
  ['news.js', (n) => upTo(n, (q, p) => named(q, p, /^(terms|lang)$/) || (ts.isCallExpression(q) && calleeName(q) === 'note' && !/^changes\./.test(q.getText()) && q.arguments.indexOf(p) === 2))],
  ['radiocheck.js', (n) => upTo(n, (q, p) => named(q, p, /^(why|DEAD_CODES)$/) || (ts.isCallExpression(q) && /^(dead|unknown)$/.test(calleeName(q)) && q.arguments[0] === p))],
  ['baniaudio.js', (n) => upTo(n, (q, p) => named(q, p, /^(why|audio)$/))],
  ['mediaresolve.js', (n) => upTo(n, (q, p) => named(q, p, /^(WHY|REASONS?|empty|notWeb|notAllowed|unknownChannel|noWidget|vimeo|insecure)$/))],
  ['structureadmin.js', all((n) => upTo(n, (q, p) => named(q, p, /^(detail|section)$/) || (ts.isCallExpression(q) && calleeName(q) === 'rec' && q.arguments[4] === p) || (ts.isCallExpression(q) && calleeName(q) === 'add' && q.arguments[0] === p && q.arguments.length === 2) || (ts.isPropertyAssignment(q) && q.name.text === 'problem')))],
  ['structuremore.js', all((n) => upTo(n, (q, p) => named(q, p, /^(detail|offNote)$/) || (ts.isPropertyAssignment(q) && q.name.text === 'reorder') || (ts.isCallExpression(q) && calleeName(q) === 'add' && q.arguments[0] === p)))],
  ['points.js', (n) => upTo(n, (q, p) => ts.isCallExpression(q) && /^(wholeNum|num)$/.test(calleeName(q)) && q.arguments[4] === p)],
  ['kirat.js', all((n) => upTo(n, (q, p) => ts.isCallExpression(q) && /^(text|cleanPhone)$/.test(calleeName(q)) && q.arguments[2] === p))],
  ['pointsapi.js', (n) => upTo(n, (q, p) => named(q, p, /^NUMBER_NAMES$/))],
  ['artists.js', (n) => upTo(n, (q, p) => named(q, p, /^reason$/))],
  ['linkcheck.js', (n) => upTo(n, (q, p) => named(q, p, /^(error|why)$/) || ts.isReturnStatement(q))],
  ['dailyhukamnama.js', (n) => !/warn|log\(/.test(n.parent.getText().slice(0, 12)) && upTo(n, (q, p) => named(q, p, /^(banidb|sgpc|sgpcError|banidbError|note|reason)$/) || (ts.isCallExpression(q) && /^(fetchDay|push)$/.test(calleeName(q)) && q.arguments.includes(p) && !ts.isObjectLiteralExpression(p)) || (ts.isNewExpression(q) && calleeName(q) === 'Error'))],
];
// What the change log says was done, in every file of the server: changes.say, changes.final and res.logAs.
const DONE = fs.readdirSync(BACK).filter((f) => /\.js$/.test(f) && !/test\.js$|^admin|^run-tests/.test(f));
const done = (n) => upTo(n, (q, p) => (ts.isBinaryExpression(q) && q.right === p && /\.logAs$/.test(q.left.getText())) || (ts.isCallExpression(q) && /^changes\.(say|final)$/.test(q.expression.getText()) && q.arguments[0] === p));
LOGS.push(...DONE.map((f) => [f, done]));
const affirmations = () => JSON.parse(readFile('preview-affirmations.json')).themes.flatMap((t) => [t.label, t.detail].map((en) => ({ en, at: 'preview-affirmations.json' })));
// The steps in the news log, each one word.
export const NEWS_STEPS = () => [...new Set([...readFile('news.js').matchAll(/(?<!changes\.)\bnote\(([^,]+), '(?:owner|system|ai)'/g)].flatMap((m) => [...m[1].matchAll(/'([a-z-]+)'/g)].map((x) => x[1])))];
// What the server answers when something is refused.
const FOR_PROGRAMS = /^(SangatSaathiNews|You sort news|fires|offset|limit|lat|url|hidden|paused|kind|action|items|sources|gender|letter|karaoke|tune|play|grade|sort|from|keep|id|target|date|status|model|redirect|page|baniId|GET|not |bad |too |already |lines|switched off|Use \/api|Expected an object|Send )\b|robots only|^(Thank you\. Your|Your (changes|post|entry) ha(ve|s) been|Your changes are with us)|^keep must|^not found$/;
export function answers() {
  // What a check of a box answers, and why a change cannot be taken back: words given by return, or kept under a name.
  const CHECKS = /^(server|names|harmonium|changelog|undostore|news|review|structure|structuremore|listenseed|vyakhya|paathaudio|library|kirat|professionals|pointsapi|feedback)\.js$/, reason = (n) => { let p = n.parent; while (ts.isConditionalExpression(p) || ts.isParenthesizedExpression(p) || ts.isBinaryExpression(p)) p = p.parent; return CHECKS.test(n.getSourceFile().fileName) && (ts.isReturnStatement(p) || ts.isArrowFunction(p) || (ts.isVariableDeclaration(p) && /^[A-Z_]+$/.test(p.name.getText()))) && / [a-z]+ /.test(n.getText()); };
  // Not for the owner's eyes: what only a program or the app's own screens ask for, and what a script prints.
  const files = fs.readdirSync(BACK).filter((f) => f.endsWith('.js') && !/(^|\.)test\.js$|^admin|^run-tests|^(alerts|accounts|sociallogin|kirtanlines|singpitch|singwords|loudness|linksmove|savedpages|framecheck|shabadnotes|onboarding|affirmwindows|kirtanlocal)\.js$/.test(f));
  const want = (n) => { let p = n.parent; while (ts.isConditionalExpression(p) || ts.isParenthesizedExpression(p) || ts.isBinaryExpression(p) || ts.isTemplateSpan(p) || ts.isTemplateExpression(p)) p = p.parent; if ((ts.isCallExpression(p) || ts.isNewExpression(p)) && /^(Error|HttpError|httpError|fieldError|badPhoto|fault|bad|fail|refuse|err|oops|problem)$/.test(calleeName(p))) return true; if (reason(n)) return true; if (ts.isBinaryExpression(n.parent) && n.parent.operatorToken.kind === ts.SyntaxKind.EqualsToken && n.parent.left.getText() === 'what') return true; for (let q = p, i = 0; q && i < 4; q = q.parent, i++) if (ts.isPropertyAssignment(q)) return /^(error|message|msg|problem|why)$/.test(q.name.text || ''); return false; };
  return files.flatMap((f) => stringsOf(f, readFile(f), want)).filter((l) => !FOR_PROGRAMS.test(l.en));
}

// ---------- is there Punjabi for it? ----------
// Left in Latin letters on purpose: names of products, sites, people's apps, files and formats, units and codes.
export const KEEP = /\b(Sangat Saathi|AMRITVELA TRUST LIVE|SikhNet Play|SikhNet|SikhLive|SikhSong|Sikh-History|YouTube|SoundCloud|Spotify|Vimeo|WhatsApp|Apple Music|Apple|Google|BaniDB|OpenStreetMap|Anthropic|Expo push token|Expo|Windows|Android|iPhone|iPad|Chrome|Edge|Wi-Fi|WebP|Unicode|Claude|Whisper|Web Audio|Ctrl|Enter|Tab|Esc|Shift|A or B|keys?|[Ii]d|px|dB|k?Hz|mp3|m4a|ogg|wav|webm|csv|sitemap|git|localhost|tunnel|scrypt|hash|hex|https?|zip|InScript|highpass|lowpass|afftdn|loudnorm|singpitch|singbacking|feed|Atom|KEEPME)\b/g;
// A path (the app's own folder on the PC has spaces in its name), an address, a file, a setting of the server, a command or a code.
const CODE = /\(?\bL:\\Gurbani App Data(\\[\w-]+)*|\b[0-9a-f]{12} \| [\w ]+|npm run \S+( -- --\w+)?|node scripts\/[^|]*?"<data folder>"|\S*[_/\\=@#{}][^\s\u0A00-\u0A7F]*|\b[\w-]+\.(js|mjs|json\.bak|json|csv|ps1|md|txt|zip|com|org|net|in|m4a)\b|\b[A-Z][A-Z0-9.&-]+\b|<[^>]*>|"[^"\u0A00-\u0A7F]*"/g;
// What the owner has to type or read letter by letter: values of a setting or a column, examples of typing, headings of a file in docs.
const AS_IS = /\b(Shabad OS|X-Frame-Options|frame-ancestors|owner to ask|deployable yes|Subliminal Affirmation|approx\.|week, month, season|all(?= ਹੋਣਾ)|(review|on|off|free|once|signedout|google)(?=\)| =| ਲਈ)|HAR-preet|preet|paani|vaahiguroo|namaste|true|false|null|tag|ids|conf|sung|sequence|trackId|mera man lochai gur darshan taaee|bhai-harjinder-singh-sri-nagar-wale|Start-Affirmations|Harmonium, Nitnem|Chandi di Vaar(?= ਲਿਖ)|Raag list|Our own copies|Tune guide|via list|\bapi|\bhs|urls)/g;
export function left(en) { // what stays in English of a line, or '' when none of it does
  const one = (t) => {
    // Somebody's name in every hole: a line that only works while a hole is empty has no Punjabi.
    const line = t.replace(HOLE, (h) => ({ n: '12', s: 's' }[kindOf(h)] || (/^(Ang|Shabad|Lines|Sa) .$/.test(t) ? '12' : 'KEEPME'))).replace(/\s+/g, ' ').trim();
    if (!WORD.test(line.replace(AS_IS, ' ').replace(CODE, ' ').replace(KEEP, ''))) return '';
    const pa = W.say(line); if (pa === null) return line;
    return pa.replaceAll('KEEPME', ' ').replace(/<\/?\d\/?>/g, ' ').replace(AS_IS, ' ').replace(CODE, ' ').replace(KEEP, '').match(/[A-Za-z]{2,}[^\u0A00-\u0A7F]*/g)?.join(' … ') || '';
  };
  if (en.startsWith('\u0002')) return one(en.slice(1)) || 'in a table row, without data-ours';
  if (!en.startsWith('\u0001')) return one(en);
  const [, whole, parts] = en.split('\u0001'); const w = one(whole); if (!w) return '';
  const p = parts.split('\u0002').filter(Boolean).map(one).filter(Boolean); return p.length ? w : '';
}
export const plain = (en) => (en.startsWith('\u0002') ? 'A row of a table: ' : '') + shown(en.startsWith('\u0001') ? en.split('\u0001')[1] : en);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const all = process.argv.includes('--all'), seen = new Map();
  for (const [part, rows] of [['pages', sweep()], ['labels', labels()], ['answers', answers()]]) for (const r of rows) { const k = plain(r.en); if (!seen.has(k)) seen.set(k, { part, ...r, rest: left(r.en) }); }
  const rows = [...seen].filter(([, r]) => all || r.rest);
  for (const [k, r] of rows) console.log(`${r.part}\t${r.at}\t${k}`);
  console.error(`${seen.size} lines, ${rows.length} ${all ? 'shown' : 'with no Punjabi'}`);
}
