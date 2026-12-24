// Dark theme audit (task "unchecked", docs/UNCHECKED-AUDIT.md): every screen takes its colours from the theme, no light
// colour is written into a screen, and the text pairs the screens really use reach 4.5:1 (computed, WCAG 2 formula) in
// the light, dark and polish palettes. src/theme.test.mjs checks the pairs the theme itself defines (TEXT_ON).
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/themePairs.test.mjs (also part of backend npm test).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AA_TEXT, TEXT_ON, contrast } from './theme.ts';
import { PALETTES, files, scan } from '../scripts/theme-pairs-scan.mjs';

const root = new URL('..', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const ALL = files();
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('every text colour the theme defines reads at 4.5:1 or more on its surfaces in dark mode (and the others)', () => {
  for (const [mode, p] of Object.entries(PALETTES)) for (const [fg, surfaces] of Object.entries(TEXT_ON)) for (const bg of surfaces) {
    const c = contrast(p[fg], p[bg]);
    assert.ok(c >= AA_TEXT, `${mode}: ${fg} ${p[fg]} on ${bg} ${p[bg]} is ${c.toFixed(2)}:1`);
  }
});

test('every text and background set together in a screen reads at 4.5:1 or more in all four palettes', () => {
  const rows = scan();
  assert.ok(rows.length >= 20, `found ${rows.length} pairs: the scan still sees the screens`);
  const bad = rows.flatMap((r) => Object.entries(r.ratios).filter(([, v]) => !(v >= AA_TEXT)).map(([k, v]) => `${r.file}:${r.at} ${r.fg} on ${r.bg}, ${k} ${v.toFixed(2)}:1`));
  assert.deepEqual(bad, []);
});

// A colour literal in a screen is allowed only when it is dark (a scrim, a black video frame) or a faint white line on
// the always-navy player panels (alpha 0.2 or less). Anything light would glare in dark mode.
const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
function parse(lit) {
  const s = lit.toLowerCase();
  if (s === 'white') return { rgb: [255, 255, 255], a: 1 };
  if (s === 'black') return { rgb: [0, 0, 0], a: 1 };
  let m = /^#([0-9a-f]{3})$/.exec(s); if (m) return { rgb: [...m[1]].map((h) => parseInt(h + h, 16)), a: 1 };
  m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/.exec(s); if (m) return { rgb: [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)), a: m[2] ? parseInt(m[2], 16) / 255 : 1 };
  m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/.exec(s); if (m) return { rgb: [m[1], m[2], m[3]].map(Number), a: m[4] == null ? 1 : Number(m[4]) };
  return null;
}
test('no screen writes a light colour of its own (backgrounds, borders, text, icons)', () => {
  const bad = [];
  const SKIP = /^src\/art\//; // illustrations take their colours from the palette passed in (src/art), checked by glyphs tests
  for (const f of ALL.filter((x) => !SKIP.test(x))) {
    const src = read(f);
    for (const m of src.matchAll(/(?:[bB]ackgroundColor|[bB]orderColor|[bB]order(?:Top|Bottom|Left|Right)Color|[^a-zA-Z]color|tintColor|placeholderTextColor|fill|stroke)[=:] *\{?['"](#[0-9A-Fa-f]{3,8}|white|black|rgba?\([^'"]*\))['"]/g)) {
      const c = parse(m[1]);
      if (!c) { bad.push(`${f}: cannot read ${m[1]}`); continue; }
      const light = lum(c.rgb) > 0.4;
      if (light && c.a > 0.2) bad.push(`${f}:${src.slice(0, m.index).split('\n').length} ${m[1]}`);
    }
  }
  assert.deepEqual(bad, [], 'take it from useTheme() instead');
});

test('the dark-ink "on" colours are only used on their own gold or primary fill', () => {
  // In dark mode onPrimary and onAccent are dark navy ink: on any dark surface they would be about 1.1:1.
  for (const [mode, p] of Object.entries(PALETTES)) {
    assert.ok(contrast(p.onAccent, p.accent) >= AA_TEXT, `${mode}: onAccent on accent`);
    assert.ok(contrast(p.onPrimary, p.primary) >= AA_TEXT, `${mode}: onPrimary on primary`);
  }
  const bad = [];
  for (const f of ALL.filter((x) => x !== 'src/ui.tsx')) {
    const lines = read(f).split('\n');
    lines.forEach((line, i) => {
      for (const m of line.matchAll(/(?:color|fill|stroke)[=:] *\{?(?:t|th|theme)\.(onPrimary|onAccent)\b/g)) {
        const fill = m[1] === 'onAccent' ? 'accent' : 'primary';
        const near = lines.slice(Math.max(0, i - 6), i + 1).join('\n');
        if (!new RegExp(`backgroundColor: *(?:[^,}]*\\? *)?(?:t|th|theme)\\.${fill}\\b`).test(near)) bad.push(`${f}:${i + 1} ${m[1]} without a ${fill} fill just above`);
      }
    });
  }
  assert.deepEqual(bad, []);
});

test('words are made quiet with the quiet text colour, never by fading them', () => {
  // A faded ink falls under 4.5:1 (on a white card: 0.5 is 2.99:1, 0.6 is 3.95:1; the quiet colour is 5.76:1), and no pair
  // of theme colours shows it. Only a control that cannot be used now may fade.
  assert.ok(contrast('#FFFFFF', PALETTES['polish light'].sub) >= AA_TEXT);
  const bad = [];
  for (const f of ALL.filter((x) => !/^src\/art\//.test(x))) {
    const src = read(f);
    for (const m of src.matchAll(/<(?:Animated\.)?Text\b/g)) {
      let i = m.index, depth = 0; // the whole opening tag, braces counted
      for (; i < src.length; i++) { if (src[i] === '{') depth++; else if (src[i] === '}') depth--; else if (src[i] === '>' && !depth) break; }
      const tag = src.slice(m.index, i), o = /[^a-zA-Z]opacity: *([^,}]*)/.exec(tag);
      if (!o || !/[^a-zA-Z]color:/.test(tag) || /disabled|pressed/.test(o[1])) continue;
      const least = Math.min(...[...o[1].matchAll(/(?<![\w.])(?:0?\.\d+|1|0)(?![\w.])/g)].map((x) => Number(x[0])));
      if (least > 0 && least < 0.9) bad.push(`${f}:${src.slice(0, m.index).split('\n').length} opacity ${o[1]}`);
    }
  }
  assert.deepEqual(bad, [], 'color: t.sub instead');
});

test('the official player frame follows the theme (no white flash in dark mode)', () => {
  for (const f of ['src/listen/OfficialEmbed.tsx', 'src/listen/OfficialEmbed.web.tsx']) {
    const src = read(f);
    assert.match(src, /backgroundColor: th\.card/, f);
    assert.doesNotMatch(src, /backgroundColor: '#fff'/i, f);
  }
});

test('the app chrome follows the theme: status bar, headers and the page behind every screen', () => {
  const layout = read('app/_layout.tsx');
  assert.match(layout, /<StatusBar style=\{dark \? 'light' : 'dark'\} \/>/);
  assert.match(layout, /headerStyle: \{ backgroundColor: t\.bg \}/);
  assert.match(layout, /contentStyle: \{ backgroundColor: t\.bg \}/);
});

let passed = 0;
for (const [name, fn] of tests) {
  try { await fn(); passed++; console.log('ok  : ' + name); } catch (e) { console.error('FAIL: ' + name + '\n' + e.stack); process.exitCode = 1; }
}
console.log(`${passed} of ${tests.length} dark theme tests passed (${ALL.length} screen files)`);
if (passed !== tests.length) process.exit(1);
