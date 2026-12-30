// Tests for News in the app (src/news/logic.ts, app/news.tsx). Run: npm run test:news
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire, stripTypeScriptTypes } from 'node:module';
import * as L from './logic.ts';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

const reply = {
  sources: [{ id: 'sgpc', name: 'SGPC (official)', lang: 'Punjabi and English', site: 'https://sgpc.net/', official: true }, { id: 'nawanzamana', name: 'Nawan Zamana', lang: 'Punjabi', site: 'https://nawanzamana.in/', official: false }],
  topics: [{ id: 'panth', label: 'Gurdwaras and Panth' }, { id: 'punjab', label: 'Punjab' }, { id: 'abroad', label: 'Sikhs abroad' }, { id: 'other', label: 'Other news' }],
  items: [
    { id: 'a', title: 'Fixture: a notice', snippet: 'Short.', link: 'https://sgpc.net/a/', source: 'sgpc', sourceName: 'SGPC (official)', published: '2026-11-25T06:00:00.000Z', topic: 'panth' },
    { id: 'b', title: 'ਫਿਕਸਚਰ: ਪੰਜਾਬ', snippet: '', link: 'https://nawanzamana.in/?p=1', source: 'nawanzamana', sourceName: 'Nawan Zamana', published: '2026-11-24T06:00:00.000Z', topic: 'punjab' },
    { id: 'c', title: 'Bad link', snippet: '', link: 'javascript:alert(1)', source: 'sgpc', sourceName: 'SGPC (official)', published: '2026-11-25T06:00:00.000Z', topic: 'panth' },
    { id: 'd', title: 'Plain http', snippet: '', link: 'http://sgpc.net/x', source: 'sgpc', sourceName: 'SGPC (official)', published: '2026-11-25T06:00:00.000Z', topic: 'panth' },
  ],
  fetchedAt: '2026-11-25T06:30:00.000Z',
};

test('parseNews: keeps what the screen uses; items without a safe https link are dropped', () => {
  const v = L.parseNews(reply);
  assert.equal(v.items.length, 2);
  assert.deepEqual(v.items.map((i) => i.id), ['a', 'b']);
  assert.equal(v.sources[0].official, true);
  assert.equal(L.parseNews({}), null);
  assert.equal(L.parseNews(null), null);
});

test('isSafeLink: https pages only', () => {
  assert.ok(L.isSafeLink('https://sgpc.net/a/'));
  for (const bad of ['http://sgpc.net', 'javascript:alert(1)', 'sangatsaathi://x', 'https://user:pw@sgpc.net/', '', 5, null]) assert.ok(!L.isSafeLink(bad), String(bad));
});

test('cleanPrefs: only lists of ids and a true/false, nothing else is kept', () => {
  assert.deepEqual(L.cleanPrefs({ hiddenTopics: ['punjab', 'punjab', 7], hiddenSources: ['sgpc'], name: 'x' }), { hiddenTopics: ['punjab'], hiddenSources: ['sgpc'], calm: true });
  assert.equal(L.cleanPrefs({ calm: false }).calm, false, 'the calm view stays off once turned off');
  assert.equal(L.cleanPrefs({ calm: 'no' }).calm, true, 'anything else keeps the calm default');
  assert.equal(L.DEFAULT_PREFS.calm, true, 'the calm view is on by default');
  assert.deepEqual(L.cleanPrefs(null), L.DEFAULT_PREFS);
  assert.deepEqual(L.toggle(['a'], 'a'), []);
  assert.deepEqual(L.toggle([], 'a'), ['a']);
});

test('visibleItems: the person\'s topics and sources, and the one topic picked', () => {
  const v = L.parseNews(reply);
  assert.equal(L.visibleItems(v.items, L.DEFAULT_PREFS, null).length, 2);
  assert.deepEqual(L.visibleItems(v.items, { ...L.DEFAULT_PREFS, hiddenSources: ['sgpc'] }, null).map((i) => i.id), ['b']);
  assert.deepEqual(L.visibleItems(v.items, { ...L.DEFAULT_PREFS, hiddenTopics: ['punjab'] }, null).map((i) => i.id), ['a']);
  assert.deepEqual(L.visibleItems(v.items, L.DEFAULT_PREFS, 'punjab').map((i) => i.id), ['b']);
});

