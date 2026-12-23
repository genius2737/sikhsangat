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
// Run: node scripts/test-gurmukhi-line-height.mjs (part of backend npm test and npm run test:theme). No network.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RATIO = 1.9;
const OK_MARK = 'gurmukhi-line-ok:';
// Families that draw Gurmukhi: fonts.gurmukhi, fonts.gurmukhiBold, fonts.gurmukhiStrong, GURMUKHI_FONT, the Tiro name.
const GURMUKHI_FAMILY = /\bfonts\.gurmukhi(?:Bold|Strong)?\b|\btype\.gurmukhi\.fontFamily\b|\bGURMUKHI_FONT\b|['"]TiroGurmukhi_/;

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
// A size written as `cond ? 22 : 18` is checked at its larger value, the one a fixed line height has least room for.
const size = (v) => {
  const tern = v !== undefined && v.trim().match(/^[^?]+\?\s*(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)$/);
  return tern ? Math.max(Number(tern[1]), Number(tern[2])) : num(v);
};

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
    const inArray = src[back] === ',' || src[back] === '[';
    if (inArray) {
      const arr = enclosing(src, start, '[');
      if (arr >= 0) {
        for (const el of parts(src.slice(arr + 1, start))) {
          const t = el.match(/\btype\.(\w+)\b/);
          if (t && types[t[1]]) inherited = { ...inherited, ...types[t[1]] };
        }
      }
    }
    const fs = size(props.fontSize) ?? (props.fontSize === undefined ? inherited.fontSize : undefined);
    const lhRaw = props.lineHeight;
    const lh = lhRaw === undefined ? inherited.lineHeight : num(lhRaw);
    const name = `fontSize ${props.fontSize ?? fs ?? '?'}, lineHeight ${lhRaw ?? (inherited.lineHeight ?? 'none')}`;
    if (fs !== undefined && lh !== undefined && lh < RATIO * fs) {
      problems.push({ line: ln, why: `Gurmukhi line height ${lh} is below 1.9 x ${fs} (${name}); use GURMUKHI_LINE(${fs})` });
      continue;
    }
    if (lh !== undefined && fs === undefined && props.fontSize !== undefined) {
      problems.push({ line: ln, why: `fixed Gurmukhi line height ${lh} for a size that changes (fontSize ${props.fontSize}); use GURMUKHI_LINE(size)` });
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
    if (lhRaw === undefined && inherited.lineHeight === undefined && (props.fontSize !== undefined || !inArray)) {
      // The opening tag this style sits in: from the last `<Name` before it to the end of the tag.
      const tagAt = src.lastIndexOf('<', start);
      const tagEnd = src.indexOf('>', end);
      const tag = tagAt >= 0 && tagEnd > 0 ? src.slice(tagAt, tagEnd) : '';
      if (/^<[A-Z][\w.]*/.test(tag) && /\bnumberOfLines=/.test(tag)) {
        problems.push({ line: ln, why: `Gurmukhi text with numberOfLines and no lineHeight (${name}); add lineHeight: GURMUKHI_LINE(size)` });
        continue;
      }
      // A Gurmukhi span inside a one-line Latin <Text> (a singer's Gurmukhi name after the English one) takes the outer
      // line height, so that one has to be 1.9 times the size too.
      if (props.fontSize === undefined && /^<Text\b/.test(tag)) {
        const outer = parentText(src, tagAt);
        if (outer && /\bnumberOfLines=/.test(outer)) {
          const styleAt = outer.indexOf('style={');
          const style = styleAt >= 0 ? outer.slice(styleAt) : '';
          let ofs, olh;
          for (const m of style.matchAll(/\btype\.(\w+)\b/g)) if (types[m[1]]) ({ fontSize: ofs, lineHeight: olh } = types[m[1]]);
          const ownFs = style.match(/fontSize:\s*([^,}]+)/), ownLh = style.match(/lineHeight:\s*([^,}]+)/);
          if (ownFs) ofs = num(ownFs[1]);
          if (ownLh) olh = num(ownLh[1]);
          if (ofs !== undefined && olh !== undefined && olh < RATIO * ofs) {
            problems.push({ line: ln, why: `Gurmukhi span inside a one-line Text whose line height ${olh} is below 1.9 x ${ofs}; give the outer Text lineHeight: GURMUKHI_LINE(${ofs})` });
          }
        }
      }
    }
  }
  // GText (src/ui.tsx) sets GURMUKHI_LINE(size) itself; a style that overrides it with a smaller number cuts the signs.
  for (const m of src.matchAll(/<GText\b[^>]*?\bsize=\{(\d+(?:\.\d+)?)\}[^>]*?\blineHeight:\s*(\d+(?:\.\d+)?)/g)) {
    const ln = lineOf(m.index);
    if (exempt(ln)) continue;
    const fs = Number(m[1]), lh = Number(m[2]);
    if (lh < RATIO * fs) problems.push({ line: ln, why: `GText size ${fs} with lineHeight ${lh}, below 1.9 x ${fs}; leave the line height to GText` });
  }
  return problems;
}

