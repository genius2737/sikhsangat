// Offline audit of the Punjabi (pa) and Hindi (hi) strings written in the source.
// Part A: every { pa, hi } entry: is the Punjabi in Gurmukhi, the Hindi in Devanagari, are both present?
// Part B: user-facing English written straight into a screen or component, with no Punjabi or Hindi beside it.
// Exports the scanners for the test and for scripts/audit/native-list.mjs. Run directly for a short summary.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');

export function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.') || e.name === 'data') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

export const sourceFiles = () => [...walk(path.join(ROOT, 'app')), ...walk(path.join(ROOT, 'src'))]
  .filter((f) => /\.(ts|tsx)$/.test(f) && !/\.test\./.test(f) && !f.endsWith('.d.ts'));

const GURMUKHI = /[਀-੿]/;
const DEVANAGARI = /[ऀ-ॿ]/;
const LATIN_WORD = /[A-Za-z]{3,}/;
// A quoted string with escapes.
const STR = String.raw`(?:'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|\`((?:[^\`\\]|\\.)*)\`)`;
const unesc = (s) => s.replace(/\\(['"`\\])/g, '$1').replace(/\\n/g, ' ');
const pick = (m, i) => unesc(m[i] ?? m[i + 1] ?? m[i + 2] ?? '');

/** Part A. Entries that have a pa or hi (or both) written next to each other. */
export function scanTables() {
  const found = [];
  const entry = new RegExp(String.raw`(?:(?:${STR}|\b([A-Za-z_][\w]*))\s*:\s*)?\{([^{}]*?\b(?:pa|hi)\s*:[^{}]*)\}`, 'g');
  const field = (body, name) => {
    const m = new RegExp(String.raw`\b${name}\s*:\s*${STR}`).exec(body);
    return m ? pick(m, 1) : null;
  };
  const isFn = (body, name) => new RegExp(String.raw`\b${name}\s*:\s*(?:\(|[A-Za-z_]\w*\s*=>|function)`).test(body);
  for (const f of sourceFiles()) {
    const text = fs.readFileSync(f, 'utf8');
    if (!/\b(pa|hi)\s*:/.test(text)) continue;
    entry.lastIndex = 0;
    let m;
    while ((m = entry.exec(text))) {
      const body = m[5];
      const key = m[1] ?? m[2] ?? m[3] ?? m[4] ?? null;
      const en = field(body, 'en') ?? (m[1] ?? m[2] ?? m[3] ?? null);
      const pa = field(body, 'pa'), hi = field(body, 'hi');
      if (pa == null && hi == null && !isFn(body, 'pa') && !isFn(body, 'hi')) continue;
      if (isFn(body, 'pa') || isFn(body, 'hi')) continue; // sentence builders: checked by hand, listed in the report
      const line = text.slice(0, m.index).split('\n').length;
      found.push({ file: rel(f), line, key, en, pa, hi });
    }
  }
  return found;
}

export function tableProblems(entries = scanTables()) {
  const out = [];
  for (const e of entries) {
    const why = [];
    if (e.pa == null) why.push('Punjabi missing');
    else if (e.pa.trim() === '') why.push('Punjabi empty');
    else if (!GURMUKHI.test(e.pa) && LATIN_WORD.test(e.pa)) why.push('Punjabi is still English');
    if (e.hi == null) why.push('Hindi missing');
    else if (e.hi.trim() === '') why.push('Hindi empty');
    else if (!DEVANAGARI.test(e.hi) && LATIN_WORD.test(e.hi)) why.push('Hindi is still English');
    if (why.length) out.push({ ...e, why });
  }
  return out;
}

const SKIP_TEXT = /^(?:[\W\d_]*|https?:.*|[a-z]+[A-Z]\w*|[a-z_\-]+\/[\w\-\/.]*|#[0-9a-fA-F]{3,8}|[A-Z0-9_]+|[a-z][a-z0-9_.\-]*)$/;
const isEnglishSentence = (s) => /[A-Za-z]{2,}/.test(s) && !GURMUKHI.test(s) && !DEVANAGARI.test(s) && !SKIP_TEXT.test(s.trim()) && /[A-Z][a-z]|\s[a-z]/.test(s) && s.length >= 3;

// Props whose value the person reads or hears.
const PROPS = 'title|label|placeholder|accessibilityLabel|accessibilityHint|body|detail|subtitle|note|message|heading|description|action|caption';

/** Part B. Quoted or JSX English text in screens and components that has no Punjabi or Hindi beside it. */
export function scanEnglishInScreens() {
  const out = [];
  const propRe = new RegExp(String.raw`\b(${PROPS})\s*=\s*(?:\{\s*)?${STR}`, 'g');
  const objRe = new RegExp(String.raw`\b(${PROPS})\s*:\s*${STR}`, 'g');
  const jsxRe = />\s*([A-Z][^<>{}\n]{2,}?)\s*</g;
  const alertRe = new RegExp(String.raw`\b(?:Alert\.alert|tell)\(\s*${STR}(?:\s*,\s*${STR})?`, 'g');
  for (const f of sourceFiles()) {
    const r = rel(f);
    if (!/\.tsx$/.test(f)) continue;
    const text = fs.readFileSync(f, 'utf8');
    const lines = text.split('\n');
    const seen = new Set();
    const add = (idx, kind, s) => {
      const line = text.slice(0, idx).split('\n').length;
      const raw = lines[line - 1] || '';
      if (/^\s*\/\//.test(raw)) return;
      // Already routed through a translator on this line.
      if (/\b(?:ct|at|rt|t|tr|say|said|chromeText)\(\s*['"`]/.test(raw) && raw.includes(s.slice(0, 12))) return;
      const k = line + '|' + s;
      if (seen.has(k)) return; seen.add(k);
      out.push({ file: r, line, kind, text: s });
    };
    let m;
    for (const re of [propRe, objRe]) {
      re.lastIndex = 0;
      while ((m = re.exec(text))) { const s = pick(m, 2); if (isEnglishSentence(s)) add(m.index, m[1], s); }
    }
    alertRe.lastIndex = 0;
    while ((m = alertRe.exec(text))) { for (const i of [1, 4]) { const s = pick(m, i); if (s && isEnglishSentence(s)) add(m.index, 'alert', s); } }
    jsxRe.lastIndex = 0;
    while ((m = jsxRe.exec(text))) { const s = m[1].trim(); if (isEnglishSentence(s)) add(m.index, 'text', s); }
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const e = scanTables();
  const p = tableProblems(e);
  console.log(`${e.length} Punjabi/Hindi entries read, ${p.length} with a problem`);
  for (const x of p.slice(0, 60)) console.log(`${x.file}:${x.line}\t${x.why.join(', ')}\t${x.en ?? x.key ?? ''}`);
  const b = scanEnglishInScreens();
  console.log(`${b.length} English strings written straight into screens`);
}