test('shownTopic: a topic picked before the topics changed (Sikh news on or off) falls back to All', () => {
  const four = [{ id: 'punjab', label: 'Punjab' }, { id: 'panth', label: 'Panth' }];
  const five = [{ id: 'sikh-news', label: 'Sikh news' }, { id: 'gurdwara', label: 'Gurdwara and SGPC' }];
  assert.equal(L.shownTopic('panth', four), 'panth');
  assert.equal(L.shownTopic('panth', five), null);
  assert.equal(L.shownTopic(null, five), null);
  assert.equal(L.shownTopic('gurdwara', five), 'gurdwara');
  const src = readFileSync(new URL('../../app/news.tsx', import.meta.url), 'utf8');
  assert.match(src, /const topic = shownTopic\(chosen, topics\);/, 'the screen filters by the topic it still offers');
  assert.match(src, /value=\{topic \?\? ''\}/, 'the lit tab is the topic it filters by');
});

test('calmKind: Sikh community news over party politics, from words in the headline (sample titles)', () => {
  const community = ['Nagar kirtan marks Gurpurab in Surrey', 'Langar seva at Gurdwara feeds flood-hit families', 'Prakash Purab samagam at Takht Sri Patna Sahib',
    'Chief Minister joins langar seva on Gurpurab', 'Sikh youth camp teaches gatka and dastar', 'Sad news: elderly sewadar passes away',
    'ਗੁਰਪੁਰਬ ਮੌਕੇ ਨਗਰ ਕੀਰਤਨ ਸਜਾਇਆ', 'ਗੁਰਦੁਆਰਾ ਸਾਹਿਬ ਵਿਖੇ ਲੰਗਰ ਦੀ ਸੇਵਾ', 'गुरपर्व पर नगर कीर्तन निकाला गया'];
  const political = ['Akali Dal slams AAP government over SGPC polls', 'SAD, BJP talks on seat sharing', 'Congress names candidates for Vidhan Sabha bypoll',
    'Minister announces new road project', 'MPs walk out of Parliament', 'Kirtan darbar row: party leaders trade charges in election season',
    'ਅਕਾਲੀ ਦਲ ਨੇ ਚੋਣਾਂ ਲਈ ਉਮੀਦਵਾਰ ਐਲਾਨੇ', 'ਮੰਤਰੀ ਨੇ ਨਵੀਂ ਸਕੀਮ ਦਾ ਐਲਾਨ ਕੀਤਾ', 'मुख्यमंत्री ने बैठक की', 'भाजपा और कांग्रेस में टकराव'];
  const general = ['Weather warning for Punjab', 'Sikh student wins science award', 'Fixture: a notice'];
  for (const t of community) assert.equal(L.calmKind(t), 'community', t);
  for (const t of political) assert.equal(L.calmKind(t), 'political', t);
  for (const t of general) assert.equal(L.calmKind(t), 'general', t);
  assert.equal(L.calmKind(''), 'general');
});

