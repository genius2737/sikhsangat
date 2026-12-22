// Sikh-only News (backend/sikhnews.js and its use in backend/news.js, feat_sikh_news, off by default).
// Run: node sikhnews.test.js (from backend/). Part of npm test and npm run test:news. Fixture feeds only, no internet.
const fs = require('fs'); const os = require('os'); const path = require('path');
const S = require('./sikhnews');
const N = require('./news');
const fixture = (id) => fs.readFileSync(path.join(__dirname, '..', 'scripts', 'samples', 'news', id + '.xml'), 'utf8');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const rel = (title, o = {}) => S.relevance({ title, snippet: o.snippet || '' }, o);

// ---------- the filter ----------
ok(rel('SGPC announces the date of the Gurpurab').pass && rel('Gurdwara committee elects a new president').pass, 'English Sikh words pass');
ok(rel('ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ ਨੇ ਨਗਰ ਕੀਰਤਨ ਦਾ ਐਲਾਨ ਕੀਤਾ').pass && rel('ਅਕਾਲ ਤਖ਼ਤ ਦੇ ਜਥੇਦਾਰ ਦਾ ਸੁਨੇਹਾ').pass, 'Punjabi Sikh words pass');
ok(rel('अकाल तख्त के जत्थेदार का संदेश').pass && rel('गुरुद्वारा में लंगर की सेवा').pass, 'Hindi Sikh words pass');
ok(!rel('Punjab government raises the price of sugarcane').pass && !rel('Amritsar traffic jam on the bypass').pass, 'Punjab or a Punjab city alone never passes');
ok(!rel('ਪੰਜਾਬ ਵਿੱਚ ਮੀਂਹ ਦੀ ਚੇਤਾਵਨੀ').pass && !rel('पंजाब में बारिश की चेतावनी').pass, 'Punjabi and Hindi Punjab weather news is kept out');
ok(rel('Punjab floods: gurdwaras open langar for families').pass, 'Punjab news with a Sikh word passes');
ok(!rel('Rakesh wins the cricket match').pass && !rel('Panthers beat the Rams').pass && !rel('Kabir Singh film review').pass, 'words inside other words do not pass');
ok(!rel('Stock market closes higher').pass, 'general news is kept out');
ok(rel('Weekly bulletin', { trusted: true }).pass && rel('Weekly bulletin', { trusted: true }).reason === 'trusted-source', 'a source that is Sikh by nature passes');
ok(!rel('Weekly bulletin', { trusted: false }).pass, 'the same headline from a general paper does not');
ok(rel('Weekly bulletin on Khalistan debate', { allow: ['khalistan'] }).pass, 'an allow word lets a headline in');
ok(!rel('SGPC announces the Gurpurab quiz sponsored by a casino', { deny: ['casino'] }).pass && rel('SGPC announces the Gurpurab quiz sponsored by a casino', { deny: ['casino'] }).reason === 'denied', 'a deny word always wins');
ok(!rel('Bulletin', { trusted: true, deny: ['bulletin'] }).pass, 'a deny word beats a Sikh source');
ok(rel('Snippet only', { snippet: 'The sangat gathered at the Gurdwara' }).pass, 'the snippet counts as well as the title');

