import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  THEMES, LAYOUTS, KINDS, SOURCES, KIND_WORDS, TEXT, CREDIT, MAX_NAME, MAX_GURMUKHI, CARD_W, CARD_H,
  TALL_H, occasions, dayOccasion, OWN, pickLine, firstChoice, fromHukam, fromVerses, meaningsOf, angsOf, mayNotStandAlone, fits, heightOf, hasSggsAng, fitsCard, cardSvg, cleanName, cleanPhoto, photoUri, cleanPrefs, DEFAULT_PREFS,
  cardFile, whenWords, labelFor, meaningFits,
} from './logic.ts';
import { rasterHtml } from '../sharecard/logic.ts';

// The test lines are filler letters, not Gurbani: real lines only ever come from BaniDB at run time.
const w = (n) => Array(n).fill('ਕਖਗਘ').join(' ');

// ---- colours: every theme reads well ----
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
assert(THEMES.length >= 4 && LAYOUTS.length >= 3, 'several colour and layout choices');
for (const t of THEMES) {
  assert(ratio(t.ink, t.bg) >= 4.5, `${t.id} ink on page`);
  assert(ratio(t.sub, t.bg) >= 4.5, `${t.id} quiet text on page`);
  assert(ratio(t.accent, t.bg) >= 3, `${t.id} rule on page`);
  for (const l of ['pa', 'en', 'hi']) assert(t.name[l], `${t.id} name in ${l}`);
}
for (const l of LAYOUTS) for (const k of ['pa', 'en', 'hi']) assert(l.name[k]);
for (const k of KINDS) for (const l of ['pa', 'en', 'hi']) assert(KIND_WORDS[k][l], `${k} in ${l}`);
for (const [k, v] of Object.entries(TEXT)) for (const l of ['pa', 'en', 'hi']) assert(v[l], `text ${k} in ${l}`);

// ---- which cards ----
const ev = (id, title, date, category, extra = {}) => ({ id, title, date, month: Number(date.slice(5, 7)), day: Number(date.slice(8)), year: Number(date.slice(0, 4)), category, gurmukhi: '', note: '', checked: true, needsReview: false, ...extra });
const now = new Date(2026, 11, 22);
const events = [
  ev('a', 'Far Gurpurab', '2027-03-01', 'Gurpurab'),
  ev('b', 'Near Gurpurab', '2026-12-25', 'Gurpurab', { gurmukhi: 'ਨਮੂਨਾ' }),
  ev('c', 'Shaheedi day', '2026-12-23', 'Shaheedi'),
  ev('d', 'Unchecked Gurpurab', '2026-12-23', 'Gurpurab', { checked: false }),
  ev('e', 'A Sangrand', '2026-12-23', 'Sangrand'),
];
let o = occasions(events, now);
assert.deepEqual(o.map((x) => x.kind), ['today', 'gurpurab', 'shaheedi', 'shukrana', 'sukh', 'dukhbhanjan']);
assert.equal(o[1].title, 'Near Gurpurab', 'the nearest checked Gurpurab, not the unchecked starter date or the far one');
assert.equal(o[1].days, 3); assert.equal(o[2].days, 1);
assert.equal(o[2].eventId, 'c');
o = occasions([ev('f', 'Far', '2027-06-01', 'Gurpurab')], now);
assert.deepEqual(o.map((x) => x.kind), ['today', 'shukrana', 'sukh', 'dukhbhanjan'], 'no event in the window: the event cards are left out, not made up');
assert.equal(occasions([], now).length, 4);
assert.equal(new Set(occasions(events, now).map((x) => x.key)).size, 6, 'keys are unique');
assert.equal(whenWords(0, 'en'), 'today'); assert.equal(whenWords(1, 'en'), 'tomorrow'); assert.equal(whenWords(4, 'en'), 'in 4 days');
assert.equal(labelFor(occasions(events, now)[1], 'pa'), 'ਨਮੂਨਾ'); assert.equal(labelFor(occasions(events, now)[1], 'en'), 'Near Gurpurab');
assert.equal(labelFor(occasions([], now)[1], 'en'), 'Shukrana');

// ---- the sources: only BaniDB ids already checked in src/data/nitnem.ts ----
const CHECKED = new Set([2, 4, 6, 9, 10, 21, 23, 24]);
for (const k of KINDS) { const s = SOURCES[k]; assert(['hukamnama', 'own'].includes(s.type) || (CHECKED.has(s.id) && s.name), k); }

