// Tests for Search (src/search/logic.ts, app/search.tsx). Run: npm run test:search
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as L from './logic.ts';
import { approvedSakhis } from '../review/bundle.ts'; // what the app bundles: stories waiting for review come only from the server

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const json = (rel) => JSON.parse(read(rel));
const BANIS = json('./banis.json').banis;
const seed = (f) => json(`../data/seed/${f}.json`);

let n = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

const ALL_ON = () => true;
const items = [
  ...L.destinationItems(ALL_ON, true), ...L.baniItems(BANIS), ...L.sakhiItems(approvedSakhis(seed('sakhis'))), ...L.guruItems(seed('gurus')),
  ...L.nameItems(seed('names')), ...L.eventItems(seed('events')),
  ...L.radioItems([{ title: 'SikhNet channels', rows: [{ id: 'sikhnet-simran', label: 'Simran' }, { id: 'sikhnet-classical-raag', label: 'Classical Raag' }] }]),
];
const idx = L.buildIndex(items);
const run = (q, o) => L.arrange(L.searchIndex(idx, q, o), q);
const jumpId = (q) => run(q).jump?.item.id ?? null;
const target = (q) => run(q).jump?.item.target;

// ---------- a name's Punjabi and Hindi meanings ----------
test('a name is found by its Punjabi or Hindi meaning, and the row says it in the app language', () => {
  const lions = (q) => L.searchIndex(idx, q).filter((h) => h.item.kind === 'name');
  for (const [q, lang] of [['ਬਹਾਦਰ', 'pa'], ['बहादुर', 'hi']]) {
    const hits = lions(q).filter((h) => h.item.detailOwn[lang].includes(q));
    assert.ok(hits.length > 30, `${q}: ${hits.length}`);
  }
  // English letters are not matched to those meanings by their sound (ਲੀਨ is not "lion").
  const plain = L.buildIndex(items.map(({ detailOwn, ...it }) => it));
  for (const q of ['lion', 'man', 'dil', 'sun']) assert.equal(lions(q).length, L.searchIndex(plain, q).filter((h) => h.item.kind === 'name').length, q);
});

// ---------- job 218: banis first, no stray baby names, the top row is not repeated ----------
test('a bani search lists banis first and drops look-alike baby names', () => {
  const r = run('japji');
  assert.equal(r.jump?.item.id, 'bani:2');
  assert.equal(r.groups[0].kind, 'bani');
  const names = r.groups.find((g) => g.kind === 'name')?.hits ?? [];
  assert.ok(names.every((h) => L.keyOf(h.item.title).key.startsWith(L.keyOf('japji').key)), names.map((h) => h.item.title).join());
});
test('a baby name that is what was typed stays', () => {
  const hits = L.searchIndex(idx, 'sukhmani');
  const jump = L.jumpOf(hits, 'sukhmani');
  const kept = L.withoutStrayNames(hits, 'sukhmani', L.gurbaniFound(hits, jump));
  assert.ok(hits.some((h) => h.item.kind === 'name' && /^sukhmani/i.test(h.item.title)) === kept.some((h) => h.item.kind === 'name' && /^sukhmani/i.test(h.item.title)));
});
test('the top row is not listed again under it', () => {
  const hits = L.searchIndex(idx, 'japji');
  const jump = L.jumpOf(hits, 'japji');
  assert.ok(L.belowJump(hits, jump).every((h) => h.item.id !== jump.item.id));
  assert.equal(L.belowJump(hits, null), hits);
});

