// The dashboard's icons and pictures, drawn from the app's own: src/art. Writes backend/adminart.js, which the server
// inlines into admin.html. Nothing is redrawn by hand. Run after changing src/art: node scripts/make-admin-art.cjs
'use strict';
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'backend', 'adminart.js');
const ICONS = ['add', 'alert-circle', 'arrow-down', 'arrow-up', 'checkmark', 'chevron-down', 'chevron-up', 'close', 'information-circle', 'open-outline', 'pause', 'play', 'search', 'stop', 'swap-vertical'];
const ART = ['HomeMorning', 'EmptySaved', 'EmptySearch', 'EmptyOffline'];

// Theme keys as CSS variables, so one drawing serves light and dark (admin.html defines them).
const theme = { artLine: 'var(--art-line)', artFill: 'var(--art-fill)', artFill2: 'var(--art-fill2)', artSky: 'var(--art-sky)', bg: 'var(--bg)', card: 'var(--card)', gold: 'var(--gold)', line: 'var(--line)' };
const element = (type, props, ...children) => ({ type, props: { ...props, children: children.length ? children : props && props.children } });
const React = { createElement: element, Fragment: 'fragment' };
const svg = { __esModule: true, default: 'svg', Circle: 'circle', Ellipse: 'ellipse', G: 'g', Line: 'line', Path: 'path', Rect: 'rect' };
const stubs = { react: { __esModule: true, default: React, ...React }, 'react-native': { View: 'fragment' }, 'react-native-svg': svg, '@/ui': { useTheme: () => theme } };

const cache = {};
function load(file) {
  if (cache[file]) return cache[file];
  const src = fs.readFileSync(file, 'utf8');
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React, esModuleInterop: true } }).outputText;
  const mod = (cache[file] = {});
  const req = (name) => stubs[name] || load(['.tsx', '.ts'].map((e) => path.resolve(path.dirname(file), name + e)).find((f) => fs.existsSync(f)));
  new Function('require', 'exports', js)(req, mod);
  return mod;
}

const kebab = (k) => (k === 'viewBox' ? k : k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()));
function markup(node) {
  if (node == null || node === false || node === true) return '';
  if (Array.isArray(node)) return node.map(markup).join('');
  if (typeof node !== 'object') return '';
  const { type, props } = node;
  if (typeof type === 'function') return markup(type(props));
  if (type === 'fragment') return markup(props.children);
  const attrs = [], style = [];
  for (const [k, v] of Object.entries(props)) {
    if (v == null || k === 'children' || k === 'key' || k === 'style' || (type === 'svg' && (k === 'width' || k === 'height'))) continue;
    if (String(v).startsWith('var(')) style.push(`${kebab(k)}:${v}`); else attrs.push(`${kebab(k)}="${typeof v === 'number' ? +v.toFixed(2) : v}"`);
  }
  if (style.length) attrs.push(`style="${style.join(';')}"`);
  if (type === 'svg') attrs.unshift('aria-hidden="true" focusable="false"');
  const inner = markup(props.children);
  return inner ? `<${type} ${attrs.join(' ')}>${inner}</${type}>` : `<${type} ${attrs.join(' ')}/>`;
}

function build() {
  const { glyphFor, hasGlyph } = load(path.join(ROOT, 'src', 'art', 'glyphs.ts'));
  const art = { ...load(path.join(ROOT, 'src', 'art', 'headers.tsx')), ...load(path.join(ROOT, 'src', 'art', 'objects.tsx')) };
  const css = ICONS.map((name) => {
    if (!hasGlyph(name)) throw new Error(`src/art/glyphs.ts has no drawing named ${name}`); // the app would show an empty circle
    const g = glyphFor(name);
    const stroke = 'stroke="#000" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"';
    const d = (g.fill ? `<path d="${g.fill}" ${stroke}/>` : '') + (g.line ? `<path d="${g.line}" fill="none" ${stroke}/>` : '');
    return `.i-${name}{--i:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${d}</svg>`)}")}`;
  }).join('\n');
  const pictures = Object.fromEntries(ART.map((name) => [name, markup(element(art[name], {}))]));
  return `// Made by scripts/make-admin-art.cjs from src/art. Do not edit.\n`
    + `self.AdminArt = ${JSON.stringify({ css, pictures }, null, 1)};\n`;
}

module.exports = { build, OUT };
if (require.main === module) { fs.writeFileSync(OUT, build()); console.log(`wrote ${path.relative(ROOT, OUT)} (${fs.statSync(OUT).size} bytes)`); }
