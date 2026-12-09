// Every Ionicons name written in app/ or src/ has a drawing of our own, so a screen can swap <Ionicons> for <Icon>.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GLYPHS, glyphFor, hasGlyph } from './glyphs.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
// The backend CI job installs no app packages; the name check then waits for a run with node_modules.
let ionicons = null;
try { ionicons = createRequire(import.meta.url)('@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json'); } catch {}
const used = new Set();
const walk = (d) => {
  for (const e of readdirSync(d)) {
    const p = join(d, e);
    if (statSync(p).isDirectory()) { if (e !== 'art') walk(p); continue; }
    if (!/\.tsx?$/.test(e)) continue;
    for (const m of readFileSync(p, 'utf8').matchAll(/['"]([a-z]+(?:-[a-z]+)*)['"]/g)) if (m[1] in ionicons) used.add(m[1]);
  }
};
if (ionicons) {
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
