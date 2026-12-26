// Offline audit: a tile or link that is shown only while a feat_ switch is on must open a screen that checks the same
// switch, so the address, a saved item or an old reminder cannot open a feature whose tiles are hidden.
// Exports linkGates() and ungatedLinks() for the test; run directly to print the findings.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

// Gate components and hooks, and the switch each one checks (the test reads each file to confirm it).
export const GATES = {
  HarmoniumGate: { file: 'src/harmonium/components.tsx', flag: 'harmonium' },
  FamilyGate: { file: 'src/familytree/components.tsx', flag: 'familytree' },
  useLibraryOn: { file: 'src/library/components.tsx', flag: 'library' },
  usePaathItems: { file: 'src/paath/hooks.ts', flag: 'paath_audio' },
};

/** The switch of an official links list (src/officiallinks/logic.ts LISTS), which LinksFolder checks. */
export function linksFlag(list) {
  const t = fs.readFileSync(path.join(ROOT, 'src/officiallinks/logic.ts'), 'utf8');
  const m = new RegExp(String.raw`\b${list}:\s*\{\s*flag:\s*'([a-z_0-9]+)'`).exec(t);
  return m ? m[1] : null;
}

// Screens that are not one feature's own and so are not behind one switch, with the reason.
export const SHARED = {
  '/bani/[id]': 'the Bani reader, opened from Nitnem, Gutkas, Paath audio, Vyakhya and Saved',
};

/** route -> Map(flag -> [file:line]) for every line that shows a link only while a switch is on. */
export function linkGates() {
  const want = new Map();
  const files = [...walk(path.join(ROOT, 'app')), ...walk(path.join(ROOT, 'src'))].filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f));
  for (const f of files) {
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    lines.forEach((ln, i) => {
      const flags = [...ln.matchAll(/\bon\(\s*'([a-z_0-9]+)'\s*\)|\bflag:\s*'([a-z_0-9]+)'/g)].map((x) => x[1] || x[2]);
      if (!flags.length) return;
      for (const m of ln.matchAll(/(?:href|pathname)\s*[:=]\s*\{?\s*['"](\/[a-z\-\/\[\]]*)['"]/g)) {
        const r = m[1];
        if (!want.has(r)) want.set(r, new Map());
        const g = want.get(r);
        for (const fl of flags) { if (!g.has(fl)) g.set(fl, []); g.get(fl).push(`${rel(f)}:${i + 1}`); }
      }
    });
  }
  return want;
}

export function screenFile(route) {
  return ['app' + route + '.tsx', 'app' + route + '/index.tsx', 'app/(tabs)' + route + '.tsx'].map((f) => path.join(ROOT, f)).find((f) => fs.existsSync(f)) || null;
}

const reviewFlag = (key) => new RegExp(`\\b${key}: '([a-z_]+)'`).exec(/export const FLAG = \{([^}]*)\}/.exec(fs.readFileSync(path.join(ROOT, 'src/review/logic.ts'), 'utf8'))?.[1] ?? '')?.[1] ?? null;

/** The switches a screen checks: on('x'), <FeatureGate flag="x">, ReviewGate flag="x", or one of GATES. */
export function screenFlags(file) {
  let s = fs.readFileSync(file, 'utf8');
  // A route whose page is loaded when it is opened (src/page/LazyPage.tsx): the page itself is src/<part>/pages/<same name>.
  const part = /import\('@\/([a-z]+)\/allPages'\)/.exec(s)?.[1];
  if (part) s = fs.readFileSync(path.join(ROOT, 'src', part, 'pages', path.basename(file)), 'utf8');
  // An old address that only leads to another page (app/daily-hukamnama.tsx): that page's switches.
  const to = /return <Redirect href=\{\{ pathname: '(\/[a-z-]+)'/.exec(s)?.[1];
  if (to && screenFile(to)) s = fs.readFileSync(screenFile(to), 'utf8');
  const out = new Set();
  for (const m of s.matchAll(/\bon\(\s*'([a-z_0-9]+)'\s*\)|\bflag=["']([a-z_0-9]+)["']|useSection\(\s*'([a-z_0-9]+)'/g)) out.add(m[1] || m[2] || m[3]);
  // <ReviewGate flag={FLAG.terms}>: the switch named in src/review/logic.ts.
  for (const m of s.matchAll(/<ReviewGate\s+flag=\{FLAG\.(\w+)\}/g)) { const f = reviewFlag(m[1]); if (f) out.add(f); }
  for (const m of s.matchAll(/<LinksFolder\s+list="([a-z_]+)"/g)) { const f = linksFlag(m[1]); if (f) out.add(f); }
  for (const [name, g] of Object.entries(GATES)) if (new RegExp(`\\b${name}\\b`).test(s)) out.add(g.flag);
  return out;
}

/** Links shown behind a switch whose screen checks none of the switches on that link's line. */
export function ungatedLinks() {
  const bad = [];
  for (const [route, flags] of linkGates()) {
    if (SHARED[route]) continue;
    const f = screenFile(route);
    if (!f) continue; // a route that is not a file is reported by routes.mjs
    const read = screenFlags(f);
    // Several switches on one line (A ? x : B ? y : null) are alternatives: the screen must check at least one.
    const lines = new Map();
    for (const [fl, where] of flags) for (const w of where) { if (!lines.has(w)) lines.set(w, []); lines.get(w).push(fl); }
    for (const [where, fls] of lines) if (!fls.some((x) => read.has(x))) bad.push({ route, screen: rel(f), flags: fls, where });
  }
  return bad;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const bad = ungatedLinks();
  for (const b of bad) console.log(`${b.route}\t${b.screen}\tchecks none of ${b.flags.join(', ')}\t(${b.where})`);
  console.log(`${bad.length} link(s) to a screen that does not check its switch`);
}