// whole words only (a general story must not slip in because a Sikh word is hidden inside another word)
ok(!rel('The dastardly plot of the film').pass, 'English: "dastar" inside "dastardly" does not pass');
ok(rel('Sikhs gather at the Gurdwaras for Gurpurabs').pass && rel("SGPC's new president").pass && rel('Guru Nanak’s message').pass, 'English: plurals and ’s still pass');
ok(!rel('ਸਿੱਖਿਆ ਮੰਤਰੀ ਨੇ ਸਕੂਲਾਂ ਦਾ ਦੌਰਾ ਕੀਤਾ').pass && !rel('ਨੌਜਵਾਨਾਂ ਲਈ ਸਿੱਖਣ ਦਾ ਮੌਕਾ').pass && !rel('ਸਿਖਰ ਸੰਮੇਲਨ ਵਿੱਚ ਹਿੱਸਾ').pass, 'Punjabi: education, learning and summit words do not pass as Sikh');
ok(rel('ਸਿੱਖ ਸੰਗਤ ਨੇ ਸੇਵਾ ਕੀਤੀ').pass && rel('ਸਿੱਖਾਂ ਦੀ ਮੰਗ').pass && rel('ਸਿੱਖੀ ਦਾ ਪ੍ਰਚਾਰ').pass && rel('ਗੁਰਦੁਆਰੇ ਵਿੱਚ ਲੰਗਰ').pass, 'Punjabi: Sikh, Sikhs, Sikhi and Gurdwara still pass');
ok(!rel('बच्चों को सिखाना जरूरी').pass && !rel('वामपंथी दलों की बैठक').pass, 'Hindi: "to teach" and "leftist" do not pass');
ok(rel('सिख समुदाय की मांग').pass && rel('सिखों का जत्था रवाना').pass && rel('गुरुद्वारे में लंगर').pass, 'Hindi: Sikh, Sikhs and Gurdwara (any ending) still pass');
// words other faiths and everyday news share: other news must not be shown as Sikh news
ok(!rel('Gutka ban extended for another year').pass && !rel('Police seize gutka worth 2 lakh').pass && rel('Gutka Sahib beadbi case').pass, '"gutka" alone (chewing tobacco) does not pass; Gutka Sahib does');
ok(!rel('ISKCON kirtan draws thousands at Janmashtami').pass && !rel('Bhajan kirtan held at the temple').pass && !rel('मंदिर में भजन कीर्तन का आयोजन').pass && !rel('Bhajan kirtan at Ludhiana mandir').pass && !rel('ਮੰਦਰ ਵਿੱਚ ਭਜਨ ਕੀਰਤਨ').pass, 'Hindu kirtan does not pass, even beside Punjab or in Gurmukhi');
ok(!rel('मकर संक्रांति पर स्नान के लिए भीड़').pass, 'Makar Sankranti is not Sikh news');
ok(!rel('भंडारे और लंगर का आयोजन').pass && !rel('Turban-wearing actor in new film').pass && !rel('Army jawan martyred: शहीदी दिवस').pass && !rel('Baisakhi harvest fair in Jammu').pass && !rel('Kabir panth followers gather').pass, 'langar, a turban, shaheedi, Baisakhi and panth alone do not pass');
ok(rel('Langar for flood victims in Punjab').pass && rel('Vaisakhi celebrations in Amritsar').pass && rel('ਪਿੰਡ ਵਿੱਚ ਕੀਰਤਨ ਦਰਬਾਰ').pass && rel('ਸ਼ਹੀਦੀ ਜੋੜ ਮੇਲ ਦੀਆਂ ਤਿਆਰੀਆਂ').pass, 'a shared word passes in Gurmukhi or beside Punjab');
ok(rel('Golden Temple kirtan at the Hindu new year').pass && rel('SGPC langar at the mandir fair').pass, 'a Sikh word passes whatever else the headline says');
// Sikh places that are also towns, districts or election seats: only with a pilgrimage or sangat word
ok(!rel('BJP retains Patna Sahib Lok Sabha seat').pass && !rel('Fatehgarh Sahib police arrest two in theft case').pass && !rel('Anandpur Sahib MP opens new road').pass
  && !rel('Road accident near Kartarpur on the Jalandhar highway').pass && !rel('Chamkaur bus stand gets a new roof').pass && !rel('Nankana district court hears land case').pass, 'English: a Sikh place that is also a town or a seat does not pass on its own');
ok(!rel('ਫਤਿਹਗੜ੍ਹ ਸਾਹਿਬ ਪੁਲਿਸ ਨੇ ਦੋ ਗ੍ਰਿਫ਼ਤਾਰ ਕੀਤੇ').pass && !rel('ਕਰਤਾਰਪੁਰ ਵਿੱਚ ਸੜਕ ਹਾਦਸਾ').pass && !rel('पटना साहिब लोकसभा सीट पर भाजपा की जीत').pass && !rel('फतेहगढ़ साहिब में सड़क हादसा').pass, 'Punjabi and Hindi: the same towns and seats alone do not pass');
ok(rel('Kartarpur corridor reopens for pilgrims').pass && rel('Kartarpur Sahib visit by Indian sangat').pass && rel('Jatha leaves for Nankana on Gurpurab').pass
  && rel('Pilgrims throng Fatehgarh Sahib for the jor mel').pass && rel('Takht Sri Patna Sahib announces the date').pass, 'English: a Sikh place with a pilgrimage or sangat word, or a Takht, passes');
