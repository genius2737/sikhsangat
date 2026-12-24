// Tests for lists loaded only when a page asks (H1) and the first wait (L12). Run: npm run test:lazy
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { firstWaitMs, HOME_WAIT_MS, lazy } from './lazy.ts';
import { mergeContent, needsStarter } from '../contentMerge.ts';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log('ok  :', name); };

await test('a list is loaded once, on the first ask, and a failed load is tried again', async () => {
  let loads = 0, fail = true;
  const l = lazy(async () => { loads++; if (fail) throw new Error('offline'); return { default: [1, 2] }; });
  assert.equal(loads, 0, 'nothing is loaded before a page asks');
  assert.equal(l.now(), undefined);
  await assert.rejects(l.get());
  fail = false;
  const [a, b] = await Promise.all([l.get(), l.get()]);
  assert.deepEqual(a, [1, 2]); assert.equal(a, b); assert.equal(l.now(), a);
  assert.equal(loads, 2, 'one failed, then one for both');
  assert.deepEqual(await lazy(async () => [3]).get(), [3], 'a list handed over without "default"');
});

await test('L12: a first opening waits 2 seconds on Home; a page opened by its own address keeps the full wait', () => {
  assert.equal(HOME_WAIT_MS, 2000);
  for (const p of ['/', '', null, undefined]) assert.equal(firstWaitMs(p, 8000), 2000, String(p));
  for (const p of ['/bani/2', '/calendar']) assert.equal(firstWaitMs(p, 8000), 8000, p);
  const src = read('src/content.tsx');
  assert.match(src, /Promise\.race\(\[ask, new Promise\(\(r\) => \{ timer = setTimeout\(r, firstWaitMs\(path, CONTENT_TIMEOUT_MS\)\)/);
  assert.match(src, /if \(saved\) \{ setContent\(saved\); setKnown\(true\); \}\n\s*const ask = refresh\(\);/, 'a saved copy is drawn before the server is asked');
  const layout = read('app/_layout.tsx');
  assert.match(layout, /<ContentProvider>\s*\{ready \? \(/, 'the server is asked while the fonts load, not after them');
});

await test('the starter lists are used when there is no answer, or for a list an older answer lacks', () => {
  const lists = ['a', 'b'];
  assert.equal(needsStarter(null, lists), true);
  assert.equal(needsStarter({ a: [] }, lists), true);
  assert.equal(needsStarter({ a: [], b: 'x' }, lists), true);
  assert.equal(needsStarter({ a: [], b: [] }, lists), false, 'an empty list is an answer');
  const own = { version: 0, config: { appName: 'S' }, a: [{ id: 'own' }], b: [{ id: 'own' }] };
  assert.deepEqual(mergeContent(own, { a: [{ id: 'server' }] }).b, [{ id: 'own' }]);
});

const src = read('src/content.tsx');
const sent = [...src.match(/const SENT = \[([^\]]*)\]/)[1].matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
await test('SENT is exactly the starter lists of src/data/starter.ts, each started empty and each one the server sends', () => {
  const starter = read('src/data/starter.ts');
  const block = starter.slice(starter.indexOf('= {'), starter.indexOf('export default')).replace(/\/\/.*$/gm, '');
  const keys = [...block.matchAll(/(?:^|[{,\n])\s*([a-z_]+)(?=\s*[:,])/g)].map((m) => m[1]).filter((k) => !['name', 'kind', 'url', 'hidden', 'id'].includes(k));
  assert.deepEqual([...new Set(keys)].sort(), [...sent].sort());
  for (const k of sent) assert.match(src, new RegExp(`\\b${k}: \\[\\]`), k);
  const server = read('backend/server.js');
  const out = server.match(/const NOT_IN_CONTENT = \[([^\]]*)\]/)[1];
  for (const k of sent) { assert.ok(!out.includes(`'${k}'`), `${k} comes with /api/content`); assert.match(server, new RegExp(`^  ${k}: \\{`, 'm'), `${k} is a list of the server`); }
});

// ---------- what the first script holds ----------
// Every file the start reads by a plain import, from every route: the website's first script. A list read with import() is
// not in it, unless some other file still imports it plainly, which is what this guards.
const EXT = ['.web.tsx', '.web.ts', '.tsx', '.ts', '.js', '.json'];
const isFile = (p) => existsSync(p) && statSync(p).isFile();
const find = (p) => [p, ...EXT.map((e) => p + e), ...EXT.map((e) => join(p, 'index' + e))].find(isFile) ?? null;
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : /\.tsx?$/.test(e.name) ? [join(d, e.name)] : []));
function firstScript() {
  const from = new Map(walk(join(ROOT, 'app')).map((f) => [f, 'route']));
  const q = [...from.keys()];
  while (q.length) {
    const f = q.shift();
    if (f.endsWith('.json')) continue;
    const code = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    for (const m of code.matchAll(/(?:^|\n|;)\s*(?:import|export)\s+(?!type\b)(?:[^'"`;]*?\sfrom\s*)?['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)/g)) {
      const x = m[1] || m[2];
      const r = x.startsWith('@/') ? find(join(ROOT, 'src', x.slice(2))) : x.startsWith('.') ? find(resolve(dirname(f), x)) : null;
      if (r && !from.has(r)) { from.set(r, relative(ROOT, f)); q.push(r); }
    }
  }
  return new Map([...from].map(([f, by]) => [relative(ROOT, f).replace(/\\/g, '/'), by]));
}
const first = firstScript();
await test('H1: the starter lists, the baby names and the starter links are not in the first script', () => {
  assert.ok(first.size > 600, 'the walk found the app');
  const heavy = [...first].filter(([f]) => f.startsWith('src/data/seed/')).map(([f]) => f).sort();
  assert.deepEqual(heavy, ['src/data/seed/events.json', 'src/data/seed/kirtan.json', 'src/data/seed/radio.json', 'src/data/seed/sehaj_mehnga.json']);
  assert.ok(!first.has('src/data/starter.ts'), String(first.get('src/data/starter.ts')));
  for (const l of ['kirtan', 'katha', 'videos', 'speeches', 'dhadi', 'paath', 'history', 'amritvela']) assert.match(read('src/officiallinks/hooks.ts'), new RegExp(`${l}_links: lazy\\(\\(\\) => import\\('@/data/seed/${l}_links\\.json'\\)\\)`));
  assert.match(read('src/names/hooks.ts'), /import\('@\/data\/seed\/names\.json'\)/);
  assert.match(read('src/officiallinks/OfficialLinks.tsx'), /state === 'loading'/, 'a list on its way says so');
  assert.match(read('src/names/hooks.ts'), /loading: !remote && \(loading \|\| !ready\)/);
});

await test('H1: Learn Gurmukhi and Learn Harmonium load when opened; every route still opens its own page', () => {
  for (const area of ['learn', 'harmonium']) {
    const routes = readdirSync(join(ROOT, 'app', area)).sort(), pages = readdirSync(join(ROOT, 'src', area, 'pages')).sort();
    assert.deepEqual(routes, pages, `${area}: one page for each address`);
    const all = new Map([...read(`src/${area}/allPages.ts`).matchAll(/export \{ default as (\w+) \} from '\.\/pages\/([\w-]+)';/g)].map((m) => [m[1], m[2]]));
    assert.equal(all.size, pages.length);
    for (const f of routes) {
      const m = read(`app/${area}/${f}`).match(/export default lazyPage\(\(\) => import\('@\/(\w+)\/allPages'\)\.then\(\(m\) => m\.(\w+)\)\);/);
      assert.ok(m, `app/${area}/${f}`);
      assert.equal(m[1], area); assert.equal(all.get(m[2]) + '.tsx', f, `app/${area}/${f} opens its own page`);
      assert.match(read(`src/${area}/pages/${f}`), /^export default function \w+/m, f);
    }
  }
  const back = [...first].filter(([f]) => /^src\/(learn|harmonium)\/(pages\/|allPages)/.test(f));
  assert.deepEqual(back, [], 'something imports a page plainly, which puts it back into the first script');
  const page = read('src/page/LazyPage.tsx');
  assert.match(page, /if \(Page\) return <Page \/>;/);
  assert.match(page, /action=\{ct\('Try again'\)\} onAction=\{again\}/, 'a page that cannot be loaded says so and can be tried again');
});

// ---------- the Punjabi and Hindi words ----------
const readBy = (f, re) => (f.endsWith('.json') ? [] : [...readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').matchAll(re)])
  .map((m) => m[1] || m[2]).map((x) => (x.startsWith('@/') ? find(join(ROOT, 'src', x.slice(2))) : x.startsWith('.') ? find(resolve(dirname(f), x)) : null)).filter(Boolean);
const PLAIN_IMPORT = /(?:^|\n|;)\s*(?:import|export)\s+(?!type\b)(?:[^'"`;]*?\sfrom\s*)?['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)/g;
const LATER_IMPORT = /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
const behind = (start) => { const s = new Set([start]); for (const f of s) for (const r of readBy(f, PLAIN_IMPORT)) s.add(r); return s; };
const shortName = (f) => relative(ROOT, f).replace(/\\/g, '/');
await test('the Punjabi and Hindi words are one file, read in for a Punjabi or Hindi reader only (src/words)', () => {
  assert.match(read('src/words/words.ts'), /import\('\.\/all\.ts'\)/);
  assert.ok(!first.has('src/words/all.ts'), String(first.get('src/words/all.ts')));
  const own = [...read('src/words/all.ts').matchAll(/from '\.\.\/([^']+)'/g)].map((m) => 'src/' + m[1]);
  assert.ok(own.length >= 8);
  const words = [...behind(join(ROOT, 'src/words/all.ts'))].map(shortName);
  // The tables behind them, down to the one each worker of a screen writes in.
  for (const f of ['chrome/pageStrings', 'chrome/shellStrings', 'chrome/learnArea', 'chrome/readingStrings', 'listen/words', 'harmonium/screenStrings', 'harmonium/gameStrings', 'harmonium/tutor/strings']) assert.ok(words.includes(`src/${f}.ts`), f);
  // src/chrome/dates.ts stays: the names of the days and months, 2 KB, for the date on Home.
  const back = words.filter((f) => first.has(f) && f !== 'src/chrome/dates.ts' && (own.includes(f) || (read(f).match(/[\u0900-\u0a7f]/g) ?? []).length > 200));
  assert.deepEqual(back.map((f) => `${f}, by ${first.get(f)}`), [], 'imported plainly: use src/words/words.ts instead');
  // A file that two later files share goes into the website's shared file, which every opening loads.
  const later = new Set([...first.keys()].flatMap((f) => readBy(join(ROOT, f), LATER_IMPORT)));
  for (const f of later) for (const g of behind(f)) for (const h of readBy(g, LATER_IMPORT)) later.add(h);
  const others = [...later].filter((f) => shortName(f) !== 'src/words/all.ts');
  assert.ok(others.length > 10, 'the walk found the files read later');
  for (const f of others) { const s = [...behind(f)].map(shortName).filter((x) => words.includes(x) && !first.has(x)); assert.deepEqual(s, [], `${shortName(f)} shares it with the words`); }
});

await test('a table of Punjabi and Hindi with the English sentence as its key is not in the first script', () => {
  // The names of the relations are read by that file's own code and go with the family tree.
  const tables = [...first.keys()].filter((f) => /\.tsx?$/.test(f) && f !== 'src/familytree/logic.ts').map((f) => [f, (read(f).match(/^\s*(?:'[^\n]*'|"[^\n]*"): \{ pa: ['"]/gm) ?? []).length]).filter(([, k]) => k >= 20);
  assert.deepEqual(tables, [], 'give it a line in src/words/all.ts and a function in src/words/words.ts');
});

await test('the icons: one set of drawings, not all of them with their lists of names (400 KB)', () => {
  const all = [...first.keys()].filter((f) => /\.tsx?$/.test(f) && /from '@expo\/vector-icons'/.test(read(f)));
  assert.deepEqual(all, [], "import Ionicons from '@expo/vector-icons/Ionicons'");
});

console.log(`\n${n} tests passed`);
