// Tests for the Kirtan library by raga and by ragi (backend/kirtanlibrary.js, feat_kirtan_library): the 31 ragas and
// their Ang ranges, how a recording gets its raga, the live-feed rule, the filters and the two endpoints.
// Run: node kirtanlibrary.test.js (npm run test:kirtan-library from the repo root).
const { pickPort } = require('./testport.js');
const assert = require('assert/strict');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn } = require('child_process');
const K = require('./kirtanlibrary');

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

// ---------- the 31 ragas ----------
test('31 ragas in SGGS order, their Ang ranges back to back from Ang 14 to 1353 (BaniDB, Shabad OS)', () => {
  assert.equal(K.RAGAS.length, 31);
  assert.deepEqual(K.RAGAS.map((r) => r.n), Array.from({ length: 31 }, (_, i) => i + 1));
  assert.equal(K.RAGAS[0].start, 14); assert.equal(K.RAGAS[30].end, 1353);
  for (let i = 1; i < 31; i++) assert.equal(K.RAGAS[i].start, K.RAGAS[i - 1].end + 1, `${K.RAGAS[i].en} starts after ${K.RAGAS[i - 1].en}`);
  assert.deepEqual(K.RAGAS.map((r) => r.banidb), Array.from({ length: 31 }, (_, i) => i + 5), 'BaniDB raag ids 5 to 35');
  assert.equal(new Set(K.RAGAS.map((r) => r.id)).size, 31);
  for (const r of K.RAGAS) {
    assert.match(r.pa, /^[਀-੿ ]+$/, `${r.id}: Gurmukhi only`); assert.ok(!/ {2}/.test(r.pa));
    assert.match(r.hi, /^[ऀ-ॿ ]+$/, `${r.id}: Devanagari only`);
    assert.ok(r.en && r.start <= r.end);
  }
  // Spot checks against BaniDB's labels: Maaroo (989-1106), Raamkalee (876-974), Jaijaavantee (1352).
  assert.deepEqual([K.ragaOfAng(989).id, K.ragaOfAng(974).id, K.ragaOfAng(1106).id, K.ragaOfAng(1352).id, K.ragaOfAng(1353).id], ['maru', 'ramkali', 'maru', 'jaijavanti', 'jaijavanti']);
  assert.equal(K.ragaOfAng(889).id, 'ramkali', 'BaniDB\'s Start field for Maaroo (889) is a typo: Ang 889 is Raamkalee');
  for (const a of [1, 8, 13, 1354, 1430, 0, 'x', 14.5]) assert.equal(K.ragaOfAng(a), null, `Ang ${a} is not in a raga`);
  assert.equal(K.ragaOfAng(14).id, 'sri'); assert.equal(K.ragaOfAng('347').id, 'asa');
  const aliases = new Map();
  for (const r of K.RAGAS) for (const a of r.aliases) { assert.ok(!aliases.has(a) || aliases.get(a) === r.id, `alias ${a} is used twice`); aliases.set(a, r.id); }
});
test('a raga by name: roman spellings, Gurmukhi, Hindi, "Raag ..." and the id', () => {
  const id = (v) => (K.ragaByName(v) || {}).id || null;
  assert.equal(id('Bilaval'), 'bilaval'); assert.equal(id('Raag Bilawal'), 'bilaval'); assert.equal(id('ਰਾਗੁ ਬਿਲਾਵਲ'), 'bilaval'); assert.equal(id('राग बिलावल'), 'bilaval');
  assert.equal(id('Sri Raag'), 'sri'); assert.equal(id('Siree Raag'), 'sri'); assert.equal(id('nat-narayan'), 'nat-narayan'); assert.equal(id('Raag Aasaa'), 'asa');
  for (const v of ['', 'Yaman', 'Raag Darbari', null]) assert.equal(id(v), null);
});
test('a raga from a recording\'s own title: only one of the 31, never guessed', () => {
  const id = (t) => (K.ragaFromTitle(t) || {}).id || null;
  assert.equal(id('Har Ke Naam Binaa Dukh Paavai (Raag Bilaval, Chhoti Teentaal)'), 'bilaval');
  assert.equal(id('Aisaa Gyaan Bichaar Mana (Raag Bhairon, Teen Taal)'), 'bhairo');
  assert.equal(id('Khushi Kaare Nit Jeo (Raag Maajh Mahalla 2)'), 'majh');
  assert.equal(id('Jis Pityare Sio Neh (Sri Raag Mahalla 2)'), 'sri');
  assert.equal(id('Merre Man Sev Safal Har Ghall (Pardtaal Raag Nut Narain Mahalla 4)'), 'nat-narayan');
  assert.equal(id('Beet Jahe Beet Jahe Janam Akaaj Re (Raag Jai Vanti Mahalla 9)'), 'jaijavanti');
  assert.equal(id('Satgur Tumre Kaaj Sawaare (Gori Mohalla 5 Ang 201)'), 'gauri', 'raga name and Ang agree');
  assert.equal(id('Hoan Jeevan Naam Dhyaye (Raag Mohalla 4 Ang 39)'), 'sri', 'the Ang alone');
  assert.equal(id('2003 Dec) - Raag Gauree Bairaagan - Mai Banjaaran'), 'gauri', 'a form of the raga');
  assert.equal(id('Har Jio Kirpa Karho Tum Peare (Raga Sorath Mahla 3, SGGS Page 603, Raga Sorath Tal Keharva)'), 'sorath');
  // Not linked: another raag, two different ragas, a raga name and an Ang that disagree, no raag at all.
  for (const t of ['Sanjog Vijog Dhurahu Hee Hooaa (Raag Maaru Bihag, Chanchal)', 'Mohan Ghar Aavaho (Raag Sarang Shudh, Teen Taal)',
    'Satgur Apney Suni Ardaas (Raag Anand Vardhans, Soolfaak)', 'Merai Hiarai Ratan (Raga Jaitsri Mahla 4, SGGS Page 696, Raga Kalyan Tal Keharva)',
    'Suhavi Kaun Suvela (Vadhans Mohalla 5 Ang 978)', 'Raagan Vich Siri Raag Hai', 'Mann Bairaag Bhaya', 'Gaiye Marag Chalat', 'Raag Raagni Mangal Gaya', '', null]) assert.equal(id(t), null, String(t));
});

