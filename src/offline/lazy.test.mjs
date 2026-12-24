// Tests for lists loaded only when a page asks (H1) and the first wait (L12). Run: npm run test:lazy
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHANGING_PAGES, firstWaitMs, HOME_WAIT_MS, lazy, PAGE_WAIT_MS } from './lazy.ts';
import { firstView, ruleOf } from '../page/waitRules.ts';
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

await test('L12: a first opening waits 2 seconds on Home, 1 on a page opened by its own address, never the full 8', () => {
  assert.equal(HOME_WAIT_MS, 2000); assert.equal(PAGE_WAIT_MS, 1000);
  for (const p of ['/', '', null, undefined]) assert.equal(firstWaitMs(p, 8000), 2000, String(p));
  for (const p of ['/bani/2', '/calendar', '/nitnem', '/learn', '/sakhis']) assert.equal(firstWaitMs(p, 8000), 1000, p);
  // Pages made of rows that come and go with the switches wait as Home does, so no row moves under a finger sooner than there.
  for (const p of ['/more', '/more/', '/listen', '/settings', '/privacy']) assert.equal(firstWaitMs(p, 8000), 2000, p);
  // A phone set to Punjabi or Hindi: the words turn into its language when the answer says the tour is on.
  assert.equal(firstWaitMs('/bani/2', 8000, true), 2000);
  assert.equal(firstWaitMs('/bani/2', 500), 500, 'never longer than the ask itself');
  const src = read('src/content.tsx');
  assert.match(src, /Promise\.race\(\[ask, new Promise\(\(r\) => \{ timer = setTimeout\(r, firstWaitMs\(path, CONTENT_TIMEOUT_MS, phoneLang\(phoneLanguages\(\)\) !== 'en'\)\)/);
  assert.match(src, /if \(saved\) \{ setContent\(saved\); setWord\('in'\); setLists\('in'\); setKnown\(true\); \}\n\s*const ask = refresh\(\);/, 'a saved copy is drawn before the server is asked, and no page of it waits');
  const layout = read('app/_layout.tsx');
  assert.match(layout, /<ContentProvider>\s*\{ready \? \(/, 'the server is asked while the fonts load, not after them');
});

// ---------- a page before the server has said what is switched on (src/page/waitRules.ts) ----------
const starterConfig = new Map([...read('src/content.tsx').split('const DEFAULT_CONFIG')[1].split('\n};')[0].replace(/^\s*\/\/.*$/gm, '').matchAll(/\bfeat_([a-z0-9_]+): '(on|off)'/g)].map((m) => [m[1], m[2]]));
const starterOn = (f) => (starterConfig.get(f) ?? 'on') !== 'off';
const at = (route, word, lists = word, on = starterOn, row = true) => firstView(ruleOf(route), { word, lists, on, row });

await test('before the answer: a page the starter settings have on draws at once, one they have off waits, and neither ever says "not switched on" first', () => {
  assert.ok(starterConfig.size > 100 && !starterOn('calendar') && starterOn('nitnem'));
  for (const r of ['(tabs)', 'privacy', 'settings', 'bani/[id]', 'kirtan-library', 'learn/letters', 'sggs', '+not-found']) assert.equal(at(r, 'asking'), 'draw', r);
  for (const r of ['calendar', 'news', 'learn/index', 'learn/level', 'harmonium/tutor', 'pothi/index', 'account', 'sangrand']) assert.equal(at(r, 'asking'), 'wait', r);
  for (const r of ['calendar', 'learn/index', 'harmonium/index']) assert.equal(at(r, 'in', 'in', () => false), 'draw', `${r}: the answer is in, so the page itself says that it is off`);
});
await test('no answer: a page that needs one says it could not be loaded, with Try again; one with something true to show shows it', () => {
  for (const r of ['calendar', 'news', 'harmonium/index', 'learn/level']) assert.equal(at(r, 'none', 'in'), 'failed', r);
  for (const r of ['learn/index', 'onboarding', 'welcome']) assert.equal(at(r, 'none', 'in'), 'draw', r);
  const page = read('src/page/FirstWait.tsx');
  assert.match(page, /action=\{ct\('Try again'\)\} onAction=\{again\}><HomeButton \/>/);
  assert.match(page, /refresh\(\)\.finally/, 'Try again asks the server');
  assert.match(page, /const Waiting = React\.memo\(/, 'without memo, naming the page in the top bar goes round without end (React error 185, seen in the web build)');
});
await test('the stories and the Gurus wait for their list, never "No stories yet" while it is on its way', () => {
  for (const r of ['sakhis', 'sakhi/[id]', 'gurus', 'guru/[id]']) {
    assert.equal(at(r, 'asking', 'asking'), 'wait', r); assert.equal(at(r, 'asking', 'in'), 'draw', r); assert.equal(at(r, 'none', 'none'), 'failed', r);
  }
  // A story the owner added at the server is not in the starter list: it is not called "not available" before the answer.
  for (const r of ['sakhi/[id]', 'guru/[id]']) assert.deepEqual(['asking', 'none', 'in'].map((w) => at(r, w, 'in', starterOn, false)), ['wait', 'failed', 'draw'], r);
  assert.match(read('src/page/FirstWait.tsx'), /row: !!rule\?\.row && content\[rule\.row\]\.some\(\(r\) => r\?\.id === id\)/);
});
const routeFiles = readdirSync(join(ROOT, 'app'), { recursive: true }).map((f) => String(f).replace(/\\/g, '/')).filter((f) => f.endsWith('.tsx') && !/^\(tabs\)|_layout/.test(f)).map((f) => f.slice(0, -4));
await test('a page once drawn is never taken away again: not when the ask fails, not when it is answered', () => {
  const order = ['asking', 'none', 'in'];
  for (const r of routeFiles) for (const on of [() => true, () => false, starterOn]) for (let w = 0; w < 3; w++) for (let l = 0; l < 3; l++) {
    if (at(r, order[w], order[l], on) !== 'draw') continue;
    for (let w2 = w; w2 < 3; w2++) for (const l2 of l === 2 ? [2] : [l, 2]) assert.equal(at(r, order[w2], order[l2], on), 'draw', `${r} ${order[w]} to ${order[w2]}`);
  }
});
await test('every page behind a switch the starter settings have off has a rule for it (a new page fails here until it is in src/page/waitRules.ts)', () => {
  const flagOf = (file, re) => new Map([...read(file).matchAll(re)].map((m) => [m[1], m[2]]));
  const review = flagOf('src/review/logic.ts', /\b(\w+): '([a-z_]+)'(?=[,\s}])/g), links = flagOf('src/officiallinks/logic.ts', /^ {2}(\w+_links): \{ flag: '(\w+)'/gm);
  const GATES = { GamesGate: 'games', HarmoniumGate: 'harmonium', FamilyGate: 'familytree', useOnboarding: 'onboarding' };
  let gated = 0;
  for (const r of routeFiles) {
    let code = read(`app/${r}.tsx`);
    const own = code.match(/import\('@\/(\w+)\/allPages'\)/);
    if (own) code = read(`src/${own[1]}/pages/${r.split('/').slice(1).join('/')}.tsx`);
    code = code.replace(/^\s*\/\/.*$/gm, '');
    const flags = new Set([...code.matchAll(/FeatureGate flag="(\w+)"/g)].map((m) => m[1]));
    for (const [gate, f] of Object.entries(GATES)) if (new RegExp(`<${gate}>|\\{[^}]*flagOn[^}]*\\} = ${gate}\\(`).test(code)) flags.add(f);
    for (const m of code.matchAll(/FLAG\.(\w+)\}/g)) flags.add(review.get(m[1]));
    for (const m of code.matchAll(/LinksFolder list="(\w+)"/g)) flags.add(links.get(m[1]));
    for (const m of code.matchAll(/if \(([^\n]*?)\) return </g)) for (const f of m[1].matchAll(/!on\('(\w+)'\)/g)) flags.add(f[1]);
    for (const m of code.matchAll(/!on\('(\w+)'\) \?/g)) flags.add(m[1]);
    for (const m of code.matchAll(/const (\w+) = (on\('[^\n;|]*);/g)) if (new RegExp(`if \\(!${m[1]}\\) (return <|\\{)|!${m[1]} \\? <StateNote`).test(code)) for (const f of m[2].matchAll(/on\('(\w+)'\)/g)) flags.add(f[1]);
    assert.ok(!flags.has(undefined), r);
    const off = [...flags].filter((f) => !starterOn(f)), rule = ruleOf(r);
    if (off.length) gated++;
    for (const f of off) assert.ok(rule?.needs?.includes(f), `app/${r}.tsx waits for feat_${f}: add it to src/page/waitRules.ts`);
    for (const f of rule?.needs ?? []) assert.ok(starterConfig.has(f), `${r}: feat_${f} is no switch`);
    if (/\buse(Sakhis|Gurus)\(\)/.test(code) && flags.size && r !== 'history') assert.ok(rule?.lists, `${r} draws a starter list`);
    if (rule && !/^(onboarding|welcome)$/.test(r)) assert.ok(rule.title || new RegExp(`name="${r.replace(/[[\]]/g, '\\$&')}" options=\\{\\{ title: (tr\\('|LEARN_TITLE)`).test(read('app/_layout.tsx')), `${r} has a name in the top bar while it waits`);
  }
  assert.ok(gated > 50, String(gated));
});
await test('the rules are wired: around every screen, the word told apart from a failed ask, and the tabs need no rule', () => {
  assert.match(read('app/_layout.tsx'), /screenLayout=\{\(\{ route, children \}\) => <FirstWait route=\{route\.name\} id=\{\(route\.params as \{ id\?: string \} \| undefined\)\?\.id\}>\{children\}<\/FirstWait>\}/);
  const src = read('src/content.tsx');
  assert.match(src, /useState<Word>\(API_URL \? 'asking' : 'in'\)/, 'without a server the starter settings are the only ones');
  assert.match(src, /setContent\(next\);\s*setWord\('in'\);\s*setLists\('in'\);/); assert.match(src, /setWord\(\(w\) => \(w === 'in' \? w : 'none'\)\);/);
  for (const f of ['nitnem', 'listen', 'simran']) assert.ok(starterOn(f), `the ${f} tab is on in the starter settings; were it off, its page would need a rule in app/(tabs)/_layout.tsx`);
  const known = new Set(['', ...routeFiles.map((r) => r.replace(/(^|\/)index$/, '')), 'more', 'listen', 'nitnem', 'simran']);
  for (const p of CHANGING_PAGES) assert.ok(known.has(p.slice(1)), `${p} is a page`);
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

console.log(`\n${n} tests passed`);