// ---- one line ----
const line = (g, o2 = {}) => ({ gurmukhi: g, ang: 10, line: 3, header: 0, english: 'EN ' + g.length, punjabi: 'pa', hindi: 'hi', ...o2 });
const bani = [line(w(3)), line(w(4)), line(w(5), { header: 1 }), line(w(4), { ang: 1500 }), line(w(4), { line: 99 }), line(w(4), { ang: undefined }), line(w(60)), line('')];
const p = pickLine(bani, 'sukh:2026-12-22');
assert(p && [w(3), w(4)].includes(p.gurmukhi) && p.ang === 10 && p.gurmukhi === pickLine(bani, 'sukh:2026-12-22').gurmukhi && bani[p.at].gurmukhi === p.gurmukhi, 'same day, same line');
const seen = new Set(); for (let i = 0; i < 4; i++) seen.add(pickLine(bani, 's', i).gurmukhi); assert(seen.size > 1, 'Another line gives another line');
assert.equal(pickLine([], 's'), null); assert.equal(pickLine([line(w(60))], 's'), null, 'a line too long for the card is never cut to fit, it is skipped');
assert(hasSggsAng({ ang: 1430, line: 30 }) && !hasSggsAng({ ang: 1431, line: 1 }) && !hasSggsAng({ ang: 5 }) && !hasSggsAng({ ang: 0, line: 1 }));
assert(fitsCard(w(3)) && !fitsCard('') && !fitsCard('ਕ'.repeat(MAX_GURMUKHI + 1)));
const hk = (g, o2 = {}) => ({ id: 1, ang: null, gurmukhi: g, heading: false, translit: '', translitHi: '', english: 'E', punjabi: 'P', hindi: 'H', ...o2 });
// Today's card: the closing verse, whole lines in their order, with the day's Ang when a line has none of its own.
const day = [hk(w(2), { heading: true }), hk(w(3)), hk(w(4) + ' ॥੧॥'), hk(w(5)), hk(w(6) + ' ॥੨॥')];
assert.deepEqual(firstChoice(fromHukam(day, 693)), [3, 4]); assert.equal(angsOf(fromHukam(day, 693).slice(3)), '693');
assert.equal(angsOf(fromHukam([hk('ਕ', { ang: 473 }), hk('ਖ', { ang: 474 })], 1)), '473-474'); assert.equal(angsOf(fromHukam([hk('ਕ')], null)), '');
assert.deepEqual(firstChoice([]), []);
// Closing lines too long for one picture: fewer of them, whole; never none while the last one fits.
const huge = [hk(w(45)), hk(w(45)), hk(w(45)), hk(w(45) + ' ॥੧॥')], got = firstChoice(fromHukam(huge, 1));
assert(got.length >= 1 && got.length < 4 && got[got.length - 1] === 3 && fits(got.map((i) => huge[i].gurmukhi), 'centre', false));
// One language for the whole meaning: English for all when BaniDB explains fewer of the lines in the chosen one.
const two = fromHukam([hk('ਕ', { punjabi: '' }), hk('ਖ')], 1);
assert.deepEqual(meaningsOf(two, 'pa'), { text: ['E', 'E'], lang: 'en' }); assert.deepEqual(meaningsOf(two, 'hi'), { text: ['H', 'H'], lang: 'hi' }); assert.deepEqual(meaningsOf(two, 'none').text, []);
// The granthi's "no" is about a line alone: with a line beside it, it may stand.
const no = { yes: new Set(), no: new Set(['ਕ']) };
assert(mayNotStandAlone(two, [0], no) && !mayNotStandAlone(two, [0, 1], no) && !mayNotStandAlone(two, [1], no));
assert.deepEqual(fromVerses([line('ਕ', { header: 1 }), line('ਖ')]).map((l) => [l.heading, l.ang]), [[true, 10], [false, 10]]);
assert(labelFor(dayOccasion('2026-12-05'), 'en').includes('2026') && labelFor(OWN, 'pa'));

