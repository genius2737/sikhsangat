// Tests for the official links in the app (src/officiallinks/logic.ts and the screens that show them).
// Run: npm run test:official-links
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { personTitle, rowName, PAGE_NAMES, LISTS, TEXT, bundled, buttonText, cleanRows, creditLine, detailOf, groupsOf, matches, sectionCounts, sectionLabel, sectionsOf, tapAction, toPlayerItem } from './logic.ts';
import { PLAY_TEXT } from '../listen/logic.ts';

const require = createRequire(import.meta.url);
const B = require('../../backend/officiallinks.js');
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const seed = (n) => JSON.parse(read(`../data/seed/${n}.json`));
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('the lists, switches and sections match the server (backend/officiallinks.js)', () => {
  assert.deepEqual(Object.keys(LISTS), B.NAMES);
  for (const n of B.NAMES) {
    assert.equal(`feat_${LISTS[n].flag}`, B.LISTS[n].flag, n);
    assert.deepEqual(LISTS[n].sections, B.LISTS[n].sections, n);
  }
});

test('artists and orators are spelled in one style; every other title stays as its source gives it', () => {
  const t = (x) => personTitle('Browse by artist', x);
  assert.equal(t('Bhai Gurdev Singh (Hazuri Ragi)'), 'Bhai Gurdev Singh (Hazoori Ragi)');
  assert.equal(t('Bhai Bhupinder Singh (Hazoori Raagi)'), 'Bhai Bhupinder Singh (Hazoori Ragi)');
  assert.equal(t('Bhai Daljit Singh (Damdami Taksaal)'), 'Bhai Daljit Singh (Damdami Taksal)');
  assert.equal(t('Bhai sadha singh'), 'Bhai Sadha Singh');
  assert.equal(t('Bhai Sahib Singh'), 'Bhai Sahib Singh', 'Sahib is the name here, not a courtesy');
  assert.equal(t('Baba Farid Ji'), 'Baba Farid Ji');
  assert.equal(personTitle('Dhadi Vaar', 'Baba Deep Singh Ji'), 'Baba Deep Singh Ji');
  const shown = ['kirtan_links', 'katha_links'].flatMap((n) => cleanRows(seed(n))).map((r) => r.title).join('\n');
  assert.doesNotMatch(shown, /Hazuri|Raagi|Taksaal|\bsingh\b/);
});

