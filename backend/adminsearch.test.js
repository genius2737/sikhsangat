// Admin search (backend/adminsearch.js, feat_admin_search): the copy of the app's matcher gives the same keys and scores
// as src/search/logic.ts, Gurmukhi, roman and Hindi typing all find the same rows, typos and accents are forgiven, every
// list is searched with a limit and a full count, account names are never searched, and the endpoint is admin-only,
// off by default and never cached. Run: npm run test:admin-search (also part of `npm test --prefix backend`).
// Needs Node 22.18+ (imports the app's .ts). Starts the server on a temporary data folder; nothing touches backend/data/.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const { pathToFileURL } = require('url');
const S = require('./adminsearch');
const L = require('./library');

const ROOT = path.join(__dirname, '..');
const app = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);
let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

(async () => {
  // ---------- the copy matches the app ----------
  const A = await app('src/search/logic.ts');
  const texts = ['Japji Sahib', 'ਜਪੁਜੀ ਸਾਹਿਬ', 'जपुजी साहिब', 'japujee saahib', 'cha(n)ddee dhee vaar', 'ਚੰਡੀ ਦੀ ਵਾਰ', 'चंडी दी वार', 'Chandi di Var',
    'Sukhmani', 'ਸੁਖਮਨੀ', 'Harpreet Kaur', 'ਹਰਪ੍ਰੀਤ', 'हरप्रीत', 'Café Ñandú', 'ਖ਼ਾਲਸਾ', 'ਸ਼ਬਦ ਹਜ਼ਾਰੇ', 'ੴ ਸਤਿ ਨਾਮੁ', '੧੯੯੯', 'Guru Nanak Dev Ji', "Bhai Gurdas Ji's Vaaran",
    'Asa di Vaar', 'aasaa dee vaar', 'Rehras', 'rehraas sahib', 'kirtan sohila', 'keertan sohilaa', 'Waheguru', 'vahiguru', 'Q x z w', '', '   '];
  ok(texts.every((t) => same(S.fold(t), A.fold(t)) && same(S.keyOf(t), A.keyOf(t))), 'fold and keyOf give the same keys as src/search/logic.ts (Gurmukhi, Hindi, roman, accents)');
  ok(texts.every((a) => texts.every((b) => S.matchScore(S.keyOf(a), S.keyOf(b)) === A.matchScore(A.keyOf(a), A.keyOf(b)))), 'matchScore scores every pair exactly as the app does');
  const words = ['japji', 'japij', 'jpji', 'sukhmani', 'sukmani', 'sukhmnai', 'a', 'ab', 'harpreet', 'harpret'];
  ok(words.every((a) => words.every((b) => S.distance(a, b) === A.distance(a, b) && S.distance(a, b, 1) === A.distance(a, b, 1))), 'distance (typos) is the same as the app');
  ok(['ਜਪੁਜੀ', 'ਖ਼ਾਲਸਾ', 'ਸ੍ਰੀ'].every((t) => S.gurmukhiToRoman(t) === A.gurmukhiToRoman(t)) && ['चंडी', 'षट', 'ॐ'].every((t) => S.devanagariToGurmukhi(t) === A.devanagariToGurmukhi(t)), 'Gurmukhi and Devanagari letters are read the same');
  ok(S.MIN_SCORE === A.MIN_SCORE, 'the same lowest score counts as a match');
  ok(same(S.BANI_NAMES, A.BANI_NAMES) && same(S.SOURCE_LABEL, A.SOURCE_LABEL), 'bani names and source labels match src/search/logic.ts');
  ok(same(S.SOURCE_LABEL.R, require('./structure').LINKS.find((x) => x[0] === 'x:rehit')[1]) && require('./pothi').SOURCES.R === S.SOURCE_LABEL.R.en, 'the Rehitnamas have one name everywhere');
  ok(same(JSON.parse(fs.readFileSync(path.join(__dirname, 'search-banis.json'), 'utf8')), JSON.parse(fs.readFileSync(path.join(ROOT, 'src/search/banis.json'), 'utf8'))),
    'backend/search-banis.json is the same as src/search/banis.json (run npm run search:admin-banis after npm run search:banis)');

  // ---------- searching lists ----------
  const schema = {
    names: { label: 'Baby names', fields: [{ key: 'name', label: 'Name' }, { key: 'gurmukhi', label: 'Gurmukhi spelling' }, { key: 'meaning', label: 'Meaning' }] },
    harmonium_melodies: { label: 'Harmonium: melodies', fields: [{ key: 'title', label: 'Title' }, { key: 'notation', label: 'Notation' }] },
  };
  const rows = {
    names: [{ id: 'n1', name: 'Harpreet', gurmukhi: 'ਹਰਪ੍ਰੀਤ', meaning: 'Love of God' }, { id: 'n2', name: 'Simran', gurmukhi: 'ਸਿਮਰਨ', meaning: 'Remembrance' },
      { id: 'n3', name: 'Amrit', gurmukhi: 'ਅੰਮ੍ਰਿਤ', meaning: 'Nectar' }, { id: 'n4', name: 'Amritpal', meaning: 'Protector of nectar' },
      { id: 'n5', name: 'Amritjot', meaning: 'Light of nectar' }, { id: 'n6', name: 'Amritbir', meaning: 'Brave one of nectar' }],
    harmonium_melodies: [{ id: 'm1', title: 'Evening calm', notation: 'S R G M P D N' }],
  };
  const deps = (over = {}) => ({ schema, load: (c) => rows[c], version: () => 1, library: () => null, pothi: () => null, feedback: () => ({ rev: 0, items: [] }),
    accounts: () => ({ accounts: 7, withProgress: 2, newLast30Days: 1 }), ...over });
  let search = S.createSearch(deps());
  const group = (r, id) => r.groups.find((g) => g.id === id);
  const firstName = (q) => { const g = group(search(q), 'names'); return g.items[0] && g.items[0].id; };
  ok(['Harpreet', 'harpreet', 'HARPREET', 'ਹਰਪ੍ਰੀਤ', 'हरप्रीत', 'harprit', 'harpret', 'Hárpreet'].every((q) => firstName(q) === 'n1'), 'roman, Gurmukhi and Hindi typing, any case, accents and a typo all find Harpreet');
  let r = search('nectar');
  ok(group(r, 'names').count === 4 && group(r, 'names').items[0].field === 'Meaning', 'other fields are searched too, and the result says which field matched');
  r = search('amrit', { limit: 2 });
  ok(group(r, 'names').count === 4 && group(r, 'names').items.length === 2 && r.limit === 2 && group(r, 'names').items[0].id === 'n3', 'at most `limit` rows per list, the full count kept, the exact name first');
  ok(group(r, 'names').items[0].row && group(r, 'names').items[0].row.gurmukhi === 'ਅੰਮ੍ਰਿਤ', 'each hit carries its row, for Edit, Play and Preview');
  ok(firstName('n2') === 'n2', 'an exact id finds its row');
  ok(group(search('S R G M'), 'harmonium_melodies').count === 0, 'sargam notation is not searched (its letters match almost anything)');
  ok(search('').total === 0 && search('   ').total === 0 && search('!!!').total === 0, 'an empty query finds nothing');
  ok(search('x'.repeat(500)).q.length === S.MAX_Q, 'the query is cut to 100 characters');
  ok(S.parseLimit('3') === 3 && S.parseLimit('99') === S.MAX_LIMIT && S.parseLimit('0') === S.DEFAULT_LIMIT && S.parseLimit('abc') === S.DEFAULT_LIMIT && S.parseLimit(null) === S.DEFAULT_LIMIT, 'limit is 1 to 25, default 5');
  r = search('japji');
  ok(group(r, 'banis').items[0].title === 'Japji Sahib' && group(r, 'banis').items[0].baniId === 2 && group(r, 'banis').items[0].source === 'G', 'banis are found by their usual name, with their BaniDB id and source');
  ok(group(search('ਚੰਡੀ ਦੀ ਵਾਰ'), 'banis').items[0].baniId === 13 && group(search('चंडी दी वार'), 'banis').items[0].baniId === 13 && group(search('chandi di var'), 'banis').items[0].baniId === 13, 'Chandi di Vaar in Gurmukhi, Hindi and roman');
  ok(group(search('dasam bani'), 'granths').items[0].source === 'D' && group(search('ਭਾਈ ਨੰਦ ਲਾਲ'), 'granths').items[0].source === 'N', 'BaniDB sources by their English or Punjabi label');
  r = search('accounts');
  ok(group(r, 'accounts').count === 1 && /7 accounts/.test(group(r, 'accounts').items[0].detail) && group(r, 'accounts').note === S.ACCOUNTS_NOTE, 'Accounts is found as a page, with its counts');
  ok(group(search('Harpreet'), 'accounts').count === 0, 'a name never matches Accounts (account names are not searched)');
  ok(r.groups.findIndex((g) => g.id === 'names') < r.groups.findIndex((g) => g.id === 'library') && r.groups.findIndex((g) => g.id === 'names') < r.groups.findIndex((g) => g.id === 'harmonium_melodies'), 'groups follow the dashboard order');

  // Lists are read again only when they change.
  let loads = 0, ver = 1;
  search = S.createSearch(deps({ load: (c) => { loads++; return rows[c]; }, version: () => ver }));
  search('a'); search('b'); const before = loads; search('c');
  ok(loads === before, 'an unchanged list is not read again');
  ver = 2; search('d');
  ok(loads > before, 'a changed list is read again');

  // Library, Pothi and Feedback entries.
  const tr = S.trackEntries([{ id: 'abc', title: 'Mere Man Lochai', artist: 'Bhai Test Singh', listedAs: 'Test Singh', album: 'Live', heading: 'Kirtan', url: 'https://x/a.mp3', shown: false }]);
  ok(tr[0].detail.includes('not shown in the app') && tr[0].data.row.url === 'https://x/a.mp3' && tr[0].data.row.shown === false, 'a Library hit says when it is not shown and carries its link for Play');
  const po = S.pothiEntries({ 123: { label: 'Mere Man Lochai', first: 'ਮਮਲਗ', ang: 96, source: 'G', tracks: ['abc'], suggested: [] } });
  ok(po[0].data.shabadId === 123 && po[0].detail.includes('Ang 96'), 'a Pothi hit carries its Shabad number and Ang');
  const fb = S.feedbackEntries([{ id: 'f1', text: 'The Japji text is too small', category: 'bug', status: 'new', screen: 'nitnem', createdAt: Date.UTC(2026, 10, 1) }]);
  ok(fb[0].title.startsWith('The Japji') && fb[0].detail.includes('2026-11-01'), 'a Feedback hit shows the message and its date');

  // ---------- the dashboard ----------
  const html = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
  ok(html.includes('id="gq"') && html.includes('`/admin/search?') && html.includes('id="q"'), 'the dashboard has the top search box and keeps the list\'s own filter box');
  ok(!/fetch\([^)]*banidb[^)]*gq/i.test(html) && !/localStorage[^;]*gq|store\.set\([^)]*search/i.test(html), 'the query is sent only to this server and is not stored in the browser');

  // ---------- the server ----------
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-adminsearch-'));
  const enc = (s) => s.split('/').map(encodeURIComponent).join('/');
  const track = (p, extra = {}) => L.cleanTrack({ id: L.trackId(`https://sikhlive.com/${enc(p)}`), heading: 'Kirtan and Shabads', artist: 'Test Singh', album: 'A', title: 'Title ' + p, url: `https://sikhlive.com/${enc(p)}`, page: '', credit: 'Source: SikhLive.com', license: 'Written permission (test)', approved: true, ...extra });
  const TRACKS = [track('Kirtan/T/mere-man.mp3', { title: 'Mere Man Lochai Gur Darshan Taaee' }), track('Kirtan/T/hidden.mp3', { title: 'Hidden Sukhmani Track', approved: false })];
  for (let n = 0; n < 300; n++) TRACKS.push(track(`Kirtan/T/${n}.mp3`));
  fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify(L.makeLibrary(TRACKS)));
  const port = pickPort(5600, 300), base = `http://localhost:${port}`;
  const srv = spawn('node', ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
  try {
    for (let i = 0; i < 600; i++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((res) => setTimeout(res, 100)); } }
    const tok = (await (await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: 'testpw' }) })).json()).token;
    const H = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
    const get = async (q, extra = '') => { const res = await fetch(`${base}/api/admin/search?q=${encodeURIComponent(q)}${extra}`, { headers: H }); return { s: res.status, h: res.headers, j: await res.json().catch(() => null) }; };

    let res = await fetch(base + '/api/admin/search?q=japji');
    ok(res.status === 401, 'the search needs the dashboard sign-in');
    const schemaRes = await (await fetch(base + '/api/admin/schema', { headers: H })).json();
    ok(schemaRes.configFields.some((f) => f.key === 'feat_admin_search' && f.options.join() === 'on,off') && !schemaRes.mvpOn.includes('feat_admin_search'), 'the Admin search switch is listed and is not an MVP switch');
    const cfg = await (await fetch(base + '/api/admin/config', { headers: H })).json();
    ok(cfg.feat_admin_search === 'off', 'Admin search is off by default');
    let g = await get('japji');
    ok(g.s === 404 && /turned off/.test(g.j.error) && g.h.get('cache-control') === 'no-store', 'while off, the search answers 404 and says so');

    await fetch(base + '/api/admin/config', { method: 'PUT', headers: H, body: JSON.stringify({ ...cfg, feat_admin_search: 'on', feat_feedback: 'on', feat_accounts: 'on' }) });
    await fetch(base + '/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ category: 'bug', text: 'Sukhmani Sahib page is slow to open', contact: 'reader' }) });
    const signup = await fetch(base + '/api/account/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'sukhmani', password: 'long enough pass 1' }) });
    await fetch(base + '/api/admin/sakhis', { method: 'POST', headers: H, body: JSON.stringify({ title: 'A Sukhmani evening', body: 'Our own words.' }) });
    await fetch(base + '/api/admin/pothi', { method: 'PUT', headers: H, body: JSON.stringify({ shabadId: 4321, label: 'Mere Man Lochai', source: 'G', tracks: [TRACKS[0].id] }) });

    g = await get('sukhmani');
    ok(g.s === 200 && g.h.get('cache-control') === 'no-store', 'switched on, the search answers and is never cached');
    const ids = g.j.groups.map((x) => x.id);
    ok(Object.keys(schemaRes.collections).every((c) => ids.includes(c)) && ['library', 'pothi', 'feedback', 'accounts', 'banis', 'granths'].every((x) => ids.includes(x)), 'every list is searched: every collection, Library, Pothi, Feedback, Accounts, Banis and BaniDB sources');
    ok(g.j.groups.every((x) => Number.isInteger(x.count) && x.items.length <= Math.min(x.count, 5)), 'every list gives its count and at most 5 rows by default');
    ok(g.j.total === g.j.groups.reduce((n, x) => n + x.count, 0), 'the total is the sum of the counts');
    const gr = (id) => g.j.groups.find((x) => x.id === id);
    ok(gr('sakhis').count === 1 && gr('sakhis').items[0].row.title === 'A Sukhmani evening', 'a new sakhi is found straight away');
    ok(gr('feedback').count === 1 && gr('feedback').items[0].title.startsWith('Sukhmani Sahib page'), 'feedback messages are found');
    ok(gr('banis').items.some((x) => x.baniId === 31), 'Sukhmani Sahib is found among the banis');
    ok(gr('library').items.some((x) => x.title === 'Hidden Sukhmani Track' && x.row.shown === false), 'Library tracks not shown in the app are found too, marked as not shown');
    ok(signup.status === 201 && gr('accounts').count === 0 && !JSON.stringify({ ...g.j, q: '' }).includes('"sukhmani"'), 'an account name is never searched or sent');
    g = await get('mere man lochai');
    ok(g.j.groups.find((x) => x.id === 'pothi').items[0].shabadId === 4321 && g.j.groups.find((x) => x.id === 'library').items[0].id === TRACKS[0].id, 'Pothi Shabads and Library tracks by their title');
    ok(g.j.groups.find((x) => x.id === 'library').items[0].row.url.startsWith('https://sikhlive.com/'), 'a Library hit carries its own link for Play');
    g = await get('title kirtan', '&limit=3');
    const lg = g.j.groups.find((x) => x.id === 'library');
    ok(lg.count >= 300 && lg.items.length === 3 && JSON.stringify(g.j).length < 40000, 'a big Library gives its full count but only a few rows to the page');
    g = await get('ਜਪੁਜੀ ਸਾਹਿਬ');
    ok(g.j.groups.find((x) => x.id === 'banis').items[0].baniId === 2, 'Gurmukhi typing over the network finds Japji Sahib');
    // Every hit is named by its own name, never by a choice many rows share ("Beliefs", "East").
    const lists = schemaRes.collections;
    const byChoice = Object.entries(lists).filter(([c, d]) => { const k = (S.NAMES[c] || [d.fields[0].key])[0], f = d.fields.find((x) => x.key === k); return !f || f.type === 'select' || ['city', 'guru', 'kind', 'topic', 'part'].includes(k); }).map(([c]) => c);
    ok(Object.keys(lists).length > 30 && !byChoice.length, `each list is found by the name of its rows (not: ${byChoice.join(', ')})`);
    ok(!fs.readdirSync(dir).some((n) => /search/i.test(n)), 'no search history is written to the data folder');
  } finally { srv.kill(); }
  if (fail) { console.error(logs.slice(-2000)); process.exit(1); }
  console.log('\nadmin search: all passed');
})().catch((e) => { console.error(e); process.exit(1); });