// ---- name and photo ----
assert.equal(cleanName('  Gur   Singh \n'), 'Gur Singh'); assert.equal(cleanName(5), ''); assert.equal(cleanName('x'.repeat(100)).length, MAX_NAME);
assert.equal(cleanName('a\u0000b\tc d'), 'a b c d', 'control characters and line breaks become spaces');
const PNG = 'data:image/png;base64,iVBORw0KGgo=';
assert.equal(cleanPhoto(PNG), PNG); assert.equal(cleanPhoto('data:image/svg+xml;base64,AAAA'), null); assert.equal(cleanPhoto('javascript:alert(1)'), null);
assert.equal(cleanPhoto('data:image/png;base64,AAA" onload="x'), null); assert.equal(cleanPhoto('data:image/jpeg;base64,' + 'A'.repeat(3_000_001)), null); assert.equal(cleanPhoto(null), null);
assert.equal(photoUri('QUJD\n', 'image/png'), 'data:image/png;base64,QUJD'); assert.equal(photoUri('QUJD', 'text/html'), 'data:image/jpeg;base64,QUJD');

// ---- the picture ----
const content = (o2 = {}) => ({ lines: [w(4)], meaning: ['A meaning line that is shown only when asked for'], ang: '693', label: 'Sukh', source: 'Anand Sahib', angWord: 'Ang', credit: CREDIT.en, ...o2 });
const rows = (svg) => [...svg.matchAll(/<text x="(\d+)" y="(\d+)" font-size="(\d+)"[^>]*>([^<]*)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], size: +m[3], text: m[4] }));
for (const t of THEMES) for (const l of LAYOUTS) for (const who of [{ name: '', photo: null }, { name: 'Gur Singh', photo: PNG }]) {
  const svg = cardSvg(content(), t.id, l.id, who);
  const r = rows(svg);
  assert(svg.startsWith('<svg') && svg.endsWith('</svg>') && svg.includes(`viewBox="0 0 ${CARD_W} ${CARD_H}"`));
  assert(!/gradient/i.test(svg), 'no gradients');
  assert(!/[\u{1F300}-\u{1FAFF}☀-➿]/u.test(svg), 'no emoji');
  assert(!svg.includes('☬'), 'no Khanda');
  const gur = r.filter((x) => /[਀-੿]/.test(x.text));
  assert(gur.length >= 1);
  assert.equal(gur.map((x) => x.text).join(' '), w(4), 'the Gurbani is whole and unchanged');
  for (const g of gur) { assert(g.size >= 56, 'large text'); assert(g.y >= 330 && g.y <= 1050 + g.size, 'inside the page'); }
  const step = gur.length > 1 ? gur[1].y - gur[0].y : Math.round(gur[0].size * 1.95);
  assert(step >= gur[0].size * 1.9, 'Gurmukhi line height at least 1.9');
  assert(svg.includes('Ang 693') && svg.includes('Anand Sahib') && svg.includes(CREDIT.en), 'Ang, bani and the BaniDB credit are on every card');
  assert(svg.includes(t.bg) && svg.includes(t.ink));
  if (who.photo) {
    const im = svg.match(/<image [^>]*y="(\d+)" width="(\d+)" height="(\d+)"/);
    assert(im && +im[1] + +im[3] < Math.min(...gur.map((x) => x.y - x.size)), 'the photo sits wholly above the Gurbani, never under it');
    assert(svg.includes('Gur Singh'));
  } else assert(!svg.includes('<image') && !svg.includes('Gur Singh'));
}
// Escaping: a name or a label cannot break out of the picture.
const bad = cardSvg(content({ label: '<b>&"x' }), 'paper', 'centre', { name: '<script>x</script>', photo: 'javascript:1' });
assert(!bad.includes('<script>') && !bad.includes('<b>') && bad.includes('&lt;script&gt;') && !bad.includes('javascript:'));
// A long line is made smaller, not cut; the meaning is dropped before the Gurmukhi is made smaller.
const small = rows(cardSvg(content({ lines: [w(14)], meaning: [] }), 'paper', 'centre', { name: '', photo: null })).filter((x) => /[਀-੿]/.test(x.text));
const big = rows(cardSvg(content({ lines: [w(2)], meaning: [] }), 'paper', 'centre', { name: '', photo: null })).filter((x) => /[਀-੿]/.test(x.text));
assert(small[0].size < big[0].size && big[0].size >= 90);
assert.equal(small.map((x) => x.text).join(' '), w(14));
const noMeaning = cardSvg(content(), 'paper', 'centre', { name: '', photo: null }); assert(noMeaning.includes('A meaning line'));
assert(!cardSvg(content({ meaning: [] }), 'paper', 'centre', { name: '', photo: null }).includes('A meaning line'));
// The card is the size the phone's picture maker draws (src/sharecard).
assert(rasterHtml(cardSvg(content(), 'night', 'frame', { name: 'N', photo: PNG })).includes(`c.width = ${CARD_W}; c.height = ${CARD_H}`));
assert.equal(cardFile('sukh', new Date(2026, 0, 5)), 'sangat-saathi-sukh-20260105');

