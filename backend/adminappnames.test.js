// One name for one thing: a page of the app has the same Punjabi name in the dashboard as in the app itself, so what the
// owner reads here can be found there. The app's names are the places of its Search (src/search/logic.ts).
// Run: node adminappnames.test.js (part of npm test).
'use strict';
const assert = require('assert/strict'); const path = require('path'); const { pathToFileURL } = require('url');
const W = require('./adminwordspage'); W.add(require('./adminwordslong')); const structure = require('./structure');
const app = (rel) => import(pathToFileURL(path.join(__dirname, '..', rel)).href);
// "Saved" alone is what a button says when it is done; the page "Saved" is checked in the app's tree below.
// Positive affirmations: its name is one of the page names the owner chooses.
const OTHER = new Set(['Saved', 'Positive affirmations']);
(async () => {
  const { DESTINATIONS } = await app('src/search/logic.ts');
  let n = 0;
  for (const d of DESTINATIONS) { const pa = W.say(d.label.en); if (!pa || OTHER.has(d.label.en)) continue; assert.equal(pa, d.label.pa, d.label.en); n++; }
  assert.ok(n > 30, `only ${n} names compared`); console.log(`ok  : ${n} pages of the app have their own Punjabi name in the dashboard`);
  const saved = DESTINATIONS.find((d) => d.id === 'saved').label;
  assert.deepEqual(structure.LINKS.find((x) => x[0] === 'x:favorites')[1], saved); console.log('ok  : Saved has one name in the app\'s tree and on its page');
  const seva = DESTINATIONS.find((d) => d.id === 'seva').label;
  const lines = Object.entries(require('./adminwordslong')).filter(([en]) => en.startsWith(seva.en)); assert.ok(lines.length > 1);
  for (const [en, pa] of lines) assert.ok(pa.startsWith(seva.pa), en); console.log('ok  : Seva and streak too');
  assert.match(W.say('Painti Akhri chart in Learn Gurmukhi (each letter with every vowel sign, to see and to hear, and a practice round)') || '', /ਸੁਣ/); console.log('ok  : the Painti Akhri chart says that it can be heard');
})().catch((e) => { console.error('FAIL:', e); process.exit(1); });
