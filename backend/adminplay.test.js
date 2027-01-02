// Play / Preview in the dashboard (backend/adminplay.js): how each row plays, the "No audio link" filter and counts,
// kirtan line lighting, the Amritvela embeds matching the app, and the admin-only endpoints
// GET /api/admin/library/tracks and /api/admin/library/track/:id/lines. Nothing is downloaded or proxied: the
// server only returns links and text. Run: npm run test:admin-play (also part of `npm test --prefix backend`).
// Starts the server on a temporary data folder; nothing touches backend/data/. Test lines are placeholder words.
const { pickPort } = require('./testport.js');
const { spawn } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const P = require('./adminplay');
const L = require('./library');

let fail = false;
const ok = (c, msg) => { if (!c) { console.error('FAIL:', msg); fail = true; } else console.log('ok  :', msg); };

// ---------- how each kind plays ----------
let i = P.playInfo('library', { id: 'a', title: 'T', artist: 'Bhai X', url: 'https://sikhlive.com/a.mp3', credit: 'Source: SikhLive.com' });
ok(i.mode === 'audio' && i.src === 'https://sikhlive.com/a.mp3' && i.by === 'Bhai X' && i.credit === 'Source: SikhLive.com' && i.open === i.src, 'library track streams its https link, with credit and Open source');
i = P.playInfo('library', { id: 'a', title: 'T', url: 'https://sikhlive.com/a.mp3', page: 'https://sikhlive.com/page' });
ok(i.by === 'Unknown artist' && i.open === 'https://sikhlive.com/page', 'no artist says Unknown artist; Open source prefers the track page');
ok(P.playInfo('library', { id: 'a', url: '' }).mode === 'none' && P.playInfo('library', { id: 'a', url: '' }).note === P.NOTE.noLink, 'no link: nothing to play, with a note');
ok(P.playInfo('kirtan', { id: 'k', url: 'ftp://x/y.mp3' }).mode === 'none', 'a link that is not http(s) is not playable');
ok(['library', 'kirtan'].every((kind) => { const i = P.playInfo(kind, { id: 'k', title: 'T', artist: 'R', url: '/api/kirtan-local/b000000000000001' }, { secure: true }); return i.mode === 'audio' && i.src === '/api/kirtan-local/b000000000000001' && !i.open && P.hasPlay(i); }), 'our own copy plays from this server, also when it stands in for a Library track');
ok(P.playInfo('library', { id: 'k', url: '/api/other/x' }).mode === 'none', 'no other address on this server');
i = P.playInfo('radio', { id: 'r', name: 'Radio', url: 'http://radio.example/stream' });
ok(i.mode === 'audio' && i.live, 'radio streams live (http allowed when the dashboard is on http, as in the app)');
i = P.playInfo('radio', { id: 'r', name: 'Radio', url: 'http://radio.example/stream' }, { secure: true });
ok(i.mode === 'link' && i.open === 'http://radio.example/stream' && i.note === P.NOTE.insecure, 'on an https dashboard an http stream only opens the source, with a note');
ok(P.playInfo('vyakhya', { id: 'v', kind: 'audio', url: 'https://x.org/katha.mp3', speaker: 'Giani Y', source: 'Gurmat Veechar' }).mode === 'audio', 'vyakhya direct audio file streams');
i = P.playInfo('vyakhya', { id: 'v', kind: 'audio', url: 'https://x.org/album/12' });
ok(i.mode === 'link' && i.note === P.NOTE.page, 'vyakhya album page opens the source');
i = P.playInfo('vyakhya', { id: 'v', kind: 'text', url: 'https://x.org/darpan/{ang4}', angFrom: 12 });
ok(i.mode === 'link' && i.open === 'https://x.org/darpan/0012' && i.note === P.NOTE.text, 'written vyakhya opens its own page for the first Ang');
ok(P.playInfo('vyakhya', { id: 'v', url: '' }).mode === 'none', 'vyakhya without link: nothing to play');
ok(P.AMRITVELA.items.every((x) => P.playInfo('amritvela', x).mode === 'embed' && /autoplay=0/.test(P.playInfo('amritvela', x).embed)), 'Amritvela uses the official embeds, never autoplaying');
ok(P.playInfo('amritvela', { id: 'nope' }).mode === 'none', 'unknown Amritvela item: nothing to play');

