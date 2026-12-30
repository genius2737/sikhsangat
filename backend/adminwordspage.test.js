// The dashboard's own words in Punjabi (adminwordspage.js): every menu name has its Punjabi, the lines are Gurmukhi, numbers
// and names pass through, and what is not known stays in English. Pressing every button with Punjabi on is
// scripts/admin-press-web.mjs (IN_PUNJABI=1). Run: node adminwordspage.test.js (part of npm test).
const assert = require('assert/strict'); const fs = require('fs'); const path = require('path');
const W = require('./adminwordspage');
const ok = (m) => console.log('ok  :', m);

for (const [k, v] of Object.entries(W.PA)) {
  assert.match(v, /[਀-੿]/, k); assert.ok(!/[ऀ-ॣ०-ॿ]/.test(v), 'no Hindi letters: ' + k); assert.ok(!/[<>]/.test(v), k);
  assert.equal(/…$/.test(v), /…$/.test(k), k); assert.equal(v, v.trim(), k);
}
ok(`${Object.keys(W.PA).length} lines, each in Gurmukhi`);

const html = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
const nav = [...html.slice(html.indexOf('<nav aria-label'), html.indexOf('</nav>')).matchAll(/<span class="lbl"[^>]*>([^<]+)<\/span>|class="navhead">([^<]+)</g)].map((m) => m[1] || m[2]);
assert.ok(nav.length > 30); for (const t of nav) assert.ok(W.say(t), 'the menu has no Punjabi for: ' + t);
ok(`all ${nav.length} fixed menu names`);

assert.equal(W.say('Kind: Martyr'), 'ਕਿਸਮ: ਸ਼ਹੀਦ'); assert.equal(W.say('  12 items '), '12 ਚੀਜ਼ਾਂ'); assert.equal(W.say('Text size: 115%'), W.PA['Text size'] + ': 115%');
assert.equal(W.say('Show 200 more (818 not shown)'), '200 ਹੋਰ ਦਿਖਾਓ (818 ਬਾਕੀ)'); assert.equal(W.say('1 to 50 of 304'), '304 ਵਿੱਚੋਂ 1 ਤੋਂ 50');
assert.equal(W.say('Signed in as History'), 'History ਵਜੋਂ ਸਾਈਨ ਇਨ', 'a helper\'s name is never put into Punjabi'); assert.equal(W.say('2026-12-27: off → on'), '2026-12-27: ਬੰਦ → ਚਾਲੂ'); assert.equal(W.say('Blue → Red'), null, 'values the owner typed');
ok('lines with numbers and names');
for (const t of ['The True Bargain', 'Raag Malar (Ang 1254 to 1293)', 'Vaisakhi: a festival', 'constructor', 'toString: x', '', '42', 'x'.repeat(500)]) assert.equal(W.say(t), null, t);
ok('a line that is not the dashboard\'s own stays as it is');
// Two fillers side by side: the first may take nothing and the second everything, so in the Punjabi they stay side by side too.
const LONG = require('./adminwordslong'); W.add(LONG);
for (const [en, pa] of Object.entries(LONG)) for (const [pair] of en.matchAll(/(?=(\{x\d\}\{x\d\}))/g).map((m) => [m[1]])) assert.ok(pa.includes(pair), `the fillers ${pair} are apart in the Punjabi of: ${en}`);
for (const l of ['English', 'Punjabi', 'Hindi']) assert.equal(W.say(`Typing in ${l}`), `${W.PA[l]} ਵਿੱਚ ਲਿਖ ਰਹੇ ਹੋ`);
for (const kept of ['', ' (12 KB), read between 3 Dec 2026 and 5 Dec 2026']) for (const now of ['', ' Reading one now.']) {
  const pa = W.say(`<1>1,204</1> areas and <2>0</2> looked-up towns kept${kept}. Common cities ready: 3 of 45.${now}`) || '';
  assert.match(pa, /45 ਵਿੱਚੋਂ 3।/, kept + now); assert.ok(!/[A-Za-z]{4}/.test(pa), pa);
}
assert.equal(W.say('Day must be 01 to 28 for month 02 in 2027 (got 30)'), '2027 ਦੇ ਮਹੀਨੇ 02 ਲਈ ਦਿਨ 01 ਤੋਂ 28 ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ (ਲਿਖਿਆ 30)');
ok('fillers that stand side by side keep their places');
console.log('\nadminwordspage: all tests passed');
