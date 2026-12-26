// The dashboard in Punjabi has no English line left: every line the pages can show, every switch, section and box of the
// server, and every answer a page shows as a message (scripts/words/dash.mjs reads them from the code) has its Punjabi in
// backend/adminwordspage.js or backend/adminwordslong.js, and no Punjabi line lost a number, a name in it or a code.
// Run: node scripts/words/dash.test.mjs (part of npm test). What is missing, and where: node scripts/words/dash.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { answers, labels, left, NEWS_STEPS, plain, sweep } from './dash.mjs';
import { buildDashboardList } from '../audit/native-list.mjs';

const require = createRequire(import.meta.url), ok = (m) => console.log('ok  :', m);
const LONG = require('../../backend/adminwordslong.js'), W = require('../../backend/adminwordspage.js');
const read = (f) => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

// ---------- nothing left in English ----------
const complain = (what, rows) => { const seen = new Map(); for (const r of rows) if (!seen.has(plain(r.en)) && left(r.en)) seen.set(plain(r.en), r.at); assert.equal(seen.size, 0, `${what} with no Punjabi (write it in backend/adminwordslong.js):\n` + [...seen].slice(0, 20).map(([en, at]) => `  ${at}  ${en}`).join('\n')); return new Set(rows.map((r) => plain(r.en))).size; };
const pages = sweep(), boxes = labels(), said = answers();
ok(`${complain('Lines of the pages', pages)} lines of the pages`);
ok(`${complain('Switches, sections or boxes', boxes)} labels from the server`);
ok(`${complain('Answers of the server', said)} answers of the server`);

const steps = NEWS_STEPS(); assert.ok(steps.length > 20, 'the steps of the news log are read'); for (const x of steps) assert.ok(!left(x), 'a step of the news log with no Punjabi: ' + x);
// Words that come from the server and stand in a table: the cell is marked data-ours, or they would stay English.
for (const [f, re] of [['cannotplay.js', /plain http/], ['radiocheck.js', /no sound/], ['news.js', /^Public RSS feed/], ['structureadmin.js', /in no folder/], ['dailyhukamnama.js', /^not asked/], ['server.js', /^App words: /]]) assert.ok(boxes.some((r) => r.at.startsWith(f) && re.test(plain(r.en))), 'read: ' + f);

// The reading itself: it would be a quiet pass if it stopped seeing whole parts of the dashboard.
const has = (rows, re) => rows.some((r) => re.test(plain(r.en)));
assert.ok(pages.length > 2500 && boxes.length > 500 && said.length > 300, `lines read: ${pages.length}, ${boxes.length}, ${said.length}`);
const switches = [...read('backend/server.js').matchAll(/key: '(feat_\w+)', label: /g)].length; assert.ok(switches > 100);
assert.ok(boxes.filter((r) => r.at.startsWith('server.js')).length > switches, 'every switch of App settings is read');
for (const [rows, re] of [[pages, /^Nothing opens outside|opens outside the app/], [boxes, /^Sakhis$/], [said, /password/i]]) assert.ok(has(rows, re), String(re));
for (const t of ['A brand new switch: shows a thing nobody wrote about yet. Off: nothing changes.', 'This page has a long new text that explains a new thing.', '\u0001Press <1>the new button</1> for a new thing.\u0001the new button']) assert.ok(left(t), 'a new line is caught: ' + t);
ok(`a new switch, page text or line with a link would be caught (${switches} switches read)`);

// App settings shows every switch that is on as one line of some 20,000 letters: read name by name.
const every = [...read('backend/server.js').matchAll(/key: 'feat_\w+', label: '((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\'/g, "'").replace(/^Feature: /, '')).join(' · ');
assert.ok(every.length > 3000 && W.say(every)?.split(' · ').length === every.split(' · ').length, 'the list of all switches that are on');
ok('the long list of switches that are on');
assert.equal(W.say('Empty · HTTP 200'), `${W.say('Empty')} · HTTP 200`, 'the result of a feature check');

// ---------- the Punjabi lines ----------
const holes = (t) => [...new Set((t.match(/\{([nx]\d)\}|<\d\/?>/g) || []))].sort();
for (const [en, pa] of Object.entries(LONG)) {
  assert.match(pa.replace(/\{\w\d?\}/g, 'ਕ'), /[\u0A00-\u0A7F]|^[\w\s.:/()-]+$/, 'Gurmukhi: ' + en);
  assert.ok(!/[ऀ-ॣ०-ॿ]/.test(pa), 'no Hindi letters: ' + en); assert.ok(!/[\u0A66-\u0A6F]/.test(pa), 'numbers as in the English: ' + en);
  assert.ok(!/—/.test(pa), 'no long dash: ' + en); assert.equal(pa, pa.trim(), en); assert.ok(!/ {2}| [।,](?! |$)|।।/.test(pa), 'spaces: ' + en);
  for (const h of holes(pa)) assert.ok(en.includes(h), `${h} is not in the English: ${en}`);
  for (const h of holes(en)) if (h[0] === '<') assert.ok(pa.includes(h), `${h} is lost: ${en}`);
  for (const code of en.match(/\b(feat_\w+|[A-Z]{3,}_[A-Z_]+|npm run [\w:]+|[\w-]+\.(js|mjs|json|csv|md|ps1))\b/g) || []) assert.ok(pa.includes(code), `${code} is lost: ${en}`);
}
ok(`${Object.keys(LONG).length} long lines: names, links and codes kept`);

// ---------- quick for a reader of English, and quick in Punjabi ----------
assert.ok(!/adminwordslong/.test(read('backend/admin.html')), 'the page asks for the long lines only when Punjabi is chosen'); assert.match(read('backend/adminpeople.js'), /fetch\('\/admin\/words\.json'\)/);
const t0 = process.hrtime.bigint(); for (const r of [...pages, ...boxes, ...said]) W.say(plain(r.en)); const each = Number(process.hrtime.bigint() - t0) / 1e6 / (pages.length + boxes.length + said.length);
assert.ok(each < 5, `${each.toFixed(2)} ms for a line`); ok(`${each.toFixed(3)} ms for a line`);

// ---------- the native reader's list ----------
assert.ok(read('docs/NATIVE-READER-LIST-DASHBOARD.md') === buildDashboardList(), 'docs/NATIVE-READER-LIST-DASHBOARD.md is out of date: run node scripts/audit/native-list.mjs and commit the file');
ok('every draft is listed for the native reader');
console.log('\ndash words: all tests passed');
