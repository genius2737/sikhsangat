// Dummy-button audit (job "dummy", docs/DUMMY-AUDIT.md). Fails when the app source brings back a control or a screen
// that only looks finished:
//   1. dead route      a router.push / replace / navigate / href / pathname that names a screen with no file in app/
//   2. empty handler   onPress / onLongPress / onValueChange / onChange ... given an empty function, null, undefined or noop
//   3. placeholder     TODO, FIXME, XXX, "coming soon", "not implemented", lorem ipsum, console.log left in app/ or src/
//   4. alert stand-in  Alert.alert whose text says coming soon / not available yet / not implemented
//   5. mock data       identifiers or words that mean made-up data (mockData, fakeUsers, dummyList, "John Doe", lorem)
//   6. switch lead     a switch the app reads (on('x'), 'feat_x', or a *FLAG constant) that the backend does not define
//                      or src/content.tsx DEFAULT_CONFIG leaves out: useContent().on() treats an unknown switch as on, so
//                      it would be silently always on; and a switch in MVP_ON (on by default) that has no field
//   7. no action       a Pressable / Touchable / ArchTile / Button / Pill with no onPress, onLongPress or href: it looks
//                      tappable and does nothing
//   8. web-silent      Alert.alert: React Native web draws nothing for it, so a message or a choice is lost on the website.
//                      Use tell / confirmAction from src/ask.ts, or give the web its own branch (listed below with reason)
//   9. dead screen     a <Stack.Screen name="..."> or <Tabs.Screen name="..."> in a layout with no file behind it
// Run: node scripts/dummy-audit.test.mjs (it is also part of `cd backend && npm test`). Every allowed exception is listed
// with its reason and must still be needed (a stale one fails). Test files (*.test.*) and src/data/ (content, not code)
// are not scanned, nor the harmonium files (harm* in the path), which other jobs own; see docs/DUMMY-AUDIT.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const OWNED_ELSEWHERE = /(^|\/)harm[^/]*/i; // harmonium screens and code: other jobs own them

function walk(dir, out = [], all = false) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) { if (p !== 'src/data' && e.name !== 'node_modules') walk(p, out, all); }
    else if (/\.(tsx?|jsx?)$/.test(e.name) && !/\.test\./.test(e.name) && !/\.d\.ts$/.test(e.name)) out.push(p);
  }
  return all ? out : out.filter((p) => !OWNED_ELSEWHERE.test(p));
}
const SOURCE = [...walk('app'), ...walk('src')];
const ALL_SOURCE = [...walk('app', [], true), ...walk('src', [], true)]; // for "is this switch read anywhere"

// Comments are stripped before pattern checks so that a note explaining a rule is not flagged. Strings are kept.
function stripComments(code) {
  let out = '';
  let i = 0;
  let q = null;
  while (i < code.length) {
    const c = code[i];
    const n = code[i + 1];
    if (q) {
      out += c;
      if (c === '\\') { out += n ?? ''; i += 2; continue; }
      if (c === q) q = null;
      i++;
    } else if (c === '"' || c === "'" || c === '`') { q = c; out += c; i++; }
    else if (c === '/' && n === '/' && code[i - 1] !== ':') { while (i < code.length && code[i] !== '\n') i++; }
    else if (c === '/' && n === '*') { i += 2; while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) { if (code[i] === '\n') out += '\n'; i++; } i += 2; }
    else { out += c; i++; }
  }
  return out;
}
const CODE = new Map(SOURCE.map((f) => [f, stripComments(read(f))]));

