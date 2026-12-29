// Run: node src/rakhya/kirtan.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { kirtanOf } from './kirtan.ts';
const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const all = read('../data/sankat_kirtan.json'), shabads = new Set(read('../data/sankat_mochan.json').rows.map((r) => r.s));
assert.ok(all.length > 150);
for (const [s, kind, id, title, ragi, sec] of all) {
  assert.ok(shabads.has(s), `${s} ${title}`); assert.match(ragi, /^(Bhai|Sant) /, ragi); assert.ok(sec > 150 && sec < 1500, title);
  assert.match(id, kind === 'own' ? /^[0-9a-f]{16}$/ : /^\d+$/, title); assert.doesNotMatch(title, /\d+ ?x|\d+ times|katha/i);
}
const seen = new Set(all.map((k) => `${k[0]}:${k[2]}`)); assert.equal(seen.size, all.length, 'no kirtan twice under a shabad');
assert.equal(new Set(all.map((k) => k[2])).size, all.length, 'no kirtan under two shabads');
// The owner's word (29 Dec 2026): these stay off.
for (const k of all) assert.doesNotMatch(k[4], /Jasjeet|Dilbagh|Gulbagh|Gopal Singh/);
const mine = { id: 'my-row', shabad: '2392', stream: 'https://x.org/a.mp3' }, old = { id: 'rakhya-sunahu', shabad: '2392', stream: 'https://x.org/b.mp3' };
const got = kirtanOf(all, 2392, 'https://s', [mine, old]);
assert.deepEqual([got.at(-1).id, got.some((x) => x.id === old.id)], ['my-row', false]);
const own = all.find((k) => k[1] === 'own');
assert.equal(kirtanOf(all, own[0], 'https://s', []).find((x) => x.id.endsWith(own[2])).stream, `https://s/api/kirtan-local/${own[2]}`);
assert.ok(!kirtanOf(all, own[0], '', []).some((x) => x.id.endsWith(own[2])), 'without a server, only what plays');
console.log('kirtan of a shabad: all tests passed');
