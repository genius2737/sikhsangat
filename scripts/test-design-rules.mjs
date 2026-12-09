// Design rules (docs/DESIGN-RULES.md, owner request v5, part 2.9) that can be checked in the code, and the store
// groundwork of part 2.7. Run: node scripts/test-design-rules.mjs (part of backend npm test). No network.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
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
  for (const f of ['app/(tabs)/nitnem.tsx', 'app/affirmations/list.tsx']) {
    const s = read(f);
    assert.ok(/GURMUKHI_LINE\(/.test(s), `${f} uses GURMUKHI_LINE`);
    for (const m of s.matchAll(/fontSize: (\d+), lineHeight: (\d+)/g)) assert.ok(+m[2] >= +m[1] * 1.9, `${f}: line height ${m[2]} for size ${m[1]}`);
  }
}, 'Gurmukhi line height is at least 1.9 in Nitnem and the Affirmations list');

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

console.log(`\n${n} design rule tests passed`);