// The opening tag of the <Text> that encloses the tag starting at `at`, or ''. Braces are skipped, so `=>` in a prop
// does not end the tag.
function parentText(src, at) {
  let depth = 0;
  for (const m of [...src.slice(0, at).matchAll(/<\/Text>|<Text\b/g)].reverse()) {
    if (m[0] === '</Text>') { depth++; continue; }
    if (depth > 0) { depth--; continue; }
    let k = m.index, brace = 0;
    for (; k < at; k++) {
      if (src[k] === '{') brace++;
      else if (src[k] === '}') brace--;
      else if (src[k] === '>' && brace === 0) break;
    }
    return src[k - 1] === '/' ? '' : src.slice(m.index, k);
  }
  return '';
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
  assert.equal(t(`<Text style={{ fontFamily: fonts.gurmukhi, fontSize: big ? 22 : 18, lineHeight: 38 }}>x</Text>`), 1, 'checks a size written as a choice at its larger value');
  assert.equal(t(`<Text style={{ fontFamily: fonts.gurmukhi, fontSize: big ? 22 : 18, lineHeight: 42 }}>x</Text>`), 0, 'lets a line that fits the larger size pass');
  assert.equal(t(`<Text style={{ fontFamily: fonts.gurmukhi, fontSize: n, lineHeight: 28 }}>x</Text>`), 1, 'catches a fixed line height for a size that changes');
  assert.equal(t(`<Text numberOfLines={1} style={{ fontFamily: fonts.gurmukhi }}>x</Text>`), 1, 'catches numberOfLines with neither size nor line height');
  assert.equal(t(`<Text numberOfLines={1} style={[styles.row, { fontFamily: fonts.gurmukhi }]}>x</Text>`), 0, 'a face set over another style takes that style\'s line height');
  assert.equal(t(`<Text style={{ fontFamily: type.gurmukhi.fontFamily, fontSize: 20, lineHeight: 30 }}>x</Text>`), 1, 'type.gurmukhi.fontFamily is a Gurmukhi face');
  assert.equal(t(`<Text numberOfLines={1} style={[type.small, { color: c }]}>{a}<Text style={{ fontFamily: fonts.gurmukhi }}>{g}</Text></Text>`), 1, 'catches a Gurmukhi span in a one-line Latin Text');
  assert.equal(t(`<Text numberOfLines={1} style={[type.small, { color: c, lineHeight: g ? GURMUKHI_LINE(14) : 20 }]}>{a}<Text style={{ fontFamily: fonts.gurmukhi }}>{g}</Text></Text>`), 0, 'lets the span pass when the outer line makes room');
  assert.equal(t(`<Text style={[type.small, { color: c }]}>{a}<Text style={{ fontFamily: fonts.gurmukhi }}>{g}</Text></Text>`), 0, 'a span in a Text that wraps is not cut');
  assert.equal(t(`<Text numberOfLines={1} style={type.small}>{a}</Text><Text style={{ fontFamily: fonts.gurmukhi }}>{g}</Text>`), 0, 'a closed Text before it is not its parent');
  assert.equal(t(`<GText size={20} style={{ color: fg, lineHeight: 28 }}>x</GText>`), 1, 'catches a GText whose own line height is overridden too small');
  assert.equal(t(`<GText size={20} style={{ color: fg }}>x</GText>`), 0, 'a GText left to its own line height passes');
  console.log('ok  : the scanner catches short Gurmukhi lines and lets good ones pass');

  const files = ['app', 'src'].flatMap((d) => walk(d));
  const helpers = gurmukhiHelpers(files.map((f) => readFileSync(join(ROOT, f), 'utf8')));
  const fails = files.flatMap((f) => scan(readFileSync(join(ROOT, f), 'utf8'), types, helpers).map((p) => `${f}:${p.line}: ${p.why}`));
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