const problems = [];
const used = new Set();
// [file, kind, regex tested on the matched line, reason]. Each must match at least once, or the audit fails.
const ALLOWED = [
  ['src/Reader.tsx', 'web-silent', /Alert\.alert\(ct\('Verse'\)/,
    'native only: pick() returns early on the web (Platform.OS === \'web\') and uses copy + confirmAction there'],
  ['src/ask.ts', 'web-silent', /Alert\.alert\(title/, 'the helper itself: its web branch uses window.alert / window.confirm'],
];
const allowed = (file, line, kind) => {
  const hit = ALLOWED.findIndex(([f, k, re]) => f === file && k === kind && re.test(line));
  if (hit >= 0) { used.add(hit); return true; }
  return false;
};
const fail = (file, lineNo, kind, text) => problems.push(`${file}:${lineNo} [${kind}] ${String(text).trim().slice(0, 140)}`);
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

// ---------- 1. routes ----------
const routeFiles = new Set();
for (const f of walk('app', [], true)) {
  let r = f.replace(/^app\//, '').replace(/\.(web\.)?tsx?$/, '');
  if (/(^|\/)[_+]/.test(r)) continue;
  r = r.replace(/\(.*?\)\//g, '').replace(/\/index$/, '').replace(/^index$/, '');
  routeFiles.add('/' + r);
}
// Does a path from the code match a route file? Dynamic segments [id] match any one segment; ${..} in code matches too.
function routeExists(p) {
  const clean = p.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (routeFiles.has(clean)) return true;
  const parts = clean.split('/');
  for (const r of routeFiles) {
    const rp = r.split('/');
    if (rp.length !== parts.length) continue;
    if (rp.every((seg, i) => (seg.startsWith('[') && !!parts[i]) || seg === parts[i])) return true;
  }
  return false;
}
const ROUTE_CALL = /(?:router\.(?:push|replace|navigate)\(|\bhref=\{?|\bpathname:|\bhref:)\s*\(?\s*(['"`])(\/[^'"`]*)\1/g;
// Fixed pages that are built outside app/ (served by the host), not screens.
const OUTSIDE = new Set(['/api', '/admin']);

// ---------- 2..5, 8 line patterns ----------
const EMPTY = /\bon(?:Press|LongPress|PressIn|PressOut|ValueChange|Select|Toggle|Change|Submit|Click)=\{\s*(?:\(\s*[\w,\s_]*\)\s*=>\s*(?:\{\s*\}|undefined|null|void 0)|noop|undefined|null)\s*\}/;
// TODO / FIXME / XXX only in capitals: 'todo' is a real word in the code (the Not recorded yet filter in learn/record).
const PLACEHOLDER = /\bTODO\b|\bFIXME\b|\bXXX\b|coming soon|not (?:yet )?implemented|lorem ipsum|console\.(?:log|info|debug)\s*\(/;
const PLACEHOLDER_I = /coming soon|not (?:yet )?implemented|lorem ipsum/i;
const ALERT_STANDIN = /Alert\.alert\([^)]*(?:coming soon|not available yet|not implemented|under construction|work in progress|will be (?:added|available) soon)/i;
const MOCK = /\b(?:mock|fake|dummy|stub)(?:Data|User|Users|List|Items?|Response|Result|Songs?|Tracks?|Posts?|Names?|Content)\b|\bjohn doe\b|\bjane doe\b|\bfoo@bar\b|lorem|\bsample(?:Data|Users?|Items?|List)\b/i;
const WEB_SILENT = /\bAlert\.alert\s*\(/;

for (const f of SOURCE) {
  const code = CODE.get(f);
  code.split('\n').forEach((line, i) => {
    const n = i + 1;
    let m;
    ROUTE_CALL.lastIndex = 0;
    while ((m = ROUTE_CALL.exec(line))) {
      const p = m[2].replace(/\$\{[^}]*\}/g, 'x');
      if (OUTSIDE.has('/' + p.split('/')[1])) continue;
      if (!routeExists(p) && !allowed(f, line, 'route')) fail(f, n, 'dead route', `${m[2]} has no screen file`);
    }
    if (EMPTY.test(line) && !allowed(f, line, 'empty')) fail(f, n, 'empty handler', line);
    if ((PLACEHOLDER.test(line) || PLACEHOLDER_I.test(line)) && !allowed(f, line, 'placeholder')) fail(f, n, 'placeholder', line);
    if (ALERT_STANDIN.test(line) && !allowed(f, line, 'alert')) fail(f, n, 'alert stand-in', line);
    if (MOCK.test(line) && !allowed(f, line, 'mock')) fail(f, n, 'mock data', line);
    if (WEB_SILENT.test(line) && !allowed(f, line, 'web-silent')) fail(f, n, 'web-silent', `${line.trim()}  (use tell / confirmAction from src/ask.ts)`);
  });
}

// ---------- 7. controls with no action ----------
// The whole opening tag is read (braces and strings balanced), so a tag over many lines is seen at once. A tag that
// spreads props ({...rest}) is passed over: its handler comes from the caller.
const CONTROL = /<(Pressable|TouchableOpacity|TouchableHighlight|TouchableWithoutFeedback|ArchTile|Button|Pill)\b/g;
let controls = 0;
for (const f of SOURCE.filter((x) => x.endsWith('.tsx'))) {
  const s = CODE.get(f);
  let m;
  CONTROL.lastIndex = 0;
  while ((m = CONTROL.exec(s))) {
    let i = m.index + m[0].length;
    let depth = 0;
    let q = null;
    for (; i < s.length; i++) {
      const c = s[i];
      if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === '`') { q = c; continue; }
      if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '>' && depth === 0) break;
    }
    const tag = s.slice(m.index, i);
    controls++;
    if (/\bon(?:Press|LongPress|PressIn)\b|\bhref=|\{\s*\.\.\./.test(tag)) continue;
    const n = lineOf(s, m.index);
    if (!allowed(f, tag, 'no action')) fail(f, n, 'no action', `<${m[1]}> has no onPress, onLongPress or href: ${tag.replace(/\s+/g, ' ')}`);
  }
}

// ---------- 9. layout screens with no file ----------
for (const f of SOURCE.filter((x) => /(^|\/)_layout\.tsx$/.test(x) && x.startsWith('app/'))) {
  const dir = path.posix.dirname(f);
  for (const m of CODE.get(f).matchAll(/<(?:Stack|Tabs|Drawer)\.Screen\b[^>]*?\bname=["']([^"']+)["']/g)) {
    const name = m[1];
    const base = path.posix.join(dir, name);
    const exists = ['.tsx', '.ts', '/index.tsx', '/_layout.tsx'].some((ext) => fs.existsSync(path.join(ROOT, base + ext)))
      || fs.existsSync(path.join(ROOT, base)); // a group folder such as (tabs)
    if (!exists && !allowed(f, name, 'screen')) fail(f, lineOf(CODE.get(f), m.index), 'dead screen', `${name} has no file under ${dir}/`);
  }
}

// ---------- 6. switches ----------
const backendFiles = fs.readdirSync(path.join(ROOT, 'backend')).filter((f) => /\.js$/.test(f) && !/\.test\./.test(f));
const backendText = backendFiles.map((f) => read(`backend/${f}`)).join('\n');
const defined = new Set([...backendText.matchAll(/key:\s*'(feat_[a-z0-9_]+)'/g)].map((m) => m[1]));
const server = read('backend/server.js');
const mvpStart = server.indexOf('const MVP_ON');
const mvpOn = new Set([...server.slice(mvpStart, server.indexOf('];', mvpStart)).matchAll(/'(feat_[a-z0-9_]+)'/g)].map((m) => m[1]));
const content = read('src/content.tsx');
const dcStart = content.indexOf('const DEFAULT_CONFIG');
const defaults = new Set([...content.slice(dcStart, content.indexOf('\n};', dcStart)).matchAll(/\b(feat_[a-z0-9_]+):\s*'/g)].map((m) => m[1]));
if (mvpOn.size < 4) problems.push('[switch] could not read MVP_ON from backend/server.js');
if (defaults.size < 4) problems.push('[switch] could not read DEFAULT_CONFIG from src/content.tsx');

const appReads = new Map(); // feat_x -> first file that reads it
const note = (k, f) => { if (!appReads.has(k)) appReads.set(k, f); };
for (const f of ALL_SOURCE) {
  const s = stripComments(read(f));
  for (const m of s.matchAll(/['"`](feat_[a-z0-9_]+)['"`]/g)) note(m[1], f);
  for (const m of s.matchAll(/\bon\(\s*['"]([a-z0-9_]+)['"]\s*\)/g)) note('feat_' + m[1], f);
  // Named switch constants: export const LIST_SEARCH_FLAG = 'list_search'; export const FLAG = { about: 'about_sikhism' }.
  for (const m of s.matchAll(/\bconst\s+\w*FLAG\w*\s*=\s*'([a-z0-9_]+)'/g)) note(m[1].startsWith('feat_') ? m[1] : 'feat_' + m[1], f);
  for (const m of s.matchAll(/\bconst\s+\w*FLAG\w*\s*=\s*\{([^}]*)\}/g)) {
    for (const v of m[1].matchAll(/:\s*'([a-z0-9_]+)'/g)) note(v[1].startsWith('feat_') ? v[1] : 'feat_' + v[1], f);
  }
}
for (const k of mvpOn) {
  if (!defined.has(k)) problems.push(`backend/server.js [switch lead] ${k} is in MVP_ON (on by default) but has no field, so the dashboard cannot turn it off`);
}
for (const [k, f] of appReads) {
  if (!defined.has(k) && !allowed(f, k, 'switch')) problems.push(`${f} [switch lead] the app reads ${k} but no backend field defines it, so it is always on`);
  if (!defaults.has(k) && !allowed(f, k, 'switch')) problems.push(`${f} [switch lead] the app reads ${k} but src/content.tsx DEFAULT_CONFIG leaves it out, so offline it is always on`);
}

// ---------- result ----------
ALLOWED.forEach((a, i) => { if (!used.has(i)) problems.push(`audit exception no longer needed, remove it: ${a[0]} ${a[1]} ${a[2]}`); });
if (problems.length) {
  console.error(`dummy audit: ${problems.length} problem${problems.length === 1 ? '' : 's'}`);
  for (const p of problems) console.error('  ' + p);
  process.exit(1);
}
console.log(`ok  : dummy audit, ${SOURCE.length} source files, ${controls} controls, ${routeFiles.size} screens, ${appReads.size} switches read, ${mvpOn.size} on by default, nothing dead`);
