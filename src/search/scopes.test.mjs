// Two search modes (feat_search_scopes). Run: npm run test:search-scopes
// For every section, 20 queries made from its own rows: the section's search finds every row a plain scan of the whole
// list finds, and server lists return the same rows page by page as one pass over everything.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { BANI_NAMES, closestFirst, filterRows, findRows } from './logic.ts';
import { sureSections } from './sectionOrder.ts';
import { SCOPES, TEXT_OF, scopeOfPath, seeAll } from './scopes.ts';
import { COURSE } from '../data/course.ts';

const require = createRequire(import.meta.url);
const kirtanLib = require('../../backend/kirtanlibrary.js');
const library = require('../../backend/library.js');
const babyNames = require('../../backend/names.js');
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const seed = (n) => { const j = JSON.parse(read(`../data/seed/${n}.json`)); return Array.isArray(j) ? j : j.rows ?? j.items ?? []; };

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('ok  : ' + name); };

// 20 queries from a list's own words: a first word, two words, the start of a word, from rows spread over the list.
function queries(rows, textOf) {
  const out = [];
  for (let i = 0; out.length < 20 && i < 400; i++) {
    const row = rows[(i * 7) % rows.length];
    const w = textOf(row).split(/[^\p{L}\p{M}\p{N}]+/u).filter((x) => x.length >= 3);
    if (!w.length) continue;
    const k = i % 3;
    out.push(k === 0 ? w[0] : k === 1 ? w.slice(0, 2).join(' ') : w[w.length - 1].slice(0, 4));
  }
  return out;
}
const plainScan = (rows, q, textOf) => rows.filter((r) => q.toLowerCase().split(/\s+/).every((w) => textOf(r).toLowerCase().includes(w)));

const banis = JSON.parse(read('./banis.json')).banis;
const LISTS = {
  banis: [banis, (b) => TEXT_OF.bani({ ...b, also: BANI_NAMES[b.id] })],
  sakhis: [seed('sakhis'), TEXT_OF.sakhi],
  gurus: [seed('gurus'), TEXT_OF.guru],
  'learn lessons': [COURSE, TEXT_OF.step],
  'learn words': [seed('learn_words'), TEXT_OF.word],
  calendar: [seed('events'), TEXT_OF.event],
  gurdwaras: [seed('historic_gurdwaras'), TEXT_OF.gurdwara],
  personalities: [seed('personalities'), TEXT_OF.person],
  names: [seed('names'), TEXT_OF.name],
  radio: [seed('radio'), (r) => TEXT_OF.radio({ label: r.name ?? r.title, detail: r.kind })],
  katha: [seed('katha_links'), TEXT_OF.link],
};

for (const [name, [rows, textOf]] of Object.entries(LISTS)) {
  test(`${name}: 20 queries find what a scan of all ${rows.length} rows finds`, () => {
    assert.ok(rows.length, 'seed rows');
    const qs = queries(rows, textOf);
    assert.equal(qs.length, 20);
    for (const q of qs) {
      const found = filterRows(rows, q, textOf), plain = plainScan(rows, q, textOf);
      assert.ok(found.length, `"${q}" finds something`);
      for (const r of plain) assert.ok(found.includes(r), `"${q}" misses a row the plain scan finds: ${textOf(r).slice(0, 60)}`);
      assert.deepEqual(found, rows.filter((r) => found.includes(r)), 'list order is kept');
    }
  });
}

// ---------- the server's big lists ----------

