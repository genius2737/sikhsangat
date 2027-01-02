// The names, places and years of our own history pages in Punjabi and Hindi (src/review/names.ts, src/chrome/ownPageNames.ts):
// every starter row is covered, and the Punjabi names are the ones the content itself has.
// Run: node src/review/names.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NAME_GROUPS } from '../chrome/ownPageNames.ts';
import { sourceIn, sourcesList } from './logic.ts';
import { chromeText } from '../chrome/strings.ts';
import { chromeText as ownText, loadWords } from '../words/words.ts';
import { peopleIn, placeIn, yearsIn } from './names.ts';

await loadWords('pa');
const seed = (name) => JSON.parse(readFileSync(new URL(`../data/seed/${name}.json`, import.meta.url), 'utf8'));
const rows = (j) => (Array.isArray(j) ? j : j.items ?? j.rows ?? Object.values(j).find(Array.isArray));
const ct = (lang) => (en, values) => ownText(lang, en, values);
const LATIN = /[A-Za-z]{2}/;
const SCRIPT = { pa: /[\u0A00-\u0A7F]/, hi: /[\u0900-\u097F]/ };

let n = 0;
for (const g of NAME_GROUPS) for (const [en, d] of Object.entries(g.text)) {
  n++;
  assert.ok(SCRIPT.pa.test(d.pa) && !SCRIPT.hi.test(d.pa.replace(/[\u0964\u0965]/g, '')), `Punjabi: ${en}`);
  assert.ok(SCRIPT.hi.test(d.hi) && !SCRIPT.pa.test(d.hi), `Hindi: ${en}`);
  assert.ok(chromeText('pa', en) === d.pa && chromeText('hi', en) === d.hi, `in the app's own table: ${en}`);
  assert.ok(!`${en}${d.pa}${d.hi}`.includes('\u2014'), `no long dash: ${en}`);
}

const gurdwaras = rows(seed('historic_gurdwaras')), people = rows(seed('personalities'));
assert.ok(gurdwaras.length > 20 && people.length > 5);
for (const r of [...gurdwaras, ...people]) {
  assert.equal(chromeText('pa', r.name), r.gurmukhi, `the Punjabi name is the content's own: ${r.name}`);
  assert.ok(!LATIN.test(chromeText('hi', r.name)), `a Hindi name: ${r.name}`);
}
for (const lang of ['pa', 'hi']) {
  const say = ct(lang);
  for (const g of gurdwaras) {
    for (const at of [g.place, g.country]) assert.ok(!LATIN.test(placeIn(say, at)), `${lang} place: ${at} -> ${placeIn(say, at)}`);
    assert.ok(!LATIN.test(peopleIn(say, g.guru)), `${lang} people: ${g.guru} -> ${peopleIn(say, g.guru)}`);
  }
  for (const p of people) if (p.years) {
    const y = yearsIn(say, p.years);
    assert.ok(!LATIN.test(y), `${lang} years: ${p.years} -> ${y}`);
    assert.deepEqual(y.match(/\d{4}/g), p.years.match(/\d{4}/g), 'no year is changed');
  }
}

