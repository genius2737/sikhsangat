import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const args = () => Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split(/=(.*)/s).slice(0, 2)));
/** The pages asked for: --part=3 (or 3,4), --only=/a,/b* , --kind=press, --shard=2/8, --routes=file */
export function routes(A) {
  const file = A.routes || path.join(path.dirname(fileURLToPath(import.meta.url)), 'routes.txt'), parts = (A.part || '').split(',').filter(Boolean).map(Number), only = (A.only || '').split(',').filter(Boolean), skip = (A.skip || '').split(',').filter(Boolean), [s, n] = (A.shard || '0/1').split('/').map(Number);
  const hit = (r, l) => l.some((o) => r === o || (o.endsWith('*') && r.startsWith(o.slice(0, -1))));
  return fs.readFileSync(file, 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => { const m = /^(\d+) (\w+) (.+)$/.exec(l); return m ? { part: +m[1], kind: m[2], route: m[3] } : { part: 0, kind: 'press', route: l }; })
    .filter((r) => (!parts.length || parts.includes(r.part)) && (!A.kind || r.kind === A.kind) && (!only.length || hit(r.route, only)) && !hit(r.route, skip)).filter((_, i) => i % n === s);
}