const RAGIS = ['Bhai Harjinder Singh', 'Bhai Nirmal Singh', 'Bibi Jasbir Kaur', 'Bhai Chamanjit Singh', 'Bhai Ravinder Singh'];
const TITLES = ['Mere Satigur Pyare', 'Tu Thakur Tum Peh Ardas', 'Lakh Khushian Patshahian', 'Koi Bole Ram Ram', 'Thir Ghar Baiso', 'Mittar Pyare Nu', 'Deh Siva Bar Mohe'];
const tracks = Array.from({ length: 3200 }, (_, i) => ({
  id: `t${i}`, heading: kirtanLib.KIRTAN_HEADING, title: `${TITLES[i % TITLES.length]} ${i}`, artist: RAGIS[i % RAGIS.length], artistGurmukhi: '',
  album: `Album ${i % 40}`, url: `https://example.org/${i}.mp3`, page: '', credit: '',
}));
// Two more: one that sorts last by its ragi, and one attached to a Shabad whose first line is Gurmukhi.
tracks.push({ id: 'target', heading: kirtanLib.KIRTAN_HEADING, title: 'Zz recording', artist: 'Zz Jatha', artistGurmukhi: '', album: 'Zz', url: 'https://example.org/z.mp3', page: '', credit: '' });
tracks.push({ id: 'last', heading: kirtanLib.KIRTAN_HEADING, title: 'Zz last in the list', artist: 'Zz Jatha', artistGurmukhi: '', album: 'Zz', url: 'https://example.org/last.mp3', page: '', credit: '' });
const pothiLinks = { shabads: { 1: { source: 'G', ang: 1350, first: 'ਅਵਲਿ ਅਲਹ ਨੂਰੁ ਉਪਾਇਆ ਕੁਦਰਤਿ ਕੇ ਸਭ ਬੰਦੇ', tracks: ['target'] } } };
const entries = kirtanLib.buildEntries({ tracks, pothiLinks });
const hayOf = (e) => `${e.title} ${e.ragi} ${e.album} ${e.shabadFirst || ''} ${e.source}`;
const allPages = (q) => {
  const ids = [];
  for (let offset = 0; ; offset += 50) {
    const v = kirtanLib.view(entries, { q, scoped: true, offset, limit: 50 });
    ids.push(...v.items.map((x) => x.id));
    if (offset + 50 >= v.total) return { ids, total: v.total };
  }
};

test('kirtan: 20 queries give the same recordings page by page as one pass over all 3,202', () => {
  const qs = queries(entries, hayOf);
  assert.equal(qs.length, 20);
  for (const q of qs) {
    const { ids, total } = allPages(q);
    assert.equal(ids.length, total);
    assert.equal(new Set(ids).size, total, 'no row twice');
    for (const e of plainScan(entries, q, hayOf)) assert.ok(ids.includes(e.id), `"${q}" misses ${e.title}`);
  }
});

test('kirtan: a query finds a recording that is not on the first page', () => {
  assert.ok(!kirtanLib.view(entries, { scoped: true }).items.some((x) => x.id === 'library:last'), 'not on page 1');
  assert.deepEqual(kirtanLib.view(entries, { q: 'Zz last in the list', scoped: true }).items.map((x) => x.id), ['library:last']);
});

test('kirtan: Gurmukhi, roman and Hindi queries find the same recording', () => {
  for (const q of ['ਅਵਲਿ ਅਲਹ ਨੂਰੁ', 'aval alah noor', 'अवलि अलह नूरु', 'Aval Allah Nur']) {
    assert.deepEqual(allPages(q).ids, ['library:target'], q);
  }
  // With the switch off the server searches as before: roman does not reach a Gurmukhi line.
  assert.equal(kirtanLib.view(entries, { q: 'aval alah noor' }).total, 0);
});

test('library tracks: across scripts only when asked, paged the same', () => {
  const idx = library.buildIndex({ tracks: tracks.slice(0, 300).map((t) => ({ ...t, license: 'with permission', approved: true })) });
  const q = 'ਠਾਕੁਰ';
  assert.equal(idx.tracks({ q }).total, 0);
  const found = idx.tracks({ q, scoped: true });
  assert.equal(found.total, idx.tracks({ q: 'thakur' }).total);
  assert.ok(found.total > 0);
});

