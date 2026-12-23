// Offline feature-switch audit. Every feat_* switch the code reads must be registered on the server (CONFIG_FIELDS or
// review FLAGS) and in the app's own DEFAULT_CONFIG, and both must agree on whether it is on by default.
// Exports auditSwitches() for the test; run directly to print the findings.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(import.meta.url);
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.') || e.name === 'data') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');

/** Switches the server registers, with the default it gives each. */
export function serverSwitches() {
  const s = read('backend/server.js');
  const body = s.slice(s.indexOf('const CONFIG_FIELDS'), s.indexOf('const MVP_ON'));
  const fields = new Map();
  for (const m of body.matchAll(/\{\s*key:\s*'(feat_[a-z0-9_]+)'([^\n]*)/g)) {
    const d = /default:\s*'([^']*)'/.exec(m[2]);
    fields.set(m[1], d ? d[1] : null);
  }
  const review = require(path.join(ROOT, 'backend', 'review.js'));
  for (const f of review.FLAGS) fields.set(f.key, 'review');
  const mvpText = s.slice(s.indexOf('const MVP_ON'), s.indexOf('const ALWAYS_ON'));
  const mvp = new Set([...stripComments(mvpText).matchAll(/'(feat_[a-z0-9_]+)'/g)].map((m) => m[1]));
  const always = new Set([...s.slice(s.indexOf('const ALWAYS_ON')).split('\n')[0].matchAll(/'(feat_[a-z0-9_]+)'/g)].map((m) => m[1]));
  const out = new Map();
  for (const [k, d] of fields) out.set(k, always.has(k) ? 'on' : d != null ? d : mvp.has(k) ? 'on' : 'off');
  return { defaults: out, mvp, always, review: new Set(review.FLAGS.map((f) => f.key)) };
}

/** The app's own fallback list in src/content.tsx. */
export function appDefaults() {
  const s = read('src/content.tsx');
  const start = s.indexOf('const DEFAULT_CONFIG');
  const end = s.indexOf('\n};', start);
  const body = stripComments(s.slice(start, end));
  const out = new Map();
  for (const m of body.matchAll(/\b(feat_[a-z0-9_]+):\s*'([^']*)'/g)) out.set(m[1], m[2]);
  return out;
}

/** feat_* names the app and server read. */
export function usedSwitches() {
  const used = new Map(); // key -> Set(files)
  const add = (k, f) => { if (!used.has(k)) used.set(k, new Set()); used.get(k).add(f); };
  const files = [...walk(path.join(ROOT, 'app')), ...walk(path.join(ROOT, 'src')), ...walk(path.join(ROOT, 'backend'))]
    .filter((f) => /\.(tsx?|js|mjs)$/.test(f) && !/\.test\.|\.browser\./.test(f) && !f.includes(`${path.sep}test-`));
  for (const f of files) {
    const rel = path.relative(ROOT, f).split(path.sep).join('/');
    const t = stripComments(fs.readFileSync(f, 'utf8'));
    for (const m of t.matchAll(/\bon\(\s*['"`]([a-z0-9_]+)['"`]\s*\)/g)) if (!rel.startsWith('backend/')) add('feat_' + m[1], rel);
    for (const m of t.matchAll(/\bconfig(?:\??\.|\[\s*['"`])(feat_[a-z0-9_]+)/g)) add(m[1], rel);
    for (const m of t.matchAll(/\b(?:flagOn|isOn|featureOn|useFlag)\(\s*['"`](feat_[a-z0-9_]+)/g)) add(m[1], rel);
  }
  return used;
}

export function auditSwitches() {
  const srv = serverSwitches();
  const app = appDefaults();
  const used = usedSwitches();
  const issues = [];
  for (const [k, files] of used) {
    if (!srv.defaults.has(k)) issues.push({ kind: 'read-not-registered', key: k, where: [...files].join(', ') });
  }
  for (const [k, d] of srv.defaults) {
    if (!app.has(k)) {
      // The app treats a switch missing from its own list as ON until the server answers.
      if (d !== 'on') issues.push({ kind: 'missing-in-app-fallback', key: k, detail: `server default ${d}, app fallback missing (the app reads a missing switch as on)` });
    } else {
      const a = app.get(k);
      const same = (d === 'on') === (a === 'on');
      if (!same) issues.push({ kind: 'default-differs', key: k, detail: `server ${d}, app ${a}` });
    }
  }
  for (const k of app.keys()) if (!srv.defaults.has(k) && !/^feat_/.test(k) === false) issues.push({ kind: 'app-only', key: k, detail: 'in DEFAULT_CONFIG but not registered on the server' });
  for (const k of srv.always) if (srv.defaults.get(k) !== 'on') issues.push({ kind: 'always-on-not-on', key: k, detail: String(srv.defaults.get(k)) });
  return { issues, server: srv.defaults, app, used };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = auditSwitches();
  for (const i of r.issues) console.log(`${i.kind}\t${i.key}\t${i.where || i.detail}`);
  console.log(`${r.server.size} server switches, ${r.app.size} in the app list, ${r.used.size} read in code, ${r.issues.length} issue(s)`);
}