// ---------- live feeds ----------
test('live feeds are recognised (they belong in Radio stations); recordings of a live darbar are not feeds', () => {
  const live = [
    { kind: 'Official live kirtan', title: 'Anything', url: 'https://example.org/' },
    { title: 'Live kirtan from Sri Harmandir Sahib (SGPC on YouTube)', url: 'https://example.org/' },
    { title: 'Golden Temple live stream', url: 'https://example.org/' },
    { title: 'ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ ਤੋਂ ਸਿੱਧਾ ਪ੍ਰਸਾਰਣ', url: 'https://example.org/' },
    { title: 'SGPC', url: 'https://sgpc.net/live-kirtan-sri-harmandir-sahib-128-kbps/' },
    { title: 'SGPC channel', url: 'https://www.youtube.com/c/SGPCAmritsar-official' },
    { title: 'A channel', url: 'https://play.sikhnet.com/radio/channel50' },
    { title: 'A stream', url: 'https://example.org/stream.m3u8' },
    { title: 'YouTube live', url: 'https://www.youtube.com/embed/live_stream?channel=x' },
  ];
  for (const r of live) assert.ok(K.isLiveFeed(r), JSON.stringify(r));
  const recorded = [
    { title: 'Live Recording Raag Darbar on 07/18/2026', url: 'https://play.sikhnet.com/album/live-recording-raag-darbar-on-07182026-at-roseville-ca-usa' },
    { title: 'SGPC Kirtan portal', url: 'https://kirtan.sgpc.net/' }, { title: 'Bhai Balbir Singh', url: 'https://play.sikhnet.com/artist/bhai-balbir-singh' },
    null, {},
  ];
  for (const r of recorded) assert.ok(!K.isLiveFeed(r), JSON.stringify(r));
  assert.match(K.LIVE_NOTE, /Radio stations/);
});

