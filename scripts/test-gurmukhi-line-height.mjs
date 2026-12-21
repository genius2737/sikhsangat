// Guard for the Gurmukhi line-height rule (docs/DESIGN-RULES.md: at least 1.9 times the font size). With less room the
// vowel signs above and below the letters (aunkar, dulainkar, sihari, bihari, tippi) are cut off, most of all under
// numberOfLines, and Gurbani reads wrong (ਅਜੂਨੀ looks like ਅਜਨੀ). A source scan: every style object literal in a .tsx
// file under app/ and src/ that sets a Gurmukhi fontFamily is checked against its own fontSize and lineHeight and
// against a `type.x` it is merged with or spreads. It fails when
//   - a numeric lineHeight (own or from type.x) is below 1.9 x fontSize,
//   - a lineHeight written as Math.round(size * k) or size * k uses k below 1.9,
//   - the style has a fontSize but no lineHeight at all and its Text has numberOfLines,
//   - the style fixes a numeric height smaller than the line.
// A line can be let off with a comment `gurmukhi-line-ok: <reason>` on it or on the line above.
// app/sing and src/sing belong to another thread for now: what is found there is printed as a note, not a failure.
// Run: node scripts/test-gurmukhi-line-height.mjs (part of backend npm test and npm run test:theme). No network.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RATIO = 1.9;
const EXEMPT_DIRS = ['app/sing', 'src/sing'];
const OK_MARK = 'gurmukhi-line-ok:';
// Families that draw Gurmukhi: fonts.gurmukhi, fonts.gurmukhiBold, fonts.gurmukhiStrong, GURMUKHI_FONT, the Tiro name.
const GURMUKHI_FAMILY = /\bfonts\.gurmukhi(?:Bold|Strong)?\b|\bGURMUKHI_FONT\b|['"]TiroGurmukhi_/;

// The type table of src/theme.ts: { label: { fontSize: 15, lineHeight: 21 }, ... }.
export function typeTable(themeSrc) {
  const block = themeSrc.slice(themeSrc.indexOf('export const type = {'));
  const out = {};
  for (const m of block.slice(0, block.indexOf('} satisfies')).matchAll(/^\s*(\w+): \{([^}]*)\}/gm)) {
    const fs = m[2].match(/fontSize: (\d+)/), lh = m[2].match(/lineHeight: (\d+)/);
    out[m[1]] = { fontSize: fs ? +fs[1] : undefined, lineHeight: lh ? +lh[1] : undefined };
  }
  return out;
}

const OPEN = { '{': '}', '[': ']', '(': ')' };
const CLOSE = { '}': '{', ']': '[', ')': '(' };

// The index of the bracket `open` that encloses position i (scanning back), or -1.
function enclosing(src, i, open) {
  let depth = 0;
  for (let k = i - 1; k >= 0; k--) {
    const ch = src[k];
    if (CLOSE[ch]) depth++;
    else if (OPEN[ch]) {
      if (depth === 0) return ch === open ? k : -1;
      depth--;
    }
  }
  return -1;
}

function matching(src, i) {
  const want = OPEN[src[i]];
  let depth = 0;
  for (let k = i; k < src.length; k++) {
    if (OPEN[src[k]]) depth++;
    else if (CLOSE[src[k]]) { depth--; if (depth === 0) return src[k] === want ? k : -1; }
  }
  return -1;
}

// The top-level comma-separated parts of a bracket body.
function parts(body) {
  const out = [];
  let depth = 0, from = 0;
  for (let k = 0; k < body.length; k++) {
    const ch = body[k];
    if (OPEN[ch]) depth++;
    else if (CLOSE[ch]) depth--;
    else if (ch === ',' && depth === 0) { out.push(body.slice(from, k)); from = k + 1; }
  }
  out.push(body.slice(from));
  return out.map((p) => p.trim()).filter(Boolean);
}

const num = (v) => (v !== undefined && /^\d+(\.\d+)?$/.test(v.trim()) ? Number(v) : undefined);

// Names of helpers that may return a Gurmukhi face, e.g. `const fontFor = (lang) => (lang === 'pa' ? fonts.gurmukhi : ...)`.
export function gurmukhiHelpers(sources) {
  const out = new Set();
  for (const src of sources) {
    for (const m of src.matchAll(/(?:const|function)\s+(\w+)\s*=?\s*[^\n]*/g)) if (GURMUKHI_FAMILY.test(m[0]) && /=>|function/.test(m[0])) out.add(m[1]);
  }
  return out;
}

