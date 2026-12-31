// Tests for lists loaded only when a page asks (H1) and the first wait (L12). Run: npm run test:lazy
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHANGING_PAGES, firstWaitMs, HOME_WAIT_MS, lazy, PAGE_WAIT_MS } from './lazy.ts';
import { firstView, ruleOf } from '../page/waitRules.ts';
import { mergeContent, needsStarter } from '../contentMerge.ts';
import { onItsWay } from './lazy.ts';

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
  assert.match(src, /Promise\.race\(\[ask, start, new Promise\(\(r\) => \{ timer = setTimeout\(r, firstWaitMs\(path, CONTENT_TIMEOUT_MS, phoneLang\(phoneLanguages\(\)\) !== 'en'\)\)/);
  assert.match(src, /if \(saved\) \{ setContent\(saved\); setWord\('in'\); setLists\('in'\); setKnown\(true\); \}\n(?:\s*\/\/.*\n)*\s*if \(saved\) \{ refresh\(\); return; \}/, 'a saved copy is drawn before the server is asked, and no page of it waits');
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
  assert.match(read('app/_layout.tsx'), /screenLayout=\{\(\{ route, children \}\) => <FirstWait route=\{route\.name\} id=\{\(route\.params as \{ id\?: string \} \| undefined\)\?\.id\}><HowFrame route=\{route\.name\} params=\{route\.params\}>\{children\}<\/HowFrame><\/FirstWait>\}/);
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

await test('the short first answer: asked for by the page itself, drawn with at once, and no page takes it for the lists', () => {
  const html = read('public/index.html'), first = read('src/page/FirstWait.tsx');
  const key = src.match(/const CACHE_KEY = '([^']+)'/)[1];
  assert.ok(html.includes(`if (!localStorage.getItem('${key}')) window.__ssStart = fetch('/api/content/start')`), 'only while this browser has no saved copy');
  assert.ok(html.indexOf('__ssStart') < html.indexOf('id="root"'), 'before the script');
  assert.match(src, /location\?\.origin === API_URL \? page\.__ssStart : undefined/, 'only from the server this app was built for');
  assert.match(src, /if \(!live \|\| !s \|\| answered\.current\) return false; begun\.current = s; setContent\(\(c\) => mergeContent\(c, s\)\); begin\?\.\(\); return true;/, 'never over the whole answer');
  const taken = src.split('askStart().then(')[1].split('\n')[0];
  assert.doesNotMatch(taken, /setWord|setLists/, 'the rows of the other pages are not here yet');
  assert.match(first, /on: word === 'in' \? on : starterOn/, 'so a page whose rows come with the whole answer still waits for it');
  assert.match(src, /\(short \? firstPage\(CONTENT_TIMEOUT_MS\) : undefined\)\)\.then\(refresh\)/, 'the lists come after the first page, and are asked for without it when there is no short answer');
  assert.match(read('app/_layout.tsx'), /function HideSplash\(\) \{\s*useEffect\(\(\) => \{\s*firstPageDrawn\(\);/);
  assert.match(src, /longer: \(\) => \(begun\.current \? CONTENT_SLOW_LINE_MS : 0\)/);
  // What Home reads of the content must be in the short answer, or be there from the start.
  const short = [...read('backend/server.js').match(/const START_LISTS = \[([^\]]*)\]/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
  for (const m of read('app/(tabs)/index.tsx').matchAll(/content\.([a-z_]+)/g)) assert.ok(['config', ...short].includes(m[1]), `Home reads ${m[1]}: add it to START_LISTS in backend/server.js`);
});

// ---------- what the first script holds ----------
// Every file the start reads by a plain import, from every route: the website's first script. A list read with import() is
// not in it, unless some other file still imports it plainly, which is what this guards.
const EXT = ['.web.tsx', '.web.ts', '.tsx', '.ts', '.js', '.json'];
const isFile = (p) => existsSync(p) && statSync(p).isFile();
const find = (p) => [p, ...EXT.map((e) => p + e), ...EXT.map((e) => join(p, 'index' + e))].find(isFile) ?? null;
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : /\.tsx?$/.test(e.name) ? [join(d, e.name)] : []));
const importsOf = (code) => [...code.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1]); // what is asked for with import()
const noComments = (f) => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const fileOf = (f, x) => (x.startsWith('@/') ? find(join(ROOT, 'src', x.slice(2))) : x.startsWith('.') ? find(resolve(dirname(f), x)) : null);
// Every file reached by plain imports from the routes (routes/, the addresses of the app), or from the files given.
function firstScript(start = walk(join(ROOT, 'routes'))) {
  const from = new Map(start.map((f) => [f, 'route']));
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
  assert.ok(firstScript([...walk(join(ROOT, 'routes')), ...walk(join(ROOT, 'app'))]).size > 600, 'the walk found the app');
  assert.ok(first.size > 250, 'the walk found the first script');
  const heavy = [...first].filter(([f]) => f.startsWith('src/data/seed/')).map(([f]) => f).sort();
  assert.deepEqual(heavy, ['src/data/seed/events.json', 'src/data/seed/kirtan.json', 'src/data/seed/radio.json']);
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

// ---------- the screens that are not opened every day (the owner's job 4, 24 December 2026) ----------
// Home, the tabs, the bani reader and today's Hukamnama, and the root frame: these are in the first script. Every other page
// of app/ loads when it is opened. To take one out, or put one in, change routes/ and this list together.
const EVERYDAY = ['(tabs)/_layout', '(tabs)/index', '(tabs)/listen', '(tabs)/more', '(tabs)/nitnem', '(tabs)/simran', '+not-found', '_layout', 'bani/[id]', 'daily-hukamnama', 'gurmukhi', 'hukamnama', 'oauthredirect', 'player'];
const pagesOf = (dir) => walk(join(ROOT, dir)).map((f) => relative(join(ROOT, dir), f).replace(/\\/g, '/').replace(/\.tsx$/, '')).sort();
const partsIn = (file, how) => new Map([...read(file).matchAll(new RegExp(`export const (\\w+) = part\\(\\(\\) => ${how}\\('([^']+)'\\)`, 'g'))].map((m) => [m[1], m[2]]));
await test('every page of app/ has its address in routes/, and opens itself', () => {
  assert.match(read('app.json'), /"expo-router",\s*\{\s*"root": "routes"\s*\}/);
  assert.deepEqual(pagesOf('routes'), pagesOf('app'), 'one thin file in routes/ for each page of app/');
  const web = partsIn('src/page/areas.web.ts', 'import'), phone = partsIn('src/page/areas.ts', 'require');
  assert.deepEqual([...phone], [...web], 'the phone apps and the website have the same parts');
  const everyday = [], seen = new Map();
  for (const r of pagesOf('routes')) {
    const code = read(`routes/${r}.tsx`), up = '../'.repeat(r.split('/').length);
    if (code.startsWith('export {')) {
      assert.equal(code, `export { default${r === '_layout' ? ', unstable_settings' : ''} } from '${up}app/${r}';\n`, r);
      if (!/^(learn|harmonium)\//.test(r)) everyday.push(r); // those are lazy pages already
      continue;
    }
    const m = code.match(/export default lazyPage\(\(\) => (?:withTexts\(\(\) => )?(\w+)\(\(m\) => m\.(\w+)\)\)?(?:, '[^']+')?\);\n$/);
    assert.ok(m, `routes/${r}.tsx`);
    const [, area, name] = m;
    assert.equal(web.get(area), `./areas/${area}`, r);
    const files = [...read(`src/page/areas/${area}.ts`).matchAll(/export \{ default as (\w+) \} from '\.\.\/\.\.\/\.\.\/app\/([^']+)';/g)].filter((x) => x[1] === name);
    assert.deepEqual(files.map((x) => x[2]), [r], `routes/${r}.tsx opens app/${r}.tsx`);
    seen.set(r, area);
  }
  assert.deepEqual(everyday.sort(), [...EVERYDAY].sort());
  assert.ok(seen.size > 70);
});

await test('a page that is not opened every day, and what only it uses, is not in the first script', () => {
  const pages = [...first].filter(([f]) => f.startsWith('app/') && !/^app\/(learn|harmonium)\//.test(f)).map(([f]) => f.slice(4).replace(/\.tsx$/, '')).sort();
  assert.deepEqual(pages, [...EVERYDAY].sort(), 'something imports a page plainly, which puts it back into the first script');
  const back = [...first].filter(([f]) => /^src\/page\/areas\//.test(f) || /^src\/(familytree|seva|ask|names\/Name|status|statuscards|dailyquote\/MeaningSettings)\//.test(f)
    || ['src/library/KirtanLines.tsx', 'src/library/KirtanHarmonium.tsx', 'src/library/HarmoniumKeys.tsx', 'src/library/KirtanSing.tsx', 'src/kirtanlibrary/KirtanLibraryView.tsx', 'src/kirtanlibrary/logic.ts', 'src/officiallinks/OfficialLinks.tsx',
      'src/harmonium/hooks.ts', 'src/harmonium/course.ts', 'src/harmonium/logic.ts', 'src/harmonium/screens.tsx', 'src/learn/hooks.ts', 'src/learn/logic.ts', 'src/data/course.ts', 'src/data/gurmukhi.ts',
      'src/voice/scripts.ts', 'src/voice/components.tsx', 'src/affirmations/bgvoiceText.ts', 'src/affirmations/allDayText.ts', 'src/affirmations/everywhereText.ts', 'src/calendar/RemindersPanel.tsx', 'src/calendar/EventDetail.tsx',
      'src/onboarding/texts.ts', 'src/feedback/strings.ts', 'src/kirat/logic.ts', 'src/kirtanlibrary/sing.ts', 'src/sources/components.tsx', 'src/sources/strings.ts', 'src/gutkas/components.tsx', 'src/gutkas/strings.ts', 'src/structure/tree.ts', 'src/accounts/translated.ts'].includes(f));
  assert.deepEqual(back, [], 'read in at the start again: see which file imports it, and docs/WEB-START.md');
  const barrel = [...walk(join(ROOT, 'app')), ...walk(join(ROOT, 'src'))].filter((f) => /^import (?!type\b).*from '@expo\/vector-icons'/m.test(readFileSync(f, 'utf8'))).map((f) => relative(ROOT, f));
  assert.deepEqual(barrel, [], "import Ionicons from '@expo/vector-icons/Ionicons': the other form brings the maps of 18 more icon sets");
});

await test('phone notifications: every name the app uses has its answer on the website, where the package itself is not loaded', () => {
  const web = read('src/phoneNotifications.web.ts'), users = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'app'))].filter((f) => /\.tsx?$/.test(f));
  const plain = users.filter((f) => /^import (?!type\b).*'expo-notifications'/m.test(readFileSync(f, 'utf8'))).map((f) => relative(ROOT, f));
  assert.deepEqual(plain, [], "import * as Notifications from '@/phoneNotifications'");
  let n = 0;
  for (const f of users) {
    const code = readFileSync(f, 'utf8');
    if (!/from '@\/phoneNotifications'/.test(code)) continue;
    for (const [, name, member] of code.replace(/^\s*\/\/.*$/gm, '').matchAll(/\bNotifications\.(\w+)(?:\.([A-Z_]+))?/g)) {
      if (/^(NotificationPermissionsStatus|NotificationResponse)$/.test(name)) continue; // types
      const line = web.match(new RegExp(`export const ${name} = .*`)); n++;
      assert.ok(line, `${relative(ROOT, f)} uses ${name}: add it to src/phoneNotifications.web.ts`);
      if (member) assert.match(line[0], new RegExp(`\\b${member}:`), `${name}.${member}`);
    }
  }
  assert.ok(n > 15, String(n));
});

await test('the list of Sankat Mochan Shabad (150 KB) loads with its pages; the player only counts', () => {
  for (const f of ['src/data/sankat_mochan.json', 'src/rakhya/storage.ts']) assert.ok(!first.has(f), `${f}, by ${first.get(f)}`);
  assert.ok(first.has('src/rakhya/practice.ts'));
});

await test('what two parts share comes back to the start (__common), so it stays small', () => {
  const asked = new Map();
  for (const f of [...walk(join(ROOT, 'app')), ...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'routes'))]) {
    if (f.endsWith(join('src', 'page', 'areas.ts'))) continue; // the phone's copy
    for (const x of importsOf(noComments(f))) { const t = fileOf(f, x); if (t) asked.set(relative(ROOT, t).replace(/\\/g, '/'), t); }
  }
  assert.ok(asked.size >= 30, String(asked.size));
  const users = new Map();
  for (const [name, f] of asked) for (const [g] of firstScript([f])) if (!first.has(g)) users.set(g, [...(users.get(g) ?? []), name]);
  const large = [...users].filter(([f, by]) => by.length > 1 && /\.(tsx?|js|json)$/.test(f) && statSync(join(ROOT, f)).size > 14_000).map(([f]) => f).sort();
  // Learn Gurmukhi, Learn Harmonium and the Voice Tutor share the lessons' rules; three parts play the Kirtan library, two draw
  // the keys that hear a note. (The rules of the lists of links are in the start now: every reader names its official recordings.) A new name here is read in by everybody at the start.
  assert.deepEqual(large, ['backend/structuremore.js', 'src/data/course.ts', 'src/data/gurmukhi.ts', 'src/harmonium/coach.ts', 'src/kirtanlibrary/logic.ts', 'src/learn/logic.ts', 'src/voice/logic.ts']);
});

await test('while a part is on its way: at once on a phone, a calm wait and Try again on the website', () => {
  assert.equal(onItsWay({ then() {} }), true); assert.equal(onItsWay(() => null), false); assert.equal(onItsWay({ default: 1 }), false);
  const page = read('src/page/LazyPage.tsx');
  assert.match(page, /if \(Platform\.OS === 'web'\) return undefined; const p = load\(\); return onItsWay\(p\) \? undefined : p;/, 'a phone draws the page in the first drawing');
  assert.match(page, /This part could not be loaded\. Check your internet and try again\./);
  assert.doesNotMatch(read('src/page/areas.ts').replace(/^\/\/.*$/gm, '').replace(/typeof import\(/g, ''), /\bimport\(/, 'nothing on a phone waits for a file');
  // The words over other apps, the voice, reminders and the alarm are mounted at the start, on every page.
  for (const w of ['BackgroundVoice', 'OverlayDriver', 'ReminderEngine', 'MiniPlayer']) assert.match(read('app/_layout.tsx'), new RegExp(`<${w} />`), w);
});

console.log(`\n${n} tests passed`);
