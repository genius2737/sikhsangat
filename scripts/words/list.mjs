// Makes backend/app-words.json: every word the app shows that the owner can change in the dashboard (App words), read from
// the code with the same rules as the app's own build (babel/appWords.js), so a word added later is on the list by itself.
//   node scripts/words/list.mjs            writes the file
//   node scripts/words/list.mjs --check    says whether it is up to date (scripts/words/list.test.mjs, part of npm test)
// One word on each line: { en, pa, hi, in: [parts of the app] }. `v: 1` a line with a number or a name put in by the code,
// found again by its own text; `id` a bani, by its BaniDB number; `also` other Punjabi or Hindi the same English has.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const FILE = path.join(ROOT, 'backend', 'app-words.json');

// Which part of the app a file belongs to, as the page's filter names it. The first that fits.
export const AREAS = [
  ['How this works', /^src\/howto\//],
  ['Privacy policy', /^src\/privacy\/|^app\/privacy/],
  ['Learn Harmonium', /harmonium|harmcourse|harmhome/],
  ['Learn Gurmukhi and Punjabi', /^(src|app|routes)\/(learn|gurmukhi|voice)|learnArea|\/course\./],
  ['Calendar and Sangrand', /calendar|sangrand|chrome\/dates/],
  ['Hukamnama and Pangti of the day', /hukamnama|dailyquote|statuscards|sharecard/],
  ['Nitnem, Granths and reading', /nitnem|gutkas|granths|sources|structure|reader|Reader|sggs|paath|pothi|bani|sehaj|vyakhya|amritvela|favourites|favorites|savedpages/],
  ['Kirtan, Library and Radio', /listen|librar|kirtan|kirtanlibrary|radio|sing|inapp|inpage|sikhnetplay|pageaudio|officiallinks|player|karaoke|raginame/],
  ['Simran, Alarm and Affirmations', /simran|alarm|affirm|everywhere|bgvoice/],
  ['Gurdwaras and Sikh History', /gurdwara|guru|sakhi|histor|review|about-sikhism|personalit|terms|places/],
  ['Family tree, Kirat and Professionals', /familytree|kirat|professional/],
  ['Baby names', /names/],
  ['Settings, account and feedback', /settings|display|account|feedback|onboarding|easy|keyboard|points|seva|TimePicker|notif|devnotes|credits/],
  ['Search', /search/],
  ['News and Ask', /news|\/ask/],
  ['Home, tabs and menu', /home|\(tabs\)\/index|\(tabs\)\/_layout|more|SideNav|_layout|headerTitles|StackBack/],
];
// The files that only hold words, for screens elsewhere.
const TABLES = /^src\/(chrome|privacy)\/|(S|s)trings\.ts$|translat|^src\/(listen|sing|affirmations)\/words\.ts$|lessonText/;
export const OTHER = 'Everywhere else';
export const BANIS = 'Names of banis', GRANTHS = 'Names of Granths and folders';
export const areaOf = (file) => (AREAS.find(([, re]) => re.test(file)) ?? [OTHER])[0];

function sources() {
  const dir = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? dir(`${d}/${e.name}`) : /\.tsx?$/.test(e.name) ? [`${d}/${e.name}`] : []));
  return [...dir('app'), ...dir('src'), 'backend/structure.js', 'backend/structuremore.js'].sort();
}

