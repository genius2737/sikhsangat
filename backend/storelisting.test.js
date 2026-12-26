// The Play Store text (docs/release/PLAY-LISTING.md) in English, Punjabi and Hindi: every block within the limit its heading
// names, the table of counts right, each language in its own letters, the same points in all three, and nothing in it that
// Google or our own rules refuse. Google counts each Unicode character once, so a vowel sign counts too.
// Run: node storelisting.test.js (part of npm test)      node storelisting.test.js --count   prints the table
const assert = require('assert/strict'); const fs = require('fs'); const path = require('path');
const paper = fs.readFileSync(path.join(__dirname, '..', 'docs/release/PLAY-LISTING.md'), 'utf8').replace(/\r\n/g, '\n');
const LIMITS = { 'App name': 30, 'Short description': 80, 'Full description': 4000, 'Release notes': 500 };
const blocks = [...paper.matchAll(/^##+ (App name|Short description|Full description|Release notes)([^\n]*)\((\d+) max\)\n\n```\n([\s\S]*?)\n```/gm)]
  .map(([, field, more, max, text]) => ({ field, lang: (/, (pa|hi) /.exec(more) || [])[1] || 'en', max: Number(max), text, n: [...text.normalize('NFC')].length }));
const table = blocks.map((b) => `| ${b.field}${b.lang === 'en' ? '' : `, ${b.lang}`} | ${b.max} | ${b.n} |`);
if (process.argv.includes('--count')) { console.log(table.join('\n')); process.exit(0); }

assert.equal(blocks.length, 12, 'four texts in three languages'); const of = (field, lang) => blocks.find((b) => b.field === field && b.lang === lang);
for (const b of blocks) { assert.equal(b.max, LIMITS[b.field], b.field); assert.ok(b.n > 0 && b.n <= b.max, `${b.field} ${b.lang}: ${b.n} of ${b.max}`); assert.equal(b.text, b.text.normalize('NFC')); }
for (const row of table) assert.ok(paper.includes(row), `the table of counts is out of date: ${row} (node backend/storelisting.test.js --count)`);
console.log(`ok  : ${table.length} texts within Google's limits, and the table says so`);
for (const b of blocks) {
  assert.ok(!/[\u2014\u{1F300}-\u{1FAFF}ੴ☬]/u.test(b.text), `${b.field} ${b.lang}: no long dash, emoji or sacred sign`); assert.ok(!/\b(best|no\. ?1|number one|free download)\b/i.test(b.text));
  if (b.lang === 'pa') assert.ok(/[\u0A05-\u0A74]/.test(b.text) && !/[\u0904-\u0963]/.test(b.text), 'Punjabi in Gurmukhi'); if (b.lang === 'hi') assert.ok(/[\u0904-\u0939]/.test(b.text) && !/[\u0A05-\u0A74]/.test(b.text), 'Hindi in Devanagari');
  if (b.lang === 'en') assert.ok(!/[\u0904-\u0A74]/.test(b.text));
}
const points = (lang) => of('Full description', lang).text.split('\n\n').map((p) => p.split('\n').filter((l) => l.startsWith('- ')).length);
assert.deepEqual(points('pa'), points('en')); assert.deepEqual(points('hi'), points('en'), 'the same points in the same places');
for (const l of ['pa', 'hi']) assert.match(paper, new RegExp(`listing \\(${l}\\): DRAFT\\n\\n\\*\\*Not read by a`), 'a draft says that it is one');
console.log('ok  : the same points in the three languages, each in its own letters, and the drafts marked as drafts');
console.log('\nstore listing: all tests passed');