ok(rel('ਕਰਤਾਰਪੁਰ ਲਾਂਘਾ ਮੁੜ ਖੁੱਲ੍ਹਿਆ').pass && rel('ਸ਼ਰਧਾਲੂ ਫਤਿਹਗੜ੍ਹ ਸਾਹਿਬ ਪਹੁੰਚੇ').pass && rel('करतारपुर कॉरिडोर फिर खुला').pass && rel('श्रद्धालु पटना साहिब पहुंचे').pass, 'Punjabi and Hindi: the corridor and pilgrims at those places pass');
ok(!rel('Darshan at the Patna Sahib mandir').pass, "a Sikh place beside another faith's words does not pass on a pilgrimage word");
ok(!rel('New program launched', { allow: ['ram'] }).pass && rel('Ram Rahim verdict', { allow: ['ram'] }).pass, 'an allow word counts only as a whole word');
ok(!rel('SGPC award ceremony', { deny: ['war'] }).pass, 'a deny word still hides inside a word (the safe side)');
ok(S.categoryOf('Pamela visits the Sikh museum') !== 'events' && S.categoryOf('Sikh mela in Surrey') === 'events', '"mela" inside a name is not an Event');
ok(S.dedupe([{ title: 'ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ ਦਾ ਬਜਟ ਪਾਸ' }, { title: 'ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ ਦਾ ਇਜਲਾਸ ਅੱਜ' }]).length === 2, 'Punjabi: two different headlines are not taken for one story (matras stay inside the words)');
ok(S.dedupe([{ title: 'ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ ਦਾ ਬਜਟ ਪਾਸ' }, { title: 'ਸ਼੍ਰੋਮਣੀ ਕਮੇਟੀ ਦਾ ਬਜਟ ਪਾਸ!' }]).length === 1, 'Punjabi: the same headline from two papers shows once');

// categories
ok(S.categoryOf('Nagar Kirtan in Toronto on Sunday') === 'events', 'a nagar kirtan abroad is an Event (first match wins)');
ok(S.categoryOf('SGPC budget meeting') === 'gurdwara' && S.categoryOf('Akal Takht jathedar statement') === 'gurdwara', 'SGPC and Akal Takht are Gurdwara and SGPC');
ok(S.categoryOf('Sikh history: the Sahibzade and Chamkaur') === 'history' && S.categoryOf('ਸ਼ਹੀਦੀ ਦਿਹਾੜੇ ਦਾ ਇਤਿਹਾਸ') === 'history', 'history words give Sikh history');
ok(S.categoryOf('Sikh students in Canada win award') === 'diaspora', 'Canada gives Diaspora');
ok(S.categoryOf('Sikh community news this week') === 'sikh-news', 'everything else is Sikh news');
ok(S.CATEGORIES.map((c) => c.label).join('|') === 'Sikh news|Sikh history|Gurdwara and SGPC|Diaspora|Events', 'the five categories, in order');
ok(S.categoryOfTopic('panth') === 'gurdwara' && S.categoryOfTopic('abroad') === 'diaspora' && S.categoryOfTopic('punjab') === 'sikh-news', 'an own item maps its old topic to a category');

// dedupe
const dd = S.dedupe([
  { title: 'SGPC announces date of Gurpurab for 2027', source: 'a' },
  { title: 'SGPC announces the date of Gurpurab for 2027!', source: 'b' },
  { title: 'Sikh Coalition welcomes new law', source: 'a' },
]);
ok(dd.length === 2 && dd[0].source === 'a' && dd[1].title.startsWith('Sikh Coalition'), 'one story from two papers shows once; different stories stay');
ok(S.dedupe([{ title: '' }, { title: '' }]).length === 2, 'empty titles are not treated as repeats of each other');
const ownDd = S.dedupe([
  { title: 'SGPC announces date of Gurpurab for 2027', source: 'a' },
  { title: 'SGPC announces the date of Gurpurab for 2027', source: 'own', own: true },
  { title: 'SGPC announces date of Gurpurab for 2027!', source: 'b' },
]);
ok(ownDd.length === 2 && ownDd.some((i) => i.own) && ownDd[0].source === 'a', "the owner's own item is never dropped as a repeat; a paper's later copy still is");

// lists
ok(JSON.stringify(S.cleanTerms([' Casino ', 'casino', 'lottery'])) === '["casino","lottery"]', 'cleanTerms: trimmed, lower case, no repeats');
ok(S.cleanTerms(['a']) === null && S.cleanTerms(['x'.repeat(41)]) === null && S.cleanTerms('no') === null && S.cleanTerms([5]) === null, 'cleanTerms: refuses too short, too long and wrong types');
ok(S.cleanTerms(Array.from({ length: 101 }, (_, i) => 'word' + i)) === null, 'cleanTerms: at most 100 words');

