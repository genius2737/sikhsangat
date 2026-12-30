// Know Sikhi (src/topics/logic.ts), read from the starter lists: the pages keep to their limits, and every link in our own texts leads to
// something that is there and approved.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as T from './logic.ts';
import { toPictures } from '../discover/logic.ts';
import { paragraphs, toHistoric } from '../review/logic.ts';
import { chromeText } from '../chrome/strings.ts';
import { PLAIN_TEXT } from '../chrome/plain/index.ts';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const seed = (n) => JSON.parse(read(`../data/seed/${n}.json`));
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const word = (l, en) => chromeText(l, en); // the app's own names, as the pages have them
const LANGS = ['en', 'pa', 'hi'], SFX = { en: '', pa: 'Pa', hi: 'Hi' };
const lists = { topics: seed('topics'), gurus: seed('gurus'), historic_gurdwaras: seed('historic_gurdwaras'), personalities: seed('personalities'), sikh_terms: seed('sikh_terms'), pictures: toPictures(seed('pictures')) };
const all = T.glossary(lists, word), topics = T.toTopics(lists.topics);
const words = (s) => s.split(/\s+/).filter(Boolean).length;

test('every topic is short, in three languages, waits for the owner and names its sources', () => {
  assert.equal(topics.length, lists.topics.length);
  for (const r of lists.topics) { assert.equal(r.review, 'needs review', r.id); assert.ok(r.sources, r.id); assert.doesNotMatch(JSON.stringify(r), /[\u2013\u2014]/, `${r.id}: no long dash`); }
  for (const t of topics) {
    assert.ok(T.KINDS.includes(t.kind) && (!t.picture || lists.pictures.some((p) => p.id === t.picture)), `${t.id}: its kind, and a picture that is there (or none yet)`);
    for (const l of LANGS) {
      const parts = T.partsOf(t.parts[l]);
      assert.ok(t.name[l] && t.one[l] && t.one[l].length <= 130, `${t.id} ${l}: one line`);
      assert.ok(T.pairs(t.glance[l]).length >= 2 && T.pairs(t.glance[l]).length <= 5, `${t.id} ${l}: at a glance`);
      assert.ok(parts.length >= 2 && parts.length <= 6, `${t.id} ${l}: ${parts.length} parts`);
      for (const p of parts) assert.ok(p.title && words(p.title) <= 8 && words(p.text) <= 50 && paragraphs(p.text).length === 1, `${t.id} ${l}: "${p.title}" has ${words(p.text)} words`);
      assert.equal(parts.length, T.partsOf(t.parts.en).length, `${t.id} ${l}: the same parts`);
      assert.deepEqual(T.pairs(t.timeline[l]).map((x) => x[0]), T.pairs(t.timeline.en).map((x) => x[0]), `${t.id} ${l}: the same years`);
      if (l !== 'en') assert.ok((l === 'pa' ? /[\u0900-\u0963\u0966-\u097F]/ : /[\u0A00-\u0A7F]/).test(t.parts[l]) === false, `${t.id} ${l}: one kind of letters`);
    }
  }
});

test('a link leads to a page that is there, with a thing on it; nothing is linked that is not in the lists', () => {
  const page = { '/topic/[id]': 'topic/[id]', '/guru/[id]': 'guru/[id]', '/historic-gurdwaras': 'historic-gurdwaras', '/personalities': 'personalities', '/terms': 'terms' };
  for (const e of all) {
    assert.ok(existsSync(new URL(`../../app/${page[e.href.pathname]}.tsx`, import.meta.url)), e.key);
    const v = Object.values(e.href.params)[0], rows = { topic: 'topics', guru: 'gurus', place: 'historic_gurdwaras', person: 'personalities', term: 'sikh_terms' }[e.key.split(':')[0]];
    assert.ok(lists[rows].some((r) => [r.id, r.name, r.term].includes(v)), `${e.key} opens something that is there`);
    for (const l of LANGS) assert.ok(e.name[l] && e.line[l], `${e.key} ${l}: a name and a line for its card`);
    assert.ok(!e.picture || lists.pictures.some((p) => p.id === e.picture), e.key);
  }
  for (const t of topics) assert.equal(T.relatedOf(t, all).length, t.related.length, `${t.id}: what it leads to is there (${t.related.join(', ')})`);
  assert.equal(new Set(all.map((e) => e.key)).size, all.length);
  // Not approved, not a link: the server sends only approved rows, and a list whose switch is off is left out.
  assert.deepEqual(T.linked('Seva in the langar', 'en', T.glossary({})), [{ text: 'Seva in the langar' }]);
});

test('every text keeps every letter; a name is a link once, three at most in a paragraph, never the page itself', () => {
  const texts = [...topics.flatMap((t) => LANGS.flatMap((l) => [...T.partsOf(t.parts[l]).map((p) => p.text), ...T.pairs(t.timeline[l]).map((x) => x[1])].map((x) => [`topic:${t.id}`, l, x]))),
    ...toHistoric(lists.historic_gurdwaras).flatMap((g) => LANGS.map((l) => [`place:${g.id}`, l, l === 'en' ? g.history : l === 'pa' ? g.historyPa : g.historyHi]))];
  const counts = { en: 0, pa: 0, hi: 0 };
  for (const [self, l, text] of texts) {
    const used = new Set();
    for (const p of paragraphs(text)) {
      const got = T.linked(p, l, all, used, self), links = got.filter((x) => x.entry);
      assert.equal(got.map((x) => x.text).join(''), p);
      assert.ok(links.length <= 3 && links.every((x) => x.entry.key !== self), self);
      counts[l] += links.length;
    }
  }
  assert.ok(counts.en > 40 && counts.pa > 30 && counts.hi > 30, JSON.stringify(counts));
});