test('calmKind: Sikh institutions stay even when a party or an election is named in passing (SGPC, Akal Takht)', () => {
  const stays = [
    'SGPC elections: enrolment of Sikh voters opens next month', 'SGPC president election: Dhami re-elected for a fifth term',
    'SGPC polls: draft voter lists published', 'Akal Takht summons Akali Dal chief over 2015 sacrilege cases',
    'Akal Takht Jathedar asks Sikhs to stay away from political rallies on Gurpurab', 'Jathedar: no party will be allowed to use Takht for politics',
    'Akal Takht condemns attacks on Sikhs abroad', 'Sukhbir Badal declared tankhaiya by Akal Takht', 'Panj Pyare at Takht Sri Patna Sahib announce decision',
    'DSGMC elections: counting today', 'Gurdwara committee elections held peacefully in Haryana', 'Jathedar slams Congress over 1984 remarks',
    'ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ ਚੋਣਾਂ ਲਈ ਵੋਟਰ ਸੂਚੀਆਂ ਜਾਰੀ', 'ਅਕਾਲ ਤਖ਼ਤ ਦੇ ਜਥੇਦਾਰ ਨੇ ਅਕਾਲੀ ਦਲ ਦੇ ਪ੍ਰਧਾਨ ਨੂੰ ਤਲਬ ਕੀਤਾ',
    'अकाल तख्त के जत्थेदार का बयान: सिख पार्टी की राजनीति से दूर रहें', 'शिरोमणि गुरुद्वारा प्रबंधक कमेटी चुनाव के लिए मतदाता सूची',
  ];
  const party = [
    'Akali Dal slams AAP government over SGPC polls', 'SAD names candidates for SGPC polls', 'BJP, Congress trade charges over SGPC elections',
    'Akal Takht row ahead of Vidhan Sabha polls', 'SGPC chief to contest Lok Sabha seat', 'Jathedar meets party leaders on seat sharing',
    'ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ ਚੋਣਾਂ: ਅਕਾਲੀ ਦਲ ਨੇ ਉਮੀਦਵਾਰ ਐਲਾਨੇ', 'एसजीपीसी चुनाव पर भाजपा का कांग्रेस पर निशाना',
  ];
  for (const t of stays) assert.equal(L.calmKind(t), 'community', t);
  for (const t of party) assert.equal(L.calmKind(t), 'political', t);
  // Without a Sikh institution the plain party test still holds.
  assert.equal(L.calmKind('Congress names candidates for Vidhan Sabha bypoll'), 'political');
  assert.equal(L.calmKind('Weather warning for Punjab'), 'general');
});

test('calmList: the calm view leaves out political headlines, never the owner\'s own items; off shows all', () => {
  const it = (id, title, own) => ({ id, title, snippet: '', link: 'https://sgpc.net/' + id, source: 'sgpc', sourceName: 'SGPC (official)', published: '', topic: 'panth', ...(own ? { own: true, text: 'x' } : {}) });
  const list = [it('a', 'Nagar kirtan marks Gurpurab'), it('b', 'Akali Dal slams AAP over polls'), it('c', 'Weather warning'), it('d', 'Election note from the team', true)];
  assert.deepEqual(L.calmList(list, true), { items: [list[0], list[2], list[3]], hidden: 1 });
  assert.deepEqual(L.calmList(list, false), { items: list, hidden: 0 });
  assert.equal(L.TEXT.calmHidden(1), '1 headline about politics or crime is left out.');
  assert.equal(L.TEXT.calmHidden(3), '3 headlines about politics or crime are left out.');
});

