// Every heading set with a type style has a colour (job 64): React Native's default is black, which cannot be read in
// dark mode ("Before you start" on Subliminal Affirmation). Run: node src/affirmations/darktext.test.mjs (part of npm test).
import assert from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';

const bad = [];
for (const dir of ['../../app/', '../']) {
  for (const f of readdirSync(new URL(dir, import.meta.url), { recursive: true })) {
    const name = String(f).replace(/\\/g, '/');
    if (!name.endsWith('.tsx')) continue;
    const text = readFileSync(new URL(dir + name, import.meta.url), 'utf8');
    for (const m of text.matchAll(/<Text\b[^>\n]*?style=\{(type\.\w+|\[type\.\w+(, \{[^{}\n]*\})*\])\}/g)) {
      if (!m[0].includes('color')) bad.push(`${name}: ${m[0]}`);
    }
  }
}
assert.deepStrictEqual(bad, []);
console.log('ok  : no text is left in the default black');