test('baby names: the server matches Gurmukhi and Hindi to roman names, and the switch off changes nothing', () => {
  const rows = seed('names');
  const one = rows.find((r) => r.gurmukhi);
  assert.ok(babyNames.queryNames(rows, { q: one.gurmukhi, scoped: true }).names.some((n) => n.id === one.id));
  assert.ok(babyNames.queryNames(rows, { q: one.name, scoped: true }).names.some((n) => n.id === one.id));
  assert.deepEqual(babyNames.queryNames(rows, { q: 'jeet' }), babyNames.queryNames(rows, { q: 'jeet', scoped: false }));
});

// ---------- the switch and the words ----------

test('the switch is off by default on the server, the app and the Feature check', () => {
  assert.match(read('../content.tsx'), /feat_search_scopes: 'off'/);
  const server = read('../../backend/server.js');
  assert.match(server, /key: 'feat_search_scopes'/);
  assert.doesNotMatch(server.match(/const MVP_ON = \[[\s\S]*?\];/)[0], /search_scopes/);
  assert.match(read('../../backend/adminpreview.js'), /flag: 'feat_search_scopes'/);
});

test('every section has English, Punjabi and Hindi names, and screens know their section', () => {
  for (const s of SCOPES) for (const l of ['en', 'pa', 'hi']) assert.ok(s.label[l], `${s.id} ${l}`);
  assert.equal(scopeOfPath('/sakhi/x'), 'sakhis');
  assert.equal(scopeOfPath('/library/album'), 'library');
  assert.equal(scopeOfPath('/'), null);
  assert.equal(seeAll(12, SCOPES.find((s) => s.id === 'kirtan').label, 'en'), 'See all 12 in Kirtan');
});