test('M36: crime, violence and separatism are left out; remembrance, relief and a Sikh institution\'s own word stay', () => {
  const harsh = ['Khalistan Link in arms case', 'Punjab Under Siege', 'Two killed in shooting near Amritsar', 'Gangster arrested in Ludhiana', 'Terror module busted, grenades seized',
    'Heroin seized at border, three arrested', 'NIA raids 12 places in Punjab', 'SFJ calls for referendum in Canada', 'Man arrested after attack on Gurdwara', 'Khalistan slogans raised near Akal Takht',
    'ਗੈਂਗਸਟਰ ਨੇ ਗੋਲੀਆਂ ਚਲਾਈਆਂ', 'ਖ਼ਾਲਿਸਤਾਨ ਪੱਖੀ ਨਾਅਰੇ', 'ਪੁਲਿਸ ਨੇ ਤਿੰਨ ਗ੍ਰਿਫ਼ਤਾਰ ਕੀਤੇ', 'आतंकी हमला, दो की हत्या', 'खालिस्तान समर्थक गिरफ्तार'];
  const stays = ['Akal Takht condemns attacks on Sikhs abroad', 'Samagam remembers those killed in 1984', 'Police help sangat at Nagar Kirtan', 'Anti-drug seva camp at Gurdwara', 'SGPC appeals for calm after violence',
    'Sikh student wins science award', 'Weather warning for Punjab', 'Fireworks and lights for Bandi Chhor Divas', 'ਗੁਰਪੁਰਬ ਮੌਕੇ ਨਗਰ ਕੀਰਤਨ ਸਜਾਇਆ', 'गुरपर्व पर नगर कीर्तन निकाला गया'];
  for (const t of harsh) assert.equal(L.calmKind(t), 'harsh', t);
  for (const t of stays) assert.notEqual(L.calmKind(t), 'harsh', t);
});
test('M36: a paper that is mostly politics and crime just now keeps only its community news in the calm view', () => {
  let n = 0;
  const it = (source, title, own) => ({ id: 'x' + n++, title, snippet: '', link: 'https://x.example/', source, sourceName: source, published: '', topic: 'sikh-news', ...(own ? { own: true, text: 'x' } : {}) });
  const heavy = [it('a', 'BJP slams Congress'), it('a', 'Two killed in shooting'), it('a', 'A strange turn of events'), it('a', 'Langar seva for flood families')];
  const light = [it('b', 'A strange turn of events too'), it('b', 'Kirtan darbar in Surrey'), it('b', 'Sikh student wins award'), it('b', 'Election day')];
  const all = [...heavy, ...light, it('own', 'Our note', true)];
  assert.deepEqual([...L.heavySources(all)], ['a']);
  const r = L.calmList(all, true);
  assert.deepEqual(r.items.map((x) => x.title), ['Langar seva for flood families', 'A strange turn of events too', 'Kirtan darbar in Surrey', 'Sikh student wins award', 'Our note']);
  assert.equal(r.hidden, 4);
  // One topic is judged by the whole list, and a paper with few headlines is not judged at all.
  assert.deepEqual(L.calmList([heavy[2]], true, all).items, []);
  assert.deepEqual(L.calmList(heavy.slice(1, 3), true).items.length, 1);
  assert.equal(L.calmList(all, false).hidden, 0);
});
test('M40 and M22: the Photo Gallery row shows only with photos, and the search box names News', () => {
  const screen = read('../../app/news.tsx');
  assert.match(screen, /news && news\.gallery > 0 \? \(/);
  assert.equal((screen.match(/news-gallery'/g) || []).length, 1);
  assert.match(screen, /<ScopedBox scope="other" name=\{NAME\}/);
  assert.match(screen, /NAME = \{ en: 'News', pa: 'ਖ਼ਬਰਾਂ', hi: 'समाचार' \}/);
});

test('News is fetched before it is opened, once: from the tiles that lead to it, and only when the saved list is old', () => {
  const now = 1800000000000;
  assert.equal(L.warmNeeded(null, now), true, 'nothing saved: the first opening would wait');
  assert.equal(L.warmNeeded({ savedAt: now - 60000 }, now), false);
  assert.equal(L.warmNeeded({ savedAt: now - L.WARM_MS - 1 }, now), true);
  assert.equal(L.warmNeeded({ savedAt: now + 5000 }, now), true, 'a clock set back does not stop it for good');
  assert.match(read('../../app/(tabs)/more.tsx'), /useNewsReady\(\)/);
  assert.match(read('../../app/(tabs)/index.tsx'), /useNewsReady\(\)/);
  assert.match(read('../../app/news.tsx'), /loadNews\(force\)/, 'the screen uses the same request');
  assert.match(read('./feed.ts'), /asking \?\?= /, 'one request at a time');
});

test('savedFirst: the saved list shows at once, unless the fresh one is already here; a damaged cache shows nothing', () => {
  const v = L.parseNews(reply);
  const text = L.cacheText(v, 1700000000000);
  assert.equal(L.savedFirst(text, false).news.items.length, 2);
  assert.equal(L.savedFirst(text, false).savedAt, 1700000000000);
  assert.equal(L.savedFirst(text, true), null, 'the fresh list is never replaced by the saved one');
  assert.equal(L.savedFirst('{bad', false), null);
  assert.equal(L.savedFirst(null, false), null);
});

test('the screen: saved list first while the new one loads, and the calm view with Show all', () => {
  const screen = read('../../app/news.tsx');
  assert.match(screen, /AsyncStorage\.getItem\(CACHE_KEY\)\.then\(\(text\) => \{ const old = savedFirst\(text, fresh\.current\); if \(old\) setNews\(\(n\) => n \?\? old\.news\); \}\)/, 'the saved list shows before the fresh one');
  assert.match(screen, /fresh\.current = true;\s*setNews\(v\)/, 'a fresh list marks itself so the saved one cannot replace it');
  assert.match(screen, /T\.refreshing/, 'says the saved list is showing while new ones load');
  assert.match(screen, /calmList\(news \? visibleItems\(news\.items, prefs, topic\) : \[\], prefs\.calm, news\?\.items\)/);
  assert.match(screen, /<SwitchRow label=\{T\.calmLabel\}[^\n]*value=\{prefs\.calm\}/, 'the calm view is a switch in Alerts and choices');
  assert.match(screen, /onPress=\{\(\) => save\(\{ \.\.\.prefs, calm: false \}\)\}/, 'Show all turns it off');
  assert.match(screen, /onPress=\{\(\) => save\(\{ \.\.\.prefs, calm: true \}\)\}/, 'and there is a way back');
});

test('timeAgo: plain times', () => {
  const now = Date.parse('2026-11-25T07:00:00.000Z');
  assert.equal(L.timeAgo('2026-11-25T06:59:40.000Z', now), 'just now');
  assert.equal(L.timeAgo('2026-11-25T06:55:00.000Z', now), '5 min ago');
  assert.equal(L.timeAgo('2026-11-25T04:00:00.000Z', now), '3 h ago');
  assert.equal(L.timeAgo('2026-11-24T06:00:00.000Z', now), 'yesterday');
  // Older than a week: the date in words, in the app language (a raw 2026-11-01 stood in the list).
  assert.equal(L.timeAgo('2026-11-01T06:00:00.000Z', now, 'en-GB'), '1 November 2026');
  assert.equal(L.timeAgo('2026-11-01T06:00:00.000Z', now, 'pa-IN'), '1 ਨਵੰਬਰ 2026');
  assert.equal(L.timeAgo('2026-11-01T06:00:00.000Z', now, 'hi-IN'), '1 नवंबर 2026');
  assert.match(read('../../app/news.tsx'), /timeAgo\(iso, Date\.now\(\), locale\)/);
  assert.equal(L.timeAgo('nope', now), '');
});

test('shownHeadline: our own title of the daily Hukamnama is in the app language, a paper\'s headline stays the paper\'s', () => {
  const say = (x) => ({ Hukamnama: 'ਹੁਕਮਨਾਮਾ' }[x] ?? x);
  assert.equal(L.shownHeadline('Hukamnama, 24 December', 'pa-IN', say), 'ਹੁਕਮਨਾਮਾ, 24 ਦਸੰਬਰ');
  assert.equal(L.shownHeadline('Hukamnama, 24 December', undefined, say), 'Hukamnama, 24 December');
  assert.equal(L.shownHeadline('Hukamnama from Sri Darbar Sahib', 'pa-IN', say), 'Hukamnama from Sri Darbar Sahib');
  for (const f of ['app/news.tsx', 'app/news-item.tsx']) assert.match(read('../../' + f), /shownHeadline\(i(tem)?\.title, locale, say\)/, f);
});

test('news-item: with no internet the story comes from the list saved on this phone', () => {
  const src = read('../../app/news-item.tsx');
  assert.match(src, /await loadNews\(attempt > 0\)/); assert.match(src, /readCache\(await AsyncStorage\.getItem\(CACHE_KEY\)/);
  assert.match(src, /if \(news && !find\(news\.items\)\) news = await loadNews\(true\)/, 'a story newer than the list in hand is asked for again before it is called gone');
});

test('the gallery with no internet speaks of photos, not of headlines', () => {
  assert.match(L.TEXT.galleryFailed, /photos could not be loaded/); assert.match(read('../../app/news-gallery.tsx'), /T\.galleryFailed/);
});

test('alertLink: a tap on an alert opens only the paper\'s own https link', () => {
  assert.equal(L.alertLink({ kind: 'sangat-saathi-news', url: 'https://sgpc.net/a/' }), 'https://sgpc.net/a/');
  assert.equal(L.alertLink({ kind: 'sangat-saathi-news', url: 'javascript:alert(1)' }), null);
  assert.equal(L.alertLink({ kind: 'other', url: 'https://sgpc.net/a/' }), null);
});

test('the server\'s copy of the calm view (backend/newscalm.js) is the same words and the same rules', () => {
  const ts = read('./logic.ts').replace(/\r\n/g, '\n'), js = read('../../backend/newscalm.js').replace(/\r\n/g, '\n');
  const bare = (s) => s.replace(/^export /gm, '').replace(/\s+/g, '');
  const mine = bare(stripTypeScriptTypes(ts.slice(ts.indexOf('const alt = '), ts.indexOf('// The list as the person chose it'))));
  assert.equal(bare(js.slice(js.indexOf('const alt = '), js.indexOf('module.exports'))), mine, 'copy the calm view of src/news/logic.ts into backend/newscalm.js');
  const { calmList } = createRequire(import.meta.url)('../../backend/newscalm.js');
  const items = ['Langar seva on Gurpurab', 'BJP wins the polls', 'Khalistan referendum', 'Weather today', 'SGPC president election'].map((title, i) => ({ id: String(i), title, source: 's' }));
  assert.deepEqual(calmList(items, true).items, L.calmList(items, true).items);
});

test('the screen and the wiring', () => {
  const screen = read('../../app/news.tsx');
  assert.ok(screen.includes("on('news')") && screen.includes('openLink(i.link') && !/TextInput/.test(screen), 'the screen is behind feat_news, opens papers in the in-app viewer and has no TextInput');
  assert.ok(read('../../app/(tabs)/more.tsx').includes("on('news')"), 'More has the News card');
  assert.ok(read('../../app/_layout.tsx').includes('name="news"'), 'the stack knows the News screen');
  assert.ok(/feat_news: 'off'/.test(read('../content.tsx')) && /feat_news_alerts: 'on'/.test(read('../content.tsx')), 'News is off in the bundled config; its alerts are on and wait for it (26 Dec 2026)');
  assert.ok(existsSync(new URL('../../docs/NEWS.md', import.meta.url)), 'docs/NEWS.md exists');
});

test('own items, the gallery and the story card time (owner request v4, part 3)', () => {
  const base = { sources: [{ id: 'own', name: 'x' }], topics: [], fetchedAt: '' };
  const n2 = L.parseNews({ ...base, gallery: 2, items: [
    { id: 'own-1', title: 'Langar seva', snippet: 'All welcome', text: 'All welcome.\nBring a friend.', link: '', source: 'own', sourceName: 'Sangat Saathi', published: '2026-12-01T08:00:00Z', topic: 'panth', own: true },
    { id: 'p1', title: 'No link and not ours', link: '', source: 'x', sourceName: 'X', published: '2026-12-01T08:00:00Z' },
  ] });
  assert.equal(n2.items.length, 1, 'an own item needs no link; any other item still does');
  assert.equal(n2.items[0].text, 'All welcome.\nBring a friend.');
  assert.equal(n2.gallery, 2);
  assert.equal(L.parseNews({ ...base, items: [], gallery: -1 }).gallery, 0);
  const g = L.parseGallery({ photos: [
    { id: 'abcdef0123456789', caption: 'c', credit: 'Photo by the owner', added: '2026-12-01T08:00:00Z', src: '/api/news/gallery/abcdef0123456789' },
    { id: 'abcdef0123456780', caption: 'c', credit: '', src: '/api/news/gallery/abcdef0123456780' },
    { id: 'abcdef0123456781', caption: 'c', credit: 'x', src: 'https://evil.example/x.jpg' },
  ] });
  assert.deepEqual(g.map((p) => p.id), ['abcdef0123456789'], 'only photos with a credit, from our own server');
  assert.deepEqual(L.parseGallery(null), []);
  assert.match(L.storyTime('2026-12-01T08:30:00Z'), /2026/);
  assert.match(L.storyTime('2026-12-01T08:30:00Z', 'pa-IN'), /^\d+ ਦਸੰਬਰ 2026, \d\d:\d\d$/, 'no English am or pm on a Punjabi page');
  assert.equal(L.storyTime('nope'), '');
  const screen = read('../../app/news.tsx');
  assert.ok(screen.includes("pathname: '/news-item'") && screen.includes('snippet: i.snippet, published: i.published') && screen.includes("'/news-gallery'"), 'own items open our card; papers carry their snippet and time; the gallery is under News');
  assert.ok(read('../../app/(tabs)/index.tsx').includes("router.push('/news')"), 'Home has the News card');
  for (const f of ['../../app/news-item.tsx', '../../app/news-gallery.tsx', './StoryCard.tsx']) assert.ok(!/TextInput|Linking\.|window\.open/.test(read(f)), f + ': nothing leaves the app');
});

test('Sikh news (feat_sikh_news): the flag, the offline cache and the Read full story label', () => {
  const base = { sources: [{ id: 's', name: 'S', lang: 'English', site: 'https://s.example/', official: false }], topics: [{ id: 'sikh-news', label: 'Sikh news' }],
    items: Array.from({ length: 80 }, (_, i) => ({ id: 'i' + i, title: 'Gurdwara ' + i, snippet: '', link: 'https://s.example/' + i, source: 's', sourceName: 'S', published: '2026-12-01T08:30:00Z', topic: 'sikh-news' })),
    fetchedAt: '', gallery: 0 };
  assert.equal(L.parseNews(base).sikh, false, 'sikh is false unless the server says true');
  const n = L.parseNews({ ...base, sikh: true });
  assert.equal(n.sikh, true);
  const back = L.readCache(L.cacheText(n, 1700000000000));
  assert.equal(back.savedAt, 1700000000000);
  assert.equal(back.news.items.length, L.CACHE_ITEMS, 'the cache never holds more than CACHE_ITEMS headlines');
  assert.equal(back.news.sikh, true);
  assert.equal(L.readCache(null), null); assert.equal(L.readCache('not json'), null);
  assert.equal(L.readCache(JSON.stringify({ savedAt: 1, news: { items: 'x' } })), null, 'a damaged cache shows nothing');
  assert.equal(L.readCache(JSON.stringify({ savedAt: 1, news: { ...base, items: [{ ...base.items[0], link: 'javascript:alert(1)' }] } })).news.items.length, 0, 'a cached item is checked again: no unsafe link');
  assert.equal(L.TEXT.readFull, 'Read full story');
  const screen = read('../../app/news.tsx');
  assert.ok(screen.includes('T.readFull') && screen.includes('news.sikh') && screen.includes('CACHE_KEY') && screen.includes('T.offlineNote'), 'the screen shows the label, and the saved list with a note when offline');
});
test('a Punjabi or Hindi headline keeps room for its vowel signs (docs/DESIGN-RULES.md)', () => {
  const screen = read('../../app/news.tsx');
  // The 18 px headline used to set 26 for every headline that was not Gurmukhi, so a Hindi one lost typo()'s 1.7.
  assert.ok(screen.includes('lineHeight: g ? GURMUKHI_LINE(18) : latinText(headline) ? 26 : HINDI_LINE_18'), 'Gurmukhi, Latin and Hindi each get their line height');
  assert.ok(/const HINDI_LINE_18 = Math\.round\(18 \* 1\.7\)/.test(screen));
});
console.log(`\nnews (app): ${n} passed`);

// The hour follows the app's language, not the phone's: English pages on a phone set to Hindi, and the other way round.
{
  const asked = [], real = Date.prototype.toLocaleTimeString;
  Date.prototype.toLocaleTimeString = function (l, o) { asked.push(l); return real.call(this, l, o); };
  try { L.storyTime('2026-12-01T08:30:00Z', 'hi-IN'); L.storyTime('2026-12-01T08:30:00Z'); } finally { Date.prototype.toLocaleTimeString = real; }
  assert.equal(asked[0], 'hi-IN');
  assert.match(readFileSync(new URL('./logic.ts', import.meta.url), 'utf8'), /toLocaleTimeString\(locale \?\? pageLocale\('en'\)/);
}
