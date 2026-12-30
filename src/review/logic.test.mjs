// node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/review/logic.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { aboutIn, aboutParts, inLang, filterHistoric, filterPersonalities, filterTerms, LANGS, MONTHS_GURMUKHI, pauriOfMonth, pauriRange, sakhiIn, sakhiLangs, termMeaning, toHistoric, toPersonalities, toTerms } from './logic.ts';
import { buildDays, MONTHS_GURMUKHI as CAL_MONTHS } from '../calendar/astro.ts';
import { chromeText } from '../chrome/strings.ts';

const require = createRequire(import.meta.url);
const seed = (n) => require(`../data/seed/${n}.json`);
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('Sakhis: all ten Gurus and the three named Sikhs have a story; every story has Punjabi and Hindi', () => {
  const rows = seed('sakhis');
  const people = new Set(rows.map((r) => r.guru));
  for (const g of ['Guru Nanak Dev Ji', 'Guru Angad Dev Ji', 'Guru Amar Das Ji', 'Guru Ram Das Ji', 'Guru Arjan Dev Ji', 'Guru Hargobind Sahib Ji', 'Guru Har Rai Sahib Ji', 'Guru Har Krishan Sahib Ji', 'Guru Tegh Bahadur Sahib Ji', 'Guru Gobind Singh Ji', 'Bhai Mani Singh Ji', 'Baba Deep Singh Ji', 'Baba Banda Singh Bahadur']) assert.ok(people.has(g), g);
  for (const r of rows) for (const k of ['titlePa', 'bodyPa', 'titleHi', 'bodyHi']) assert.ok(r[k], `${r.id} ${k}`);
  for (const r of rows.filter((x) => x.review === 'needs review')) assert.ok(r.sources, `${r.id} records its sources`);
  assert.deepEqual(sakhiLangs(rows), ['en', 'pa', 'hi']);
  assert.ok(rows.every((r) => /[਀-੿]/.test(r.bodyPa) && /[ऀ-ॿ]/.test(r.bodyHi)), 'Punjabi in Gurmukhi, Hindi in Devanagari');
});
test('a sakhi in another language falls back to English for a field with no translation', () => {
  const r = { title: 'T', body: 'B', summary: 'S', lesson: 'L', titlePa: 'ਟ', bodyPa: 'ਬ' };
  assert.deepEqual(sakhiIn(r, 'pa'), { title: 'ਟ', summary: 'S', body: 'ਬ', lesson: 'L', translated: true });
  assert.equal(sakhiIn(r, 'hi').title, 'T');
  assert.equal(sakhiIn(r, 'hi').translated, false);
});
test('Historical Gurdwaras: India and Pakistan, each with place, history, map point and sources; search', () => {
  const list = toHistoric(seed('historic_gurdwaras'));
  assert.equal(list.length, seed('historic_gurdwaras').length);
  assert.ok(list.some((g) => g.country === 'India') && list.some((g) => g.country === 'Pakistan'));
  assert.ok(list.every((g) => g.place && g.history && g.sources.length && g.lat !== null && g.lon !== null));
  assert.deepEqual(filterHistoric(list, 'nankana').map((g) => g.id), ['hg-nankana-sahib']);
  assert.ok(filterHistoric(list, '', 'Pakistan').every((g) => g.country === 'Pakistan'));
  assert.ok(filterHistoric(list, 'ਸੀਸ ਗੰਜ').length === 1, 'Gurmukhi search');
  assert.equal(toHistoric([{ id: 'x', name: 'X', history: 'h', lat: '200' }])[0].lat, null, 'a bad latitude gives no map');
});
test('Personalities: our own short pages with sources; search and kinds', () => {
  const list = toPersonalities(seed('personalities'));
  assert.ok(list.length >= 10 && list.every((p) => p.summary && p.body && p.sources.length));
  assert.ok(filterPersonalities(list, 'taru').length === 1);
  assert.ok(filterPersonalities(list, '', 'Martyr').every((p) => p.kind === 'Martyr'));
});
test('Sikh terms: three languages, found from any script', () => {
  const list = toTerms(seed('sikh_terms'));
  assert.ok(list.length >= 40 && list.every((t) => t.gurmukhi && t.en && t.pa && t.hi && t.hindi));
  for (const q of ['langar', 'ਲੰਗਰ', 'लंगर', 'free kitchen']) assert.ok(filterTerms(list, q).some((t) => t.term === 'Langar'), q);
  const l = list.find((t) => t.term === 'Langar');
  assert.equal(termMeaning(l, 'pa'), l.pa);
  assert.equal(termMeaning({ ...l, hi: '' }, 'hi'), l.en, 'no Hindi: English');
});
test('the thing asked for by name stands first, whatever else mentions it', () => {
  const terms = toTerms(seed('sikh_terms')), people = toPersonalities(seed('personalities'));
  assert.ok(filterTerms(terms, 'Ang').length > 1, '"ang" is in langar, sangat and pangat too');
  for (const t of terms) for (const q of [t.term, t.gurmukhi, t.hindi]) assert.equal(filterTerms(terms, q)[0].gurmukhi, t.gurmukhi, q);
  for (const p of people) assert.equal(filterPersonalities(people, p.name)[0].id, p.id, p.name);
  assert.deepEqual(filterTerms(terms, ''), terms, 'nothing typed: the list in its own order');
  assert.match(read('../../app/terms.tsx'), /useState<string \| null>\(\(\) => all\.find\(\(x\) => termNamed\(x, q\)\)/, 'and it stands open');
  assert.match(read('../../app/personalities.tsx'), /personNamed\(p, asked\)\); if \(him\) setOpen\(him\.id\)/);
});
test('Sikh terms: every word the app itself uses is explained, marked for review', () => {
  const list = toTerms(seed('sikh_terms'));
  const USED = ['Pothi', 'Larivaar', 'Vyakhya', 'Ang', 'Mala', 'Gutka', 'Sangrand', 'Puranmashi', 'Masya', 'Raag', 'Ragi', 'Hukamnama', 'Katha', 'Dhadi'];
  for (const w of USED) {
    const t = list.find((x) => x.term === w);
    assert.ok(t && t.gurmukhi && t.en && t.pa && t.hi && t.hindi, `${w} is in the list in three languages`);
  }
  assert.ok(seed('sikh_terms').every((r) => r.review === 'needs review'), 'every starter term waits for review');
  assert.equal(new Set(seed('sikh_terms').map((r) => r.id)).size, seed('sikh_terms').length, 'ids are unique');
});
test('Welcome tour: the Pothi card says what a Pothi is, in each language', () => {
  const texts = require('../../backend/onboarding-texts.json');
  const bodies = JSON.stringify(texts).match(/"tour_pothi_body":"[^"]*"/g) || [];
  assert.equal(bodies.length, 3);
  for (const b of bodies) assert.match(b, /Gurbani|ਗੁਰਬਾਣੀ|गुरबाणी/, b);
});
test('About Sikhism: five parts in each language, with sources', () => {
  for (const lang of LANGS.map((l) => l.key)) {
    const parts = aboutIn(seed('about_sikhism'), lang);
    assert.equal(parts.length, 5);
    assert.ok(parts.every((p) => p.heading && p.text && p.sources.length));
  }
  assert.match(aboutIn(seed('about_sikhism'), 'pa')[0].text, /[਀-੿]/);
  const all = aboutParts(seed('about_sikhism'));
  assert.deepEqual(all.map((p) => p.text.hi || p.text.en), aboutIn(seed('about_sikhism'), 'hi').map((p) => p.text), 'the page with two or three languages has the same words');
});
test('Sangrand: each month is the pauri of Barah Maha Majh that names it (BaniDB bani 27, live sample)', () => {
  const texts = require('../../scripts/samples/banis-27.json').verses.map((v) => v.verse.verse.unicode);
  // The first word of each month's pauri, as Guru Arjan Dev Ji names the month (Ang 133-136).
  const NAMED = ['ਚੇਤਿ', 'ਵੈਸਾਖਿ', 'ਜੇਠਿ', 'ਆਸਾੜੁ', 'ਸਾਵਣਿ', 'ਭਾਦੁਇ', 'ਅਸੁਨਿ', 'ਕਤਿਕਿ', 'ਮੰਘਿਰਿ', 'ਪੋਖਿ', 'ਮਾਘਿ', 'ਫਲਗੁਣਿ'];
  for (let m = 0; m < 12; m++) {
    const r = pauriRange(texts, pauriOfMonth(m));
    assert.ok(r && r[1] > r[0], `month ${m}`);
    assert.ok(texts.slice(r[0], r[1] + 1).join(' ').includes(NAMED[m]), `${MONTHS_GURMUKHI[m]}: pauri ${pauriOfMonth(m)} names it`);
  }
  assert.deepEqual(pauriRange(texts, 2), [13, 21]);
  assert.equal(pauriRange(['no numbers'], 2), null);
  assert.deepEqual([...MONTHS_GURMUKHI], [...CAL_MONTHS], 'the same month names as the calendar');
});
test('Sangrand: the calendar gives the solar month for a date (1 Dec 2026 is in Maghar)', () => {
  const [d] = buildDays({ y: 2026, m: 12, d: 1 }, { y: 2026, m: 12, d: 1 });
  assert.equal(d.solar.month, 8, 'Maghar');
  assert.ok(d.solar.day >= 14 && d.solar.day <= 18, `day ${d.solar.day} of Maghar`);
});
test('the screens: each behind its own switch, with the review note; text boxes are TextBox', () => {
  const screens = { 'about-sikhism': 'about_sikhism', terms: 'sikh_terms', personalities: 'personalities', 'historic-gurdwaras': 'historic_gurdwaras', sangrand: 'sangrand' };
  for (const [file, flag] of Object.entries(screens)) {
    const src = read(`../../app/${file}.tsx`);
    assert.match(src, new RegExp(`FLAG\\.\\w+|'${flag}'`), file);
    assert.match(src, /<ReviewGate /, `${file} uses the review gate`);
    assert.doesNotMatch(src, /\bTextInput\b/, `${file}: TextBox only`);
  }
  // The bar at the top is in the app language, whose letters it is drawn in; a page read in another language does not change it.
  assert.match(read('../../app/about-sikhism.tsx'), /title: ct\('About Sikhism'\)/);
  assert.match(read('../../app/history.tsx'), /about-sikhism[\s\S]*personalities[\s\S]*terms/);
  assert.match(read('../../app/gurdwaras.tsx'), /historic-gurdwaras/);
  assert.match(read('../../app/hukamnama.tsx'), /sangrand/);
});
test('Sikh History in three languages: Punjabi and Hindi text on every starter row, English shown when a row has none', () => {
  assert.equal(inLang('pa', 'en', 'ਪ', 'हि'), 'ਪ');
  assert.equal(inLang('hi', 'en', 'ਪ', 'हि'), 'हि');
  assert.equal(inLang('pa', 'en', '', 'हि'), 'en');
  assert.equal(inLang('en', 'en', 'ਪ', 'हि'), 'en');
  const seed = (f) => JSON.parse(read('../data/seed/' + f + '.json'));
  for (const p of toPersonalities(seed('personalities'))) assert.ok(p.summaryPa && p.summaryHi && p.bodyPa && p.bodyHi, p.id);
  for (const g of toHistoric(seed('historic_gurdwaras'))) assert.ok(g.historyPa && g.historyHi, g.id);
  assert.match(read('../../app/personalities.tsx'), /<InLangs texts=\{\{ en: p\.body, pa: p\.bodyPa, hi: p\.bodyHi \}\}>/);
  assert.match(read('../../app/historic-gurdwaras.tsx'), /<InLangs texts=\{\{ en: g\.history, pa: g\.historyPa, hi: g\.historyHi \}\}>/);
});
test('Sikh terms: with its switch off, only the message shows, with a name that is written in the three languages', () => {
  const src = read('../../app/terms.tsx'), name = src.match(/<ReviewGate flag=\{FLAG\.terms\} name="([^"]+)">/)[1];
  for (const l of ['pa', 'hi']) assert.notEqual(chromeText(l, name), name, `${l}: ${name}`);
  assert.ok(src.indexOf('Words you hear at the gurdwara') > src.indexOf('<ReviewGate '), 'the line about the words stands inside the gate');
});
test('Sikh terms: a screen reader hears the word in the language of the app, as it is written first, not the English one', () => {
  assert.match(read('../../app/terms.tsx'), /<EntryRow [^\n]*label=\{`\$\{words\[0\]\}: /);
});
test('the lines of Sikh History are written in one script each: an English line with Gurmukhi in it was drawn in the Gurmukhi letters', () => {
  for (const f of ['history', 'terms', 'topics', 'questions', 'pictures', 'personalities', 'about-sikhism', 'historic-gurdwaras', 'gurus', 'sakhis']) for (const [line] of read(`../../app/${f}.tsx`).matchAll(/(detail: |ct\()'[^'\n]*'/g)) assert.doesNotMatch(line, /[\u0900-\u097F\u0A00-\u0A7F]/, `${f}: ${line}`);
});
test('a page with nothing in it offers no search over nothing, and a story that is gone still has a name at the top', () => {
  assert.match(read('../../app/gurus.tsx'), /\{!gurus\.length \? null : cards \?/);
  const list = read('../../app/sakhis.tsx');
  assert.match(list, /\{sakhis\.length \? <Text [^\n]*storiesLine/);
  assert.match(list, /\{!sakhis\.length \? null : scoped\.on \?/);
  assert.match(read('../../app/sakhi/[id].tsx'), /if \(!s\) return \(\s*<Screen>\s*<Stack\.Screen options=\{\{ title: ct\('Sakhis'\) \}\} \/>/);
});
console.log(`\n${n} review-section tests passed`);