// Whom a sakhi is about, a personality's kind and who made a picture: no English word left on a Punjabi or Hindi page.
for (const lang of ['pa', 'hi']) {
  for (const s of seed('sakhis')) assert.ok(!s.guru || !LATIN.test(ct(lang)(s.guru)), `${lang}: ${s.id} ${s.guru}`);
  for (const p of people) assert.ok(!LATIN.test(ct(lang)(p.kind)), `${lang}: ${p.kind}`);
  for (const p of seed('pictures')) for (const x of [p.maker, p.date]) if (/not known|^about|century/.test(x)) assert.ok(SCRIPT[lang].test(ct(lang)(x)), `${lang}: ${p.id} ${x}`);
}
// One name is written one way: as the page of that person writes it (30 December 2026: Guru Hargobind Sahib Ji was ਹਰਿਗੋਬਿੰਦ in the title and
// ਹਰਗੋਬਿੰਦ in the text under it, and the name in the text was no link).
const OTHER_WAY = /ਹਰਗੋਬਿੰਦ|ਅਮਰਦਾਸ|ਗੁਰੂ ਰਾਮਦਾਸ|ਤੇਗ਼ ਬਹਾਦਰ|ਹਰਿ ਕ੍ਰਿਸ਼ਨ|ਕਨ੍ਹੱ?ਈਆ|अमरदास|गुरु रामदास|तेग़ बहादुर|हरि कृष्ण|हरकृष्ण|हरि राय|(?<!ख)खालस|वाहिगुरु|ਆਨੰਦ ਕਾਰਜ|गुरुगद्दी|शीश गंज|पाँच प्यार|प्रशाद|ਪ੍ਰਸ਼ਾਦਿ|Panj Piare|Ik Oankar|Sawaiye|\bLavan\b|Guru (Nanak|Angad|Arjan)\b(?! Dev Ji)|Guru (Amar|Ram) Das\b(?! Ji)|Guru (Hargobind|Har Rai|Har Krishan|Tegh Bahadur)\b(?! Sahib Ji)/;
for (const l of ['gurus', 'sakhis', 'topics', 'personalities', 'sikh_terms', 'questions', 'about_sikhism', 'guru_facts', 'pictures', 'historic_gurdwaras', 'journeys']) for (const r of rows(seed(l))) for (const [k, v] of Object.entries(r)) {
  if (['sources', 'page', 'image', 'also'].includes(k)) continue;
  assert.doesNotMatch(String(v), OTHER_WAY, `${l} ${r.id} ${k}: ${String(v).match(OTHER_WAY)?.[0]}`);
}
for (const lang of ['pa', 'hi']) assert.doesNotMatch(chromeText(lang, 'Guruship'), OTHER_WAY);

// Where a story was read: the note to the owner about the book still to open never shows, and on a Punjabi or Hindi page the sentences
// about it are in that language; the name of the book or page stays as printed.
for (const l of ['sakhis', 'topics', 'personalities', 'sikh_terms', 'questions', 'guru_facts', 'historic_gurdwaras', 'journeys']) for (const r of rows(seed(l))) for (const x of sourcesList(r.sources)) {
  assert.doesNotMatch(x, /To be checked in/, `${l} ${r.id}`);
  for (const lang of ['pa', 'hi']) assert.doesNotMatch(sourceIn(x, ct(lang)), /\b(Told|Read (on|in)|tells|story|Kept|Written|checked|notes)\b/, `${lang} ${l} ${r.id}: ${sourceIn(x, ct(lang))}`);
}
assert.deepEqual(sourcesList('Told in the Janamsakhis. Read on SikhiWiki, page First Udasi (28 Dec 2026). To be checked in: a Puratan Janamsakhi'), ['Told in the Janamsakhis. Read on SikhiWiki, page First Udasi (28 Dec 2026).']);
assert.equal(sourceIn('Told in the Janamsakhis. Read on SikhiWiki, page First Udasi (28 Dec 2026).', ct('pa')), 'ਜਨਮਸਾਖੀਆਂ ਵਿੱਚ ਦੱਸੀ ਗਈ। ਇੱਥੇ ਪੜ੍ਹਿਆ: SikhiWiki, page First Udasi (28 Dec 2026).');

// English is as typed, and a name with no line stays whole.
const en = ct('en');
assert.equal(placeIn(en, 'Amritsar, Punjab'), 'Amritsar, Punjab');
assert.match(readFileSync(new URL('../search/ResultRow.tsx', import.meta.url), 'utf8'), /yearsIn\(\(en, v\) => chromeText\(lang, en, v\), x\)/, 'Search says a person\'s years in the app language, as the page does');
assert.match(readFileSync(new URL('../../app/sikhnet-play.tsx', import.meta.url), 'utf8'), /label=\{named\(name\)\.replace\(\/\(\\S\)\\\/\(\\S\)\/g/, 'a kind of music with a slash breaks at the slash');
assert.equal(yearsIn(en, 'died 1704 or 1705 (sources differ)'), 'died 1704 or 1705 (sources differ)');
assert.equal(placeIn(ct('pa'), 'Somewhere New'), 'Somewhere New');
assert.equal(peopleIn(ct('pa'), 'A Person Nobody Listed'), 'A Person Nobody Listed');
assert.equal(peopleIn(ct('hi'), 'Guru Ram Das Ji and Guru Arjan Dev Ji'), 'गुरु राम दास जी और गुरु अर्जन देव जी');
console.log(`own page names: ${n} names in Punjabi and Hindi, ${gurdwaras.length} Gurdwaras and ${people.length} people covered`);