// ---------- harmonium and TV rows: sound made in the browser ----------
i = P.playInfo('harmonium', { id: 'h', title: 'Alankar 1', notation: 'S R G M', tempo: 80 });
ok(i.mode === 'synth' && i.notation === 'S R G M' && !i.src && !i.embed, 'a harmonium row plays its notation in the browser (no sound file)');
ok(P.playInfo('harmonium', { id: 'h', notation: '' }).mode === 'none', 'a harmonium row without notation: nothing to play');
i = P.playInfo('tv', { id: 't', name: 'Morning', lines: 'One\n\nTwo\n' });
ok(i.mode === 'flash' && i.title === 'Morning' && /2 lines/.test(i.by), 'a TV list plays its lines as the TV app flashes them');
ok(P.playInfo('tv', { id: 't', name: 'Empty', lines: ' \n ' }).mode === 'none', 'a TV list without lines: nothing to play');

// ---------- the row's Play button (beside Preview) ----------
let b = P.playButton(P.playInfo('radio', { id: 'r', name: 'Radio One', url: 'https://radio.example/s' }));
ok(b.show && !b.newTab && b.label === 'Play' && b.aria === 'Play Radio One', 'a stream: Play');
b = P.playButton(P.playInfo('amritvela', { id: 'live' }));
ok(b.show && !b.newTab && b.label === 'Play', 'an official embed: Play (it shows in the bar)');
b = P.playButton(P.playInfo('radio', { id: 'r', name: 'SGPC', url: 'https://sgpc.example/live', opens: 'official page' }));
ok(b.show && b.newTab && /shown here/.test(b.label) && /inside the dashboard/.test(b.aria) && !/new tab/.test(b.label + b.aria), 'an official page: the button says it is shown here, never a new tab');
b = P.playButton(P.playInfo('vyakhya', { id: 'v', kind: 'text', url: 'https://x.org/darpan/{ang}' }));
ok(b.show && b.newTab, 'written vyakhya: Play (new tab)');
ok(!P.playButton(P.playInfo('library', { id: 'a', url: '' })).show && !P.hasPlay(P.playInfo('kirtan', { id: 'k', url: 'nonsense' })), 'nothing to play: no Play button');
ok(P.playButton(P.playInfo('harmonium', { id: 'h', title: 'M', notation: 'S' })).show && P.playButton(P.playInfo('tv', { id: 't', name: 'L', lines: 'a' })).show, 'harmonium and TV rows: Play');
ok(P.playable(P.playInfo('harmonium', { id: 'h', notation: 'S' })) && P.playable(P.playInfo('tv', { id: 't', lines: 'a' })), 'harmonium and TV rows count as playable here');

