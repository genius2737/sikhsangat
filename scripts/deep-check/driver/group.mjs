// One group of pages, as one person (owner or helper), on its own copy of the data and its own server.
// node group.mjs <repo> <group> <owner|helper> <seed folder> <port> <stand-in port> <out.json>
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { startServer } from './server.mjs'; import { Checker } from './check.mjs';
const [repo, group, role, seedDir, port, standin, out] = process.argv.slice(2), dir = fs.mkdtempSync(path.join(os.tmpdir(), `ss9-${group}-${role}-`)); fs.cpSync(seedDir, dir, { recursive: true });
{ const f = path.join(dir, 'local-library.json'), j = JSON.parse(fs.readFileSync(f)); j.root = path.join(dir, 'music'); fs.writeFileSync(f, JSON.stringify(j)); }
const spec = await import(`./specs/${group}.mjs`); if (spec.config) { const f = path.join(dir, 'config.json'); fs.writeFileSync(f, JSON.stringify({ ...JSON.parse(fs.readFileSync(f)), ...spec.config })); }
const srv = await startServer({ repo, dir, port: Number(port), standin: Number(standin), env: spec.env }); srv.standin = Number(standin); srv.repo = repo;
const c = new Checker(srv, role, group), t = Date.now(); let stop = '';
try { await c.start(); await spec.run(c); } catch (e) { stop = String(e?.stack || e); }

const log = srv.log().split('\n').filter((l) => /error|TypeError|at .*\.js:/i.test(l)).slice(0, 10); try { c.d.close(); } catch {} await srv.stop(); fs.rmSync(dir, { recursive: true, force: true });
fs.writeFileSync(out, JSON.stringify({ ...c.result(), stop, ms: Date.now() - t, log })); if (stop) console.error(`${group} ${role} stopped early: ${stop.slice(0, 700)}`); process.exit(0);
