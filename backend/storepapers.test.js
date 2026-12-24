// Keeps the store answers in step with the code (H34): every place in the app that sends something (a fetch with POST,
// PUT, PATCH or DELETE) is named in docs/release/DATA-SAFETY.md, and a feature described there as off by default is off.
// It reads files only. Run: node storepapers.test.js (part of npm test).
const assert = require('assert/strict'); const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..'), paper = fs.readFileSync(path.join(ROOT, 'docs/release/DATA-SAFETY.md'), 'utf8');
const files = []; const walk = (d) => { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p); else if (/\.tsx?$/.test(e.name)) files.push(p); } }; walk('src'); walk('app');
const senders = files.filter((f) => { const t = fs.readFileSync(path.join(ROOT, f), 'utf8'); return /\bfetch\(/.test(t) && /method(:\s*('(POST|PUT|PATCH|DELETE)'|[a-z.]+\b)|\s*,)/.test(t); });
assert.ok(senders.length >= 10, 'the senders are found: ' + senders.join(', '));
const missing = senders.filter((f) => !paper.includes(f)); assert.deepEqual(missing, [], 'say in docs/release/DATA-SAFETY.md what these send');
console.log(`ok  : all ${senders.length} files of the app that send something are named in DATA-SAFETY.md`);
const server = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8'), on = server.slice(server.indexOf('const MVP_ON'), server.indexOf('const ALWAYS_ON')).replace(/\/\/.*$/gm, '');
const partB = paper.slice(paper.indexOf('## Part B'), paper.indexOf('## Apple')), flags = [...partB.matchAll(/^\| `(feat_\w+)`/gm)].map((m) => m[1]);
assert.ok(flags.length >= 8); for (const f of flags) assert.ok(!on.includes(`'${f}'`), `${f} is on by default now: move its row to Part A`);
console.log(`ok  : the ${flags.length} switches of Part B are off by default`);