// ---------- entries ----------
const tracks = [
  { id: 'aaaaaaaaaaa1', heading: 'Kirtan and Shabads', artist: 'Ragi A', artistGurmukhi: 'ਰਾਗੀ ਏ', title: 'Asa shabad', album: 'One', url: 'https://sikhlive.com/a1.mp3', page: 'https://sikhlive.com/a1.htm', credit: 'Source: SikhLive.com' },
  { id: 'aaaaaaaaaaa2', heading: 'Kirtan and Shabads', artist: 'Ragi B', title: 'Mere Lalan Ki Sobha (Raag Kalyaan Mahalla 5)', album: '', url: 'https://sikhlive.com/a2.mp3', page: '', credit: '' },
  { id: 'aaaaaaaaaaa3', heading: 'Kirtan and Shabads', artist: 'Ragi A', title: 'No raga here', album: 'Raag Darbar I', url: 'https://sikhlive.com/a3.mp3', page: 'https://sikhlive.com/a3.htm', credit: 'Source: SikhLive.com' },
  { id: 'aaaaaaaaaaa4', heading: 'Katha and Vichar', artist: 'Giani', title: 'Katha (Raag Asa)', url: 'https://sikhlive.com/a4.mp3' },
  { id: 'aaaaaaaaaaa5', heading: 'Kirtan and Shabads', artist: '', title: 'Titled Raag Bilaval but attached to Asa', url: 'https://sikhlive.com/a5.mp3' },
];
const pothiLinks = { shabads: {
  1500: { source: 'G', ang: 360, first: 'ਆਸਾ', tracks: ['aaaaaaaaaaa1', 'aaaaaaaaaaa5'], suggested: [] },
  1600: { source: 'G', ang: 900, first: 'x', tracks: [], suggested: [{ id: 'aaaaaaaaaaa3' }] }, // a suggestion only: not used
  1700: { source: 'A', ang: 800, first: 'y', tracks: ['aaaaaaaaaaa3'], suggested: [] }, // not Guru Granth Sahib: no Ang raga
} };
const rows = [
  { id: 'arch', title: 'An archive', kind: 'Official kirtan archive', artist: 'Many ragis', source: 'SGPC', url: 'https://kirtan.sgpc.net/', credit: 'SGPC', opens: 'official page' },
  { id: 'r-ang', title: 'A recording', artist: 'Ragi C', ang: '1300-1301', url: 'https://example.org/c', credit: 'C', opens: 'official page' },
  { id: 'r-own', title: 'Owner set', artist: 'Ragi A', raga: 'Gauri', ang: '1300', url: 'https://example.org/own.mp3', license: 'Written permission, 2026' },
  { id: 'live', title: 'Live kirtan from Sri Harmandir Sahib', url: 'https://www.youtube.com/c/SGPCAmritsar-official', opens: 'official page' },
];
test('entries: list rows and Library kirtan tracks, the raga from the owner, the Pothi Shabad\'s Ang or the title', () => {
  const e = K.buildEntries({ rows, tracks, pothiLinks });
  const by = Object.fromEntries(e.map((x) => [x.id, x]));
  assert.ok(!by['list:live'], 'no live feed');
  assert.ok(!by['library:aaaaaaaaaaa4'], 'katha is not kirtan');
  assert.equal(e.length, 3 + 4);
  assert.deepEqual([by['list:arch'].raga, by['list:arch'].via], ['', '']);
  assert.deepEqual([by['list:r-ang'].raga, by['list:r-ang'].via, by['list:r-ang'].ang], ['kanara', 'ang', 1300]);
  assert.deepEqual([by['list:r-own'].raga, by['list:r-own'].via, by['list:r-own'].audio], ['gauri', 'owner', 'https://example.org/own.mp3'], 'the owner\'s raga wins; a licensed stream may play');
  assert.equal(by['list:arch'].audio, '', 'an official page is opened, never played');
  const a1 = by['library:aaaaaaaaaaa1'];
  assert.deepEqual([a1.raga, a1.via, a1.ang, a1.shabadId, a1.ragi, a1.ragiGurmukhi, a1.url, a1.audio], ['asa', 'ang', 360, 1500, 'Ragi A', 'ਰਾਗੀ ਏ', 'https://sikhlive.com/a1.htm', 'https://sikhlive.com/a1.mp3']);
  assert.deepEqual([by['library:aaaaaaaaaaa2'].raga, by['library:aaaaaaaaaaa2'].via], ['kalyan', 'title']);
  assert.deepEqual([by['library:aaaaaaaaaaa3'].raga, by['library:aaaaaaaaaaa3'].via], ['', ''], 'a suggestion, another source or an album "Raag Darbar" gives no raga');
  assert.deepEqual([by['library:aaaaaaaaaaa5'].raga, by['library:aaaaaaaaaaa5'].via], ['asa', 'ang'], 'the Shabad\'s Ang comes before the title');
  assert.ok(e.every((x) => x.credit), 'every entry is credited');
  assert.equal(by['library:aaaaaaaaaaa2'].credit, 'Source: SikhLive.com');
});
test('counts per raga (every raga, SGGS order) and per ragi; filters by raga, ragi, words and source; sorted by raga then Ang', () => {
  const e = K.buildEntries({ rows, tracks, pothiLinks });
  const c = K.counts(e);
  assert.equal(c.ragas.length, 31); assert.deepEqual(c.ragas.map((r) => r.n), Array.from({ length: 31 }, (_, i) => i + 1));
  const n = (id) => c.ragas.find((r) => r.id === id).count;
  assert.deepEqual([n('asa'), n('gauri'), n('kanara'), n('kalyan'), n('sri')], [2, 1, 1, 1, 0]);
  assert.equal(c.unknownRaga, 2);
  assert.deepEqual(c.ragis.map((r) => [r.name, r.count]), [['Ragi A', 3], ['Many ragis', 1], ['Ragi B', 1], ['Ragi C', 1], ['', 1]], 'most first, unknown last');
  assert.equal(c.ragis[0].gurmukhi, 'ਰਾਗੀ ਏ');
  const ids = (o) => K.query(e, o).items.map((x) => x.id);
  assert.deepEqual(ids({}), ['list:r-own', 'library:aaaaaaaaaaa1', 'library:aaaaaaaaaaa5', 'list:r-ang', 'library:aaaaaaaaaaa2', 'list:arch', 'library:aaaaaaaaaaa3']);
  assert.deepEqual(ids({ raga: 'asa' }), ['library:aaaaaaaaaaa1', 'library:aaaaaaaaaaa5']);
  assert.deepEqual(ids({ raga: K.UNKNOWN }), ['list:arch', 'library:aaaaaaaaaaa3']);
  assert.deepEqual(ids({ ragi: 'Ragi A' }), ['list:r-own', 'library:aaaaaaaaaaa1', 'library:aaaaaaaaaaa3']);
  assert.deepEqual(ids({ q: 'ਆਸਾ' }), ['library:aaaaaaaaaaa1', 'library:aaaaaaaaaaa5'], 'one Gurmukhi word');
  assert.deepEqual(ids({ q: 'ਰਾਗੁ ਆਸਾ' }), ['library:aaaaaaaaaaa1', 'library:aaaaaaaaaaa5'], 'search by the raga in Gurmukhi');
  assert.deepEqual(ids({ q: 'राग कलिआन' }), ['library:aaaaaaaaaaa2'], 'and in Hindi');
  assert.deepEqual(ids({ q: 'kalyaan' }), ['library:aaaaaaaaaaa2'], 'and by a roman spelling');
  assert.deepEqual(ids({ from: 'list' }), ['list:r-own', 'list:r-ang', 'list:arch']);
  const p = K.query(e, { offset: 5, limit: 1 }); assert.deepEqual([p.total, p.offset, p.limit, p.items.length], [7, 5, 1, 1]);
  assert.equal(K.query(e, { limit: 5000 }).limit, K.MAX_PAGE);
});
test('how many of the rows asked for can be sung along with, not of the whole library (30 Dec 2026: every ragi said 159)', () => {
  const e = K.buildEntries({ rows, tracks, pothiLinks }), lib = e.filter((x) => x.trackId), marked = K.markKaraoke(e, new Map([[lib[0].trackId, 'A']]));
  const mine = marked.find((x) => x.karaoke), other = K.publicEntries(marked).find((x) => x.ragi && x.ragi !== mine.ragi);
  assert.equal(K.view(marked, {}).sing, 1);
  assert.equal(K.view(marked, { ragi: mine.ragi }).sing, 1);
  assert.deepEqual([K.view(marked, { ragi: other.ragi }).sing, K.view(marked, { ragi: other.ragi }).karaoke], [0, 1]);
});
test('the public entry and the query string', () => {
  const e = K.buildEntries({ rows, tracks, pothiLinks });
  const v = K.view(e, { raga: 'asa' });
  assert.deepEqual(Object.keys(v).sort(), ['backing', 'items', 'karaoke', 'limit', 'offset', 'play', 'portals', 'ragas', 'ragis', 'sing', 'sources', 'total', 'tune', 'unknownRaga']);
  assert.ok(v.items.every((x) => !('row' in x) && !('hay' in x)), 'no dashboard fields');
  assert.deepEqual(K.parseQuery(new URLSearchParams('raga=asa&ragi=Ragi%20A&q=x&from=library&offset=10&limit=20')).opts, { raga: 'asa', ragi: 'Ragi A', q: 'x', from: 'library', source: '', play: '', karaoke: false, offset: 10, limit: 20 });
  assert.equal(K.parseQuery(new URLSearchParams('raga=Asa')).field, 'raga', 'ids only');
  assert.equal(K.parseQuery(new URLSearchParams('from=web')).field, 'from');
  assert.equal(K.parseQuery(new URLSearchParams('limit=0')).field, 'limit');
  assert.equal(K.parseQuery(new URLSearchParams('offset=-1')).field, 'offset');
  assert.equal(K.parseQuery(new URLSearchParams('limit=900')).opts.limit, K.MAX_PAGE);
});
test('karaoke: only Library tracks with grade A or B line timings get the badge; the filter, the count and the query string', () => {
  const entries = K.buildEntries({ rows: [{ id: 'r1', title: 'A list row', url: 'https://example.org/r1', opens: 'official page' }], tracks });
  const grades = new Map([['aaaaaaaaaaa1', 'A'], ['aaaaaaaaaaa2', 'C'], ['aaaaaaaaaaa3', 'B'], ['r1', 'A']]);
  const marked = K.markKaraoke(entries, grades);
  const by = (id) => marked.find((e) => e.id === id);
  assert.equal(by('library:aaaaaaaaaaa1').karaoke, 'A'); assert.equal(by('library:aaaaaaaaaaa3').karaoke, 'B');
  assert.ok(!by('library:aaaaaaaaaaa2').karaoke, 'grade C is never shown');
  assert.ok(!by('list:r1').karaoke, 'list rows never get the badge');
  assert.ok(entries.every((e) => !('karaoke' in e)), 'the cached entries are not changed');
  assert.equal(K.counts(marked).karaoke, 2); assert.equal(K.counts(entries).karaoke, 0);
  assert.deepEqual(K.query(marked, { karaoke: true }).items.map((e) => e.id).sort(), ['library:aaaaaaaaaaa1', 'library:aaaaaaaaaaa3']);
  assert.equal(K.query(marked, {}).total, marked.length, 'without the filter every entry is listed');
  assert.equal(K.publicEntry(by('library:aaaaaaaaaaa1')).karaoke, 'A'); assert.ok(!('karaoke' in K.publicEntry(by('list:r1'))));
  assert.equal(K.parseQuery({ karaoke: '1' }).opts.karaoke, true); assert.equal(K.parseQuery({}).opts.karaoke, false);
  assert.equal(K.parseQuery({ karaoke: 'yes' }).field, 'karaoke');
  // A track whose file is no longer A or B loses the badge on the next answer.
  assert.ok(!K.markKaraoke(marked, new Map()).some((e) => e.karaoke));
});
test('how each entry plays: in our own player bar, by opening the official player, or not at all (no link)', () => {
  const P = (r) => K.playOfRow(r).play;
  assert.equal(P({ url: 'https://kirtan.sgpc.net/', opens: 'official page' }), 'official', 'a portal');
  assert.equal(P({ url: 'https://example.org/a.mp3', opens: 'official page' }), 'official', 'set to open the official page: never played');
  assert.equal(P({ url: 'https://example.org/a.mp3' }), 'bar', 'a direct https audio file the owner set to play in-app');
  assert.equal(P({ url: 'https://example.org/page', opens: 'in-app player' }), 'official', 'a page is not audio: no claim of in-app play');
  assert.equal(P({ url: 'http://example.org/a.mp3' }), 'none', 'not https');
  assert.deepEqual(K.playOfRow({ url: 'https://example.org/page', opens: 'official page', stream: 'https://example.org/live/stream' }), { play: 'bar', audio: 'https://example.org/live/stream' }, 'the official stream address');
  assert.equal(P({}), 'none');
  const e = K.buildEntries({ rows: [...rows, { id: 'nolink', title: 'No link yet' }], tracks: [...tracks, { id: 'aaaaaaaaaaa9', heading: 'Kirtan and Shabads', title: 'http only', url: 'http://sikhlive.com/x.mp3', page: '' }] });
  const by = Object.fromEntries(e.map((x) => [x.id, x]));
  assert.equal(by['list:nolink'].play, 'none', 'a row with no link is kept for the dashboard count');
  assert.equal(by['library:aaaaaaaaaaa9'].play, 'none');
  assert.deepEqual(K.counts(e).play, { bar: 5, official: 2, none: 2 });
  const v = K.view(e, { limit: 100 });
  assert.ok(v.items.every((x) => x.play !== 'none' && x.url), 'the app never gets an entry with no link');
  assert.deepEqual(v.play, { bar: 5, official: 2, none: 0 });
  assert.deepEqual(v.portals.map((x) => x.id), ['list:arch', 'list:r-ang', 'list:r-own'], 'the list rows, in the owner\'s order');
  assert.deepEqual(v.sources.find((x) => x.name === 'SikhLive.com').count, 4);
  assert.deepEqual(K.query(e, { source: 'SGPC' }).items.map((x) => x.id), ['list:arch'], 'the source filter');
  assert.equal(K.parseQuery({ play: 'radio' }).field, 'play');
});
test('the website (web=1) gets only entries it can play or show inside the app, and counts that follow', () => {
  assert.ok(K.webShows('https://a.org/x.mp3') && K.webShows('https://www.youtube.com/watch?v=abcdefghijk') && K.webShows('https://sikhlive.com/Kirtan1.html') && K.webShows('https://play.sikhnet.com/album/x') && K.webShows('https://play.sikhnet.com/') && K.webShows('https://play.sikhnet.com/browse/artist-directory'));
  assert.ok(!K.webShows('https://kirtan.sgpc.net/cards.php') && !K.webShows('https://www.sikh-history.com/x.html') && !K.webShows('https://play.sikhnet.com/radio/mixed'));
  const e = K.buildEntries({ rows: [
    { id: 'sgpc', title: 'SGPC kirtan', url: 'https://kirtan.sgpc.net/cards.php', artist: 'SGPC' },
    { id: 'sl', title: 'SikhLive kirtan', url: 'https://sikhlive.com/Kirtan1.html', artist: 'SikhLive' },
  ], tracks: [] });
  const web = K.view(e, { limit: 100, web: true }), all = K.view(e, { limit: 100 });
  assert.deepEqual(all.items.map((x) => x.id).sort(), ['list:sgpc', 'list:sl']);
  assert.deepEqual(web.items.map((x) => x.id), ['list:sl'], 'a page the website cannot show is left out');
  assert.equal(web.total, 1, 'and the total follows');
  assert.deepEqual(web.portals.map((x) => x.id), ['list:sl'], 'the Portals too');
  assert.equal(K.parseQuery({ web: '1' }).opts.web, true);
  assert.equal(K.parseQuery({}).opts.web, undefined);
});
test('labels in Punjabi, English and Hindi, the same keys in each, and the app\'s copy matches', () => {
  const keys = Object.keys(K.LABELS.en).sort();
  for (const l of ['pa', 'hi']) assert.deepEqual(Object.keys(K.LABELS[l]).sort(), keys, l);
  assert.ok(Object.values(K.LABELS.pa).every((v) => /[਀-੿]/.test(v)));
  assert.ok(Object.values(K.LABELS.hi).every((v) => /[ऀ-ॿ]/.test(v)));
  const app = read('src/kirtanlibrary/logic.ts');
  for (const l of ['en', 'pa', 'hi']) for (const [k, v] of Object.entries(K.LABELS[l])) assert.ok(app.includes(`${k}: '${v.replace(/'/g, "\\'")}'`), `src/kirtanlibrary/logic.ts has ${l}.${k}`);
  for (const r of K.RAGAS) assert.ok(app.includes(`id: '${r.id}'`) && app.includes(`'${r.pa}'`) && app.includes(`'${r.hi}'`) && app.includes(`start: ${r.start}, end: ${r.end}`), `the app's raga table has ${r.id}`);
});
test('no audio is downloaded, stored or proxied; no Gurbani is used as decoration or looped', () => {
  const code = read('backend/kirtanlibrary.js').replace(/^\s*\/\/.*$/gm, '');
  assert.doesNotMatch(code, /\bfetch\(|https?\.get\(|\.pipe\(|writeFile|createWriteStream/);
  const app = read('src/kirtanlibrary/logic.ts') + read('app/kirtan-library.tsx');
  assert.doesNotMatch(app, /isLooping|loop\s*[:=]\s*true|setInterval/, 'nothing loops');
  assert.doesNotMatch(app, /downloadAsync|FileSystem|expo-file-system/, 'nothing is downloaded');
});

// ---------- the server ----------
async function serverTests() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-kirtanlib-'));
  fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify({ format: 'sangat-saathi-library', importedAt: '2026-11-20T00:00:00Z', source: 'test', count: 3,
    tracks: tracks.filter((t) => /sikhlive/.test(t.url)).slice(0, 3).map((t) => ({ heading: t.heading, artist: t.artist, album: t.album || '', title: t.title, url: t.url, page: t.page || '', credit: 'Source: SikhLive.com', license: 'Permission given to owner', approved: true, id: t.id })) }));
  // Kirtan line timings, as deploy-kirtan.cjs copies them to DATA_DIR/wordsync: grade A deployable (karaoke), grade C
  // (no badge). Placeholder words, not Gurbani (scripts/kirtan-sync/sample/kirtan-file.json).
  const sample = JSON.parse(read('scripts/kirtan-sync/sample/kirtan-file.json'));
  fs.mkdirSync(path.join(dir, 'wordsync'));
  fs.writeFileSync(path.join(dir, 'wordsync', 'aaaaaaaaaaa1.json'), JSON.stringify({ ...sample, id: 'aaaaaaaaaaa1', grade: 'A', deployable: 'yes' }));
  fs.writeFileSync(path.join(dir, 'wordsync', 'aaaaaaaaaaa2.json'), JSON.stringify({ ...sample, id: 'aaaaaaaaaaa2', grade: 'C', deployable: 'no' }));
  fs.writeFileSync(path.join(dir, 'pothi.json'), JSON.stringify({ format: 'sangat-saathi-pothi', shabads: { 1500: { label: 'asa', source: 'G', first: 'ਆਸਾ', ang: 360, tracks: ['aaaaaaaaaaa1'], suggested: [], rejected: [], offered: [], owner: true } } }));
  const port = pickPort(5900, 90), base = `http://localhost:${port}`;
  const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw-kl' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  const j = async (m, p, b, t) => {
    const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: b ? JSON.stringify(b) : undefined });
    const text = await r.text(); let json = {}; try { json = JSON.parse(text); } catch {}
    return { s: r.status, j: json };
  };
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const t = (await j('POST', '/api/admin/login', { password: 'testpw-kl' })).j.token;
    let r = await j('GET', '/api/admin/schema', null, t);
    const flag = r.j.configFields.find((f) => f.key === 'feat_kirtan_library');
    assert.deepEqual(flag.options, ['on', 'off'], 'the switch is on or off, as a string');
    assert.ok(r.j.mvpOn.includes('feat_kirtan_library'), 'shipped: on by default (Listen > Kirtan and More > Kirtan library)');
    assert.ok(['raga', 'artist', 'ang', 'shabad_id', 'source', 'credit', 'url', 'title'].every((k) => r.j.collections.kirtan.fields.some((f) => f.key === k)));
    assert.ok(r.j.collections.kirtan.filters.some((f) => f.key === 'raga'));
    r = await j('GET', '/api/admin/config', null, t); const cfg = r.j;
    assert.equal(cfg.feat_kirtan_library, 'on', 'on by default');
    r = await j('GET', '/api/kirtan-library'); assert.equal(r.s, 200, 'on by default: the app gets the library');
    r = await j('GET', '/api/admin/stats', null, t); const navCount = r.j.kirtanLibrary;
    r = await j('PUT', '/api/admin/config', { ...cfg, feat_kirtan_library: 'off' }, t); assert.equal(r.s, 200, JSON.stringify(r.j));
    r = await j('GET', '/api/kirtan-library'); assert.equal(r.s, 404, 'switched off: the app gets nothing');
    // The dashboard sees it while the switch is off, Library tracks included.
    r = await j('GET', '/api/admin/kirtan-library?limit=100', null, t);
    assert.equal(r.s, 200, JSON.stringify(r.j));
    assert.equal(r.j.featureOn, false); assert.ok(r.j.from.library === 3 && r.j.from.list >= 10, JSON.stringify(r.j.from));
    assert.equal(navCount, r.j.from.library + r.j.from.list, 'the sidebar count: every entry, tracks and Portals');
    assert.equal(r.j.ragas.find((x) => x.id === 'asa').count, 1, 'the Pothi Shabad\'s Ang gives the raga');
    assert.ok(r.j.items.every((x) => x.row && x.credit), 'each entry carries its row for Play / Preview, and its credit');
    assert.deepEqual(r.j.live, [], 'no live feed in the starter list');
    assert.equal(r.j.karaoke, 1, 'one track has grade A line timings');
    assert.equal(r.j.items.find((x) => x.id === 'library:aaaaaaaaaaa1').karaoke, 'A');
    assert.ok(!r.j.items.find((x) => x.id === 'library:aaaaaaaaaaa2').karaoke, 'grade C: no badge');
    r = await j('GET', '/api/admin/kirtan-library?karaoke=1', null, t);
    assert.deepEqual(r.j.items.map((x) => x.id), ['library:aaaaaaaaaaa1'], 'the Karaoke filter');
    r = await j('GET', '/api/admin/kirtan-library?limit=100', null, t);
    assert.equal((await j('GET', '/api/admin/kirtan-library?raga=nope', null, t)).s, 400);
    assert.equal((await j('GET', '/api/admin/kirtan-library')).s, 401, 'the dashboard view needs a sign-in');
    // The three-way count and the Portals, in the dashboard.
    assert.deepEqual(r.j.play, { bar: 3, official: r.j.from.list, none: 0 }, 'Library tracks play in the bar; the starter rows open the official player');
    assert.equal(r.j.portals.length, r.j.from.list); assert.ok(r.j.portals.every((x) => x.from === 'list' && x.play === 'official' && x.row));
    // Switch on with the Library screen off: the app still gets every kirtan track, with Play, and the karaoke lines.
    r = await j('PUT', '/api/admin/config', { ...cfg, feat_kirtan_library: 'on', feat_library: 'off' }, t); assert.equal(r.s, 200, JSON.stringify(r.j));
    r = await j('GET', '/api/kirtan-library?limit=100');
    assert.equal(r.s, 200); assert.ok(r.j.items.length >= 13, 'list rows and Library tracks');
    assert.ok(r.j.items.every((x) => !('row' in x)));
    assert.equal(r.j.items.filter((x) => x.from === 'library').length, 3, 'Library tracks without the Library screen');
    assert.ok(r.j.items.filter((x) => x.from === 'library').every((x) => x.play === 'bar' && /^https:\/\/sikhlive\.com\/.+\.mp3$/.test(x.audio)), 'each plays in the bar from its own link');
    assert.ok(r.j.items.filter((x) => x.from === 'list').every((x) => x.play === 'official' && !x.audio), 'a portal opens the official player, never claims in-app play');
    assert.equal(r.j.play.bar, 3); assert.equal(r.j.play.none, 0, 'the app never gets an entry with no link');
    assert.ok(Array.isArray(r.j.portals) && r.j.portals.length >= 10 && r.j.portals.every((x) => x.from === 'list'), 'the Portals section');
    assert.ok(!('portals' in (await j('GET', '/api/kirtan-library?offset=50')).j), 'Portals come with the first page only');
    assert.ok(r.j.sources.some((x) => x.name === 'SikhLive.com' && x.count === 3) && r.j.sources.some((x) => x.name === 'SGPC'), 'source counts');
    r = await j('GET', '/api/kirtan-library?source=SikhLive.com&limit=100');
    assert.ok(r.j.total === 3 && r.j.items.every((x) => x.source === 'SikhLive.com'), 'the source filter');
    r = await j('GET', '/api/kirtan-library?play=official&limit=100');
    assert.ok(r.j.total >= 10 && r.j.items.every((x) => x.play === 'official'), 'the play filter');
    assert.equal((await j('GET', '/api/kirtan-library?play=x')).s, 400);
    r = await j('GET', '/api/library/track/aaaaaaaaaaa1/lines'); assert.equal(r.s, 200, 'karaoke lines load for the Kirtan library while the Library screen is off');
    // A known track answers 200 { id, none: true } when its lines are not served (server.js header), never the lines.
    r = await j('GET', '/api/library/track/aaaaaaaaaaa2/lines'); assert.ok(r.s === 200 && r.j.none === true && !('sequence' in r.j), 'grade C: no lines');
    r = await j('GET', '/api/library/tracks'); assert.equal(r.s, 404, 'the rest of the Library stays off');
    r = await j('PUT', '/api/admin/config', { ...cfg, feat_kirtan_library: 'on', feat_library: 'on' }, t);
    r = await j('GET', '/api/kirtan-library?raga=asa');
    assert.deepEqual(r.j.items.map((x) => [x.id, x.ang, x.audio]), [['library:aaaaaaaaaaa1', 360, 'https://sikhlive.com/a1.mp3']], 'the track streams from its own link');
    assert.equal(r.j.items[0].karaoke, 'A', 'the app gets the Karaoke badge');
    r = await j('GET', '/api/kirtan-library?karaoke=1');
    assert.ok(r.j.karaoke === 1 && r.j.items.length === 1 && r.j.items[0].trackId === 'aaaaaaaaaaa1', 'the app\'s Karaoke filter');
    r = await j('GET', '/api/library/track/aaaaaaaaaaa1/lines'); assert.equal(r.s, 200, 'the badge opens lines the app can load (the same file)');
    assert.equal((await j('GET', '/api/kirtan-library?karaoke=x')).s, 400);
    r = await j('GET', '/api/kirtan-library?ragi=Hazoori%20ragis%2C%20Sri%20Harmandir%20Sahib');
    assert.ok(r.j.total >= 3 && r.j.items.every((x) => x.ragi === 'Hazoori ragis, Sri Harmandir Sahib'));
    assert.equal((await j('GET', '/api/kirtan-library?limit=abc')).s, 400);
    // A live feed cannot be added to the Kirtan library; an owner-added recording with a raga shows under it.
    r = await j('POST', '/api/admin/kirtan', { title: 'Golden Temple live stream', url: 'https://example.org/gt' }, t); assert.equal(r.s, 400); assert.match(r.j.error, /Radio stations/);
    r = await j('POST', '/api/admin/kirtan', { title: 'My recording', url: 'https://example.org/mine', raga: 'Tilang', artist: 'Ragi D', opens: 'official page', credit: 'Mine' }, t); assert.equal(r.s, 201);
    r = await j('GET', '/api/kirtan-library?raga=tilang');
    assert.deepEqual(r.j.items.map((x) => [x.title, x.via]), [['My recording', 'owner']]);
    // The Kirtan library list is not in /api/content; it comes from /api/kirtan.
    r = await j('GET', '/api/content'); assert.ok(!('kirtan' in r.j));
    r = await j('GET', '/api/kirtan'); assert.ok(r.j.some((x) => x.title === 'My recording'));
  } catch (e) { console.error(logs); throw e; } finally { srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
}

(async () => {
  let n = 0;
  for (const [name, fn] of tests) { fn(); n++; console.log('ok  :', name); }
  await serverTests(); n++; console.log('ok  : the server: on by default, the switch, the dashboard view, the app view by raga and ragi, live feeds refused');
  console.log(`\n${n} kirtan library tests passed`);
})().catch((e) => { console.error(e); process.exit(1); });
