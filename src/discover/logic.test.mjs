// Facts about the Gurus, pictures, common questions and the journeys (src/discover/logic.ts), read from the starter lists.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as D from './logic.ts';
import { PLAIN_TEXT } from '../chrome/plain/index.ts';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const seed = (n) => JSON.parse(read(`../data/seed/${n}.json`));
let n = 0;
const test = (name, fn) => { const p = fn(); n++; console.log('ok  :', name); return p; };
const full = (t) => t.en && t.pa && t.hi && /[\u0A00-\u0A7F]/.test(t.pa) && /[\u0900-\u097F]/.test(t.hi) && !/[\u0900-\u0963\u0966-\u097F]/.test(t.pa) && !/[\u0A00-\u0A7F]/.test(t.hi);

test('every starter row waits for the owner, names where to check it, and is written in three languages', () => {
  for (const l of ['guru_facts', 'questions', 'journeys', 'pictures']) for (const r of seed(l)) {
    assert.equal(r.review, 'needs review', r.id);
    if (l !== 'pictures') assert.match(r.sources, /^To be checked in: /, r.id);
    assert.doesNotMatch(JSON.stringify(r), /[\u2013\u2014]/, `${r.id}: no long dash`);
  }
  for (const q of D.toQuestions(seed('questions'))) assert.ok(full(q.question) && full(q.answer), q.id);
  for (const s of D.toStops(seed('journeys'))) assert.ok(full(s.place) && full(s.story), s.id);
  for (const p of D.toPictures(seed('pictures'))) assert.ok(full(p.title), p.id);
});

test('the prominent shrines are all there, each with its picture and its Guru', async () => {
  const { gurusOf, toGurus } = await import('../gurus/logic.ts');
  const places = seed('historic_gurdwaras'), pics = D.toPictures(seed('pictures')), gurus = toGurus(seed('gurus'));
  for (const id of ['harmandir', 'akal-takht', 'kesgarh', 'damdama', 'patna', 'hazur-sahib', 'panja-sahib', 'nankana-sahib', 'dera-sahib', 'ber-sahib', 'kartarpur', 'dera-baba-nanak', 'hemkund', 'sis-ganj']) {
    const g = places.find((x) => x.id === `hg-${id}`);
    assert.ok(g, id);
    assert.ok(D.pictureOfPlace(pics, g.id), `${id}: a picture`);
    assert.ok(gurusOf(g, gurus).length, `${id}: a Guru`);
  }
  for (const p of pics) if (p.gurdwara) assert.ok(places.some((x) => x.id === p.gurdwara), `${p.id}: ${p.gurdwara}`);
  assert.equal(new Set(pics.map((p) => p.gurdwara).filter(Boolean)).size, pics.filter((p) => p.gurdwara).length, 'one picture each');
});

test('the note to the owner is not shown as a source', () => {
  for (const q of D.toQuestions(seed('questions'))) assert.deepEqual(q.sources, []);
  assert.deepEqual(D.toQuestions([{ id: 'a', question: 'Q', answer: 'A', sources: 'To be checked in: X\nA book: page 3' }])[0].sources, ['A book: page 3']);
});

test('facts: ten Gurus, each with parents, towns and joti jot; an empty one is left out', () => {
  for (let i = 1; i <= 10; i++) {
    const { facts } = D.factsOf(seed('guru_facts'), `g${i}`);
    for (const k of ['father', 'mother', 'towns', 'jotiJot']) assert.ok(facts.some((f) => f.key === k), `g${i} ${k}`);
    for (const f of facts) { assert.ok(full(f.text), `g${i} ${f.key}`); assert.ok(PLAIN_TEXT[f.label], f.label); }
  }
  assert.ok(!D.factsOf(seed('guru_facts'), 'g8').facts.some((f) => f.key === 'wife' || f.key === 'children'));
  assert.deepEqual(D.factsOf(null, 'g1'), { facts: [], sources: [] });
  // The years agree with the Guru's own row.
  const years = Object.fromEntries(seed('gurus').map((g) => [g.id, g.years.match(/\d{4}/g)[1]]));
  for (const r of seed('guru_facts')) assert.ok(r.jotiJot.includes(years[r.guru]), `${r.guru}: ${r.jotiJot}`);
});