test('whole names only: the longest one, in any case, with a mark after it', () => {
  const of = (s, l = 'en') => T.linked(s, l, all).filter((x) => x.entry).map((x) => [x.text, x.entry.key]);
  assert.deepEqual(of('He served langar, with Guru Arjan Dev Ji’s sangat.'), [['langar', 'term:Langar'], ['Guru Arjan Dev Ji', 'guru:g5'], ['sangat', 'term:Sangat']]);
  assert.deepEqual(of('Sri Akal Takht Sahib and Akal Takht'), [['Sri Akal Takht Sahib', 'topic:akal-takht']]);
  assert.deepEqual(of('He said: “Do seva in the langar.” Then the sangat ate.'), [['sangat', 'term:Sangat']], 'somebody’s own words are left alone');
  assert.deepEqual(of('ਸੇਵਾ ਕਰਤ ਹੋਇ ਨਿਹਕਾਮੀ ॥', 'pa'), [], 'and so is Gurbani');
  assert.deepEqual(of('Simranjit went to Sevagram'), []);
  assert.deepEqual(of('ਲੰਗਰ ਵਿੱਚ ਸੇਵਾ।', 'pa'), [['ਲੰਗਰ', 'term:Langar'], ['ਸੇਵਾ', 'topic:seva']]);
  assert.deepEqual(of('हरिमंदिर साहिब में सेवा।', 'hi').map((x) => x[1]), ['place:hg-harmandir', 'topic:seva']);
});

test('a Guru is a link in every spelling our texts have for him, in the three languages', () => {
  const to = (s, l) => T.linked(s, l, all).filter((x) => x.entry).map((x) => x.entry.key);
  assert.deepEqual(to('ਗੁਰੂ ਹਰਗੋਬਿੰਦ ਸਾਹਿਬ ਜੀ ਅਤੇ ਗੁਰੂ ਅਮਰਦਾਸ ਜੀ', 'pa'), ['guru:g6', 'guru:g3']);
  assert.deepEqual(to('ਗੁਰੂ ਹਰਿਗੋਬਿੰਦ ਸਾਹਿਬ ਜੀ', 'pa'), ['guru:g6']);
  assert.deepEqual(to('गुरु अमरदास जी और गुरु हरि राय साहिब जी', 'hi'), ['guru:g3', 'guru:g7']);
  assert.equal(T.nameIn(all.find((e) => e.key === 'guru:g6'), 'pa'), 'ਗੁਰੂ ਹਰਿਗੋਬਿੰਦ ਸਾਹਿਬ ਜੀ', 'the card has the name of his page');
  for (const l of LANGS) for (const g of lists.gurus) {
    const own = l === 'en' ? g.name : word(l, g.name), texts = [...topics.filter((t) => t.related.includes(`guru:${g.id}`)).flatMap((t) => T.partsOf(t.parts[l]).map((p) => p.text))];
    for (const text of texts.filter((x) => x.includes(own) && !x.includes('\u201C'))) assert.ok(T.linked(text, l, all, new Set(), '', 99).some((x) => x.entry?.key === `guru:${g.id}`), `${l} ${own}`);
  }
});

test('a word that means something else where it stands is no link', () => {
  const to = (s, l) => T.linked(s, l, all).filter((x) => x.entry).map((x) => x.entry.key);
  assert.deepEqual(to('ਸਿੱਖ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਉੱਠਦਾ ਹੈ', 'pa'), [], 'the hour before dawn');
  assert.deepEqual(to('सिख अमृत वेले उठता है', 'hi'), []);
  assert.deepEqual(to('ਗੁਰੂ ਜੀ ਨੇ ਉਨ੍ਹਾਂ ਨੂੰ ਅੰਮ੍ਰਿਤ ਛਕਾਇਆ', 'pa'), ['term:Amrit']);
  assert.deepEqual(to('ਵਜ਼ੀਰ ਖ਼ਾਨ ਦੇ ਹੁਕਮ ਨਾਲ', 'pa'), [], 'the order of a governor');
  assert.deepEqual(to('ਜਾਣਾ ਪ੍ਰਭੂ ਦੇ ਹੁਕਮ ਵਿੱਚ ਹੈ', 'pa'), ['term:Hukam']);
});

test('the pages stay behind their switch, Gurbani is never linked, and their words are written in three languages', () => {
  for (const f of ['topics', 'topic/[id]']) assert.match(read(`../../app/${f}.tsx`), /<ReviewGate flag=\{FLAG\.topics\}/, f);
  assert.match(read('./hooks.ts'), /if \(!topics\) return NONE;/);
  for (const f of ['../Reader.tsx', '../reading/AidLines.tsx']) assert.doesNotMatch(read(f), /topics\/Linked/, f);
  for (const k of [...T.KINDS, 'At a glance', 'Through the years', 'Goes with this', 'Open the full page']) assert.ok(PLAIN_TEXT[k] || read('../chrome/pageStrings.ts').includes(`'${k}': {`), k);
});

test('a page is shared whole: its name, its line, every part, and where it came from, in the language on show', () => {
  for (const x of topics) for (const l of ['en', 'pa', 'hi']) {
    const words = T.shareTopic(x, l, 'FROM');
    assert.ok(words.startsWith(x.name[l]) && words.endsWith('FROM'), x.id);
    for (const p of T.partsOf(x.parts[l])) assert.ok(words.includes(`${p.title}\n${p.text}`), `${x.id} ${l}`);
    assert.doesNotMatch(words, /undefined|\n\n\n/, x.id);
  }
});
test('no line of a topic page is cut at large text', () => {
  for (const f of ['topics', 'topic/[id]']) assert.doesNotMatch(read(`../../app/${f}.tsx`), /numberOfLines=\{\d/, f);
});
console.log(`${n} topic tests passed`);
