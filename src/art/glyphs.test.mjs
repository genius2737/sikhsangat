// Every Ionicons name written in app/ or src/ has a drawing of our own, so a screen can swap <Ionicons> for <Icon>.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GLYPHS, cutOn, glyphFor, hasGlyph } from './glyphs.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
// The backend CI job installs no app packages; the name check then waits for a run with node_modules.
const require = createRequire(import.meta.url);
let ionicons = null;
try { ionicons = require('@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json'); } catch {}
// The strings written in the code, as TypeScript reads them: a quoted word in a comment is not an icon name.
const strings = (file, code) => {
  const ts = require('typescript');
  const found = [];
  // `words: [...]` in src/search are what people type ("help", "watch"), never an icon.
  const visit = (n) => { if (ts.isPropertyAssignment(n) && n.name.getText?.() === 'words') return; if (ts.isStringLiteralLike(n)) found.push(n.text); ts.forEachChild(n, visit); };
  visit(ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true));
  return found;
};
const used = new Set();
const walk = (d) => {
  for (const e of readdirSync(d)) {
    const p = join(d, e);
    if (statSync(p).isDirectory()) { if (e !== 'art') walk(p); continue; }
    if (!/\.tsx?$/.test(e)) continue;
    for (const s of strings(p, readFileSync(p, 'utf8'))) if (Object.hasOwn(ionicons, s)) used.add(s);
  }
};
if (ionicons) {
  assert.deepEqual(strings('a.tsx', '// a "move" in a comment\n/* "add" */ const a = <Icon name="home" size={on ? \'close\' : `star`} />;'), ['home', 'close', 'star']);
  walk(join(ROOT, 'app'));
  walk(join(ROOT, 'src'));
  assert.deepEqual([...used].filter((n) => !hasGlyph(n)).sort(), [], 'names with no drawing');
  console.log(`ok  : all ${used.size} icon names used in the app have a drawing`);
} else {
  console.log('skip: app packages not installed, icon name check runs where node_modules exists');
}

for (const [name, g] of Object.entries(GLYPHS)) {
  const d = (g.line ?? '') + (g.fill ?? '');
  assert.ok(d.startsWith('M'), `${name} starts with a move`);
  assert.ok(/^[MmLlHhVvCcSsQqAaZz0-9 .,-]+$/.test(d), `${name} has only path characters`);
}
assert.equal(glyphFor('bookmark-outline').fill, undefined, 'outline is never solid');
assert.ok(glyphFor('bookmark').fill, 'bookmark is solid when saved');
console.log(`ok  : ${Object.keys(GLYPHS).length} drawings are well formed`);

// No two entries on More share a drawing (job 74).
const more = [...readFileSync(join(ROOT, 'app', '(tabs)', 'more.tsx'), 'utf8').matchAll(/<ArchTile icon="([^"]+)"/g)].map((m) => m[1]);
assert.ok(more.length > 30, 'found the More tiles');
const drawn = more.map((n) => JSON.stringify(glyphFor(n)));
assert.deepEqual(more.filter((_, i) => drawn.indexOf(drawn[i]) !== i), [], 'More tiles that repeat an icon');
console.log(`ok  : ${more.length} More tiles, each with its own drawing`);

// One picture, one meaning on a page (24 Dec 2026): a list never shows the same drawing, filled or outline, for two places.
// The heart is for Saved only. Bhai Gurdas and Bhai Gurdas Singh (two sets of Vaaran) and the two ways to remove something on the
// account page are the same kind of thing, so they may match.
const SAME_KIND = { 'app/granths/index.tsx': ['reader'], 'app/account.tsx': ['trash'] };
for (const f of ['app/(tabs)/more.tsx', 'app/settings.tsx', 'app/gutkas/index.tsx', 'app/granths/index.tsx', 'app/account.tsx']) {
  const seen = new Map();
  for (const m of readFileSync(join(ROOT, f), 'utf8').matchAll(/<(?:ListItem|ArchTile) [^\n]*?\bicon="([a-z-]+)"[^\n]*?label=\{([^}]*)\}/g)) {
    const base = m[1].replace(/-outline$/, '');
    if (/gurmukhi \|\|/.test(m[2]) || SAME_KIND[f]?.includes(base)) continue; // rows of a list of shabads share the list's own picture
    assert.ok(!seen.has(base) || seen.get(base) === m[2], `${f}: ${base} stands for both ${seen.get(base)} and ${m[2]}`);
    seen.set(base, m[2]);
    if (base === 'heart') assert.match(m[2], /Saved|favourites/, `${f}: the heart means Saved, not ${m[2]}`);
  }
}
console.log('ok  : on More, Settings, Gutkas, the granths and the account page one picture stands for one thing');

// A tick inside a filled round stays a tick in dark mode, where the icon is cream or gold.
const lum = (h) => { const f = (i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(1) + 0.7152 * f(3) + 0.0722 * f(5); };
for (const c of ['#12303F', '#7A5600', '#566878', '#F5EFE4', '#F2B134', '#A9B8C2', '#EBE3D0', '#D9B766']) {
  const [a, b] = [lum(c), lum(cutOn(c))].sort((x, y) => y - x);
  assert.ok((a + 0.05) / (b + 0.05) >= 4.5, `the mark on ${c} is seen`);
}
assert.equal(cutOn(undefined), '#FFFDF8');
console.log('ok  : the mark inside a filled icon is seen on every icon colour, light and dark');