test('pictures: none without its maker and licence; the part of a sheet has its own shape', () => {
  const list = D.toPictures(seed('pictures'));
  for (let i = 1; i <= 10; i++) assert.equal(D.pictureOfGuru(list, `g${i}`)?.guru, `g${i}`);
  assert.equal(D.toPictures([{ id: 'x', title: 'T', maker: 'M' }]).length, 0);
  for (const p of list) if (p.crop) assert.ok(p.crop.ratio > 0.4 && p.crop.ratio < (p.kind === 'Topic' ? 1.8 : 1.1), `${p.id} ${p.crop.ratio}`);
  assert.equal(D.cropOf('', '10x10'), null); assert.equal(D.cropOf('0,0,2,1', '10x10'), null); assert.equal(D.cropOf('0,0,1,1', ''), null);
  assert.deepEqual(D.cropOf('0.5,0,0.5,1', '200x100'), { x: 0.5, y: 0, w: 0.5, h: 1, ratio: 1 });
  assert.equal(D.pictureSrc('https://a.b', 'x y'), 'https://a.b/api/pictures/x%20y');
});

test('questions: under their topics, found in any language', () => {
  const all = D.toQuestions(seed('questions'));
  assert.ok(all.length >= 20);
  assert.equal(D.byTopic(all).reduce((k, g) => k + g.items.length, 0), all.length);
  for (const g of D.byTopic(all)) assert.ok(PLAIN_TEXT[g.topic], g.topic);
  assert.ok(D.filterQuestions(all, 'langar').length); assert.ok(D.filterQuestions(all, 'ਲੰਗਰ').length); assert.ok(D.filterQuestions(all, 'लंगर').length);
  assert.equal(D.filterQuestions(all, 'zzzz').length, 0);
});

test('journeys: in order, in their parts, every stop with a place on the map', () => {
  const stops = D.toStops(seed('journeys'));
  assert.deepEqual(stops.map((s) => s.n), stops.map((_, i) => i + 1));
  for (const s of stops) assert.ok(s.lat !== null && s.lon !== null && s.lat > 0 && s.lat < 40 && s.lon > 35 && s.lon < 95, s.place.en);
  assert.deepEqual(D.byPart(stops).map((p) => p.part), ['Start', 'East', 'South', 'North', 'West', 'Home']);
  for (const p of D.byPart(stops)) assert.ok(PLAIN_TEXT[p.title], p.title);
});

test('the pages stay behind their switches, and a Guru page draws only an approved picture', () => {
  for (const p of ['questions', 'journeys', 'pictures']) assert.match(read(`../../app/${p}.tsx`), new RegExp(`<ReviewGate flag=\\{FLAG\\.${p}\\}`));
  assert.match(read('../../app/guru/[id].tsx'), /factsOn \? factsOf\(/);
  assert.match(read('../gurus/GuruPortrait.tsx'), /on\(FLAG\.pictures\) \? pictureOfGuru/);
  assert.match(read('../simran/Sound.tsx'), /if \(!on\('radio'\) \|\| !item\) return null;/);
});
await test('a story is heard only from a person\'s recording, with the reader named', async () => {
  const { recordingOf } = await import('../sakhis/logic.ts');
  const extra = { audioPa: 'https://a.b/s1.mp3', audioBy: 'A reader' };
  assert.deepEqual(recordingOf({ extra }, 'pa'), { url: 'https://a.b/s1.mp3', by: 'A reader' });
  assert.equal(recordingOf({ extra }, 'hi'), null); assert.equal(recordingOf({ extra: { audioPa: extra.audioPa } }, 'pa'), null);
  assert.equal(recordingOf({ extra: { ...extra, audioPa: 'http://a.b/s.mp3' } }, 'pa'), null); assert.equal(recordingOf({}, 'en'), null);
  assert.doesNotMatch(read('../sakhis/Recording.tsx'), /expo-speech|speechSynthesis/);
});
console.log(`${n} discover tests passed`);
