// The theme's promises: readable pairs in both modes, old accent defaults follow the design, and the dashboard's copy
// of the palettes matches. Run: node src/theme.test.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { accentPalette, cleanAccent, contrast, dark, DEFAULT_ACCENT, edge, light, polishDark, polishLight, radius, raised, tileArch, type } from './theme.ts';

for (const [mode, p] of [['light', light], ['dark', dark]]) {
  const text = [['ink', 'bg'], ['ink', 'card'], ['ink', 'reader'], ['ink', 'sunk'], ['ink', 'sand'], ['ink', 'mint'], ['sub', 'bg'], ['sub', 'card'],
    ['sub', 'sunk'], ['sub', 'sand'], ['icon', 'bg'], ['icon', 'card'], ['onPrimary', 'primary'], ['onAccent', 'accent'], ['onNavy', 'navy'],
    ['onNavySub', 'navy'], ['accent', 'navy'], ['danger', 'bg']];
  for (const [fg, bg] of text) assert.ok(contrast(p[fg], p[bg]) >= 4.5, `${mode}: ${fg} on ${bg} is ${contrast(p[fg], p[bg]).toFixed(2)}`);
  assert.ok(contrast(p.artLine, p.bg) >= 3, `${mode}: illustration line`);
}
console.log('ok  : text pairs reach 4.5:1 in light and dark');

// Design polish palettes (job 122): the brief's pairs. #566878 is for cream, never navy; navy uses #A9B8C2.
for (const [mode, p] of [['polish light', polishLight], ['polish dark', polishDark]]) {
  for (const [fg, bg] of [['ink', 'bg'], ['ink', 'card'], ['sub', 'bg'], ['sub', 'card'], ['sub', 'sunk'], ['onAccent', 'accent'], ['onNavy', 'navy'], ['onNavySub', 'navy'], ['accent', 'navy'], ['icon', 'bg'], ['icon', 'card'], ['danger', 'bg'], ['onPrimary', 'primary']]) {
    assert.ok(contrast(p[fg], p[bg]) >= 4.5, `${mode}: ${fg} on ${bg} is ${contrast(p[fg], p[bg]).toFixed(2)}`);
  }
}
assert.equal(polishLight.sub, '#566878'); assert.equal(polishDark.sub, '#A9B8C2'); assert.equal(polishLight.onNavySub, '#A9B8C2');
console.log('ok  : polish palettes reach 4.5:1');

// Job 217: the light theme is cream and navy; event dots show (3:1) on the page and the card in both modes.
assert.equal(light.bg, '#F5EFE4'); assert.equal(light.ink, '#12303F');
const { CATEGORY_COLOR } = await import('./calendar/logic.ts');
for (const p of [light, dark]) for (const [name, c] of Object.entries(CATEGORY_COLOR)) for (const bg of [p.bg, p.card]) assert.ok(contrast(c, bg) >= 3, `dot ${name} on ${bg} is ${contrast(c, bg).toFixed(2)}`);
console.log('ok  : cream and navy, event dots 3:1');

// Shape (job 70): the radius scale, the depth edge, and the arch growing with the tile.
assert.deepEqual(radius, { tile: 40, tileBase: 14, card: 16, control: 14, field: 12, chip: 12, sheet: 24, mark: 8, round: 999 });
for (const [mode, p] of [['light', light], ['dark', dark]]) {
  assert.ok(contrast(p.edge, p.card) >= 1.3, `${mode}: the card's bottom edge shows against the card`);
  assert.ok(contrast(p.edge, p.card) > contrast(p.line, p.card), `${mode}: the bottom edge is stronger than the line`);
  const r = raised(p);
  assert.equal(r.borderRadius, 16); assert.equal(r.borderBottomWidth, edge.width); assert.equal(r.borderBottomColor, p.edge); assert.equal(r.borderColor, p.line);
  assert.ok(!('boxShadow' in r) && !('shadowColor' in r), `${mode}: depth is not a shadow`);
}
assert.equal(edge.width, 3);
assert.equal(tileArch(160), 40); assert.equal(tileArch(200), 48); assert.equal(tileArch(900), 56);
console.log('ok  : radius scale, bottom edge and arch');

for (const old of ['#F2B134', '#b7791f', '', null]) assert.equal(cleanAccent(old), DEFAULT_ACCENT);
assert.equal(accentPalette(light, false, '#F2B134'), light);
console.log('ok  : earlier default accents follow the design');

const html = readFileSync(new URL('../backend/admin.html', import.meta.url), 'utf8');
const ctx = {};
runInNewContext(html.slice(html.indexOf('const DEFAULT_ACCENT'), html.indexOf('async function showSettings')) + ';this.L=APP_LIGHT;this.D=APP_DARK;this.p=accentPalette;', ctx);
for (const [copy, app, isDark] of [[ctx.L, light, false], [ctx.D, dark, true]]) {
  for (const k of Object.keys(copy)) assert.equal(copy[k], app[k], `dashboard ${isDark ? 'dark' : 'light'} ${k}`);
  for (const v of ['#8B0000', '#FFFF00', '#0066CC', '#2E7D32', '#808080']) {
    const mine = accentPalette(app, isDark, v), theirs = ctx.p(copy, isDark, v);
    for (const k of ['accent', 'onAccent', 'icon', 'sand']) assert.equal(theirs[k], mine[k], `${v} ${k}`);
  }
}
console.log('ok  : the dashboard preview matches the app');

// App settings once used a name that did not exist, so the page never drew.
assert.ok(!/LEGACY_ACCENT\b/.test(html), 'App settings uses LEGACY_ACCENTS');

// The dashboard's own CSS variables are the theme's colours, in light and in dark.
const vars = (from) => Object.fromEntries([...html.slice(from, html.indexOf('}', from)).matchAll(/--([\w-]+):(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
const KEYS = { bg: 'bg', card: 'card', sunk: 'sunk', ink: 'ink', mute: 'sub', line: 'line', primary: 'primary', 'on-primary': 'onPrimary', navy: 'navy', 'on-navy': 'onNavy', 'on-navy-mute': 'onNavySub',
  edge: 'edge', marigold: 'accent', 'marigold-soft': 'sand', 'marigold-ink': 'icon', 'on-marigold': 'onAccent', gold: 'gold', mint: 'mint', danger: 'danger', 'art-line': 'artLine', 'art-fill': 'artFill', 'art-fill2': 'artFill2', 'art-sky': 'artSky' };
const lightVars = vars(html.indexOf(':root {'));
for (const [from, p] of [[html.indexOf(':root {'), light], [html.indexOf(':root:not([data-theme="light"])'), dark], [html.indexOf(':root[data-theme="dark"]'), dark]]) {
  const css = { ...lightVars, ...vars(from) };
  for (const [name, key] of Object.entries(KEYS)) assert.equal(css[name], p[key], `dashboard --${name} is theme ${key}`);
}
console.log('ok  : the dashboard wears the theme colours');

// The dashboard's icons and pictures are made from src/art (needs typescript, so it is skipped without node_modules).
if (existsSync(new URL('../node_modules/typescript', import.meta.url))) {
  const { build, OUT } = createRequire(import.meta.url)('../scripts/make-admin-art.cjs');
  assert.equal(readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n'), build(), 'run node scripts/make-admin-art.cjs');
  console.log('ok  : backend/adminart.js matches src/art');
}

assert.ok(type.gurmukhi.lineHeight >= type.gurmukhi.fontSize * 1.9);
console.log('ok  : Gurmukhi line height');