test('chip labels are plain words: no "Other", "Screens" or bare letter codes (review 14 Dec)', () => {
  for (const s of SCOPES) {
    assert.ok(!/^(other|screens?)$/i.test(s.label.en), s.label.en);
    assert.ok(s.label.en.length > 2 && !/^[A-Z]$/.test(s.label.en), s.label.en);
  }
  assert.equal(SCOPES.find((s) => s.id === 'other').label.en, 'App pages');
  // On a Gurbani search, look-alike baby names leave the Baby names section; its "See all" then shows no count.
  const sec = read('./SectionResults.tsx');
  assert.match(sec, /const once = dedupe\(s\.hits\);\s*const kept = withoutStrayNames\(once, query, gurbani\)/);
  assert.match(sec, /const trimmed = kept\.length < once\.length;/, 'a copy taken out keeps the count; only names left out hide it');
  assert.match(sec, /s\.trimmed \|\| s\.total <= shown\.length [^?]*\? `\$\{SS\.openIn\[lang\]\}/, 'and no \"See all 1\" when every row is here');
});

test('Banis with the regroup on: "See all in Banis" keeps its words and the folder has the Banis box (testsred, 23 Dec 2026)', () => {
  // /granths/banis redirects to the Banis folder when feat_granths_regroup is on (its default); the words came along
  // in ?q= and the box was gone, so the Banis section of Search led to a list that ignored them.
  assert.equal(SCOPES.find((s) => s.id === 'banis').href, '/granths/banis');
  const banis = read('../../app/granths/banis.tsx');
  assert.match(banis, /pathname: '\/granths\/folder', params: \{ id: folder \? `b:\$\{folder\}` : 'f:banis', \.\.\.\(typeof q === 'string' && q \? \{ q \} : \{\}\) \}/);
  const folder = read('../../app/granths/folder.tsx');
  assert.match(folder, /const isBanis = \(id: string\) => id === 'f:banis' \|\| id\.startsWith\('b:'\);/);
  assert.match(folder, /const scoped = useScopeQuery\('banis'\);/, 'the same words as the Banis box everywhere else (?q= fills it)');
  assert.match(folder, /<ScopedBox scope="banis"/);
  assert.match(folder, /filterRows\(banisBox \? banisUnder\(tree, id\) : all, q, textOf\)/, 'every bani under the folder, not only its sub-folder names');
});

test('no internet: Search says so once, and its Try again asks every section again (30 Dec 2026)', () => {
  // The line at the top, then "The search could not be done just now." with a button of its own under Kirtan and Library.
  const sec = read('./SectionResults.tsx');
  assert.match(sec, /s\.failed && !\(offline && scope === 'all'\)/);
  assert.match(sec, /const attempt = again \+ retried;/);
  assert.match(read('../../app/search.tsx'), /<SectionResults [^\n]*offline=\{online\.status === 'offline'\} retried=\{online\.attempt\}/);
});

test('a source picked before anything is typed asks for words, it does not say "No results" (30 Dec 2026)', () => {
  const page = read('../../app/search.tsx');
  assert.match(page, /sourceBanis\.length \? \([\s\S]{0,160}\) : <StateNote art=\{EmptySearch\} body=\{keertan \? undefined : tr\(S\.sourceHint, lang\)\}/);
  assert.match(read('../../app/view.tsx'), /ct\(url \? LINK_TEXT\.notWeb : /, 'an empty address is not "another app"');
});

test('one part chosen and nothing found there: it says so, also when the best match (shown only under All) is elsewhere (30 Dec 2026)', () => {
  // "guru" in Gurdwaras showed an empty page: The Gurus was the best match, drawn only under All.
  assert.match(read('./SectionResults.tsx'), /!sections\.length && !\(jump && scope === 'all'\) && !loading \?/);
});

test('where a recording comes from is named on the Credits page only, not under each result (owner, 29 Dec 2026)', () => {
  assert.match(read('./SectionResults.tsx'), /detail: e\.ragi,/);
  assert.doesNotMatch(read('./SectionResults.tsx'), /e\.ragi, e\.source/);
  assert.match(read('./logic.ts'), /detail: it\.speaker \|\| it\.source,/);
});

test('a lesson found in Search opens that lesson, not a list with it in (30 Dec 2026)', () => {
  assert.match(read('./SectionResults.tsx'), /target: \{ pathname: '\/learn\/step', params: \{ n: String\(COURSE\.indexOf\(s\)\) \} \}/);
  for (const t of ['say(s.title)', 'meaning(w.english)']) for (const f of ['./SectionResults.tsx', '../learn/LearnSearch.tsx']) assert.ok(read(f).includes(t), `${f}: found by its Punjabi and Hindi words too, so the counts agree`);
  assert.match(read('../learn/StepPath.tsx'), /`\/learn\/step\?n=\$\{i\}`/, 'the number Learn itself uses');
});

// "radio" listed 26 stories ("ready"), 12 names ("radiance") and more; ਜੋਗੀ in Dhadi listed "Jag..." groups first (job G, 31 Dec 2026).
test('a typing slip is guessed at only when nothing holds the words themselves', () => {
  const id = (x) => x;
  assert.deepEqual(findRows(['Radio stations', 'Ready to go'], 'radio', id), { rows: ['Radio stations'], near: false });
  assert.deepEqual(findRows(['Ready to go', 'Kirtan'], 'readio', id), { rows: ['Ready to go'], near: true });
  assert.equal(findRows(['Kirtan'], '', id).near, false);
  const hit = (title) => ({ item: { kind: 'go', names: [title] }, score: 1 });
  const sec = (sid, hits, near) => ({ scope: { id: sid }, hits: hits.map(hit), total: hits.length, near });
  const out = sureSections([sec('radio', ['Radio stations'], false), sec('names', ['Radiance'], true), sec('other', ['Radio', 'Ready'], false)], 'radio', false);
  assert.deepEqual(out.map((s) => s.total), [1, 0, 1]);
  const only = [sec('radio', [], false), sec('names', ['Radiance'], true)];
  assert.deepEqual(sureSections(only, 'radianse', false).map((s) => s.total), [0, 1], 'a real slip still finds its row');
});
test('a word in Gurmukhi letters finds the same word in English letters, not every word with its consonants', () => {
  const id = (x) => x;
  const rows = ['Jogi Andar', 'Jagat Guru', 'Jaag Pyari', 'ਜੋਗੀ ਅੰਦਰਿ'];
  assert.deepEqual(filterRows(rows, 'ਜੋਗੀ', id).sort(), ['Jogi Andar', 'ਜੋਗੀ ਅੰਦਰਿ'].sort());
  assert.deepEqual(filterRows(['Sakhi of Bhai Lehna', 'Sukh', 'Sikh history'], 'ਸਾਖੀ', id), ['Sakhi of Bhai Lehna']);
});

test('Dhadi: the name itself comes before the names that only sound like it, each part in its own order', () => {
  const id = (x) => x, rows = ['Kavishr Joga Singh Bhagowal', 'Kavishr Joga Singh Jogi', 'Viyah Joge Da', 'Jogi Andar'];
  for (const q of ['ਜੋਗੀ', 'jogi']) assert.deepEqual(closestFirst(rows, q, id), [rows[1], rows[3], rows[0], rows[2]]);
  assert.equal(closestFirst(rows, 'wahe', id), rows);
  // By the source's name and by the name shown in Punjabi or Hindi, the same text for finding and for the order.
  const page = read('../officiallinks/OfficialLinks.tsx');
  assert.match(page, /closestFirst\(filterRows\(rows, q, textOf\), q, textOf\)/);
  assert.match(page, /const textOf = [^\n]*shown === r\.title \? TEXT_OF\.link\(r\) : `\$\{shown\} \$\{TEXT_OF\.link\(r\)\}`/);
  const podcast = { title: 'Podcasts', group: '', section: 'Katha', site: 'SikhNet' }, textOf = (r) => `ਪੋਡਕਾਸਟ ${TEXT_OF.link(r)}`;
  for (const q of ['ਪੋਡਕਾਸਟ', 'podcasts']) assert.deepEqual(filterRows([podcast], q, textOf), [podcast]);
});

test('the page for a theme is not followed by banis whose code only holds its letters (थीम, 31 Dec 2026)', () => {
  const id = (x) => x, banis = ['ਥਿਤੀ ਮਹਲਾ ੫ thitim5', 'ਰੁਤੀ rutim5'];
  for (const q of ['थीम', 'ਥੀਮ']) assert.deepEqual(filterRows(banis, q, id), []);
  // Nor by a story that only says "them"; a short name still answers to its sound, and a story to the word itself.
  const story = `Two boats: the Guru told them a story. ${'He walked on and sang. '.repeat(12)}`;
  for (const q of ['थीम', 'ਥੀਮ']) assert.deepEqual(filterRows([story, 'Seva'], q, id), []);
  assert.deepEqual(filterRows([story.replace('a story', 'a sakhi'), 'Seva'], 'ਸਾਖੀ', id).length, 1);
  // Nor, when nothing holds the word, by the words of a story that are only spelled a little like it; a short name still forgives a slip.
  const kale = `The kale leaves and the kola nut. ${'He walked on and sang. '.repeat(12)}`;
  assert.deepEqual(filterRows([`The Guru told them a story. ${'He walked on and sang. '.repeat(12)}`], 'theme', id), [], 'in English letters too');
  const bhago = `Malik Bhago made a feast. ${'He walked on and sang. '.repeat(12)}`; assert.deepEqual(filterRows([bhago], 'bhagoo', id), [bhago]);
  for (const q of ['ਕਾਲੂ', 'कालू']) { assert.deepEqual(filterRows([kale], q, id), []); assert.deepEqual(filterRows([kale, 'Mehta Kalu Ji'], q, id), ['Mehta Kalu Ji']); }
  // A long line of a bani with its meanings still answers to ਨਾਮੁ where it has ਨਾਮ.
  const long = `ਨਾਮ ਜਪਤ ${'the meaning of the line goes on here. '.repeat(8)}`;
  assert.deepEqual(filterRows([long], 'ਨਾਮੁ', id), [long]);
  assert.deepEqual(filterRows(banis, 'थिती', id), [banis[0]]);
  assert.deepEqual(filterRows(banis, 'thitim5', id), [banis[0]]);
});

console.log(`${passed} search scope tests passed`);