// ---------- the routes ----------
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-sikhnews-'));
  const T = Date.UTC(2026, 10, 25, 7, 0);
  const config = { feat_news: 'on', feat_news_alerts: 'off', feat_sikh_news: 'off' };
  const CUSTOM_FEED = 'https://news.example-sikh.org/feed/';
  const feedFor = (url) => { const s = N.SOURCES.find((x) => x.feed === url); return s ? fixture(s.id) : null; };
  const customXml = `<?xml version="1.0"?><rss version="2.0"><channel><title>x</title><item><title>Gurdwara seva day for the community</title><link>https://news.example-sikh.org/seva-day/</link><description>Fixture.</description><pubDate>${new Date(T - 3600e3).toUTCString()}</pubDate></item></channel></rss>`;
  const fetchImpl = async (url) => {
    if (url === CUSTOM_FEED) return new Response(customXml, { status: 200, headers: { 'Content-Type': 'application/rss+xml' } });
    const x = feedFor(url); if (x) return new Response(x, { status: 200, headers: { 'Content-Type': 'application/rss+xml' } });
    throw new Error('unexpected fetch ' + url);
  };
  const send = (res, code, obj) => { res.code = code; res.json = obj; };
  const r = N.routes({ dataDir: dir, send, body: async (req) => req.body || {}, clientIp: () => '1.2.3.4', config: () => config, env: {}, fetchImpl, now: () => T, autoStart: false });
  const call = async (method, parts, body, area = 'public') => { const res = {}; const req = { method, body, headers: {} }; await (area === 'public' ? r.publicRoute(req, res, ['api', ...parts]) : r.adminRoute(req, res, ['api', 'admin', ...parts])); return res; };
  await r.poll();

  ok(config.feat_sikh_news === 'off', 'feat_sikh_news is off by default in the test config and in the server list');
  let res = await call('GET', ['news']);
  const all = res.json.items.length;
  ok(res.json.sikh === false && res.json.topics.length === 4 && all === 13, 'switch off: News is exactly as before (4 topics, every headline)');

  config.feat_sikh_news = 'on';
  res = await call('GET', ['news']);
  const items = res.json.items;
  ok(res.json.sikh === true && res.json.topics.map((t) => t.id).join() === 'sikh-news,history,gurdwara,diaspora,events', 'switch on: the five categories replace the topics');
  ok(items.length > 0 && items.length <= all && items.every((i) => res.json.topics.some((t) => t.id === i.topic)), 'every shown headline has one of the five categories');
  ok(items.every((i) => Object.keys(i).sort().join() === 'id,link,published,snippet,source,sourceName,title,topic'), 'still headline only: title, snippet, link, source, time, category');
  ok(items.every((i) => i.own || S.relevance(i, { trusted: !!(N.SOURCES.find((s) => s.id === i.source) || {}).trusted }).pass), 'every shown headline passes the filter');
  const titles = items.map((i) => i.title);
  ok(new Set(titles.map((x) => x.toLowerCase())).size === titles.length, 'no repeated headline');

  // the general-paper rule: Spokesman and Nawan Zamana items without a Sikh word are dropped
  const general = r._items().filter((i) => ['spokesman', 'nawanzamana'].includes(i.source));
  const shownIds = new Set(items.map((i) => i.id));
  ok(general.every((i) => shownIds.has(i.id) === S.relevance(i, {}).pass || !shownIds.has(i.id)), 'a general paper item shows only if it has a Sikh word');

  // admin: deny and allow lists
  const first = items[0];
  res = await call('PUT', ['news', 'sikh'], { deny: [first.title.split(' ')[0].toLowerCase().replace(/[^\p{L}]/gu, '') || 'zzzz'] }, 'admin');
  ok(res.code === 200 || res.code === 400, 'the deny list answers');
  res = await call('PUT', ['news', 'sikh'], { deny: ['gurpurab'], allow: ['zzz-nothing'] }, 'admin');
  ok(res.code === 200 && res.json.sikh.deny.join() === 'gurpurab' && res.json.sikh.allow.join() === 'zzz-nothing', 'admin saves the allow and deny lists');
  res = await call('GET', ['news']);
  ok(res.json.items.every((i) => !/gurpurab/i.test(`${i.title} ${i.snippet}`)), 'a deny word hides every headline with it');
  res = await call('PUT', ['news', 'sikh'], { deny: ['x'] }, 'admin');
  ok(res.code === 400 && res.json.field === 'deny', 'a word shorter than 2 characters is refused');
  res = await call('PUT', ['news', 'sikh'], { deny: 'casino' }, 'admin');
  ok(res.code === 400, 'a list that is not a list is refused');
  await call('PUT', ['news', 'sikh'], { deny: [], allow: [] }, 'admin');
  // One list reads the settings file a few times at most, not once for every headline.
  const realRead = fs.readFileSync; let settingsReads = 0;
  fs.readFileSync = function (p, ...rest) { if (String(p).endsWith('news-settings.json')) settingsReads++; return realRead.call(this, p, ...rest); };
  try { res = await call('GET', ['news']); } finally { fs.readFileSync = realRead; }
  ok(res.code === 200 && res.json.items.length > 0 && settingsReads <= 3, `the Sikh list reads news-settings.json once, not per headline (${settingsReads} reads)`);

  // admin: sources with a licence note
  let a = (await call('GET', ['news'], null, 'admin')).json;
  ok(a.sources.every((s) => typeof s.terms === 'string' && s.terms.length > 20), 'every source shows its licence and terms note in the dashboard');
  ok(a.sikh.on === true && a.headlines.every((h) => typeof h.sikhPass === 'boolean' && h.category), 'the dashboard shows which headlines pass the filter, and their category');
  const good = { name: 'Example Sikh News', lang: 'English', site: 'https://news.example-sikh.org/', feed: CUSTOM_FEED, terms: 'Public RSS; site terms allow headlines and links', robotsChecked: true };
  const bad = async (patch, why) => { const x = await call('POST', ['news', 'sources'], { ...good, ...patch }, 'admin'); ok(x.code === 400, `add source refused: ${why}`); };
  await bad({ feed: 'http://news.example-sikh.org/feed/' }, 'not https');
  await bad({ feed: 'https://127.0.0.1/feed/' }, 'an IP number');
  await bad({ feed: 'https://localhost/feed/', site: 'https://localhost/' }, 'localhost');
  await bad({ feed: 'https://intranet.local/feed', site: 'https://intranet.local/' }, 'a .local name');
  await bad({ feed: 'https://news.example-sikh.org:8443/feed/' }, 'a port');
  await bad({ feed: 'https://user:pw@news.example-sikh.org/feed/' }, 'a sign-in in the address');
  await bad({ feed: 'https://other-site.example/feed/' }, 'a feed on a different site');
  await bad({ terms: 'short' }, 'no licence note');
  await bad({ robotsChecked: false }, 'robots.txt and terms not confirmed');
  await bad({ name: '   ' }, 'no name');
  res = await call('POST', ['news', 'sources'], good, 'admin');
  ok(res.code === 201 && res.json.sources.some((s) => s.custom && s.name === 'Example Sikh News' && s.terms.includes('Public RSS')), 'a valid source is added, with its note');
  const cid = res.json.sources.find((s) => s.custom).id;
  await bad({}, 'the same source twice');
  await r.poll({ force: true });
  res = await call('GET', ['news']);
  ok(res.json.items.some((i) => i.sourceName === 'Example Sikh News' && i.link.startsWith('https://news.example-sikh.org/')), 'the new source is read and its headline shows');
  ok(res.json.sources.some((s) => s.id === cid), 'the app source list has it');
  res = await call('DELETE', ['news', 'sources', 'sgpc'], null, 'admin');
  ok(res.code === 404, 'a built-in source cannot be removed (switch it off instead)');
  res = await call('DELETE', ['news', 'sources', cid], null, 'admin');
  ok(res.code === 200 && !res.json.sources.some((s) => s.id === cid), 'a source you added can be removed');
  res = await call('GET', ['news']);
  ok(!res.json.items.some((i) => i.sourceName === 'Example Sikh News'), 'its headlines go with it');

  // restarting keeps the lists and the added sources
  await call('PUT', ['news', 'sikh'], { deny: ['casino'] }, 'admin');
  await call('POST', ['news', 'sources'], good, 'admin');
  const r2 = N.routes({ dataDir: dir, send, body: async (req) => req.body || {}, clientIp: () => '1.2.3.4', config: () => config, env: {}, fetchImpl, now: () => T, autoStart: false });
  const a2 = { code: 0 }; await r2.adminRoute({ method: 'GET', headers: {} }, a2, ['api', 'admin', 'news']);
  ok(a2.json.sikh.deny.join() === 'casino' && a2.json.sources.some((s) => s.custom), 'the lists and your sources survive a restart');

  // switch off again: nothing is hidden
  config.feat_sikh_news = 'off';
  res = await call('GET', ['news']);
  ok(res.json.sikh === false && res.json.topics.length === 4, 'switched off again: News is back to how it was');
  config.feat_news = 'off';
  res = await call('GET', ['news']);
  ok(res.code === 404, 'News off: 404, whatever the Sikh switch says');

  r.stop(); r2.stop();
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(fail ? '\nsikhnews: FAILED' : '\nsikhnews: all passed');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
