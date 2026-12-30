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
// What a preview says about a row, the Changes page, and lines whose value is "none".
const LATIN = (en, own = []) => { const pa = W.say(en); assert.ok(pa, 'no Punjabi for: ' + en); let rest = pa.replace(/<[^>]*>/g, ''); for (const o of own) rest = rest.split(o).join(''); assert.ok(!/[A-Za-z]{2}/.test(rest), `English left in: ${pa}`); };
const preview = fs.readFileSync(path.join(__dirname, 'adminpreview.js'), 'utf8');
const off = [...preview.matchAll(/hidden\('([^']+)'\)/g)].map((m) => m[1]), notes = [...preview.matchAll(/note\((?:'((?:[^'\\]|\\.)+)'|"([^"]+)")\)/g)].map((m) => (m[1] || m[2]).replace(/\\'/g, "'"));
assert.ok(off.length > 6 && notes.length >= 2); for (const t of [...off, ...notes]) LATIN(t, ['YouTube']);
for (const t of ["Plays in YouTube's official player after Watch is pressed. Nothing autoplays, and nothing is downloaded or stored.", 'Listen opens the official page: https://a.b/c', 'Dashboard only: https://a.b/c', 'The app plays it from https://a.b/c', "Opens the source's own page: https://a.b/c", 'Link check: ok on 2026-12-29', '12 line times: Follow along can use this recording\'s timing.', 'The app lights each line as it is sung (line timings grade A).', 'Shows "verify this date" in the app']) LATIN(t, ['YouTube', 'https://a.b/c', ' A)', 'A)', '"verify this date"']);
const { describe, AREAS, ACTIONS } = require('./changelog'); let changes = 0;
for (const area of Object.keys(AREAS)) for (const x of ['l01', 'recorders']) for (const act of ['', ...Object.keys(ACTIONS)]) {
  const line = describe({ method: 'POST', parts: ['api', 'admin', area, x, act], body: {}, steps: [], labels: { rows: (c) => AREAS[c] || c } }); LATIN(line, ['l01', 'SikhLive', 'YouTube']); changes++;
}
for (const t of ['Write the name of the teacher who checked the notes', '· sent 1/12/2026', '· ends 1/12/2026', '· ended 1/12/2026', 'Harmonium shabads: withdrawn', 'Harmonium shabads: marked as checked', 'Harmonium shabads: marked as not checked']) LATIN(t, []);
for (const [t, pa] of [['Preview Sultanpur Lodhi, Punjab', 'Sultanpur Lodhi, Punjab ਦੀ ਝਲਕ'], ['Edit: Sultanpur Lodhi, Punjab', 'ਬਦਲੋ: Sultanpur Lodhi, Punjab']]) assert.equal(W.say(t), pa);
for (const t of ['Slow', 'Quick', 'BaniDB did not answer (timed out). The app would show its saved copy, if it has one.', 'has a word like Shabad, Raag, Kirtan, Live, Album or Part; is used by very few tracks', 'is a track title or part of one; is written like a title, all capitals', 'Meditative Gurbani: recordings <1>15</1>', 'Imported 5168 items · Published to app', 'Deleted · Published to app', 'App folders and banis', 'Banis (BaniDB)', 'Granths and sources (BaniDB)']) LATIN(t, ['BaniDB']);
for (const t of ['Library: an artist changed', 'From the CSV: none', 'Station check: Not checked. It has no address that plays inside the app, so the app does not list it.', 'Raag Gujri (Ang 489 to 526)', 'Raag Asa (Ang 347 to 488)']) LATIN(t, ['CSV']);
ok(`notes of the previews and ${changes} lines of the Changes page`);
// Found by the last check (30 Dec 2026): a word somebody typed stays as typed, the sign between folders stays, and the menu's names are here
// from the start, as "Find a page" looks for the Punjabi name while the dashboard is in English.
assert.equal(W.say('209 matches for “Calm” in 1 list'), '1 ਸੂਚੀਆਂ ਵਿੱਚ “Calm” ਲਈ 209 ਨਤੀਜੇ');
assert.equal(W.lineOf([{ nodeType: 3, data: 'Gutkas > Banis > Nitnem' }]), 'Gutkas > Banis > Nitnem'); assert.equal(W.lineOf([{ nodeType: 3, data: 'a <1> b' }]).includes('<1>'), false);
LATIN('Banis > Nitnem | More > Banis'); LATIN('matched in Story'); LATIN('<1>Sikh History: official links</1>: <2>122</2>');
const src = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8'), menu = [...src.matchAll(/^  [a-z_]+: \{ label: '([^']+)'/gm)].map((m) => m[1]);
assert.ok(menu.length > 20, `${menu.length} lists`); for (const t of menu) assert.ok(!Object.hasOwn(LONG, t), `the name of a menu page stands in adminwordspage.js, not in the long lines: ${t}`);
ok('names of the menu, folders and typed words');
console.log('\nadminwordspage: all tests passed');