// ---------- review 14 Dec: grouped, Gurbani first, one row per thing, names only on a real name match ----------
const kinds = (r) => r.groups.map((g) => g.kind);
test('"Japji": Japji Sahib once, first, and no look-alike baby name such as Jagjeet', () => {
  const r = run('Japji');
  assert.equal(r.jump?.item.id, 'bani:2');
  assert.equal(r.groups[0].kind, 'bani');
  const titles = r.groups.flatMap((g) => g.hits.filter((h) => h.item.kind === 'bani').map((h) => h.item.title));
  assert.equal(titles.filter((t) => t === 'Japji Sahib').length, 1);
  const shown = r.groups.flatMap((g) => g.hits.map((h) => h.item.title));
  assert.ok(!shown.includes('Jagjeet'), shown.join());
  assert.ok(seed('names').some((n) => n.name === 'Jagjeet'), 'the seed list has a Jagjeet to leave out');
});
test('a name that begins as typed stays on a bani query, but below every Gurbani group', () => {
  const r = run('jap');
  assert.equal(r.groups[0].kind, 'bani');
  const names = r.groups.find((g) => g.kind === 'name')?.hits ?? [];
  assert.ok(names.length > 0 && names.every((h) => L.keyOf(h.item.title).key.startsWith('jap')), names.map((h) => h.item.title).join());
  assert.ok(kinds(r).indexOf('name') > kinds(r).indexOf('bani'));
});
test('without Gurbani in the results, a baby name search works as before (sound-alike and meaning)', () => {
  const r = run('jagjeet');
  assert.equal(r.groups[0].kind, 'name');
  assert.equal(r.groups[0].hits[0].item.title, 'Jagjeet');
  assert.ok(r.groups[0].hits.length > 1, 'similar names are still offered when no bani fits');
});
// Changed on purpose by H35 (24 Dec 2026): a page, a person or a day that the words name now comes before verses.
test('Gurbani lines come after banis and after what the words name, and before the rest', () => {
  const line = { item: { id: 'line:1', kind: 'line', title: 'Anand bhaiaa meree maae', names: ['anand bhaiaa'], target: null, source: 'G' }, score: 0.5 };
  const go = { item: { id: 'go:x', kind: 'go', title: 'Anand page', names: ['anand page'], target: { pathname: '/x' } }, score: 0.9 };
  const bani = { item: { id: 'bani:10', kind: 'bani', title: 'Anand Sahib', names: ['anand sahib'], target: { pathname: '/bani/[id]', params: { id: '10' } } }, score: 0.95 };
  assert.deepEqual(kinds(L.arrange([go, line, bani], 'anand')), ['bani', 'go', 'line']);
  assert.deepEqual(kinds(L.arrange([{ ...go, score: 0.6 }, line], 'zzzz')), ['line', 'go'], 'a page the words do not name stays below');
});
test('the same thing reached two ways is one row (same id); the best copy stays', () => {
  const t = (id, title, score, target = { pathname: '/library/album', params: { album: 'A' } }, kind = 'track') => ({ item: { id, kind, title, names: [title], target }, score });
  const out = L.dedupe([t('track:1', 'Japji Sahib', 0.7), t('track:1', 'Japji Sahib', 0.9), t('track:3', 'Japji Sahib', 0.6, { pathname: '/library/album', params: { album: 'B' } })]);
  assert.deepEqual(out.map((h) => `${h.item.id}@${h.score}`), ['track:1@0.9', 'track:3@0.6']);
  // Two rows with nothing to open are kept apart by their id.
  const lines = L.dedupe([{ item: { id: 'line:1', kind: 'line', title: 'Sat naam', names: [], target: null }, score: 0.5 }, { item: { id: 'line:2', kind: 'line', title: 'Sat naam', names: [], target: null }, score: 0.5 }]);
  assert.equal(lines.length, 2);
  // arrange applies it: a bani given twice shows once.
  const twice = [...L.searchIndex(idx, 'japji'), ...L.searchIndex(idx, 'japji')];
  assert.equal(L.arrange(twice, 'japji').groups[0].hits.filter((h) => h.item.id === 'bani:2').length, 1);
});
test('one row per thing never hides a distinct result that only shares a title and a screen', () => {
  const t = (id, title, kind, target) => ({ item: { id, kind, title, names: [title], target }, score: 0.8 });
  const kept = (hits) => L.dedupe(hits).map((h) => h.item.id);
  // Two recordings of one shabad (two ragis, or two in one album) open the same Kirtan Library search or album.
  assert.equal(kept([t('kirtan:a', 'Mittar pyare noo', 'track', { pathname: '/kirtan-library', params: { q: 'Mittar pyare noo' } }), t('kirtan:b', 'Mittar pyare noo', 'track', { pathname: '/kirtan-library', params: { q: 'Mittar pyare noo' } })]).length, 2);
  assert.equal(kept([t('track:1', 'Japji Sahib', 'track', { pathname: '/library/album', params: { album: 'A' } }), t('track:2', 'Japji  sahib', 'track', { pathname: '/library/album', params: { album: 'A' } })]).length, 2);
  // Sangrand in two months, two Gurdwaras of one name, two baby names, two stations: one screen, still two results.
  assert.equal(kept([t('event:1', 'Sangrand', 'event', { pathname: '/calendar' }), t('event:2', 'Sangrand', 'event', { pathname: '/calendar' })]).length, 2);
  assert.equal(kept([t('gurdwara:1', 'Gurdwara Singh Sabha', 'go', { pathname: '/historic-gurdwaras', params: { q: 'Gurdwara Singh Sabha' } }), t('gurdwara:2', 'Gurdwara Singh Sabha', 'go', { pathname: '/historic-gurdwaras', params: { q: 'Gurdwara Singh Sabha' } })]).length, 2);
  assert.equal(kept([t('name:1', 'Harpreet', 'name', { pathname: '/names' }), t('name:2', 'Harpreet', 'name', { pathname: '/names' })]).length, 2);
  assert.deepEqual(L.radioItems([{ title: 'x', rows: [{ id: 'a', label: 'Simran', target: 'sikhnet' }, { id: 'b', label: 'Amritvela live kirtan', target: 'amritvela' }] }]).map((x) => x.target), [{ pathname: '/radio', params: { q: 'Simran' } }, { pathname: '/amritvela' }], 'a station opens itself, not the whole list');
  assert.equal(kept([t('radio:1', 'Live', 'radio', { pathname: '/radio' }), t('radio:2', 'Live', 'radio', { pathname: '/radio' })]).length, 2);
  // A Gurbani line is one row when its Gurmukhi and the Ang it opens are the same...
  const line = (id, gurmukhi, translit, ang) => ({ item: L.lineItems([{ id, gurmukhi, translit, english: '', hindi: '', source: 'G', ang, shabadId: 1 }], { pothi: false, sggs: true })[0], score: 0.8 });
  assert.equal(kept([line(1, 'ਸਤਿ ਨਾਮੁ', 'sat naam', 1), line(2, 'ਸਤਿ  ਨਾਮੁ', 'sat naam ||', 1)]).length, 1);
  // ...but not when the Gurmukhi differs (ਟ and ਤ read alike once BaniDB's capitals are small letters), or the Ang does.
  assert.equal(kept([line(3, 'ਟਕ', 'Tak', 5), line(4, 'ਤਕ', 'tak', 5)]).length, 2);
  assert.equal(kept([line(5, 'ਸਤਿ ਨਾਮੁ', 'sat naam', 1), line(6, 'ਸਤਿ ਨਾਮੁ', 'sat naam', 2)]).length, 2);
});
test('baby names on a Gurbani search: a real name match stays, for short and long text alike', () => {
  const name = (id, title, gurmukhi) => ({ item: { id: 'name:' + id, kind: 'name', title, gurmukhi, names: [title, gurmukhi].filter(Boolean), target: { pathname: '/names' } }, score: 0.6 });
  const hits = [name(1, 'Japjot', 'ਜਪਜੋਤ'), name(2, 'Jagjeet'), name(3, 'Jasleen')];
  const names = (q) => L.withoutStrayNames(hits, q, true).map((h) => h.item.title);
  assert.deepEqual(names('ja'), ['Japjot', 'Jagjeet', 'Jasleen'], 'two letters: every name that begins with them');
  assert.deepEqual(names('jap'), ['Japjot']);
  assert.deepEqual(names('japji'), []);
  assert.deepEqual(names('japji sahib'), []);
  assert.deepEqual(names('   '), [], 'nothing typed: nothing matches');
  assert.deepEqual(L.withoutStrayNames(hits, 'japji', false).length, 3, 'without Gurbani every name stays');
  // A weak Gurbani line (the server floor) does not count as Gurbani found.
  assert.equal(L.gurbaniFound([{ item: { id: 'line:1', kind: 'line', title: 'x', names: [] }, score: 0.4 }]), false);
  assert.equal(L.gurbaniFound([{ item: { id: 'line:1', kind: 'line', title: 'x', names: [] }, score: 0.8 }]), true);
});
test('no bani or Gurbani line title shows BaniDB\'s typing spelling ("aradhaas", "ana(n)dh", "baa(n)Te")', () => {
  const b = L.baniItems(BANIS);
  assert.equal(b.find((x) => x.id === 'bani:24').title, 'Ardas');
  assert.equal(b.find((x) => x.id === 'bani:10').title, 'Anand Sahib');
  for (const x of b) {
    assert.ok(!/\(n\)|[a-z][A-Z]/.test(x.title), `bani ${x.id}: ${x.title}`);
    assert.equal(x.target.params.title, x.title, 'the reader header gets the same clean name');
    assert.notEqual(x.title, BANIS.find((r) => 'bani:' + r.id === x.id).en, `bani ${x.id} is not titled with BaniDB's spelling`);
  }
  assert.equal(L.baniTitleOf({ id: 999, en: 'baa(n)Te' }), 'Baante');
  const [line] = L.lineItems(L.parseBaniDbLines({ verses: [{ verseId: 5, shabadId: 1, pageNo: 2, verse: { unicode: 'ਬਾਂਟੇ' }, source: { sourceId: 'G' }, transliteration: { english: 'har gun baa(n)Te ||', en: 'har gun baa(n)Te ||' } }] }), { pothi: false, sggs: true });
  assert.equal(line.title, 'Har gun baante');
  assert.ok(line.names.includes('har gun baa(n)Te ||'), 'the raw spelling is still searched');
  // English bani names are searchable too ("Ghoriaan" finds bani 40).
  assert.equal(run('ghoriaan').jump?.item.id, 'bani:40');
});
test('Recently opened: a bani saved under BaniDB\'s spelling is shown by its clean name; our own names stay', () => {
  const nameOf = (id) => L.baniTitleOf(BANIS.find((b) => b.id === id) ?? { id });
  const o = (id, title) => ({ key: 'bani:' + id, kind: 'bani', title, pathname: '/bani/[id]', params: { id: String(id), title }, at: 1 });
  const h = { recent: [], lang: null, opened: [o(24, 'aradhaas'), o(10, 'ana(n)dh saahib'), o(2, 'Japji Sahib'), o(40, 'ghoReeaa'), { key: 'go:home', kind: 'go', title: 'Home', pathname: '/', at: 1 }] };
  const r = L.retitleBanis(h, nameOf);
  assert.deepEqual(r.opened.map((x) => x.title), ['Ardas', 'Anand Sahib', 'Japji Sahib', 'Ghoriaan', 'Home']);
  assert.equal(r.opened[0].params.title, 'Ardas', 'the reader opens with the clean name in its header');
  const clean = { ...h, opened: [o(2, 'Japji Sahib')] };
  assert.equal(L.retitleBanis(clean, nameOf), clean, 'nothing to change: the same history');
  assert.match(read('./hooks.ts'), /retitleBanis\(parseHistory\(raw\), baniNameById/);
  assert.ok(!/BANIS\.find\(\(b\) => b\.id === id\)\?\.en/.test(read('./hooks.ts')), 'a bani opened is never named with BaniDB\'s spelling');
});
test('Recently opened: older titles in other shapes are cleaned; a Punjabi or Hindi name stays', () => {
  const nameOf = (id) => L.baniTitleOf(BANIS.find((b) => b.id === id) ?? { id });
  const spellings = (id) => { const b = BANIS.find((x) => x.id === id); return b ? [b.en, b.token] : []; };
  const o = (id, title) => ({ key: 'bani:' + id, kind: 'bani', title, pathname: '/bani/[id]', params: { id: String(id), title }, at: 1 });
  const basant = BANIS.find((b) => /basa\(n\)tu/.test(b.en));
  assert.ok(basant, 'the bani list has raag basa(n)tu');
  // An older version capitalised BaniDB's spelling ("Raag Basantu"): that is still BaniDB's spelling.
  const oldCase = basant.en.replace(/\(n\)/g, 'n').replace(/\b\w/g, (c) => c.toUpperCase());
  const h = { recent: [], lang: null, opened: [o(basant.id, oldCase), o(2, 'ਜਪੁਜੀ ਸਾਹਿਬ'), o(2, 'जपुजी साहिब'), o(10, '')] };
  const r = L.retitleBanis(h, nameOf, spellings);
  assert.deepEqual(r.opened.map((x) => x.title), [nameOf(basant.id), 'ਜਪੁਜੀ ਸਾਹਿਬ', 'जपुजी साहिब', 'Anand Sahib']);
  assert.notEqual(nameOf(basant.id), oldCase);
  // A Gurbani line saved with BaniDB's raw spelling reads as plain words; it still opens the same Ang.
  const line = { key: 'line:7', kind: 'line', title: 'har gun gaavahi baa(n)Te || 1 ||', pathname: '/sggs', params: { ang: '12' }, at: 1 };
  const l = L.retitleBanis({ recent: [], lang: null, opened: [line] }, nameOf).opened[0];
  assert.equal(l.title, 'Har gun gaavahi baante');
  assert.deepEqual([l.pathname, l.params], ['/sggs', { ang: '12' }]);
  assert.match(read('./hooks.ts'), /retitleBanis\(parseHistory\(raw\), baniNameById, baniSpellings\)/);
});
test('plain labels: the screens group is "App pages", source chips never show a bare code', () => {
  assert.equal(L.GROUP.go.en, 'App pages');
  for (const k of L.KINDS) assert.ok(!/^Screens?$/i.test(L.GROUP[k].en));
  for (const s of L.SOURCES) assert.ok(L.SOURCE_LABEL[s].en.length > 3, s);
  const screen = read('../../app/search.tsx');
  assert.ok(!/\$\{s\} · /.test(screen), 'the "Gurbani from" chips show the source name, not "G · …"');
});

// ---------- filters (job 211) ----------
test('"Gurbani from" leaves only Gurbani from that source', () => {
  const lines = L.rankFound('amritvela', L.lineItems(
    [{ id: '1', gurmukhi: 'ੳ', english: 'amritvela', translit: '', hindi: '', source: 'G', ang: 1, shabadId: 1, writer: '' },
     { id: '2', gurmukhi: 'ਅ', english: 'amritvela', translit: '', hindi: '', source: 'N', ang: 2, shabadId: 2, writer: '' }], { pothi: true, sggs: true }));
  const all = [...L.searchIndex(idx, 'amritvela'), ...lines];
  assert.ok(all.some((x) => x.item.kind === 'go'));
  assert.deepEqual(L.fromSource(all, 'N').map((x) => x.item.kind + ':' + x.item.source), ['line:N']);
  assert.deepEqual(L.fromSource(all, 'R'), []);
  assert.equal(L.fromSource(all, 'all'), all);
});
test('a second press on a chip clears it', () => {
  assert.equal(L.pickChip('all', 'N'), 'N');
  assert.equal(L.pickChip('N', 'A'), 'A');
  assert.equal(L.pickChip('N', 'N'), 'all');
  assert.equal(L.pickChip('all', 'all'), 'all');
});

// ---------- text keys ----------
test('case, accents and punctuation do not matter', () => {
  assert.equal(L.keyOf('HARMÓNIUM!').key, L.keyOf('harmonium').key);
  assert.equal(L.keyOf('Chandi-di  Vaar').key, L.keyOf('chandi di vaar').key);
});
test('roman spellings fold together (aa/a, ee/i, w/v, dh/d, doubled letters)', () => {
  assert.equal(L.keyOf('chandee dhee vaar').key, L.keyOf('chandi di var').key);
  assert.equal(L.keyOf('cha(n)ddee').key, L.keyOf('chandi').key);
  assert.equal(L.keyOf('gurdwara').key, L.keyOf('gurdvara').key);
});
test('Gurmukhi, Devanagari and roman meet on the same consonants', () => {
  const s = L.keyOf('chandi di vaar').skel;
  assert.equal(L.keyOf('ਚੰਡੀ ਦੀ ਵਾਰ').skel, s);
  assert.equal(L.keyOf('चंडी दी वार').skel, s);
  assert.equal(L.devanagariToGurmukhi('हुकमनामा'), 'ਹੁਕਮਨਾਮਾ');
});
test('edit distance counts one swap as one change and gives up past the limit', () => {
  assert.equal(L.distance('harmonium', 'harmoinum', 2), 1);
  assert.equal(L.distance('abc', 'abc'), 0);
  assert.ok(L.distance('simran', 'library', 2) > 2);
});

// ---------- direct jump ----------
const JUMPS = {
  Harmonium: 'go:harmonium', 'Dasam Granth': 'go:dasam', 'Chandi di Vaar': 'bani:13', Nitnem: 'go:nitnem', Hukamnama: 'go:hukamnama',
  Sakhis: 'go:sakhis', Gurus: 'go:gurus', Calendar: 'go:calendar', Radio: 'go:radio', Amritvela: 'go:amritvela', Names: 'go:names',
  Games: 'go:learn', Library: 'go:library', Pothi: 'go:pothi', Vyakhya: 'go:vyakhya', Simran: 'go:simran',
  'Positive affirmations': 'go:affirmations', Gurdwaras: 'go:gurdwaras', Learn: 'go:learn', 'Family tree': 'go:familytree',
  'Send feedback': 'go:feedback', Settings: 'go:settings',
};
test('every named screen is the first result and the jump', () => {
  for (const [q, id] of Object.entries(JUMPS)) {
    const r = run(q);
    assert.equal(r.jump?.item.id, id, q);
    assert.equal(r.groups[0].hits[0].item.id, id, `${q} is the first row`);
  }
});
test('the jump works in Gurmukhi and Hindi and with a small typing slip', () => {
  assert.equal(jumpId('ਚੰਡੀ ਦੀ ਵਾਰ'), 'bani:13');
  assert.equal(jumpId('चंडी दी वार'), 'bani:13');
  assert.equal(jumpId('हुकमनामा'), 'go:hukamnama');
  assert.equal(jumpId('ਹਾਰਮੋਨੀਅਮ'), 'go:harmonium');
  assert.equal(jumpId('harmoniom'), 'go:harmonium');
  assert.equal(jumpId('nitnme'), 'go:nitnem');
});
test('synonyms in English, Punjabi and Hindi', () => {
  assert.equal(jumpId('vaja'), 'go:harmonium');
  assert.equal(jumpId('mukhvak'), 'go:hukamnama');
  assert.equal(jumpId('ਗੁਟਕਾ'), 'go:nitnem');
  assert.equal(jumpId('गुरुद्वारा'), 'go:gurdwaras');
  assert.equal(jumpId('Vaar Sri Bhagauti Ji Ki'), 'bani:13');
});
test('where each jump goes', () => {
  assert.deepEqual(target('Chandi di Vaar'), { pathname: '/bani/[id]', params: { id: '13', title: 'Chandi di Vaar' } });
  assert.deepEqual(target('Dasam Granth'), { pathname: '/granths/source', params: { src: 'D' } }, 'Granths and Banis on: its Dasam Bani entry');
  assert.deepEqual(target('Harmonium'), { pathname: '/harmonium' });
  assert.deepEqual(target('Send feedback'), { pathname: '/feedback', params: { from: 'search' } });
});
test('with Granths and Banis off, Dasam Granth shows the Dasam banis on the Search screen', () => {
  const off = L.buildIndex(L.destinationItems((f) => f !== 'sources', true));
  const r = L.arrange(L.searchIndex(off, 'Dasam Granth'), 'Dasam Granth');
  assert.deepEqual(r.jump?.item.target, { source: 'D' });
  assert.ok(!L.searchIndex(off, 'bhai nand lal').some((h) => h.item.id === 'go:nandlal'), 'source entries need feat_sources');
});
test('each Granths and Banis source is a direct jump', () => {
  const want = {
    'Granths and Banis': ['go:granths', { pathname: '/granths' }],
    'Bhai Gurdas Vaaran': ['go:bhaigurdas', { pathname: '/granths/source', params: { src: 'B' } }],
    'Bhai Gurdas Singh': ['go:bhaigurdassingh', { pathname: '/granths/source', params: { src: 'S' } }],
    'Bhai Nand Lal': ['go:nandlal', { pathname: '/granths/source', params: { src: 'N' } }],
    'Amrit Keertan': ['go:amritkeertan', { pathname: '/granths/keertan' }],
    'Rehat Maryada': ['go:rehit', { pathname: '/granths/source', params: { src: 'R' } }],
    'ਭਾਈ ਨੰਦ ਲਾਲ': ['go:nandlal', { pathname: '/granths/source', params: { src: 'N' } }],
  };
  for (const [q, [id, to]] of Object.entries(want)) {
    assert.equal(jumpId(q), id, q);
    assert.deepEqual(target(q), to, q);
  }
});
test('Recently opened tells the Granths and Banis sources apart', () => {
  const look = {};
  assert.equal(L.describeRoute('/granths/source', { src: 'N' }, look)?.key, 'go:nandlal');
  assert.equal(L.describeRoute('/granths/source', { src: 'D' }, look)?.key, 'go:dasam');
  assert.deepEqual(L.describeRoute('/granths/source', { src: 'D' }, look)?.params, { src: 'D' });
  assert.equal(L.describeRoute('/granths/source', { src: 'G' }, look), null);
  assert.equal(L.describeRoute('/feedback', {}, look)?.key, 'go:feedback');
});
test('half a word, very short text or two equal screens give no jump', () => {
  assert.equal(jumpId('nanak'), null, 'nanak is not Nanakshahi (Calendar)');
  assert.equal(jumpId('ha'), null);
  assert.equal(jumpId('zzzzqqq'), null);
});
test('a page with nothing published in it is not offered; with a list it is', () => {
  const ids = (filled) => L.destinationItems(ALL_ON, true, filled).map((x) => x.id);
  const empty = ids(() => false), full = ids((l) => ['sikh_terms', 'personalities', 'about_sikhism', 'historic_gurdwaras'].includes(l));
  for (const id of ['go:terms', 'go:personalities', 'go:aboutsikhism', 'go:historicgurdwaras']) { assert.ok(!empty.includes(id), id); assert.ok(full.includes(id), id); }
  assert.equal(full.length - empty.length, 4, 'every other page stays');
  assert.match(read('../review/TermLink.tsx'), /if \(!toTerms\(content\.sikh_terms\)\.some\(\(x\) => x\.term === term\)\) return null;/);
});
test('a switched-off screen, or one that needs the server, is not offered', () => {
  const off = L.buildIndex(L.destinationItems((f) => f !== 'harmonium', false));
  assert.ok(!L.searchIndex(off, 'harmonium').some((h) => h.item.id === 'go:harmonium'));
  assert.ok(!L.searchIndex(off, 'library').some((h) => h.item.id === 'go:library'), 'Library needs a server');
  assert.ok(L.searchIndex(off, 'settings').some((h) => h.item.id === 'go:settings'));
});

// ---------- content and ranking ----------
test('content is found and grouped by type, best group first', () => {
  const r = run('harpreet');
  assert.equal(r.groups[0].kind, 'name');
  assert.equal(r.groups[0].hits[0].item.title, 'Harpreet');
  assert.equal(run('ਹਰਪ੍ਰੀਤ').groups[0].hits[0].item.title, 'Harpreet', 'Gurmukhi spelling of a name');
  assert.equal(run('vaisakhi').groups[0].kind, 'event');
  assert.equal(run('The True Bargain').groups[0].hits[0].item.id, 'sakhi:s1');
  assert.equal(run('guru nanak').groups.find((g) => g.kind === 'guru').hits[0].item.id, 'guru:g1');
  assert.ok(run('classical raag').groups.some((g) => g.kind === 'radio'));
});
test('exact beats prefix beats a typo', () => {
  const hits = L.searchIndex(idx, 'sukhmani');
  assert.equal(hits[0].item.id, 'bani:31');
  assert.ok(hits.findIndex((h) => h.item.id === 'bani:31') < hits.findIndex((h) => h.item.id === 'bani:32'));
  assert.ok(L.matchScore(L.keyOf('japji'), L.keyOf('japji')) > L.matchScore(L.keyOf('japji'), L.keyOf('japji sahib')));
  assert.ok(L.matchScore(L.keyOf('japji'), L.keyOf('japji sahib')) > L.matchScore(L.keyOf('jpaji'), L.keyOf('japji sahib')));
});
test('every BaniDB bani is searchable, each with a source label', () => {
  assert.equal(BANIS.length, 104);
  const b = L.baniItems(BANIS);
  assert.equal(b.length, BANIS.length);
  assert.ok(b.every((x) => x.source && L.SOURCE_LABEL[x.source]));
  assert.equal(b.find((x) => x.id === 'bani:13').source, 'D');
  assert.equal(b.find((x) => x.id === 'bani:2').source, 'G');
  assert.equal(b.find((x) => x.id === 'bani:21').source, 'mixed', 'Rehras Sahib has no single source in BaniDB');
  for (const id of [4, 6, 8, 12, 13, 25, 26, 29]) assert.equal(BANIS.find((x) => x.id === id).source, 'D', 'Dasam bani ' + id);
});
test('the source filter keeps Dasam Bani apart from Guru Granth Sahib', () => {
  assert.ok(L.searchIndex(idx, 'vaar', { source: 'D' }).filter((h) => h.item.kind === 'bani').every((h) => h.item.source === 'D'));
  assert.ok(L.searchIndex(idx, 'vaar', { source: 'G' }).filter((h) => h.item.kind === 'bani').every((h) => h.item.source === 'G'));
  assert.ok(L.searchIndex(idx, 'settings', { source: 'D' }).some((h) => h.item.kind === 'go'), 'the filter only applies to Gurbani');
});

// ---------- BaniDB ----------
test('the BaniDB search fits what was typed', () => {
  assert.equal(L.baniDbPlan('ਸਨਕਪ').type, 1);
  assert.equal(L.baniDbPlan('ਵਾਹਿਗੁਰੂ').type, 2);
  assert.equal(L.baniDbPlan('ਸਤਿ ਨਾਮੁ').type, 2);
  assert.equal(L.baniDbPlan('वाहिगुरू').q, 'ਵਾਹਿਗੁਰੂ', 'Hindi is searched as Gurmukhi');
  assert.equal(L.baniDbPlan('true name').type, 3);
  assert.equal(L.baniDbPlan('ab'), null);
  assert.ok(L.baniDbPlan('ਵਾਹਿਗੁਰੂ', 'D').url.includes('source=D'));
  assert.ok(L.baniDbPlan('true name').url.startsWith('https://api.banidb.com/v2/search/true%20name?searchtype=3&source=all'));
});
test('BaniDB lines keep their source; Guru Granth Sahib lines open at their Ang', () => {
  const lines = L.parseBaniDbLines({ verses: [
    { verseId: 1, shabadId: 9, pageNo: 1402, verse: { unicode: 'ਵਾਹਿਗੁਰੂ' }, source: { sourceId: 'G' }, translation: { en: { bdb: 'Waaheguru' } } },
    { verseId: 2, shabadId: 7405, pageNo: 3, verse: { unicode: 'ਨਮੋ' }, source: { sourceId: 'D' } },
    { verseId: 3, verse: { unicode: '' } },
  ] });
  assert.equal(lines.length, 2);
  const [g, d] = L.lineItems(lines, { pothi: false, sggs: true });
  // The line's own verse id goes too, so the Ang opens at the line found (app/sggs.tsx lineParam).
  assert.deepEqual(g.target, { pathname: '/sggs', params: { ang: '1402', line: '1' } });
  assert.equal(d.source, 'D');
  assert.equal(d.target, null, 'with Kirtan Pothi off a Dasam line has nothing to open');
  assert.deepEqual(L.lineItems(lines, { pothi: true, sggs: true })[1].target, { pathname: '/pothi/shabad', params: { id: '7405' } });
  assert.equal(L.parseBaniDbLines(null).length, 0);
});

// ---------- speed ----------
test('fast with 4000 tracks and 1000 names (index built once, each search well under 100 ms)', () => {
  const tracks = Array.from({ length: 4000 }, (_, i) => ({ id: 't' + i, title: `Shabad number ${i} ${['Japji', 'Asa di Vaar', 'Sukhmani', 'Anand'][i % 4]}`, artist: `Ragi ${i % 97}`, artistId: 'a' + (i % 97), album: `Album ${i % 300}`, heading: 'Kirtan' }));
  let t0 = performance.now();
  const big = L.buildIndex([...items, ...L.trackItems(tracks)]);
  const build = performance.now() - t0;
  let worst = 0;
  // Each query's fastest of 3 runs: the search's own speed, not a one-off pause of a busy PC (one run took 318 ms
  // under load on 30 Nov 2026 and failed the whole suite).
  for (const q of ['asa di var', 'ragi 12', 'harmonium', 'ਹਰਪ੍ਰੀਤ', 'sukhmanee', 'x']) {
    let best = Infinity;
    for (let k = 0; k < 3; k++) { t0 = performance.now(); L.arrange(L.searchIndex(big, q), q); best = Math.min(best, performance.now() - t0); }
    worst = Math.max(worst, best);
  }
  assert.ok(build < 2000, `index built in ${build.toFixed(0)} ms`);
  assert.ok(worst < 100, `slowest search ${worst.toFixed(1)} ms`);
});

// ---------- history ----------
test('recent searches: newest first, no repeats, kept short, removable', () => {
  let h = L.EMPTY_HISTORY;
  h = L.addRecent(h, 'Japji'); h = L.addRecent(h, 'harmonium'); h = L.addRecent(h, 'JAPJI');
  assert.deepEqual(h.recent, ['JAPJI', 'harmonium']);
  for (let i = 0; i < 30; i++) h = L.addRecent(h, 'query ' + i);
  assert.equal(h.recent.length, L.MAX_RECENT);
  assert.deepEqual(L.removeRecent(h, 'query 29').recent.includes('query 29'), false);
  assert.equal(L.addRecent(L.EMPTY_HISTORY, ' a ').recent.length, 0, 'one letter is not kept');
});
test('recently opened, Continue where you left off, remove one and clear all', () => {
  let h = L.EMPTY_HISTORY;
  const a = L.describeRoute('/bani/13', { title: 'Chandi di Vaar' }, {}, 1);
  const b = L.describeRoute('/sggs', { ang: '12' }, {}, 2);
  h = L.addOpened(L.addOpened(h, a), b);
  assert.equal(L.continueOf(h).key, 'go:sggs');
  assert.deepEqual(L.continueOf(h).params, { ang: '12' });
  h = L.addOpened(h, { ...a, at: 3 });
  assert.deepEqual(h.opened.map((o) => o.key), ['bani:13', 'go:sggs']);
  assert.deepEqual(L.removeOpened(h, 'bani:13').opened.map((o) => o.key), ['go:sggs']);
  const c = L.clearHistory(L.addRecent(h, 'japji'));
  assert.equal(c.recent.length + c.opened.length, 0);
  // Undo of Clear all: everything comes back, after what was opened since.
  const back = L.restoreHistory(L.addRecent(L.addOpened(c, { ...b, at: 9 }), 'anand'), L.addRecent(h, 'japji'));
  assert.deepEqual(back.recent, ['anand', 'japji']);
  assert.deepEqual(back.opened.map((o) => [o.key, o.at]), [['go:sggs', 9], ['bani:13', 3]]);
});
test('screen addresses are described, and the Search screen itself is not kept', () => {
  assert.equal(L.describeRoute('/harmonium', {}, {}).key, 'go:harmonium');
  assert.equal(L.describeRoute('/sakhi/s1', {}, { sakhi: () => 'The True Bargain' }).title, 'The True Bargain');
  assert.equal(L.describeRoute('/search', {}, {}), null);
  // Recently opened and Continue name a story, a Guru and a bani in the language of the page, not as they were in English.
  const look = { stories: [{ id: 's1', title: 'The True Bargain', titlePa: 'ਸੱਚਾ ਸੌਦਾ', titleHi: '' }], say: (en) => `<${en}>`, lesson: (en) => `[${en}]`, bani: (id, title) => `${id}:${title}` };
  const opened = (key, kind, title, more) => ({ key, kind, title, pathname: '/', at: 1, ...more });
  assert.equal(L.openedTitle(opened('sakhi:s1', 'sakhi', 'The True Bargain'), 'pa', look), 'ਸੱਚਾ ਸੌਦਾ');
  assert.equal(L.openedTitle(opened('sakhi:s1', 'sakhi', 'The True Bargain'), 'hi', look), 'The True Bargain', 'no Hindi title: the English one');
  assert.equal(L.openedTitle(opened('sakhi:gone', 'sakhi', 'A story taken out'), 'pa', look), 'A story taken out');
  assert.equal(L.openedTitle(opened('step:l3', 'go', 'Letters, row 3'), 'pa', look), '[Letters, row 3]', 'a lesson, as Learn names it');
  assert.equal(L.openedTitle(opened('guru:g1', 'guru', 'Guru Nanak Dev Ji'), 'pa', look), '<Guru Nanak Dev Ji>');
  assert.equal(L.openedTitle(opened('bani:2', 'bani', 'Japji Sahib'), 'pa', look), '2:Japji Sahib');
  assert.equal(L.openedTitle(opened('go:x', 'go', 'Home', { label: { en: 'Home', pa: 'ਘਰ', hi: '' } }), 'pa', look), 'ਘਰ');
  assert.equal(L.describeRoute('/', {}, {}), null);
  assert.equal(L.describeRoute('/no-such-screen', {}, {}), null);
});
test('saved history of any shape loads safely', () => {
  assert.deepEqual(L.parseHistory(null), L.EMPTY_HISTORY);
  assert.deepEqual(L.parseHistory('not json'), L.EMPTY_HISTORY);
  const h = L.parseHistory(JSON.stringify({ recent: ['ok', 5, ''], opened: [{ key: 'x', title: 'X', kind: 'go', pathname: '/x', at: 1 }, { key: 'bad', kind: 'nope' }, { key: 'y', title: 'Y', kind: 'go', pathname: 'http://evil', at: 1 }], lang: 'pa' }));
  assert.deepEqual(h.recent, ['ok']);
  assert.deepEqual(h.opened.map((o) => o.key), ['x']);
  assert.equal(h.lang, 'pa');
});

// ---------- languages, privacy and the screen ----------
test('every label is in English, Punjabi and Hindi', () => {
  for (const [k, v] of Object.entries({ ...L.S, ...L.GROUP, ...L.SOURCE_LABEL })) for (const lang of L.LANGS) assert.ok(v[lang]?.trim(), `${k} ${lang}`);
  for (const d of L.DESTINATIONS) for (const lang of L.LANGS) assert.ok(d.label[lang]?.trim(), `${d.id} ${lang}`);
  assert.equal(L.langOf('pa-IN'), 'pa'); assert.equal(L.langOf('hi-IN'), 'hi'); assert.equal(L.langOf('en-GB'), 'en'); assert.equal(L.langOf(undefined), 'en');
});
test('history stays on the phone: the hooks never send it, and the screen says so', () => {
  const hooks = read('./hooks.ts');
  assert.ok(!/API_URL\}\/api\/(search|history)/.test(hooks) && !/method:\s*'POST'/.test(hooks), 'no request carries history');
  assert.ok(hooks.includes('AsyncStorage.setItem(HISTORY_KEY'));
  assert.ok(L.S.privacy.en.includes('never sent to our server'));
  const screen = read('../../app/search.tsx');
  assert.ok(screen.includes('S.privacy') && screen.includes('S.clearAll') && screen.includes('removeOpened') && screen.includes('removeRecent'));
  assert.ok(screen.includes('onSubmitEditing={submit}') && screen.includes('returnKeyType="go"'));
  assert.ok(screen.includes("on('search')"), 'the screen follows its switch');
});
test('the switch exists, off by default, on the server, the dashboard and the Feature check', () => {
  assert.match(read('../content.tsx'), /feat_search: 'off'/);
  assert.match(read('../../backend/server.js'), /key: 'feat_search'/);
  assert.ok(!/MVP_ON = \[[^\]]*feat_search/.test(read('../../backend/server.js')), 'not on by default');
  assert.match(read('../../backend/admin.html'), /feat_search: 'Search:/);
  assert.match(read('../../backend/adminpreview.js'), /flag: 'feat_search', open: 'search'/);
});
test('no Gurbani is used as decoration: the button and screen labels are our own words', () => {
  for (const v of Object.values(L.S)) assert.ok(!/॥/.test(v.en + v.pa + v.hi));
});

test('the search box placeholder fits a narrow phone (360 px wide) and the hint still names everything', () => {
  // Box: 360 px phone, 20 px margins each side, the search icon and gaps (about 40 px): about 280 px of text at 17 px,
  // where a letter is about 8.5 px wide on average. 30 letters is the most that shows whole.
  for (const lang of ['en', 'pa', 'hi']) assert.ok([...L.S.placeholder[lang]].length <= 30, `${lang}: "${L.S.placeholder[lang]}" is too long`);
  assert.match(L.S.hint.en, /screen, a bani, a name, a sakhi/, 'the full list stays in the hint under the box');
  assert.match(read('../../app/search.tsx'), /placeholder=\{inScope \? searchIn\(inScope\.label, lang\) : tr\(S\.placeholder, lang\)\}/);
});

for (const [name, fn] of tests) {
  try { fn(); n++; console.log('ok -', name); } catch (e) { console.error('FAIL -', name); console.error(e); process.exitCode = 1; }
}
console.log(`${n} of ${tests.length} search tests passed`);