// ---- saved choices ----
assert.deepEqual(cleanPrefs(null), DEFAULT_PREFS); assert.deepEqual(cleanPrefs('not json'), DEFAULT_PREFS);
assert.deepEqual(cleanPrefs(JSON.stringify({ lang: 'hi', theme: 'sage', layout: 'frame', name: ' Gur ', meaning: true })), { lang: 'hi', own: false, theme: 'sage', layout: 'frame', name: 'Gur', meaning: 'hi' }, 'a meaning switched on before it had a language of its own');
assert.equal(cleanPrefs({ meaning: 'pa' }).meaning, 'pa'); assert.equal(cleanPrefs({ meaning: 'xx' }).meaning, 'none');
assert.deepEqual(cleanPrefs({ lang: 'xx', theme: 'nope', layout: 5, name: 3, meaning: 'yes' }), DEFAULT_PREFS);
// 30 Dec 2026: a colour or a name saved while the app was in English kept this page in English after the app was turned to
// Punjabi. Only a language chosen on the page itself stays.
assert.equal(cleanPrefs({ lang: 'pa', own: true }).own, true); assert.equal(cleanPrefs({ lang: 'xx', own: true }).own, false); assert.equal(cleanPrefs({ lang: 'en', theme: 'sage' }).own, false);
// An event's name on the card is the Calendar's own, in Hindi too (it stood there in English).
await (await import('../words/words.ts')).loadWords('hi');
const gp = occasions([ev('g', 'Prakash Purab: Guru Gobind Singh Ji', '2026-12-25', 'Gurpurab', { gurmukhi: 'ਪ੍ਰਕਾਸ਼ ਪੁਰਬ' })], now)[1];
assert.equal(labelFor(gp, 'pa'), 'ਪ੍ਰਕਾਸ਼ ਪੁਰਬ'); assert.equal(labelFor(gp, 'en'), gp.title); assert(/^[^A-Za-z]+$/.test(labelFor(gp, 'hi')), labelFor(gp, 'hi'));
// How many lines there are to choose from: with one, the page offers no "Another line".
assert.equal(p.of, 2); assert.equal(pickLine([line(w(3))], 's').of, 1);
// The meaning on the card is whole or not there: a third line of it used to be the last, cut without a word.
const meant = (n) => Array(n).fill('meaning').join(' ');
for (const l of LAYOUTS) for (const photo of [null, PNG]) for (const words of [3, 12, 25, 40, 300]) for (const n of [2, 8, 14]) {
  const c = content({ lines: [w(n)], meaning: [meant(words)] }), svg = cardSvg(c, 'paper', l.id, { name: '', photo }), all = rows(svg);
  const gur = all.filter((x) => /[ਕ]/.test(x.text)), said = all.filter((x) => x.text.startsWith('meaning'));
  assert.equal(gur.map((x) => x.text).join(' '), w(n)); assert(gur.every((x) => x.size >= 56));
  assert.equal(said.map((x) => x.text).join(' '), meaningFits(c, l.id, !!photo) ? meant(words) : '', `${l.id} ${words} words`);
  if (said.length) assert(said[0].y - said[0].size > gur[gur.length - 1].y && said[said.length - 1].y <= heightOf(svg) - 290, 'under the line, above the rule at the foot');
}
assert(meaningFits(content({ lines: [w(8)], meaning: [meant(25)] }), 'centre', false), 'an ordinary meaning of four lines stands on the card');
assert(!meaningFits(content({ meaning: [meant(300)] }), 'centre', false)); assert(meaningFits(content({ meaning: [] }), 'centre', true));
// Every text on the card names an app font that has its letters (src/sharecard/logic.ts cardFont).
for (const c of [content({}), content({ label: 'आज', source: 'आज का हुकमनामा', angWord: 'अंग', meaning: ['अर्थ'] })]) {
  for (const [, font, text] of cardSvg(c, 'paper', 'centre', { name: 'आशा', photo: null }).matchAll(/font-family="([^",]+)[^>]*>([^<]*)</g)) {
    assert.match(font, /[\u0904-\u0939]/.test(text) ? /^Mukta_400Regular$/ : /^(TiroGurmukhi|MuktaMahee)_/, text);
  }
}
// The frame's line runs through no word (it went through the app's name), and a long day's or person's name stays on the card.
for (const l of LAYOUTS) for (const label of ['Sukh', 'Shaheedi: Chhote Sahibzade and Mata Gujri Ji']) for (const name of ['Gur', 'W'.repeat(40)]) {
  const svg = cardSvg(content({ label }), 'paper', l.id, { name, photo: null }), box = /<rect x="44" y="(\d+)" width="\d+" height="(\d+)"/.exec(svg), all = rows(svg);
  const end = box ? +box[1] + +box[2] : CARD_H; assert(all.every((r) => r.y + r.size * 0.3 < end), `${l.id}: every word above the frame's line`);
  const foot = all.slice(-4); for (let i = 1; i < foot.length; i++) assert(foot[i].y - foot[i - 1].y >= foot[i].size + 6, 'lines at the foot stand apart');
  const top = all.find((r) => r.text === label), who = all.find((r) => r.text === name), room = l.id === 'side' ? 834 : 888;
  assert(label.length * top.size * 0.46 <= room, 'the label'); assert(name.length * who.size * 0.62 <= room, 'the name');
}
// One to four lines: each whole and in its order, starting a row of its own, never past the edges, on the tall card when needed.
const { widthOf } = await import('../sharecard/measure.ts');
for (const l of LAYOUTS) for (const photo of [null, PNG]) for (let n = 1; n <= 4; n++) for (const len of [2, 6, 12, 18]) for (const m of [[], Array(n).fill(meant(20))]) {
  const lines = Array.from({ length: n }, (_, i) => `${'ਕਖਗਘਙ'[i]}ਾ ${w(len)}`), c = content({ lines, meaning: m });
  const svg = cardSvg(c, 'night', l.id, { name: 'Gur', photo });
  if (!fits(lines, l.id, !!photo)) { assert.equal(svg, '', 'no picture, never a part of a line'); assert(n >= 3 && len >= 12, `${n} lines of ${len} words must fit`); continue; }
  const H = heightOf(svg), gur = rows(svg).filter((x) => /[ਕ]/.test(x.text)), a = l.id === 'side' ? 834 : 888;
  assert(H === CARD_H || H === TALL_H); assert.equal(gur.map((x) => x.text).join(' '), lines.join(' '));
  assert(lines.every((x) => gur.some((r) => x.startsWith(r.text))), 'every line starts a row');
  assert(gur.every((r) => r.size >= (H === CARD_H ? 56 : 44) && widthOf(r.text, r.size, 'gurbani') <= a), 'large, and inside the card');
  for (let i = 1; i < gur.length; i++) assert(gur[i].y - gur[i - 1].y >= gur[i].size * 1.9);
  assert(gur[0].y - gur[0].size >= (photo ? 490 : 215) && gur[gur.length - 1].y < H - 290);
}
// A line held in a reader comes with the meaning the person chose there (job O, 31 Dec 2026): from the reader, through the store, to the card.
{
  const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
  assert.match(read('../Reader.tsx'), /card\.giveLines\(verses, i, from, heading, \(ownMeanings\?\.choice \?\? reading\.choice\)\.chosen \? reading\.order\.find\(\(k\) => mp\[k\]\) : undefined\)/);
  assert.match(read('./handoff.ts'), /\['pa', 'hi', 'en'\]\.includes\(r\.meaning\)/);
  assert.match(read('./source.ts'), /meaning: h\.meaning/);
  assert.match(read('../../app/status-cards.tsx'), /const meaning = \(!picked && loaded\?\.meaning\) \|\| prefs\.meaning;\n\s*const said = meaningsOf\(lines, meaning\);/);
  // Another meaning chosen on the card stays after a reload (3 Jan 2027): the one the line came with is let go.
  assert.match(read('../../app/status-cards.tsx'), /onChange=\{\(m\) => \{ setPicked\(true\); forgetMeaning\(\); setPrefs\(/);
  assert.match(read('./handoff.ts'), /const \{ meaning: _, \.\.\.rest \} = last;\n\s*last = rest;\n\s*AsyncStorage\.setItem\(KEY, JSON\.stringify\(last\)\)/);
}
console.log('statuscards ok');