export function collect() {
  const { parse } = require('@babel/parser'), t = require('@babel/types'), appWords = require('../../babel/appWords.js');
  const P = appWords.parts(t);
  const files = new Map(); // file -> { ast, consts, imports }
  const read = (file) => {
    if (files.has(file)) return files.get(file);
    const full = path.join(ROOT, file);
    if (!fs.existsSync(full)) return null;
    const ast = parse(fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n'), { sourceType: 'unambiguous', plugins: ['typescript', ...(file.endsWith('x') ? ['jsx'] : [])] });
    const consts = new Map(), imports = new Map();
    for (const s of ast.program.body) {
      const d = t.isExportNamedDeclaration(s) && s.declaration ? s.declaration : s;
      if (t.isVariableDeclaration(d)) for (const v of d.declarations) if (t.isIdentifier(v.id) && v.init) consts.set(v.id.name, v.init);
      if (t.isImportDeclaration(s)) for (const x of s.specifiers) if (t.isImportSpecifier(x)) imports.set(x.local.name, [s.source.value, x.imported.name]);
    }
    const it = { file, ast, consts, imports };
    files.set(file, it);
    return it;
  };
  const target = (file, from) => {
    const base = from.startsWith('@/') ? `src/${from.slice(2)}` : from.startsWith('.') ? path.posix.join(path.posix.dirname(file), from) : null;
    return base && [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find((f) => /\.tsx?$/.test(f) && fs.existsSync(path.join(ROOT, f)));
  };
  // The node a name stands for: a constant of the file, or of the file it is imported from.
  const known = (n, it, deep = 0) => {
    n = P.bare(n);
    if (deep > 5 || !t.isIdentifier(n)) return { n, it };
    if (it.consts.has(n.name)) return known(it.consts.get(n.name), it, deep + 1);
    const i = it.imports.get(n.name), f = i && target(it.file, i[0]), other = f && read(f);
    return other?.consts.has(i[1]) ? known(other.consts.get(i[1]), other, deep + 1) : { n: null, it };
  };

  const words = [];
  const add = (en, pa, hi, file, v) => { if (en || pa || hi) words.push({ en: en ?? '', pa: pa ?? '', hi: hi ?? '', file, ...(v ? { v: 1 } : {}) }); };
  const inSet = new WeakSet(); // tables whose Punjabi and Hindi were found: not listed again as English only
  const isFn = (n) => t.isArrowFunctionExpression(n) || t.isFunctionExpression(n) || t.isObjectMethod(n);
  // The lines of a table by their name, with those it takes from another (`...TEXT`).
  function lines({ n, it }) {
    const out = new Map();
    if (t.isObjectExpression(n)) for (const p of n.properties) {
      if (t.isSpreadElement(p)) for (const [key, x] of lines(known(p.argument, it))) out.set(key, x);
      else if (P.keyOf(p)) out.set(P.keyOf(p), { n: t.isObjectMethod(p) ? p : p.value, it });
    }
    return out;
  }
  // The same place in the three languages, down to its words.
  function together(en, pa, hi) {
    const [E, A, H] = [en, pa, hi].map((x) => (x?.n ? known(x.n, x.it) : { n: null, it: null }));
    if (!E.n) return;
    const text = [E, A, H].map((x) => (x.n ? P.textOf(x.n) : null));
    if (text[0] !== null) { if (text[0] && (text[1] || text[2] || true)) add(text[0], text[1], text[2], E.it.file); return; }
    if (t.isObjectExpression(E.n)) {
      inSet.add(E.n);
      for (const x of [A, H]) if (x.n) inSet.add(x.n);
      const [e, a, h] = [E, A, H].map(lines);
      for (const [key, x] of e) together(x, a.get(key), h.get(key));
    } else if (t.isArrayExpression(E.n)) {
      E.n.elements.forEach((e, i) => together({ n: e, it: E.it }, A.n?.elements?.[i] ? { n: A.n.elements[i], it: A.it } : null, H.n?.elements?.[i] ? { n: H.n.elements[i], it: H.it } : null));
    } else if (isFn(E.n)) {
      const [e, a, h] = [E, A, H].map((x) => (x.n && isFn(x.n) ? P.made(x.n) : []));
      for (const x of [E, A, H]) if (x.n) inSet.add(x.n);
      e.forEach((x, i) => add(x.text, a.length === e.length ? a[i].text : '', h.length === e.length ? h[i].text : '', E.it.file, 1));
      if (a.length !== e.length) a.forEach((x) => add('', x.text, '', A.it.file, 1));
      if (h.length !== e.length) h.forEach((x) => add('', '', x.text, H.it.file, 1));
    }
  }

  for (const file of sources()) {
    if (!appWords.covers(file) && !/^src\/words\//.test(file)) continue;
    const it = read(file);
    // First what is in three languages, then the rest.
    t.traverseFast(it.ast, (n) => {
      if (t.isObjectExpression(n) && P.isWords(n)) { const at = (k) => { const p = P.prop(n, k); return p ? { n: p.value, it } : null; }; inSet.add(n); together(at('en'), at('pa'), at('hi')); }
      else if (P.isCall(n)) add(...[0, 1, 2].map((i) => P.textOf(P.bare(n.arguments[i]))), file);
      else if (t.isObjectProperty(n) && P.keyOf(n) && t.isObjectExpression(P.bare(n.value))) {
        // 'Read now': { pa: '…', hi: '…' }: the English is the key.
        const o = P.bare(n.value), pa = P.prop(o, 'pa'), hi = P.prop(o, 'hi');
        const text = (p) => (p && t.isObjectProperty(p) ? P.textOf(P.bare(p.value)) : null);
        if (o.properties.length === 2 && text(pa) && text(hi) && /[A-Za-z]/.test(P.keyOf(n))) add(P.keyOf(n), text(pa), text(hi), file);
      }
    });
  }
  for (const file of sources()) {
    if (!appWords.covers(file)) continue;
    const it = read(file);
    for (const x of P.topTables(it.ast.program.body)) if (P.isEnglish(x.node) && !inSet.has(x.node)) together({ n: x.node, it }, null, null);
    t.traverseFast(it.ast, (n) => {
      if (t.isObjectExpression(n) && P.isTable(n) && !inSet.has(n)) for (const f of P.functionsOf(n)) if (!inSet.has(f)) { inSet.add(f); for (const w of P.made(f)) add(...inScript(w.text), file, 1); }
      if (t.isConditionalExpression(n) && !inSet.has(n)) {
        const w = P.byLang(n), of = (l) => w.find((x) => x.lang === l)?.text;
        t.traverseFast(n, (x) => { inSet.add(x); });
        if (w.length) add(of('en'), of('pa'), of('hi'), file, 1);
      }
      if (t.isJSXElement(n) || t.isJSXFragment(n)) for (const w of [...(t.isJSXElement(n) ? P.ofElement(n) : []), ...P.ofChildren(n).out]) add(...(w.native ? inScript(w.text) : [w.text, '', '']), file, w.native ? 1 : 0);
      if (t.isCallExpression(n) && t.isIdentifier(n.callee, { name: 'plain' }) && t.isStringLiteral(n.arguments[0])) add(n.arguments[0].value, '', '', file); // asked for by hand
    });
  }
  // Where a word of a table is used: the files that hold it in quotes themselves, which say the part of the app better.
  const used = new Map();
  for (const file of sources()) if (!TABLES.test(file) && appWords.covers(file)) t.traverseFast(read(file).ast, (n) => { if (t.isStringLiteral(n) && n.value.length > 1) { if (!used.has(n.value)) used.set(n.value, new Set()); used.get(n.value).add(file); } });
  return { words, used };
}

const inScript = (s) => (/[਀-੿]/.test(s) ? ['', s, ''] : /[ऀ-ॿ]/.test(s) ? ['', '', s] : [s, '', '']);
const letters = (s) => /[A-Za-z਀-੿ऀ-ॿ]{2}/.test(s.replace(/\{\w+\}/g, ''));
// Pieces of a made sentence that are no word by themselves (" was", "s were"), and notes for the people who build the app.
const piece = (w) => [w.en, w.pa, w.hi].some((s) => s !== s.trim()) || (w.v && !w.pa && !w.hi && !/^["“]?[A-Z0-9{]|^[a-z]{3,}$|[a-z] [a-z]+ [a-z]/.test(w.en));
const forBuilders = (w) => /\{[A-Z_]{4,}\}/.test(w.en) || (w.file === 'backend/structuremore.js' && !w.pa);

/** The list as the dashboard shows it: one row for each English word, the banis by their number. */
export async function build() {
  const rows = new Map();
  const put = (list, x) => { if (x && !list.includes(x)) list.push(x); };
  const { words, used } = collect();
  for (const w of words) {
    if (![w.en, w.pa, w.hi].some(letters) || piece(w) || forBuilders(w)) continue;
    const key = w.en || `~${w.pa || w.hi}`;
    if (!rows.has(key)) rows.set(key, { en: w.en, pa: [], hi: [], v: false, at: [], in: [] });
    const r = rows.get(key);
    put(r.pa, w.pa); put(r.hi, w.hi); put(r.at, w.file);
    if (w.v) r.v = true;
  }
  // A Punjabi line with no English beside it that is one word's Punjabi (the name over a page) is that word.
  for (const [key, r] of rows) {
    if (r.en || r.hi.length) continue;
    const same = [...rows.values()].filter((x) => x.en && x.pa.includes(r.pa[0]));
    if (same.length === 1) { same[0].v = true; r.at.forEach((f) => put(same[0].at, f)); rows.delete(key); }
  }
  const { baniTitle } = await import(pathToFileURL(path.join(ROOT, 'src/paath/logic.ts')).href);
  const { baniTitleOf } = await import(pathToFileURL(path.join(ROOT, 'src/search/logic.ts')).href);
  const banis = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/search/banis.json'), 'utf8')).banis;
  const out = banis.map((b) => {
    // The same name as a word of a screen (Chandi di Vaar on the Granths page) is one name: changed once, changed there too.
    const names = [...new Set([baniTitle(b.id, b.en), baniTitleOf(b)])], same = names.filter((n) => rows.has(n) && !rows.get(n).taken);
    same.forEach((n) => { rows.get(n).taken = true; });
    return { id: b.id, en: names[0], pa: b.gurmukhi, hi: b.hi, in: [BANIS], ...(same.length ? { same } : {}), ...(same.some((n) => rows.get(n).v) ? { v: 1 } : {}) };
  });
  for (const r of rows.values()) {
    if (r.taken) continue;
    const areas = [...new Set([...(r.at.some((f) => /^backend\/structure\.js$|^src\/sources\/logic\.ts$/.test(f)) ? [GRANTHS] : []), ...[...(used.get(r.en) ?? r.at)].map(areaOf)])];
    out.push({ en: r.en, pa: r.pa[0] ?? '', hi: r.hi[0] ?? '', in: areas.length > 1 ? areas.filter((a) => a !== OTHER) : areas, ...(r.v ? { v: 1 } : {}), ...(r.pa.length > 1 || r.hi.length > 1 ? { also: { pa: r.pa.slice(1), hi: r.hi.slice(1) } } : {}) });
  }
  const of = (r) => r.en || r.pa || r.hi;
  const [names, rest] = [out.filter((r) => r.id), out.filter((r) => !r.id)];
  return [...names, ...rest.sort((a, b) => (of(a) < of(b) ? -1 : of(a) > of(b) ? 1 : 0))];
}
export const text = (rows) => `[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = await build(), made = text(rows);
  const now = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8').replace(/\r\n/g, '\n') : '';
  if (process.argv.includes('--check')) {
    console.log(now === made ? `backend/app-words.json is up to date: ${rows.length} words` : 'backend/app-words.json is out of date. Run: npm run words:list');
    process.exitCode = now === made ? 0 : 1;
  } else { fs.writeFileSync(FILE, made); console.log(`backend/app-words.json: ${rows.length} words`); }
}
