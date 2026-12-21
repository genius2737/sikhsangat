// The theme's promises: readable pairs in both modes, old accent defaults follow the design, and the dashboard's copy
// of the palettes matches. Run: node src/theme.test.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { AA_GRAPHIC, AA_TEXT, accentPalette, cleanAccent, contrast, dark, DEFAULT_ACCENT, edge, light, polishDark, polishLight, radius, raised, showOn, TEXT_ON, tileArch, type } from './theme.ts';

// Every text-on-surface pair the theme defines (TEXT_ON) reaches 4.5:1 (WCAG AA, normal text) in all four palettes,
// with the design's accent and with any accent an admin may pick: words on the gold fill, gold words on navy, icons
// used as small text, and every text colour on the gold wash.
assert.equal(AA_TEXT, 4.5);
const ACCENTS = [DEFAULT_ACCENT, '#8B0000', '#FFFF00', '#0066CC', '#2E7D32', '#808080', '#D4A017', '#C26A0A', '#FF6600', '#E91E63', '#00BCD4',
  '#9C27B0', '#795548', '#FFFFFF', '#000000', '#12303F', '#F5EFE4'];
for (let i = 0; i < 200; i++) ACCENTS.push('#' + ((i * 2654435761) >>> 8 & 0xffffff).toString(16).padStart(6, '0').toUpperCase());
const BASES = [['light', light, false], ['dark', dark, true], ['polish light', polishLight, false], ['polish dark', polishDark, true]];
let pairs = 0;
for (const [mode, base, isDark] of BASES) {
  for (const accent of ACCENTS) {
    const p = accentPalette(base, isDark, accent);
    for (const [fg, surfaces] of Object.entries(TEXT_ON)) for (const bg of surfaces) {
      const c = contrast(p[fg], p[bg]); pairs++;
      assert.ok(c >= AA_TEXT, `${mode}, accent ${accent}: ${fg} ${p[fg]} on ${bg} ${p[bg]} is ${c.toFixed(2)}:1`);
    }
    // Words on the gold are the dark navy ink, never white (review: white on marigold was 2.5:1).
    assert.notEqual(p.onAccent, '#FFFFFF', `${mode}, accent ${accent}: words on the gold fill are navy`);
    if (isDark) assert.notEqual(p.onPrimary, '#FFFFFF', `${mode}, accent ${accent}: words on the gold main button are navy`);
    assert.ok(contrast(p.artLine, p.bg) >= 3, `${mode}: illustration line`);
  }
}
console.log(`ok  : ${pairs} text pairs reach 4.5:1 in four palettes with ${ACCENTS.length} accents`);

// Design polish palettes (job 122): the brief's pairs. #566878 is for cream, never navy; navy uses #A9B8C2.
for (const [mode, p] of [['polish light', polishLight], ['polish dark', polishDark]]) {
  for (const [fg, bg] of [['ink', 'bg'], ['ink', 'card'], ['sub', 'bg'], ['sub', 'card'], ['sub', 'sunk'], ['onAccent', 'accent'], ['onNavy', 'navy'], ['onNavySub', 'navy'], ['accent', 'navy'], ['icon', 'bg'], ['icon', 'card'], ['danger', 'bg'], ['onPrimary', 'primary']]) {
    assert.ok(contrast(p[fg], p[bg]) >= 4.5, `${mode}: ${fg} on ${bg} is ${contrast(p[fg], p[bg]).toFixed(2)}`);
  }
}
assert.equal(polishLight.sub, '#566878'); assert.equal(polishDark.sub, '#A9B8C2'); assert.equal(polishLight.onNavySub, '#A9B8C2');
console.log('ok  : polish palettes reach 4.5:1');