// Checks one file's source; returns problems as { line, why }. `helpers`: names from gurmukhiHelpers().
export function scan(src, types, helpers = new Set()) {
  const problems = [];
  // Number constants of the file (const LINE_HEIGHT = 1.55), so a factor written as a name is read too.
  const consts = Object.fromEntries([...src.matchAll(/\bconst\s+(\w+)\s*=\s*(\d+(?:\.\d+)?)\s*;/g)].map((m) => [m[1], Number(m[2])]));
  const mayBeGurmukhi = (v) => GURMUKHI_FAMILY.test(v) || [...v.matchAll(/\b(\w+)\s*\(/g)].some((m) => helpers.has(m[1]));
  const lines = src.split('\n');
  const lineOf = (i) => src.slice(0, i).split('\n').length;
  const exempt = (ln) => lines[ln - 1]?.includes(OK_MARK) || lines[ln - 2]?.includes(OK_MARK);
  const seen = new Set();
  for (const m of src.matchAll(/fontFamily:\s*/g)) {
    const at = m.index;
    const start = enclosing(src, at, '{');
    if (start < 0 || seen.has(start)) continue;
    const end = matching(src, start);
    if (end < 0) continue;
    const props = {};
    const spreads = [];
    for (const p of parts(src.slice(start + 1, end))) {
      if (p.startsWith('...')) { spreads.push(p.slice(3).trim()); continue; }
      const kv = p.match(/^(\w+)\s*:\s*([\s\S]*)$/);
      if (kv) props[kv[1]] = kv[2].trim();
    }
    if (!props.fontFamily || !mayBeGurmukhi(props.fontFamily)) continue;
    seen.add(start);
    const ln = lineOf(at);
    if (exempt(ln)) continue;
    // A type.x it spreads, or one before it in the same style array, gives the size and line height it does not set.
    let inherited = {};
    for (const s of spreads) { const t = s.match(/^type\.(\w+)$/); if (t && types[t[1]]) inherited = { ...inherited, ...types[t[1]] }; }
    let back = start - 1;
    while (back >= 0 && /\s/.test(src[back])) back--;
    if (src[back] === ',' || src[back] === '[') {
      const arr = enclosing(src, start, '[');
      if (arr >= 0) {
        for (const el of parts(src.slice(arr + 1, start))) {
          const t = el.match(/\btype\.(\w+)\b/);
          if (t && types[t[1]]) inherited = { ...inherited, ...types[t[1]] };
        }
      }
    }
    const fs = num(props.fontSize) ?? (props.fontSize === undefined ? inherited.fontSize : undefined);
    const lhRaw = props.lineHeight;
    const lh = lhRaw === undefined ? inherited.lineHeight : num(lhRaw);
    const name = `fontSize ${props.fontSize ?? fs ?? '?'}, lineHeight ${lhRaw ?? (inherited.lineHeight ?? 'none')}`;
    if (fs !== undefined && lh !== undefined && lh < RATIO * fs) {
      problems.push({ line: ln, why: `Gurmukhi line height ${lh} is below 1.9 x ${fs} (${name}); use GURMUKHI_LINE(${fs})` });
      continue;
    }
    // The last factor of `Math.round(size * 0.7 * 1.6)` or `fs * LINE_HEIGHT` is the line's own.
    const factor = lhRaw && lhRaw.match(/^(?:Math\.(?:round|ceil)\()?[\w.\s*()]*\*\s*(\d+(?:\.\d+)?|[A-Z_][A-Z0-9_]*)\s*\)?$/);
    const k = factor ? (/^\d/.test(factor[1]) ? Number(factor[1]) : consts[factor[1]]) : undefined;
    if (k !== undefined && k < RATIO) {
      problems.push({ line: ln, why: `Gurmukhi line height ${lhRaw} uses ${k}, below 1.9; use GURMUKHI_LINE(size)` });
      continue;
    }
    const h = num(props.height);
    if (h !== undefined && fs !== undefined && h < (lh ?? RATIO * fs)) {
      problems.push({ line: ln, why: `fixed height ${h} cuts a Gurmukhi line of ${lh ?? Math.ceil(RATIO * fs)}; use minHeight` });
      continue;
    }
    if (lhRaw === undefined && inherited.lineHeight === undefined && props.fontSize !== undefined) {
      // The opening tag this style sits in: from the last `<Name` before it to the end of the tag.
      const tagAt = src.lastIndexOf('<', start);
      const tagEnd = src.indexOf('>', end);
      const tag = tagAt >= 0 && tagEnd > 0 ? src.slice(tagAt, tagEnd) : '';
      if (/^<[A-Z][\w.]*/.test(tag) && /\bnumberOfLines=/.test(tag)) {
        problems.push({ line: ln, why: `Gurmukhi text with numberOfLines and no lineHeight (${name}); add lineHeight: GURMUKHI_LINE(size)` });
      }
    }
  }
  return problems;
}

function walk(dir, out = []) {
  for (const e of readdirSync(join(ROOT, dir))) {
    const p = join(dir, e);
    if (statSync(join(ROOT, p)).isDirectory()) { if (e !== 'node_modules') walk(p, out); }
    else if (/\.tsx$/.test(e)) out.push(p.split(sep).join('/'));
  }
  return out;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const types = typeTable(readFileSync(join(ROOT, 'src/theme.ts'), 'utf8'));
  assert.ok(types.label && types.label.lineHeight === 21 && types.gurmukhi.lineHeight >= RATIO * types.gurmukhi.fontSize, 'reads the type table of src/theme.ts');

  // The scanner itself, on small examples.
  const t = (s) => scan(s, types, new Set(['fontFor'])).length;
  assert.equal(t(`<Text style={{ fontFamily: fonts.gurmukhi, fontSize: 20, lineHeight: 34 }}>x</Text>`), 1, 'catches 34 at 20');
  assert.equal(t(`<Text style={{ fontFamily: fonts.gurmukhi, fontSize: 20, lineHeight: 38 }}>x</Text>`), 0, 'lets 38 at 20 pass');
  assert.equal(t(`<Text style={{ fontFamily: fonts.gurmukhi, fontSize: 20, lineHeight: GURMUKHI_LINE(20) }}>x</Text>`), 0, 'lets GURMUKHI_LINE pass');
  assert.equal(t(`<Text style={{ fontFamily: fonts.gurmukhi, fontSize: fs, lineHeight: Math.round(fs * 1.55) }}>x</Text>`), 1, 'catches a factor below 1.9');
  assert.equal(t(`<Text numberOfLines={2} style={{ flex: 1, fontFamily: fonts.gurmukhi, fontSize: 16, color: c }}>x</Text>`), 1, 'catches numberOfLines with no lineHeight');
  assert.equal(t(`<Text style={{ fontFamily: fonts.gurmukhi, fontSize: 16, color: c }}>x</Text>`), 0, 'no numberOfLines and no lineHeight: the font gives the room');
  assert.equal(t(`<Text style={[type.small, { fontFamily: fonts.gurmukhi }]}>x</Text>`), 1, 'catches the 20 it takes from type.small at 14');
  assert.equal(t(`const s = { ...type.label, fontFamily: fonts.gurmukhi };`), 1, 'catches a spread type.label');
  assert.equal(t(`const s = { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 };`), 0, 'a Latin face is not checked');
  assert.equal(t(`<Text style={{ fontFamily: fonts.gurmukhi, fontSize: Math.round(size * 0.7), lineHeight: Math.round(size * 0.7 * 1.6) }}>x</Text>`), 1, 'reads the last factor');
  assert.equal(t(`const LINE_HEIGHT = 1.55;\n<Text style={{ fontFamily: fonts.gurmukhi, fontSize: fs, lineHeight: Math.round(fs * LINE_HEIGHT) }}>x</Text>`), 1, 'reads a factor given as a constant');
  assert.equal(t(`<Text style={{ fontFamily: fontFor(l), fontSize: 16, lineHeight: 30 }}>x</Text>`), 1, 'a helper that may give Gurmukhi counts as Gurmukhi');
  assert.deepEqual([...gurmukhiHelpers([`export const fontFor = (lang: Lang) => (lang === 'pa' ? fonts.gurmukhi : fonts.medium);`, `const other = (x) => fonts.body;`])], ['fontFor'], 'finds the helpers');
  assert.equal(t(`<Text style={{ fontFamily: fonts.gurmukhi, fontSize: 20, lineHeight: 34 }}>x</Text> // gurmukhi-line-ok: a test`), 0, 'the comment lets a line off');
  assert.equal(t(`<View style={{ height: 30 }}><Text style={{ fontFamily: fonts.gurmukhi, fontSize: 20, lineHeight: 38, height: 30 }}>x</Text></View>`), 1, 'catches a fixed height that cuts the line');
  console.log('ok  : the scanner catches short Gurmukhi lines and lets good ones pass');

  const files = ['app', 'src'].flatMap((d) => walk(d));
  const helpers = gurmukhiHelpers(files.map((f) => readFileSync(join(ROOT, f), 'utf8')));
  const fails = [], notes = [];
  for (const f of files) {
    const found = scan(readFileSync(join(ROOT, f), 'utf8'), types, helpers).map((p) => `${f}:${p.line}: ${p.why}`);
    (EXEMPT_DIRS.some((d) => f.startsWith(`${d}/`)) ? notes : fails).push(...found);
  }
  if (notes.length) console.log(`note: ${notes.length} in app/sing or src/sing, not failed here (another thread owns them):\n  ${notes.join('\n  ')}`);
  assert.deepEqual(fails, [], `Gurmukhi line height below 1.9:\n  ${fails.join('\n  ')}`);
  console.log(`ok  : Gurmukhi line height is at least 1.9 in ${files.length} .tsx files under app/ and src/`);

  // One-line rows whose title, singer or credit can be Gurmukhi (a Punjabi title, a ragi's Gurmukhi name) take the
  // script's own style from typo(), never a bare type.label / type.small, so numberOfLines does not cut the vowel signs.
  for (const f of ['src/listen/MiniPlayer.tsx', 'src/library/ReaderAudio.tsx']) {
    const src = readFileSync(join(ROOT, f), 'utf8');
    const bare = [...src.matchAll(/<Text\b[^>]*numberOfLines=[^>]*style=\{\[type\.|<Text\b[^>]*style=\{\[type\.[^>]*numberOfLines=/g)].map((m) => src.slice(0, m.index).split('\n').length);
    assert.deepEqual(bare, [], `${f}: one-line text with a bare type style at lines ${bare.join(', ')}; use typo(kind, text)`);
  }
  console.log('ok  : the mini player and the reader\'s listen-along bar set their one-line titles with typo()');
}
