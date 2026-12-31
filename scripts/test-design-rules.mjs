// Design rules (docs/DESIGN-RULES.md, owner request v5, part 2.9) that can be checked in the code, and the store
// groundwork of part 2.7. Run: node scripts/test-design-rules.mjs (part of backend npm test). No network.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
let n = 0;
const ok = (fn, name) => { fn(); n++; console.log('ok  :', name); };

const theme = read('src/theme.ts');
ok(() => {
  const ratio = Number((theme.match(/GURMUKHI_LINE_RATIO = ([\d.]+)/) || [])[1]);
  assert.ok(ratio >= 1.9, `ratio ${ratio}`);
  for (const f of ['src/ui.tsx', 'app/affirmations/list.tsx']) {
    const s = read(f);
    assert.ok(/GURMUKHI_LINE\(/.test(s), `${f} uses GURMUKHI_LINE`);
    for (const m of s.matchAll(/fontSize: (\d+), lineHeight: (\d+)/g)) assert.ok(+m[2] >= +m[1] * 1.9, `${f}: line height ${m[2]} for size ${m[1]}`);
  }
  // Nitnem shows each bani's Gurmukhi name through the arch tile, which sets it in GText (line height 1.9).
  assert.ok(/<ArchTile[^>]*gurmukhi=/s.test(read('app/(tabs)/nitnem.tsx')), 'Nitnem tiles carry the Gurmukhi title');
  assert.ok(/gurmukhi \? <GText/.test(read('src/ui.tsx')), 'the arch tile sets a Gurmukhi title in GText');
}, 'Gurmukhi line height is at least 1.9 in the tiles and the Affirmations list');

ok(() => {
  assert.ok(Number((theme.match(/export const MIN_TOUCH = (\d+)/) || [])[1]) >= 48);
}, 'touch targets: MIN_TOUCH is at least 48');

// Emoji (pictographs and dingbats) in the app's, website's, TV page's and dashboard's own files.
const EMOJI = /\p{Emoji_Presentation}|️/u; // characters that show as emoji (a check mark or star used as type is not one)
const files = [];
const walk = (d) => { for (const e of readdirSync(join(ROOT, d))) { const p = join(d, e); if (statSync(join(ROOT, p)).isDirectory()) { if (e !== 'node_modules') walk(p); } else if (/\.(tsx?|html|js)$/.test(e) && !/\.test\./.test(e)) files.push(p); } };
['app', 'src', 'tv/app'].forEach(walk);
files.push('backend/admin.html');
ok(() => {
  const hits = files.filter((f) => EMOJI.test(read(f)));
  assert.deepEqual(hits, [], `emoji in: ${hits.join(', ')}`);
}, `no emoji in ${files.length} app, website, TV and dashboard files`);

ok(() => {
  const html = read('backend/admin.html');
  assert.ok(!/class="mark"[^>]*>\s*ੴ/.test(html), 'the dashboard brand mark is not Ik Onkar');
  assert.ok(!/shadowColor|LinearGradient/.test(read('src/listen/MiniPlayer.tsx')), 'the mini player has no shadow');
}, 'no sacred symbol as a logo; no shadow on the mini player');

ok(() => {
  const app = JSON.parse(read('app.json')).expo;
  assert.equal(app.icon, './assets/icon.png');
  assert.equal(app.android.adaptiveIcon.foregroundImage, './assets/adaptive-icon.png');
  assert.equal(app.android.adaptiveIcon.backgroundColor, '#F5EFE4'); // the launcher icon is unchanged
  for (const f of ['assets/icon.png', 'assets/adaptive-icon.png', 'assets/favicon.png']) assert.ok(existsSync(join(ROOT, f)), f);
  // The icon file is the one the script draws (no hand-made or copied artwork).
  const { FILES } = createRequire(import.meta.url)('./icons/make-icons.cjs');
  // Compared as pixels: zlib may pack the same pixels differently in another Node version.
  const pixels = (buf) => { const parts = []; for (let i = 8; i < buf.length;) { const len = buf.readUInt32BE(i); if (buf.toString('latin1', i + 4, i + 8) === 'IDAT') parts.push(buf.subarray(i + 8, i + 8 + len)); i += 12 + len; } return inflateSync(Buffer.concat(parts)); };
  assert.ok(pixels(FILES['favicon.png']()).equals(pixels(readFileSync(join(ROOT, 'assets/favicon.png')))), 'favicon.png matches make-icons.cjs');
}, 'store: icon, Android adaptive icon and favicon are set, and drawn by scripts/icons/make-icons.cjs');

// Shapes (job 70): every corner comes from the radius scale in src/theme.ts; nothing has a sharp corner or a pill row.
const sources = files.filter((f) => /^(app|src)\//.test(f.replace(/\\/g, '/')) && f.replace(/\\/g, '/') !== 'src/theme.ts');
ok(() => {
  const literal = /(?:border(?:Top|Bottom)?(?:Left|Right)?Radius): *\d/;
  const hits = sources.filter((f) => read(f).split('\n').some((l) => literal.test(l) || /radius\.pill/.test(l)));
  assert.deepEqual(hits, [], `a number or radius.pill as a corner in: ${hits.join(', ')}`);
}, `no corner written as a number, and no radius.pill, in ${sources.length} app files`);

ok(() => {
  const ui = read('src/ui.tsx');
  assert.ok(/export function ArchTile/.test(ui) && /export function ArchGrid/.test(ui), 'one shared arch tile and grid');
  assert.ok(!/boxShadow|shadowColor|LinearGradient/.test(ui), 'no shadow or gradient in the shared components');
  for (const f of ['app/(tabs)/more.tsx', 'app/(tabs)/index.tsx', 'app/(tabs)/nitnem.tsx', 'app/paath/index.tsx', 'app/granths/index.tsx', 'src/learn/pages/index.tsx']) assert.ok(/<ArchTile/.test(read(f)), `${f} offers its entries as arch tiles`);
}, 'entry tiles are the shared ArchTile on More, Home, Nitnem, Paath, Granths and Learn');

ok(() => {
  const css = read('backend/admin.html').split('</style>')[0];
  const bad = [...css.matchAll(/border-radius:\s*(\d+)px/g)].map((m) => m[0]);
  assert.deepEqual(bad, [], `dashboard corners written as pixels: ${bad.join(', ')}`);
  assert.ok(/--r-card:16px; --r-control:14px; --r-field:12px; --r-chip:12px; --r-sheet:24px; --r-mark:8px; --r-round:999px; --edge-w:3px/.test(css), 'dashboard radius tokens match the app');
  assert.ok(/\.card \{[^}]*border-bottom:var\(--edge-w\)[^}]*border-radius:var\(--r-card\)/.test(css), 'dashboard cards have the bottom edge');
  assert.ok(!/border-radius:\s*(?:999px|99px)/.test(css), 'no pill buttons or chips in the dashboard');
}, 'dashboard shapes use the same radius scale');

// Job 71: rules the code must keep, checked over every screen and part (.tsx in app and src).
const screens = sources.filter((f) => f.endsWith('.tsx'));
const lines = (f) => read(f).split('\n');

// Colours come from the theme. The only hex values left are a video's black letterbox, the white page of an embedded
// player, the config default accent, and one word-state colour on the karaoke text.
const HEX_OK = new Set(['src/amritvela/Player.tsx', 'src/amritvela/Player.web.tsx', 'src/listen/OfficialEmbed.tsx', 'src/listen/OfficialEmbed.web.tsx', 'src/content.tsx', 'src/library/SyncedText.tsx']);
ok(() => {
  const hits = screens.filter((f) => !HEX_OK.has(f.replace(/\\/g, '/')) && lines(f).some((l) => !/^\s*\/\//.test(l) && /#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b(?![0-9A-Za-z])/.test(l.replace(/'[^']*#[^']*'\s*\)?\s*:\s*false/, ''))));
  assert.deepEqual(hits, [], `a raw hex colour in: ${hits.join(', ')}`);
}, `no raw hex colour in ${screens.length} screens and parts`);

// Dark mode: a screen never reads the system colour scheme itself (the app theme does), and never fixes navy or white.
ok(() => {
  // src/display/DisplayProvider.tsx is part of the app theme: it follows the phone only when a person picks "Same as phone".
  const theme = new Set(['app/settings.tsx', 'src/display/DisplayProvider.tsx']);
  const hits = screens.filter((f) => !theme.has(f.replace(/\\/g, '/')) && /useColorScheme|Appearance\.get/.test(read(f)));
  assert.deepEqual(hits, [], `reads the system colour scheme: ${hits.join(', ')}`);
}, 'no screen reads the system colour scheme itself');

// Shape: the scale has a floor (a box is never below 12, a mark 8), and no screen fixes a reading column of its own.
ok(() => {
  const r = Object.fromEntries([...theme.match(/export const radius = \{([^}]*)\}/)[1].matchAll(/(\w+): (\d+)/g)].map((m) => [m[1], +m[2]]));
  for (const k of ['card', 'control', 'chip', 'field', 'sheet']) assert.ok(r[k] >= 12, `radius.${k} is ${r[k]}, the floor is 12`);
  assert.ok(r.mark >= 8 && r.tile >= 24, 'mark floor 8, arch tile large');
  const cols = screens.filter((f) => lines(f).some((l) => /maxWidth: 640/.test(l)));
  assert.deepEqual(cols, [], `a written 640 column in: ${cols.join(', ')}; use column from src/theme.ts`);
}, 'radius scale keeps its floor; reading columns use the column token');

// Touch (app): 48 px. A control that takes a press and fixes a height or minimum height below 48 fails.
ok(() => {
  const bad = [];
  for (const f of screens) lines(f).forEach((l, i) => {
    if (!/onPress|<Pressable|Pressable\b/.test(l)) return;
    for (const m of l.matchAll(/(?:minHeight|minWidth|height|width): (\d+)/g)) if (+m[1] >= 20 && +m[1] < 48 && /min(Height|Width)|\bheight\b/.test(m[0]) ) bad.push(`${f}:${i + 1} ${m[0]}`);
  });
  assert.deepEqual(bad, [], `touch targets under 48: ${bad.join('; ')}`);
}, 'no pressable fixes a height or minimum size under 48');

// Dashboard (44): the same, in CSS: a control class never sets a min-height under 44.
ok(() => {
  const css = read('backend/admin.html').split('</style>')[0];
  assert.ok(/--touch:\s*44px|min-height:\s*44px/.test(css), 'dashboard controls are 44 px');
  const bad = [...css.matchAll(/(button|\.btn|select|input[^{]*|summary|\.chk)[^{]*\{[^}]*min-height:\s*(\d+)px/g)].filter((m) => +m[2] < 44).map((m) => m[0].slice(0, 60));
  assert.deepEqual(bad, [], `dashboard controls under 44: ${bad.join('; ')}`);
}, 'dashboard controls are at least 44 px');

ok(() => {
  const page = readFileSync(join(ROOT, 'public', 'index.html'), 'utf8');
  const fonts = [...page.matchAll(/\/assets\/assets\/fonts\/(\w+)\.([0-9a-f]{32})\.ttf/g)];
  assert.ok(fonts.length >= 8, 'the web page names every font');
  for (const [, name, hash] of fonts) assert.equal(createHash('md5').update(readFileSync(join(ROOT, 'assets', 'fonts', name + '.ttf'))).digest('hex'), hash, `public/index.html has an old address for ${name}`);
  assert.ok(page.indexOf('id="splash"') > 0 && page.indexOf('id="splash"') < page.indexOf('id="root"'), 'the splash is in the page before any script');
}, 'web splash: preloaded fonts exist at the written address');

// The website's pressed copies of the fonts (scripts/fonts/web-fonts.py). A face the app names but the page does not would be asked for
// before the app draws, with all the others: 850 KB (docs/WEB-START.md).
ok(() => {
  const page = readFileSync(join(ROOT, 'public', 'index.html'), 'utf8'), again = 'run python3 scripts/fonts/web-fonts.py again';
  const style = page.match(/<style id="expo-generated-fonts">([\s\S]*?)<\/style>/)[1];
  const files = [...page.matchAll(/\/assets\/web-fonts\/([\w-]+)\.([0-9a-f]{32})\.woff2/g)];
  for (const [at, name, hash] of files) assert.equal(createHash('md5').update(readFileSync(join(ROOT, 'public', at))).digest('hex'), hash, `${name}: ${again}`);
  const faces = [...readFileSync(join(ROOT, 'src', 'ui.tsx'), 'utf8').split('export const appFonts')[1].split('};')[0].matchAll(/^ {2}(\w+): require/gm)].map((m) => m[1]);
  assert.ok(faces.length >= 8);
  for (const f of [...faces, 'ionicons']) assert.ok(style.includes(`font-family:"${f}"`), `${f} is not named in public/index.html: ${again}`);
  const icons = style.match(/Ionicons\.([0-9a-f]{32})\.ttf/)[1];
  assert.equal(createHash('md5').update(readFileSync(join(ROOT, 'node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf'))).digest('hex'), icons, `the icon set changed: ${again}`);
  assert.equal(new Set(files.map((m) => m[0])).size, readdirSync(join(ROOT, 'public', 'assets', 'web-fonts')).length, `a file nobody asks for: ${again}`);
}, 'web fonts: every face is named in the page, pressed, and asked for only when it is used');
console.log(`\n${n} design rule tests passed`);