// ---------- every list with Play (the Feature check lists the same ones) ----------
for (const id of ['radio', 'kirtan', 'vyakhya', 'bani_audio', 'harmonium_melodies', 'tv_lists']) ok(P.LIST_KINDS[id], `list ${id} has Play in its rows`);
for (const id of ['_library', '_kirtanlib', '_pothi', '_amritvela', '_search']) ok(P.PLAY_PAGES.some((p) => p.id === id), `page ${id} has Play in its rows`);
ok([...Object.values(P.LIST_KINDS), ...P.PLAY_PAGES.map((p) => p.kind)].every((k) => P.PLAY_HOW[k]), 'every list with Play says how it plays');
// The dashboard draws its Play buttons from these tables, beside Preview, and the Feature check lists them.
const page = fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8');
ok(/const PLAY_KINDS = AP\.LIST_KINDS;/.test(page), 'admin.html takes its list of lists with Play from adminplay.js');
ok(/playBtn\(pk, r, infos\.get\(r\.id\)\) \|\| noPlayBadge\(infos\.get\(r\.id\)\) : ''\}<button class="sm" data-pv=/.test(page), 'editable lists: Play sits right before Preview in the row actions');
ok(!/'&#9654; Preview'/.test(page), 'no row button says Preview while it plays');
// Play on screen at 1365 px (backend/adminplayvisible.browser.test.mjs checks it in a real browser).
ok(/#tbl th\.act, #tbl td\.act \{ position:sticky; right:0;/.test(page) && /<th scope="col" class="act">/.test(page), 'editable lists: the actions cell (with Play) sticks to the right edge of the table');
ok(/@media \(max-width:1500px\) \{[^@\n]*#tbl \.lo2 \{ display:none; \}/.test(page) && /@media \(max-width:820px\) \{[\s\S]{0,400}#tbl table, #tbl tbody, #tbl tr, #tbl td \{ display:block;/.test(page), 'editable lists: low-value columns give way at laptop width, and rows become cards at phone width');
ok(page.indexOf('id="tracksCard"') < page.indexOf('<h2>Headings</h2>'), 'Library: the Tracks card (with Play) comes first');
ok(page.indexOf('id="klList"') < page.indexOf('<h2>Counts</h2>'), 'Kirtan library by raga: the entries (with Play) come before the counts');
ok(/id="plStop"/.test(page) && /AP\.PLAY_PAGES/.test(page) && /id="fcPlay"/.test(page), 'the bar has Stop, and the Feature check lists every list with Play');

// ---------- "No audio link" filter and counts ----------
const rows = [{ id: '1', url: 'https://a/1.mp3' }, { id: '2', url: '' }, { id: '3', url: 'http://a/3' }, { id: '4', url: 'nonsense' }];
ok(JSON.stringify(P.countPlayable('radio', rows)) === '{"playable":2,"official":0,"none":2,"notPlayable":2}', 'counts playable in the bar, official player and no link');
ok(JSON.stringify(P.countPlayable('radio', rows, { secure: true })) === '{"playable":1,"official":1,"none":2,"notPlayable":3}', 'on https, an http stream opens the source instead');
const pageRows = [{ id: 'p', url: 'https://play.example/radio/x', opens: 'official page' }, { id: 'q', url: '', opens: 'official page' }];
ok(JSON.stringify(P.countPlayable('radio', pageRows)) === '{"playable":0,"official":1,"none":1,"notPlayable":2}', 'a page-only row counts as "opens official player", not as "no link"');
ok(P.playWhere(P.playInfo('radio', pageRows[0])) === 'official' && P.playWhere(P.playInfo('radio', pageRows[1])) === 'none' && P.playWhere(P.playInfo('amritvela', { id: 'live' })) === 'bar', 'playWhere: bar, official or none');

// ---------- official stream addresses (the dashboard-only stream field) ----------
const sn = { id: 's', name: 'All Gurbani Styles', kind: 'SikhNet channel', opens: 'official page', url: 'https://play.example/radio/mixed', credit: 'SikhNet Radio',
  stream: 'https://radio.example/proxy/channel1/stream', streamFrom: 'Published by play.example/radio/mixed, 2026-11-26' };
i = P.playInfo('radio', sn);
ok(i.mode === 'audio' && i.src === sn.stream && i.open === sn.url && i.live && i.credit === 'SikhNet Radio' && i.note === P.NOTE.stream && i.streamFrom === sn.streamFrom,
  'a station with an official stream plays it in the bar; Open source is the official page');
ok(P.playButton(i).label === 'Play' && !P.playButton(i).newTab, 'with a stream: Play (in the bar), not a new tab');
i = P.playInfo('radio', { ...sn, stream: '' });
ok(i.mode === 'link' && i.open === sn.url, 'without a stream: the official page, as the app opens it');
ok(P.playButton(i).label === 'Play (official player, shown here)', 'the button says it shows the official player here (never a new tab)');
i = P.playInfo('radio', { ...sn, stream: 'http://radio.example/s' }, { secure: true });
ok(i.mode === 'link' && i.note === P.NOTE.insecure, 'an http stream on an https dashboard only opens the source');
ok(P.playInfo('radio', { ...sn, stream: 'not a link' }).mode === 'link', 'a bad stream value falls back to the official page');
i = P.playInfo('bani_audio', { id: 'b', title: 'Japji Sahib', artist: 'Chardikala Jatha', url: 'https://play.example/track/japji', credit: 'SikhNet Play', stream: 'https://media.example/play/5404' });
ok(i.mode === 'audio' && i.src === 'https://media.example/play/5404' && i.open === 'https://play.example/track/japji', 'Paath audio: the track page\'s own audio address streams in the bar');
ok(P.playInfo('kirtan', { id: 'k', title: 'T', opens: 'official page', url: 'https://kirtan.example/', stream: 'https://kirtan.example/a.mp3' }).mode === 'audio', 'Kirtan library: a stream plays in the bar too');

// ---------- the starter lists: every stream comes with where it was published; the app gets https ones only ----------
// The dashboard and the app never open another website or tab (owner, 30 Nov 2026): no text in the dashboard says they do.
for (const [what, t] of [['the notes under a list', Object.values(P.PLAY_HOW).join(' ')], ['the page', fs.readFileSync(path.join(__dirname, 'admin.html'), 'utf8').replace(/^\s*\/\/.*$/gm, '')], ['its Punjabi', Object.entries(require('./adminwordslong')).flat().join(' ')]])
  ok(!/in a new tab|opens official site|keeps opening its own site|ਨਵੀਂ ਟੈਬ ਵਿੱਚ/i.test(t), `${what}: nothing speaks of a new tab, or of an official site that opens outside`);
const LS = require('./listenseed');
const PA = require('./paathaudio');
const radioSeed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'seed', 'radio.json'), 'utf8'));
const baniSeed = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'seed', 'bani_audio.json'), 'utf8'));
ok(LS.problems(radioSeed, 'radio').length === 0, `radio starter list has no problems ${JSON.stringify(LS.problems(radioSeed, 'radio').slice(0, 3))}`);
const withStream = radioSeed.filter((r) => r.stream);
ok(withStream.length === 52 && withStream.every((r) => /^https:\/\//.test(r.stream) && /^Published by /.test(r.streamFrom)), 'radio: 52 stations have an official https stream with where it is published (Gurbani Kirtan 24/7 and Panjab Radio added 1 Dec 2026)');
ok(withStream.filter((r) => r.kind !== 'Other').every((r) => (r.kind === 'Official Gurbani radio' ? /^https:\/\/live\.sgpc\.net:\d+\/;$/ : /^https:\/\/radio\.sikhnet\.com\/proxy\//).test(r.stream)),
  'radio: SikhNet streams are on radio.sikhnet.com, SGPC streams on live.sgpc.net (the sources\' own servers)');
ok(radioSeed.filter((r) => r.embed).length === 0, 'radio: no station needs a station embed player any more (the two that had one now play their official stream in our player)');
const EMBED_ROW = { id: 'e', name: 'Embed station', kind: 'Other', url: 'https://example.org/', opens: 'official page', embed: 'https://example.org/player', embedFrom: 'Published by example.org, framing allowed' };
const where = radioSeed.map((r) => P.playWhere(P.playInfo('radio', r, { secure: true })));
ok(where.filter((w) => w === 'bar').length === 53 && where.filter((w) => w === 'official').length === 9 && !where.includes('none'),
  'radio: 53 of 62 play in the bar (52 streams and the Amritvela embed), 9 have only their official page (the app does not list those), none without a link');
const pub = LS.publicView(radioSeed, 'radio');
ok(pub.filter((r) => r.stream).length === 15 && pub.every((r) => !('streamFrom' in r) && !('embedFrom' in r) && !('checked' in r) && !('twentyFourSeven' in r)), 'the app gets the shown (24/7) rows\' https streams, never where they were published, the link check or the 24/7 check');
ok(LS.publicView([{ id: 'h', name: 'H', url: 'https://example.org/', opens: 'official page', stream: 'http://example.org/live', embed: 'http://example.org/player' }], 'radio').every((r) => !('stream' in r) && !('embed' in r)), 'an http stream or embed player stays in the dashboard');
ok(LS.problems([{ ...EMBED_ROW, embedFrom: '' }], 'radio').some((x) => /framing is allowed/.test(x)), 'an embed player without where it is published is refused');
ok(LS.problems([{ ...EMBED_ROW, stream: 'https://example.org/s', streamFrom: 'x' }], 'radio').some((x) => /not both/.test(x)), 'a row has a stream or an embed player, not both');
ok(baniSeed.filter((r) => r.stream).length === 5 && PA.publicView(baniSeed.map((r) => ({ ...r, permission: 'approved' }))).every((r) => !('stream' in r)), 'Paath audio: 5 track pages publish their audio; the app never gets it');
ok(LS.problems([{ ...radioSeed[0], streamFrom: '' }], 'radio').some((x) => /where it is published/.test(x)), 'a stream without where it is published is refused');
ok(LS.problems([{ ...radioSeed[0], stream: radioSeed[0].url }], 'radio').some((x) => /must not be the page link/.test(x)), 'a stream equal to the page link is refused');

// ---------- kirtan lines ----------
const seq = [{ line_id: 1, start: 1, end: 3 }, { line_id: 2, start: 3.5, end: 6 }, { line_id: 1, start: 10, end: 12 }];
ok(P.lineAt(seq, 0).current === -1, 'before the first line: none lit');
ok(P.lineAt(seq, 2).current === 0 && P.lineAt(seq, 2).lit, 'inside a line: lit');
ok(P.lineAt(seq, 3.2).current === 0 && P.lineAt(seq, 3.2).lit, 'a short gap holds the line');
ok(P.lineAt(seq, 8).current === 1 && !P.lineAt(seq, 8).lit, 'a long gap dims it');
ok(P.lineAt(seq, 11).current === 2, 'a repeated line is found again');
ok(P.showsLines('A') && P.showsLines('B') && !P.showsLines('C') && !P.showsLines(''), 'only grade A or B lines are shown');
ok(P.clock(0) === '0:00' && P.clock(245) === '4:05' && P.clock(3723) === '1:02:03' && P.clock(Infinity) === '--:--', 'clock');

// ---------- copies kept in step with the app ----------
const av = fs.readFileSync(path.join(__dirname, '..', 'src', 'amritvela', 'logic.ts'), 'utf8');
const id = (av.match(/CHANNEL_ID = '([^']+)'/) || [])[1], handle = (av.match(/CHANNEL_HANDLE = '([^']+)'/) || [])[1];
const common = (av.match(/const COMMON = '([^']+)'/) || [])[1];
ok(id && P.AMRITVELA.items[0].embed === `https://www.youtube-nocookie.com/embed/live_stream?channel=${id}&${common}`, 'live embed matches LIVE_EMBED_URL in src/amritvela/logic.ts');
ok(P.AMRITVELA.items[1].embed === `https://www.youtube-nocookie.com/embed/videoseries?list=UU${id.slice(2)}&${common}`, 'uploads embed matches UPLOADS_EMBED_URL');
ok(P.AMRITVELA.channelUrl === `https://www.youtube.com/@${handle}`, 'channel link matches CHANNEL_URL');
const vy = fs.readFileSync(path.join(__dirname, '..', 'src', 'vyakhya', 'logic.ts'), 'utf8');
ok(vy.includes(`isDirectAudio = (url: string) => ${P.isDirectAudio.toString().replace(/^\(url\) => /, '').replace("String(url || '')", 'url')}`), 'isDirectAudio is the same rule as src/vyakhya/logic.ts');

// ---------- the server ----------
const enc = (s) => s.split('/').map(encodeURIComponent).join('/');
const url = (p) => `https://sikhlive.com/${enc(p)}`;
const track = (p, extra = {}) => L.cleanTrack({ id: L.trackId(url(p)), heading: 'Kirtan and Shabads', artist: 'Test Singh', album: 'A', title: 'Title ' + p, url: url(p), page: '', credit: 'Source: SikhLive.com', license: 'Written permission (test)', approved: true, ...extra });
const TRACKS = [];
// Owner v5, part 2.4: a track without a licence note is never shown in the app, whatever its switches say.
{
  const idx = L.buildIndex(L.makeLibrary([track('Kirtan/N/a.mp3'), track('Kirtan/N/b.mp3', { license: '' }), track('Kirtan/N/c.mp3', { license: 'owner to ask' })]));
  ok(idx.count === 1 && idx.all().every((x) => x.license === 'Written permission (test)'), 'Library: tracks without a licence note are not published');
  const a = idx.adminTracks({ noLicence: true });
  ok(a.noLicence === 2 && a.matches === 2 && a.tracks.every((x) => x.noLicence && !x.shown), 'Library: the No licence note filter lists exactly those tracks');
  const withNote = L.buildIndex(L.makeLibrary([track('Kirtan/N/b.mp3', { license: '' })]), { licences: { 'Source: SikhLive.com': 'Written permission, 2026-12' } });
  ok(withNote.count === 1, 'Library: a note recorded for the source in the dashboard publishes its tracks');
  // The Amritvela Trust source (docs/AUDIO-HOSTING.md): imported without a note, nothing of it is published.
  const av = [track('Amritvela/A/1.mp3', { credit: 'Source: Amritvela Trust', license: '' }), track('Amritvela/A/2.mp3', { credit: 'Source: Amritvela Trust', license: '' })];
  ok(L.buildIndex(L.makeLibrary(av)).count === 0, 'Library: Amritvela Trust tracks wait for a permission note');
  ok(L.buildIndex(L.makeLibrary(av), { licences: { 'Source: Amritvela Trust': 'Written permission from Amritvela Trust (test)' } }).count === 2, 'Library: Amritvela Trust tracks show once the note is recorded');
}
for (let n = 0; n < 120; n++) TRACKS.push(track(`Kirtan/T/${n}.mp3`));
TRACKS.push(track('Paath Sahib/P/x.mp3', { heading: 'Nitnem and Paths' }));
const [k1, k2] = TRACKS.map((t) => t.id);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ss-adminplay-'));
const wdir = path.join(dir, 'wordsync'); fs.mkdirSync(wdir);
fs.writeFileSync(path.join(dir, 'library.json'), JSON.stringify(L.makeLibrary(TRACKS)));
const sample = () => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'scripts', 'kirtan-sync', 'sample', 'kirtan-file.json'), 'utf8'));
fs.writeFileSync(path.join(wdir, k1 + '.json'), JSON.stringify({ ...sample(), id: k1 }));
fs.writeFileSync(path.join(wdir, k2 + '.json'), JSON.stringify({ ...sample(), id: k2, grade: 'C', deployable: 'no' }));

const port = pickPort(4900, 90);
const base = `http://localhost:${port}`;
const srv = spawn(process.execPath, ['server.js'], { cwd: __dirname, env: { ...process.env, PORT: port, DATA_DIR: dir, ADMIN_PASSWORD: 'testpw' }, stdio: ['ignore', 'pipe', 'pipe'] });
let logs = ''; srv.stdout.on('data', (d) => logs += d); srv.stderr.on('data', (d) => logs += d);
const j = async (m, p, body, t) => { const r = await fetch(base + p, { method: m, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { s: r.status, j: await r.json().catch(() => ({})) }; };

(async () => {
  for (let n = 0; n < 40; n++) { try { await fetch(base + '/api/version'); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }
  let r = await j('GET', '/api/admin/library/tracks');
  ok(r.s === 401, 'tracks list is admin-only');
  r = await j('GET', `/api/admin/library/track/${k1}/lines`);
  ok(r.s === 401, 'track lines in the dashboard are admin-only');
  r = await j('POST', '/api/admin/login', { password: 'testpw' }); const t = r.j.token;

  r = await j('GET', '/api/admin/schema', null, t);
  ok(r.s === 200 && Object.keys(P.LIST_KINDS).every((id) => r.j.collections[id]), 'every list with Play is a real collection');

  r = await j('GET', '/api/admin/library/tracks', null, t);
  ok(r.s === 200 && r.j.total === 121 && r.j.tracks.length === 50 && r.j.matches === 121, 'first page of 50 of every track (the library switch is off: still listed)');
  ok(r.j.playable === 121 && r.j.notPlayable === 0, 'playable count over the whole library');
  ok(r.j.tracks[0].url && !('hay' in r.j.tracks[0]), 'each track carries its link, not internal fields');
  ok(r.j.tracks.find((x) => x.id === k1).lines === 'A' && r.j.tracks.find((x) => x.id === k2).lines === 'C', 'each track carries its kirtan timings grade');
  r = await j('GET', '/api/admin/library/tracks?offset=100', null, t);
  ok(r.j.tracks.length === 21 && r.j.offset === 100, 'last page');
  r = await j('GET', '/api/admin/library/tracks?limit=500', null, t);
  ok(r.j.tracks.length === 50, 'never more than 50 at once');
  r = await j('GET', '/api/admin/library/tracks?shown=yes&offset=100', null, t);
  ok(r.j.matches === 121 && r.j.shown === 121 && r.j.tracks.length === 21, 'shown in the app: every page reachable, with the shown count');
  r = await j('GET', '/api/admin/library/tracks?shown=no', null, t);
  ok(r.j.matches === 0 && r.j.total === 121, 'not shown in the app: none here, total still the whole library');
  r = await j('GET', `/api/admin/library/tracks?heading=${encodeURIComponent('Nitnem and Paths')}`, null, t);
  ok(r.j.matches === 1, 'filter by heading');
  r = await j('GET', '/api/admin/library/tracks?q=title%20kirtan/t/7.mp3', null, t);
  ok(r.j.matches === 1, 'search by words');
  r = await j('GET', '/api/admin/library/tracks?noaudio=1', null, t);
  ok(r.j.matches === 0 && r.j.tracks.length === 0, 'No audio link: none when every track has a link');

  r = await j('GET', `/api/admin/library/track/${k1}/lines`, null, t);
  ok(r.s === 200 && r.j.grade === 'A' && r.j.lines.length && r.j.sequence.length && r.j.served === true, 'grade A lines for the player, even while the library is off in the app');
  r = await j('GET', `/api/admin/library/track/${k2}/lines`, null, t);
  ok(r.s === 404 && r.j.grade === 'C', 'grade C lines are not shown, with the reason');
  r = await j('GET', `/api/admin/library/track/${TRACKS[5].id}/lines`, null, t);
  ok(r.s === 404, 'a track without timings: 404');
  r = await j('GET', '/api/admin/library/track/nope/lines', null, t);
  ok(r.s === 404, 'unknown track: 404');

  const html = await (await fetch(base + '/admin')).text();
  ok(html.includes('AdminPlay') && !html.includes('/* adminplay.js */'), 'the dashboard has the play rules inlined');
  const csp = (await fetch(base + '/admin')).headers.get('content-security-policy') || '';
  ok(/frame-src 'self' https:\/\/www\.youtube-nocookie\.com https:\/\/w\.soundcloud\.com https:\/\/open\.spotify\.com https:\/\/embed\.music\.apple\.com https:\/\/www\.openstreetmap\.org;/.test(csp) && !/frame-src[^;]*www\.youtube\.com/.test(csp) && /media-src 'self' https: blob: data: http:/.test(csp) && /connect-src 'self'/.test(csp), 'CSP: audio from sources, frames only from the four allowed players (and the map), API calls only to us');
  ok(html.includes('MediaResolve') && !html.includes('/* mediaresolve.js */'), 'the dashboard has the media resolver inlined');
  ok(!/testpw/.test(logs), 'the password is never logged');

  srv.kill();
  fs.rmSync(dir, { recursive: true, force: true });
  if (fail) { console.error(logs); process.exit(1); }
  console.log('\nadmin play tests passed');
})().catch((e) => { console.error(e); srv.kill(); process.exit(1); });