test('every list names its own page in its search box, never "Search in Search names"', () => {
  assert.deepEqual(Object.keys(PAGE_NAMES), Object.keys(LISTS));
  for (const [list, title] of [['katha_links', TEXT.kathaTitle], ['videos_links', TEXT.videosTitle], ['speeches_links', TEXT.speechesTitle], ['dhadi_links', TEXT.dhadiTitle], ['history_links', TEXT.historyTitle]])
    assert.equal(PAGE_NAMES[list].en, title);
  for (const [list, n] of Object.entries(PAGE_NAMES)) for (const l of ['en', 'pa', 'hi']) assert.ok(n[l], `${list} ${l}`);
  assert.match(read('./OfficialLinks.tsx'), /name=\{PAGE_NAMES\[list\]\}/);
  assert.match(read('../../app/news.tsx'), /const NAME = \{ en: 'News'[\s\S]*<ScopedBox scope="other" name=\{NAME\}/);
});

test('a page row says Read the page here (the same words as the Listen tab and Radio; owner v5); a SikhNet Play or SikhLive.com row says Plays here (19 Dec 2026)', () => {
  assert.equal(TEXT.opens, 'Read the page here');
  assert.equal(TEXT.opens, PLAY_TEXT.opensSite);
  const r = cleanRows(seed('katha_links'))[0];
  assert.equal(tapAction(r), 'open'); assert.equal(buttonText(r), 'Plays here', r.url);
  assert.equal(buttonText({ ...r, url: 'https://sikhlive.com/Kirtan1.html' }), 'Plays here');
  assert.equal(buttonText({ ...r, url: 'https://www.sikh-history.com/a.html' }), 'Read the page here');
  assert.equal(tapAction({ ...r, url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }), 'embed'); assert.equal(buttonText({ ...r, url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }), 'Plays here');
});

test('cleanRows: the server answer or the bundled list, shown rows with an https link only', () => {
  const rows = cleanRows({ items: [
    { id: 'a', title: 'A', section: 'Katha', url: 'https://x.org/a', credit: 'X' },
    { id: 'b', title: 'B', section: 'Katha', url: 'http://x.org/b' },
    { id: 'c', title: '', url: 'https://x.org/c' },
    { id: 'd', title: 'D', url: 'https://x.org/d', status: 'needs review' },
    { id: 'e', title: 'E', url: 'https://x.org/e', stream: 'http://x.org/live' },
    { id: 'a', title: 'A again', url: 'https://x.org/a2' },
  ] });
  assert.deepEqual(rows.map((r) => r.id), ['a', 'e']);
  assert.ok(!('stream' in rows[1]), 'an http stream is dropped');
  assert.equal(cleanRows(seed('history_links')).length, 123, 'bundled: every Sikh History topic, before the server answers');
  assert.equal(cleanRows([{ id: 'y', title: 'Y', url: 'https://x.org/y', year: '1699' }])[0].year, '1699', 'the year is kept');
  for (const n of ['videos_links', 'speeches_links']) assert.equal(cleanRows(seed(n)).length, seed(n).filter((r) => r.status !== 'needs review').length, n);
  // Turban tying (and Gatka) wait for review: never in the bundled list; the server sends them when feat_gatka_turban shows them.
  assert.equal(seed('videos_links').filter((r) => r.section === 'Turban tying').length, 6);
  assert.ok(bundled(seed('videos_links')).every((r) => r.section === 'Videos'));
});

test('sections and groups keep the source order; search finds names, groups and sites', () => {
  const rows = cleanRows(seed('dhadi_links'));
  assert.deepEqual(sectionsOf('dhadi_links', rows), ['Dhadi Vaar', 'SikhSong']);
  const dhadi = groupsOf(rows, 'Dhadi Vaar');
  assert.ok(dhadi.length > 20, 'one group per dhadi jatha or kavishar');
  assert.equal(dhadi[0].name, 'SikhLive.com dhadi vaaran');
  const hits = groupsOf(rows, '', 'chamkaur');
  assert.ok(hits.length >= 2 && hits.every((g) => g.rows.every((r) => matches(r, 'chamkaur'))));
  assert.equal(groupsOf(rows, 'SikhSong', 'zzzz-nothing').length, 0);
  assert.deepEqual(sectionsOf('videos_links', bundled(seed('videos_links'))), ['Videos']);
  assert.deepEqual(sectionsOf('speeches_links', cleanRows(seed('speeches_links'))), ['Speeches']);
  assert.deepEqual(sectionsOf('katha_links', cleanRows(seed('katha_links'))), ['Katha', 'Browse by orator', 'Kirtan with katha']);
  // Browse by artist: every ragi and jatha, the SikhNet Play directory grouped by first letter.
  const artists = groupsOf(cleanRows(seed('kirtan_links')), 'Browse by artist');
  assert.ok(artists.some((g) => g.name === 'SikhLive.com ragis and jathas'));
  assert.ok(artists.filter((g) => /^SikhNet Play artists: /.test(g.name)).length >= 20);
});

test('a row with an official https stream plays in the player bar, with the page and the credit', () => {
  const r = { id: 'x', title: 'Live', section: 'Katha', group: 'G', site: 'SikhLive.com', url: 'https://sikhlive.com/x.htm', credit: 'SikhLive.com', stream: 'https://example.org/live' };
  assert.equal(tapAction(r), 'play'); assert.equal(buttonText(r), 'Plays here');
  const it = toPlayerItem(r);
  assert.equal(it.url, 'https://example.org/live'); assert.equal(it.page, r.url); assert.equal(it.credit, 'Source: SikhLive.com');
  assert.equal(detailOf(r), 'G · SikhLive.com');
  assert.equal(detailOf({ ...r, year: '1699' }), '1699 · G · SikhLive.com', 'a chronology event shows its year first');
});

test('Sikh History: seven sections in the owner\'s order, each with its count', () => {
  const rows = cleanRows(seed('history_links'));
  const secs = sectionsOf('history_links', rows);
  assert.deepEqual(secs, ['The 10 Guru Sahib', 'Gurus family and early Sikhs', 'Early Gursikhs', 'Chronology', 'Bhakti movement and Bhagats', 'Sikh life', 'Warriors and martyrs']);
  const c = sectionCounts(rows);
  assert.deepEqual(secs.map((s) => sectionLabel(s, c[s])), ['The 10 Guru Sahib · 12', 'Gurus family and early Sikhs · 10', 'Early Gursikhs · 23', 'Chronology · 37', 'Bhakti movement and Bhagats · 6', 'Sikh life · 12', 'Warriors and martyrs · 23']);
  assert.deepEqual(groupsOf(rows, 'Sikh life').map((g) => `${g.name} ${g.rows.length}`), ['Sikh life, part 1 8', 'Sikh life, part 2 3', 'Sikh life, part 3 1']);
  assert.deepEqual(groupsOf(rows, 'Chronology').map((g) => g.name), ['The 1500s', 'The 1600s', 'The 1700s', 'The 1800s', 'The 1900s']);
  assert.equal(groupsOf(rows, 'Gurus family and early Sikhs')[0].rows[0].title, 'Mata Tripta ji');
});

test('the credit line names every source once', () => {
  const line = creditLine(cleanRows(seed('katha_links')));
  assert.match(line, /SikhNet \(play\.sikhnet\.com\)/); assert.match(line, /SikhLive\.com/);
  assert.match(line, /not affiliated/);
});

test('the screens: one folder each, behind its own switch; kirtan and paath inside the existing screens', () => {
  const more = read('../../app/(tabs)/more.tsx');
  for (const [flag, route, list] of [['katha', 'katha', 'katha_links'], ['videos', 'videos', 'videos_links'], ['speeches', 'speeches', 'speeches_links'], ['dhadi', 'dhadi', 'dhadi_links'], ['history', 'history', 'history_links']]) {
    assert.match(more, new RegExp(`on\\('${flag}'\\) \\? <ArchTile[^>]*href="/${route}"`), `${route} in More`);
    assert.match(read(`../../app/${route}.tsx`), new RegExp(`<LinksFolder list="${list}"`), `${route} shows ${list}`);
    assert.equal(LISTS[list].flag, flag);
  }
  assert.match(read('./LinksFolder.tsx'), /if \(!on\(LISTS\[list\]\.flag\)\)/, 'each folder checks its own switch');
  assert.match(read('../kirtanlibrary/KirtanLibraryView.tsx'), /on\('sources'\) \? <OfficialLinks list="kirtan_links"/, 'the Kirtan library view (Listen > Kirtan and More)');
  assert.match(read('../../app/paath/index.tsx'), /on\('sources'\) \? <OfficialLinks list="paath_links"/);
  // History is built on the existing Gurus history: it opens the Gurus screen, and Gurus no longer holds the list.
  const hist = read('../../app/history.tsx');
  assert.match(hist, /useGurus\(\)[\s\S]*router\.push\('\/gurus'\)/);
  assert.match(hist, /\{\[\.\.\.\(gurusCard \? \[gurusCard\] : \[\]\), \.\.\.\(sakhisCard \? \[sakhisCard\] : \[\]\), \.\.\.own\.map\(/, 'the Gurus timeline is the first row of Sikh History, above our own pages');
  assert.equal(hist.match(/\bgurusCard\b/g).length, 4, 'and it is there once');
  assert.doesNotMatch(read('../../app/gurus.tsx'), /list="history_links"/);
  // One Sikh History folder, reachable from Home and More.
  assert.match(read('../../app/(tabs)/index.tsx'), /on\('history'\) \? <ArchTile[^>]*label=\{ct\(.Sikh History.\)\} href="\/history"/, 'Sikh History on Home');
  assert.match(more, /label=\{ct\(.Sikh History.\)\}[^>]*href="\/history"/);
  const cfg = read('../content.tsx');
  assert.match(cfg, /feat_katha: 'on', feat_videos: 'on', feat_history: 'on'/, 'Katha, Videos and Sikh History are shipped: on by default in the app too');
  assert.match(cfg, /feat_speeches: 'off', feat_dhadi: 'off'/);
  const comp = read('./OfficialLinks.tsx');
  assert.match(comp, /<SearchBox /, "the search box is the app's search box");
  assert.match(read('../library/components.tsx'), /export function SearchBox[\s\S]*?<TextBox/, 'and that box is the app TextBox');
  assert.doesNotMatch(comp, /\bTextInput\b/);
});

test('Videos: every row is a YouTube video that plays inside the app, and one opening line serves phone and website', () => {
  const rows = bundled(seed('videos_links'));
  assert.ok(rows.length >= 20 && rows.every((r) => tapAction(r) === 'embed' && buttonText(r) === TEXT.plays));
  assert.ok(!('videosIntroWeb' in TEXT), 'nothing on this page is for the phone app only any more');
  assert.ok(read('../../app/videos.tsx').includes('intro={TEXT.videosIntro}'));
});

test('Amritvela Trust: recordings show their date or event and duration, on the Amritvela screen', () => {
  const rows = bundled(seed('amritvela_links'));
  assert.ok(rows.length > 250);
  assert.deepEqual(sectionsOf('amritvela_links', rows), ['SikhNet', 'Apple Music', 'YouTube'], 'SoundCloud and other sites wait for review');
  const day = rows.find((r) => r.event === '20 Oct 2020, Chaliya 2020 Day 1');
  assert.equal(detailOf(day), `20 Oct 2020, Chaliya 2020 Day 1 · ${day.duration} · ${day.group} · SikhNet`);
  assert.equal(buttonText(day), 'Plays here', 'a SikhNet Play track plays in the app’s own player (19 Dec 2026)');
  assert.equal(buttonText(rows.find((r) => r.site === 'Apple Music')), 'Plays here');
  assert.ok(matches(day, 'chaliya day 1'));
  assert.match(read('../../app/amritvela.tsx'), /<OfficialLinks list="amritvela_links"/);
});

test('Meditative Gurbani: folders of recordings that play here; our own come only from the server', () => {
  const rows = bundled(seed('meditative_links'));
  assert.deepEqual(bundled(seed('meditative_app')), rows, 'the list inside the app is the same one'); assert.match(read('./hooks.ts'), /import\('@\/data\/seed\/meditative_app\.json'\)/);
  assert.doesNotMatch(JSON.stringify(seed('meditative_app')), /kirtan-local|workers\.dev/, 'no address of the live server inside the app');
  assert.equal(rows.length, 70); assert.ok(rows.every((r) => tapAction(r) === 'embed' && buttonText(r) === 'Plays here'));
  assert.deepEqual(groupsOf(rows, '').map((g) => g.rows.length), [8, 7, 28, 17, 10]);
  assert.match(read('./OfficialLinks.tsx'), /groups\.length > FOLD_FROM \|\| list === 'meditative_links'/, 'always folders');
  assert.match(read('../../app/meditative.tsx'), /<LinksFolder list="meditative_links"/);
  const all = cleanRows(seed('meditative_links')), own = all.filter((r) => r.stream);
  assert.deepEqual([all.length, own.length], [119, 49]); assert.ok(own.every((r) => tapAction(r) === 'play'));
  const moved = cleanRows(seed('meditative_links'), 'https://localhost:8790/').filter((r) => r.stream);
  assert.ok(moved.length === 49 && moved.every((r) => /^https:\/\/localhost:8790\/api\/kirtan-local\/[0-9a-f]{16}$/.test(r.stream) && r.url === r.stream && tapAction(r) === 'play'), 'our own play from the server the app talks to');
  assert.equal(cleanRows([{ id: 'x', title: 'X', url: 'https://example.org/a.mp3', stream: 'https://example.org/a.mp3' }], 'https://s')[0].stream, 'https://example.org/a.mp3');
});

test('our own row shows Pause only while it plays, and says so to a screen reader', () => {
  const page = read('./OfficialLinks.tsx');
  assert.match(page, /const playing = mine && phase !== 'paused' && phase !== 'error'/, 'a paused or failed one shows Play again');
  assert.match(page, /<PlayMark playing=\{playing\} current=\{mine\} \/>/);
  assert.match(page, /ct\(playing \? 'Pause \{title\}' : 'Play \{title\}'/);
});

test('without the internet the page says that playing needs it, as SikhNet Play does', () => {
  assert.match(read('./OfficialLinks.tsx'), /API_URL && !online && !reading \?[^\n]*LABELS\[chromeLang\]\.offline/);
});

test('the number after a name never stands alone on the next line', () => {
  const page = read('./OfficialLinks.tsx');
  assert.equal(page.split('\\u00a0·\\u00a0${g.rows.length}').length, 3); assert.doesNotMatch(page, /· \$\{g\.rows\.length\}/);
});

test('a row of plain words is said in the app language, a name stays as it is written', () => {
  const ct = (en, v = {}) => `<${en.replace(/\{(\w+)\}/g, (_, k) => v[k])}>`;
  assert.equal(rowName('Katha artists: B', ct), '<Katha artists: B>'); assert.equal(rowName('Podcasts', ct), '<Podcasts>');
  for (const name of ['Live Recordings', 'Top Gurbani Charts', 'Gurbani Jukebox', 'Single Tracks & All Albums', 'SikhLive Katha (all artists)']) assert.equal(rowName(name, ct), `<${name}>`);
  for (const name of ['Bhai Pinderpal Singh (Ludhiana)', 'Kirtan Fi', 'Anuradha Paudwal', 'Gaavani', 'Simran Kaur']) assert.equal(rowName(name, ct), name);
  assert.match(read('./OfficialLinks.tsx'), /const nameOf = [^\n]*named\(r\.title\)/);
  assert.match(read('../../app/sikhnet-play.tsx'), /label=\{named\(name\)/, 'the same names on SikhNet Play\'s own page');
  // What stands after the name; a bani by its own name; in English a row is as its source writes it.
  const bani = (id) => `bani ${id}`, date = (d) => `day ${d}`, en = (s) => s;
  for (const [title, said] of [['Kirtan artists: A', '<Kirtan artists: A>'], ['Mool Mantar, 11 hours', '<Mool Mantar>, <11 hours>'], ['Tirath naava (pauri 6)', 'Tirath naava (<pauri 6>)'], ['Naam Simran 5', '<Naam Simran> 5'],
    ['Waheguru Simran, 15 Oct 2015, Bhai Gurpreet Singh', '<Waheguru simran>, day 15 Oct 2015, Bhai Gurpreet Singh'], ['Har har mukande (Jaap Sahib)', 'Har har mukande (bani 4)'], ['Jap Ji Sahib (Giani Ram Singh Ji)', 'bani 2 (Giani Ram Singh Ji)'],
    ['Simran (Joy), Bhai Niranjan Singh (Jawaddi Kalan)', '<Simran> (<Joy>), Bhai Niranjan Singh (Jawaddi Kalan)'], ['Anand Sahib (Bhai Jarnail Singh (Damdami Taksal), Nitnem)', 'bani 10 (Bhai Jarnail Singh (Damdami Taksal), <Nitnem>)'], ['Sampuran Rehiraas Sahib', '<Sampuran Rehiraas Sahib>'],
    ['Choupai Sahib LongVersion', 'bani 9 (<long version>)'], ['Dharam Yudh Morcha vol-3', '<Dharam Yudh Morcha>, <part 3>'], ['Bhai Balbir Singh on SikhNet Play', '<Bhai Balbir Singh on SikhNet Play>']]) {
    assert.equal(rowName(title, ct, { bani, date }), said); assert.equal(rowName(title, en, { bani, date }), title);
  }
  for (const t of ['Anand Sahib Viakhya Part 01', 'Sukhmani Simren', 'Shabad Hazare Kirtan']) assert.equal(rowName(t, ct, { bani, date }), t, 'not the bani itself');
});

test('every plain word of a row has its Punjabi and Hindi, and no other row of the lists is half said', async () => {
  const { chromeText, loadWords } = await import('../words/words.ts'); await loadWords('pa');
  const { baniOfTitle } = (await import('node:module')).createRequire(import.meta.url)('../../backend/baniaudio.js');
  const source = read('./rowName.ts'), asked = new Set([...source.slice(source.indexOf('const PLAIN'), source.indexOf(']);')).replace(/^ *\/\/.*$/gm, '').matchAll(/'([^'\n]+)'/g)].map((m) => m[1]));
  for (const k of asked) for (const [lang, letters] of [['pa', /[\u0A00-\u0A7F]/], ['hi', /[\u0900-\u097F]/]]) assert.match(chromeText(lang, k), letters, `${k} has no ${lang}`);
  for (const f of ['kirtan', 'katha', 'videos', 'speeches', 'dhadi', 'paath', 'meditative']) {
    for (const r of cleanRows(JSON.parse(read(`../data/seed/${f}_links.json`)))) for (const lang of ['pa', 'hi']) {
      const ids = [], name = rowName(r.title, (en, v) => chromeText(lang, en, v), { bani: (id) => { ids.push(id); return 'ਬ'; }, date: () => 'ਬ' });
      assert.doesNotMatch(name.replace(/\(.*|, .*/, ''), /^(?=.*[A-Za-z]{2})(?=.*[\u0900-\u0A7F])(?!SikhLive |SikhNet |SGPC )/, `${r.title} is half said: ${name}`);
      // The bani is the one the reader's own rule finds in that title (backend/baniaudio.js), where that rule knows it.
      const rule = baniOfTitle(r.title.replace(/ \(.*/, '')); if (ids.length && rule && !/\((?:Anand|Sukhmani|Jaap) Sahib\)$/.test(r.title)) assert.equal(ids[0], Number(rule.id ?? rule), r.title);
    }
  }
});

let n = 0;
for (const [name, fn] of tests) { await fn(); n++; console.log('ok  :', name); }
console.log(`\n${n} official links app tests passed`);