// Gold ornament, illustration colours and surface colours are never used as text in the app's screens and parts
// (the theme says which pair is text), and screens write no colour literal for text.
{
  const { readdirSync, statSync } = await import('node:fs');
  const root = new URL('..', import.meta.url);
  const SKIP = /^(app\/sing|src\/sing|src\/calendar)\//; // owned by other work; calendar dots are checked below
  const files = [];
  const walk = (rel) => { for (const n of readdirSync(new URL(rel, root))) { const r = `${rel}/${n}`; if (statSync(new URL(r, root)).isDirectory()) walk(r); else if (/\.tsx$/.test(n) && !SKIP.test(r)) files.push(r); } };
  walk('app'); walk('src');
  const bad = [];
  for (const f of files) {
    const src = readFileSync(new URL(f, root), 'utf8');
    for (const m of src.matchAll(/[^a-zA-Z]color: *(t|th)\.(gold|artLine|artFill2?|artSky|edge|track|sand|mint|bg|card|reader|sunk)\b/g)) bad.push(`${f}: text in ${m[1]}.${m[2]}`);
    for (const m of src.matchAll(/[^a-zA-Z]color: *['"](#[0-9A-Fa-f]{3,8}|white|black)['"]/g)) bad.push(`${f}: text colour literal ${m[1]}`);
  }
  assert.deepEqual(bad, [], 'text colours come from the theme pairs');
  console.log(`ok  : ${files.length} screen files take text colours from the theme`);
}

// Job 217: the light theme is cream and navy; event dots show (3:1) on the page and the card in both modes.
assert.equal(light.bg, '#F5EFE4'); assert.equal(light.ink, '#12303F');
const { CATEGORY_COLOR, dotColor } = await import('./calendar/logic.ts');
for (const p of [light, dark]) for (const [name, c] of Object.entries(CATEGORY_COLOR)) for (const bg of [p.bg, p.card]) assert.ok(contrast(c, bg) >= 3, `dot ${name} on ${bg} is ${contrast(c, bg).toFixed(2)}`);
console.log('ok  : cream and navy, event dots 3:1');

// Event dots are marks, not text: 3:1 (WCAG 1.4.11) against what they sit on, in all four palettes and with any accent:
// the page (month grid and key), a card and its pressed gold wash (event rows, Home's Next up) and the navy header of
// the detail sheet. The month grid's dots sit under the day circle on the page, not on the selected circle.
assert.equal(AA_GRAPHIC, 3);
let dots = 0;
for (const [mode, base, isDark] of BASES) for (const accent of ACCENTS.slice(0, 60)) {
  const p = accentPalette(base, isDark, accent);
  for (const surfaces of [[p.bg], [p.card, p.sand], [p.navy]]) for (const cat of Object.keys(CATEGORY_COLOR)) {
    const c = dotColor(cat, surfaces); dots++;
    for (const s of surfaces) assert.ok(contrast(c, s) >= AA_GRAPHIC, `${mode}, accent ${accent}: ${cat} dot ${c} on ${s} is ${contrast(c, s).toFixed(2)}:1`);
  }
}
// Where the colour already shows it is kept: the design's dots on the cream and night pages are unchanged.
for (const p of [light, dark]) for (const cat of Object.keys(CATEGORY_COLOR)) assert.equal(dotColor(cat, [p.bg]), CATEGORY_COLOR[cat]);
assert.equal(showOn('#000000', ['#FFFFFF']), '#000000');
assert.ok(contrast(showOn('#12303F', ['#12303F']), '#12303F') >= 3, 'a dot the colour of its surface is lifted until it shows');
assert.ok(contrast(dotColor('Nope', [light.bg]), light.bg) >= 3, 'an unknown category shows as Other');
console.log(`ok  : ${dots} event dot colours reach 3:1 on the page, cards and the navy header`);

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
  for (const v of ACCENTS) {
    const mine = accentPalette(app, isDark, v), theirs = ctx.p(copy, isDark, v);
    for (const k of ['accent', 'onAccent', 'icon', 'sand', 'primary', 'onPrimary']) assert.equal(theirs[k] ?? app[k], mine[k], `${v} ${k}`);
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
