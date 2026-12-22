// Dark theme audit helper (task "unchecked", docs/UNCHECKED-AUDIT.md): finds every style object in app/ and src/ that
// sets both a theme background and a theme text colour, and every use of the "on" text colours, and computes the
// contrast of each pair in the four palettes with the design accent. Prints a report; src/themePairs.test.mjs checks it.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/theme-pairs-scan.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { accentPalette, contrast, dark, DEFAULT_ACCENT, light, polishDark, polishLight } from '../src/theme.ts';

const root = new URL('..', import.meta.url);
export const PALETTES = {
  light: accentPalette(light, false, DEFAULT_ACCENT), dark: accentPalette(dark, true, DEFAULT_ACCENT),
  'polish light': accentPalette(polishLight, false, DEFAULT_ACCENT), 'polish dark': accentPalette(polishDark, true, DEFAULT_ACCENT),
};
const T = '(?:t|th|theme|look\\.t)';

export function files() {
  const out = [];
  const walk = (rel) => {
    for (const n of readdirSync(new URL(rel, root))) {
      const r = `${rel}/${n}`;
      if (statSync(new URL(r, root)).isDirectory()) walk(r);
      else if (/\.tsx$/.test(n)) out.push(r);
    }
  };
  walk('app'); walk('src');
  return out;
}

// Style objects without nested braces that hold both a backgroundColor and a color from the theme.
export function pairs(src) {
  const found = [];
  for (const m of src.matchAll(/\{[^{}]*\}/g)) {
    const obj = m[0];
    const bg = new RegExp(`backgroundColor: *${T}\\.(\\w+)\\b(?! *[?:])`).exec(obj);
    const fg = new RegExp(`[^a-zA-Z]color: *${T}\\.(\\w+)\\b(?! *[?:])`).exec(obj);
    if (bg && fg) found.push({ bg: bg[1], fg: fg[1], at: src.slice(0, m.index).split('\n').length });
  }
  return found;
}

export function scan() {
  const rows = [];
  for (const f of files()) {
    const src = readFileSync(new URL(f, root), 'utf8');
    for (const p of pairs(src)) {
      const ratios = Object.fromEntries(Object.entries(PALETTES).map(([k, pal]) => [k, pal[p.fg] && pal[p.bg] ? contrast(pal[p.fg], pal[p.bg]) : NaN]));
      rows.push({ file: f, ...p, ratios });
    }
  }
  return rows;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rows = scan();
  const worst = rows.map((r) => ({ ...r, min: Math.min(...Object.values(r.ratios)) })).sort((a, b) => a.min - b.min);
  console.log(`${rows.length} same-object text/background pairs in ${files().length} files`);
  for (const r of worst.slice(0, 40)) console.log(`${r.min.toFixed(2).padStart(6)}  ${r.fg} on ${r.bg}  ${r.file}:${r.at}  ${Object.entries(r.ratios).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', ')}`);
}
