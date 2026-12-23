// Offline route audit: every in-app route written in source must match a file in app/.
// Exports findBadRoutes() for the test; run directly to print the list.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

/** Route patterns from app/: e.g. '/bani/[id]', '/harmonium'. Groups like (tabs) are dropped. */
export function routePatterns() {
  const appDir = path.join(ROOT, 'app');
  const pats = new Set(['/']);
  for (const f of walk(appDir)) {
    if (!/\.(tsx|ts)$/.test(f)) continue;
    let rel = path.relative(appDir, f).split(path.sep).join('/').replace(/\.(tsx|ts)$/, '');
    if (rel.startsWith('+') || rel.endsWith('/_layout') || rel === '_layout') continue;
    rel = rel.split('/').filter((s) => !/^\(.*\)$/.test(s)).join('/');
    rel = rel.replace(/\/index$/, '').replace(/^index$/, '');
    pats.add('/' + rel);
  }
  return [...pats];
}

export function matchesRoute(pathname, pats) {
  const segs = pathname.split('/').filter(Boolean);
  return pats.some((p) => {
    const ps = p.split('/').filter(Boolean);
    if (ps.length !== segs.length) return false;
    return ps.every((s, i) => /^\[.*\]$/.test(s) || s === segs[i]);
  });
}

// A string literal used as a navigation target.
const NAV = /(?:href\s*=\s*\{?\s*|href\s*:\s*|router\.(?:push|replace|navigate)\(\s*|pathname\s*:\s*|<Redirect\s+href\s*=\s*\{?\s*)(?:\(?\s*)?(['"`])(\/[^'"`]*)\1/g;

export function findBadRoutes() {
  const pats = routePatterns();
  const bad = [];
  const files = [...walk(path.join(ROOT, 'app')), ...walk(path.join(ROOT, 'src'))].filter((f) => /\.(tsx|ts)$/.test(f) && !/\.test\./.test(f));
  for (const f of files) {
    const text = fs.readFileSync(f, 'utf8');
    NAV.lastIndex = 0;
    let m;
    while ((m = NAV.exec(text))) {
      const raw = m[2];
      if (raw.includes('${') || raw.includes('//')) continue;
      const p = raw.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
      if (!/^\/[A-Za-z0-9_\-\/\[\]]*$/.test(p)) continue;
      if (p.startsWith('/api')) continue;
      if (!matchesRoute(p, pats)) {
        const line = text.slice(0, m.index).split('\n').length;
        bad.push({ file: path.relative(ROOT, f).split(path.sep).join('/'), line, target: raw });
      }
    }
  }
  return bad;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const bad = findBadRoutes();
  for (const b of bad) console.log(`${b.file}:${b.line}  ${b.target}`);
  console.log(`${bad.length} route(s) not found`);
}
