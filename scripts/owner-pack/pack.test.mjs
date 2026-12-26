// The owner's pack (docs/owner-pack): every paper is on its list and every link in it leads to a file, nobody's address or
// number stands in it (the repo is public), and the granthi's sheet holds today's dates and lines from the data, unmarked.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/owner-pack/pack.test.mjs (part of npm test)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FILE, sheet } from './granthi-sheet.mjs';

const DIR = path.dirname(FILE), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), read = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const papers = fs.readdirSync(DIR).filter((f) => f.endsWith('.md')), list = read(path.join(DIR, 'README.md'));
assert.ok(papers.length >= 7); assert.ok(read(path.join(ROOT, 'docs/README.md')).includes('(owner-pack/README.md)'));
for (const f of papers) {
  const text = read(path.join(DIR, f));
  if (f !== 'README.md') assert.ok(list.includes(`(${f})`), `${f} is not on the pack's list`);
  for (const [, to] of text.matchAll(/\]\(([^)#]+)\)/g)) if (!/^https?:/.test(to)) assert.ok(fs.existsSync(path.join(DIR, to)), `${f}: no file at ${to}`);
  assert.ok(!/[\w.+-]+@[\w-]+\.\w/.test(text), `${f} holds an email address`); assert.ok(!/(?:\+\d|\b\d)[\d ()-]{8,}\d/.test(text.replace(/\d{4}-\d\d-\d\d/g, '')), `${f} holds a phone number`); assert.ok(!/[A-Z]:\\|\u2014/.test(text), `${f}: a path of somebody's computer, or a long dash`);
}
console.log(`ok  : ${papers.length} papers, all listed, every link leads somewhere, nobody's address in them`);
const made = sheet(), kept = read(FILE), rows = made.text.split('\n').filter((l) => /^\| .*\|$/.test(l));
for (const r of rows) assert.ok(kept.includes(r), `the granthi's sheet is out of date (npm run papers:granthi): ${r}`);
assert.ok(made.dates > 40 && made.pass > 20); assert.ok(!/☑|☒|\[x\]/i.test(kept), 'nothing on it is ticked');
console.log(`ok  : the granthi's sheet: ${made.dates} days and ${made.pass + made.held} lines, as the data has them, nothing ticked`);
console.log("\nowner's pack: all tests passed");
