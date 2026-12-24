// backend/pageaudio.js: which pages are read, what is read from them, and the fetch rules (no network: a stand-in get).
const assert = require('assert');
const P = require('./pageaudio');

let n = 0;
const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => { assert.deepStrictEqual(a, b, m); n++; };

// ---------- readable ----------
eq(P.readable('https://play.sikhnet.com/album/japji-sahib-0'), { site: 'play.sikhnet.com', url: 'https://play.sikhnet.com/album/japji-sahib-0' }, 'a SikhNet album');
eq(P.readable('https://play.sikhnet.com/artist/acapella-jatha/'), { site: 'play.sikhnet.com', url: 'https://play.sikhnet.com/artist/acapella-jatha' }, 'a trailing slash is dropped');
ok(P.readable('https://play.sikhnet.com/artist/a/tracks'), 'an artist tracks page');
ok(P.readable('https://play.sikhnet.com/artist/a/albums'), 'an artist albums page (SikhNet links to it from an artist)');
eq(P.readable('https://play.sikhnet.com/artist/a/albums/').url, 'https://play.sikhnet.com/artist/a/albums', 'the albums page keeps its own address');
ok(!P.readable('https://play.sikhnet.com/artist/a/other'), 'an unknown sub page: no');
ok(P.readable('https://play.sikhnet.com/track/x'), 'a track page');
ok(!P.readable('http://play.sikhnet.com/track/x'), 'SikhNet over plain http: no');
ok(!P.readable('https://play.sikhnet.com/browse/artist-directory') && !P.readable('https://play.sikhnet.com/radio/mixed') && !P.readable('https://play.sikhnet.com/'), 'browse, radio and the home page: no');
ok(!P.readable('https://play.sikhnet.com/track/a/b'), 'a nested path: no');
eq(P.readable('https://play.sikhnet.com/track/a?x=1#y').url, 'https://play.sikhnet.com/track/a', 'a query and a fragment are dropped');
eq(P.readable('http://www.sikhlive.com/Kirtan/A/x/x.htm'), { site: 'sikhlive.com', url: 'https://sikhlive.com/Kirtan/A/x/x.htm' }, 'SikhLive http becomes https on the bare host');
ok(P.readable('https://sikhlive.com/Kirtan1.html') && P.readable('https://sikhlive.com/katha/j/'), 'SikhLive pages and folders');
ok(!P.readable('https://sikhlive.com/a/b.mp3'), 'a SikhLive mp3 is played directly, not read');
ok(!P.readable('https://evil.example/sikhlive.com/a.htm') && !P.readable('https://sikhlive.com.evil.example/a.htm') && !P.readable('https://user:pw@sikhlive.com/a.htm'), 'other hosts and logins: no');
ok(!P.readable('https://sikhlive.com:8443/a.htm') && !P.readable('javascript:alert(1)') && !P.readable(''), 'odd ports, scripts and nothing: no');

// ---------- SikhNet page data ----------
const row = (slug, name, resource, extra = {}) => ({ title: name, subtitle: 'Artist A', rightTitle: '7:33', action: { pathSlug: slug, resource, trackInfo: { name, artistName: 'Artist A', albumName: 'Album B', playbackTime: '7:33' } }, ...extra });
const nextPage = (pageData) => `<html><head><title>x</title></head><body><script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ props: { pageProps: { pageData } } })}</script></body></html>`;
const sn = nextPage({
  standardPage: { attributes: { title: 'Japji Sahib &amp; more' } },
  sections: [
    { items: [
      row('track/one', 'One &amp; Two', 'https://www.sikhnet.com/gurbani/audio/play/11'),
      row('track/two', 'Two', 'http://www.sikhnet.com/gurbani/audio/play/12'),
      row('track/dup', 'Again', 'https://www.sikhnet.com/gurbani/audio/play/11'),
      row('track/file', 'File', 'https://storage.sikhnet.io/audio/a.mp3'),
      row('track/bad', 'Bad', 'https://evil.example/a.mp3'),
      row('track/noname', '', 'https://www.sikhnet.com/gurbani/audio/play/13', { title: '' }),
    ] },
    { items: [
      { title: 'Album C', action: { pathSlug: 'album/c' } },
      { title: 'Album C again', action: { pathSlug: 'album/c' } },
      { title: 'Itself', action: { pathSlug: 'album/japji-sahib-0' } },
      { title: 'A playlist', action: { pathSlug: '/playlist/p' } },
      { title: 'Odd', action: { pathSlug: 'album/../x' } },
      { title: '', action: { pathSlug: 'album/untitled' } },
    ] },
  ],
});
const r = P.readPage('play.sikhnet.com', sn, 'https://play.sikhnet.com/album/japji-sahib-0');
eq(r.title, 'Japji Sahib & more', 'page title, entities decoded');
eq(r.tracks.map((t) => t.title), ['One & Two', 'Two', 'File'], 'tracks with SikhNet audio, each address once, named rows only');
eq(r.tracks[1].audio, 'https://www.sikhnet.com/gurbani/audio/play/12', 'http audio address read as https');
eq(r.tracks[0], { title: 'One & Two', artist: 'Artist A', album: 'Album B', duration: '7:33', audio: 'https://www.sikhnet.com/gurbani/audio/play/11', page: 'https://play.sikhnet.com/track/one', kind: 'audio' }, 'a whole track row');
eq(r.folders, [{ title: 'Album C', url: 'https://play.sikhnet.com/album/c' }, { title: 'A playlist', url: 'https://play.sikhnet.com/playlist/p' }], 'folders: once each, not the page itself, named, plain slugs only');
ok(P.readPage('play.sikhnet.com', '<html>no data</html>', 'https://play.sikhnet.com/track/x').unreadable, 'a page without its data block is unreadable');
ok(P.readPage('play.sikhnet.com', '<script id="__NEXT_DATA__">{bad json</script>', 'https://play.sikhnet.com/track/x').unreadable, 'bad data: unreadable, not a crash');

// ---------- SikhLive page ----------
const sl = `<html><head><title>Asa Kee Vaar - Sikhlive.Com</title></head><body>
<a href="01%20Asa%20Kee%20Vaar%20Part%201.mp3">Asa Kee Vaar <b>Part 1</b></a>
<a href='http://www.sikhlive.com/Kirtan/A/Bhai%20Avtar%20Singh%20Jee/Asa%20Kee%20Vaar/02%20-%20Part%202%20-%20Sikhlive.Com.mp3'>Download</a>
<A HREF="01%20Asa%20Kee%20Vaar%20Part%201.mp3">again</A>
<a href="../Other/Other.htm">Other album</a>
<a href="https://sikhlive.com/">Home</a>
<a href="https://evil.example/x.mp3">elsewhere</a>
<a href="javascript:void(0)">js</a>
<a href="#top">top</a>
<embed src="video/clip.mp4">
<object><param name="FileName" value="03%20Part%203.mp3"></object>
<a href="Asa%20Kee%20Vaar.htm">this page</a>
<frame src="list.htm">
<a href="track.wma">old file</a>
<iframe width="420" src="https://www.youtube.com/embed/dQw4w9WgXcQ" title="Katha video"></iframe>
<a href="https://www.youtube.com/watch?v=dQw4w9WgXcQ">same video</a>
</body></html>`;
const page = 'https://sikhlive.com/Kirtan/A/Bhai%20Avtar%20Singh%20Jee/Asa%20Kee%20Vaar/Asa%20Kee%20Vaar.htm';
const s = P.readPage('sikhlive.com', sl, page);
eq(s.title, 'Asa Kee Vaar', 'title without the site name');
eq(s.tracks.map((t) => [t.title, t.kind]), [['Asa Kee Vaar Part 1', 'audio'], ['02 - Part 2', 'audio'], ['clip', 'video'], ['03 Part 3', 'audio'], ['Katha video', 'embed']], 'audio and video on sikhlive.com and YouTube videos, once each, link words or the file name');
ok(s.tracks.filter((t) => t.kind !== 'embed').every((t) => t.audio.startsWith('https://sikhlive.com/')), 'every file address https on the bare host');
ok(/youtube/.test(s.tracks[4].audio), 'the YouTube video keeps its YouTube address, for the official player');
eq(s.tracks[0].audio, 'https://sikhlive.com/Kirtan/A/Bhai%20Avtar%20Singh%20Jee/Asa%20Kee%20Vaar/01%20Asa%20Kee%20Vaar%20Part%201.mp3', 'relative addresses resolved against the page');
eq(s.folders, [{ title: 'Other album', url: 'https://sikhlive.com/Kirtan/A/Bhai%20Avtar%20Singh%20Jee/Other/Other.htm' }, { title: 'list', url: 'https://sikhlive.com/Kirtan/A/Bhai%20Avtar%20Singh%20Jee/Asa%20Kee%20Vaar/list.htm' }], 'folders: other sikhlive pages and framed pages, not the home page or the page itself');
// 24 Dec 2026: SikhLive.com writes its YouTube players as http://; the app takes https only, so the address sent is https.
const yt = P.readPage('sikhlive.com', '<iframe width="533" src="http://www.youtube.com/embed/zY8IGDLSjH8" frameborder="0"></iframe>', 'https://sikhlive.com/Speeches/p.htm');
eq(yt.tracks.map((t) => [t.audio, t.kind]), [['https://www.youtube.com/embed/zY8IGDLSjH8', 'embed']], 'an http YouTube player is sent as its https address');
ok(!yt.oldPlayer, 'a page with a YouTube player is not a Flash page');
// A page whose only player is Flash (player.swf with an .flv): nothing to play, and the answer says why.
const fl = P.readPage('sikhlive.com', '<object classid="clsid:d27cdb6e"><param name="movie" value="player.swf" /><param name="FlashVars" value="flvURL=part 01.flv" /><embed src="player.swf" FlashVars="flvURL=part 01.flv"></object><a href="../Part-2/p2.htm">PART-2</a>', 'https://sikhlive.com/videos/K/Part-1/p1.htm');
eq(fl.tracks, [], 'a Flash player is not a track');
eq(fl.oldPlayer, 'flash', 'the page is marked as Flash only');
eq(fl.folders.map((f) => f.title), ['PART-2'], 'its other parts are still listed');
ok(!P.readPage('sikhlive.com', '<embed src="player.swf"><a href="a.mp3">Part 1</a>', 'https://sikhlive.com/k/p.htm').oldPlayer, 'a Flash player next to a recording: the recording plays, no mark');
ok(!s.oldPlayer && !r.oldPlayer, 'ordinary pages have no mark');
eq(P.readable('https://sikhlive.com/Kirtan1.html?n=1').url, 'https://sikhlive.com/Kirtan1.html', 'a SikhLive query is dropped: one page is one page');
const tr = P.readPage('play.sikhnet.com', nextPage({ items: [{ title: 'The artist', action: { pathSlug: 'artist/x' } }, { title: 'Album', action: { pathSlug: 'album/y' } }] }), 'https://play.sikhnet.com/artist/x/tracks');
eq(tr.folders.map((f) => f.title), ['Album'], 'an artist\'s tracks page does not list the artist itself');
eq(P.fileTitle(new URL('https://sikhlive.com/a/01_Giani%20X%20-%20Sikhlive.Com.mp3')), '01 Giani X', 'file names read as titles');

eq([P.clientKey('203.0.113.9'), P.clientKey('::ffff:203.0.113.9'), P.clientKey('2001:db8:1:2:aaaa::1'), P.clientKey('2001:db8:1:2:bbbb:cccc:dddd:eeee'), P.clientKey('2001:db8::1')],
  ['203.0.113.9', '203.0.113.9', '2001:db8:1:2::/64', '2001:db8:1:2::/64', '2001:db8:0:0::/64'], 'visitors: IPv4 as it is, IPv6 by its /64');
// Critique H21: a video's page listed the site's own menu ("donate", "Contact", "Donors List") as recordings.
const menu = ['index.html|Home', 'donate.html|donate', 'Contact.html|Contact', 'Donors%20List.html|Donors List', 'Kirtan1.html|Kirtan', 'katha1.html|Katha', 'Videos.html|Videos', 'Dhadi%20Wara.html|Dhadi Wara',
  'A%20TO%20Z%20PAGES%20ALL/A%20TO%20Z%20Kirtan%20PAGES/A%20artist.html|A', 'Speeches/Video%20Speeches/x/x.htm|A speech'].map((x) => { const [h, w] = x.split('|'); return `<a href="https://sikhlive.com/${h}">${w}</a>`; }).join('');
const vid = P.readPage('sikhlive.com', `${menu}<a href="../part-2/ROG%20SOG%20part-2.htm">part-2</a><video src="a.mp4"></video>`, 'https://sikhlive.com/videos/Videos%20Katha%20sant%20singh%20maskeen%20ji/ROG%20SOG/part-1/ROG%20SOG%20part-1.htm');
eq(vid.folders.map((f) => f.title), ['part-2'], 'only the video\'s other part, nothing of the site\'s menu');
eq(P.readPage('sikhlive.com', `${menu}<a href="videos/Golden%20temple%20view/Short/x.html">Golden Temple</a>`, 'https://sikhlive.com/Videos.html').folders.map((f) => f.title), ['A', 'A speech', 'Golden Temple'], 'a section\'s front page still lists the pages below it, and no other front page');
// Every SikhLive page in the app's own lists is one a section's front page may lead to.
const seedDir = require('path').join(__dirname, '..', 'src', 'data', 'seed');
const sl2 = ['kirtan', 'katha', 'videos', 'speeches', 'dhadi', 'paath'].flatMap((l) => JSON.parse(require('fs').readFileSync(require('path').join(seedDir, `${l}_links.json`), 'utf8'))).filter((x) => /\/\/(www\.)?sikhlive\.com\/[^/]+\/./.test(x.url));
ok(sl2.length > 500, `${sl2.length} pages`);
eq(sl2.filter((x) => !P.leadsToRecordings(new URL('https://sikhlive.com/Kirtan1.html'), new URL(x.url), x.title)).map((x) => x.title), [], 'no page of ours is taken for the menu');
const www = P.readPage('sikhlive.com', '<a href="https://sikhlive.com/Kirtan1.html">me</a><a href="Kirtan1.html?x=1">me again</a><a href="Kirtan/b.htm?y=2">B</a><a href="Kirtan/b.htm">B again</a>', 'https://www.sikhlive.com/Kirtan1.html');
eq(www.folders, [{ title: 'B', url: 'https://sikhlive.com/Kirtan/b.htm' }], 'reached by its www. form, the page is still not its own folder; a query makes no second folder');

// ---------- fetching ----------
(async () => {
  let t = 0;
  const now = () => t;
  const calls = [];
  const pages = {
    'https://play.sikhnet.com/album/japji-sahib-0': { status: 200, body: sn },
    'https://play.sikhnet.com/album/moved': { status: 301, location: '/album/japji-sahib-0' },
    'https://play.sikhnet.com/album/away': { status: 302, location: 'https://evil.example/' },
    'https://play.sikhnet.com/album/loop': { status: 302, location: '/album/loop' },
    'https://play.sikhnet.com/album/gone': { status: 404 },
    'https://play.sikhnet.com/album/www': { status: 301, location: 'https://www.play.sikhnet.com/album/japji-sahib-0/' },
    'https://www.play.sikhnet.com/album/japji-sahib-0/': { status: 200, body: sn },
    'https://play.sikhnet.com/album/http': { status: 301, location: 'http://play.sikhnet.com/album/japji-sahib-0' },
    'https://play.sikhnet.com/album/port': { status: 301, location: 'https://play.sikhnet.com:8443/album/japji-sahib-0' },
    'https://play.sikhnet.com/album/home': { status: 301, location: '/' },
  };
  const get = async (u) => { calls.push(u.href); if (u.href.includes('boom')) throw new Error('down'); return pages[u.href] || { status: 404 }; };
  const A = P.create({ now, get });
  let a = await A.read('https://play.sikhnet.com/album/japji-sahib-0');
  eq([a.status, a.body.tracks.length, a.body.folders.length, a.body.site], [200, 3, 2, 'play.sikhnet.com'], 'a page read');
  a = await A.read('https://play.sikhnet.com/album/japji-sahib-0');
  eq(calls.length, 1, 'the answer is kept');
  t += 7 * 3600 * 1000;
  await A.read('https://play.sikhnet.com/album/japji-sahib-0');
  eq(calls.length, 2, 'read again after 6 hours');
  a = await A.read('https://play.sikhnet.com/album/moved');
  eq([a.status, a.body.url], [200, 'https://play.sikhnet.com/album/japji-sahib-0'], 'a redirect inside the site is followed');
  eq((await A.read('https://play.sikhnet.com/album/away')).status, 502, 'a redirect off the site is refused');
  eq((await A.read('https://play.sikhnet.com/album/loop')).status, 502, 'a redirect loop stops');
  a = await A.read('https://play.sikhnet.com/album/www');
  eq([a.status, a.body.tracks.length, a.body.folders.length, a.body.url], [200, 3, 2, 'https://play.sikhnet.com/album/japji-sahib-0'], 'a redirect to the www. and slash form is followed as given, not rebuilt into a loop; the answer names the page in its plain form');
  eq((await A.read('https://play.sikhnet.com/album/http')).status, 502, 'a SikhNet redirect to plain http is refused');
  eq((await A.read('https://play.sikhnet.com/album/port')).status, 502, 'a redirect to another port is refused');
  eq((await A.read('https://play.sikhnet.com/album/home')).status, 502, 'a redirect to a page that is not read (the home page) is a failure, not its content');
  const gone = await A.read('https://play.sikhnet.com/album/gone');
  eq(gone.status, 404, 'a page the site no longer has is told apart');
  eq(gone.body.reason, 'gone', 'with the reason gone');
  const g0 = calls.length;
  await A.read('https://play.sikhnet.com/album/gone');
  eq(calls.length, g0, 'a gone answer is kept like a failure');
  await A.read('https://play.sikhnet.com/album/gone', { fresh: true });
  eq(calls.length, g0 + 1, 'and asked again with fresh');
  eq((await A.read('https://play.sikhnet.com/album/boom')).status, 502, 'a failing site is a failure, not a crash');
  const before = calls.length;
  await A.read('https://play.sikhnet.com/album/boom');
  eq(calls.length, before, 'a failure is kept for 10 minutes');
  await A.read('https://play.sikhnet.com/album/boom', { fresh: true });
  eq(calls.length, before + 1, 'Try again (fresh) asks again after a failure');
  const c1 = calls.length;
  await A.read('https://play.sikhnet.com/album/japji-sahib-0', { fresh: true });
  eq(calls.length, c1, 'a kept list is used even for Try again');
  eq((await A.read('https://other.example/a')).status, 400, 'other sites: 400');
  const same = P.create({ now, get: async (u) => { calls.push(u.href); await new Promise((r2) => setTimeout(r2, 20)); return pages[u.href]; } });
  const c0 = calls.length;
  await Promise.all([same.read('https://play.sikhnet.com/album/japji-sahib-0'), same.read('https://play.sikhnet.com/album/japji-sahib-0')]);
  eq(calls.length - c0, 1, 'two asks at once read the page once');
  // A site that refuses (403) is not asked again and is not worked around.
  let refused = 0;
  const no = P.create({ now, get: async () => { refused++; return { status: 403, body: 'no' }; } });
  eq((await no.read('https://sikhlive.com/refused.htm', { client: 'r' })).status, 502, 'a refusal is a failure');
  eq(refused, 1, 'a refusal is not asked again, and not worked around');
  const busy = P.create({ now, get: async () => ({ status: 200, body: sl }) });
  for (let i = 0; i < P.MAX_NEW_PER_CLIENT; i++) await busy.read(`https://sikhlive.com/p${i}.htm`, { client: 'a' });
  eq((await busy.read('https://sikhlive.com/one-more.htm', { client: 'a' })).status, 503, 'one visitor: too many new pages in 10 minutes');
  eq((await busy.read('https://sikhlive.com/one-more.htm', { client: 'b' })).status, 200, 'another visitor is not held up by the first');
  eq((await busy.read('https://sikhlive.com/p1.htm', { client: 'a' })).status, 200, 'a kept page still answers');
  let k = 0;
  for (let c = 0; k < P.MAX_NEW_PER_WINDOW + 5; c++) for (let i = 0; i < P.MAX_NEW_PER_CLIENT && k < P.MAX_NEW_PER_WINDOW + 5; i++, k++) await busy.read(`https://sikhlive.com/q${c}-${i}.htm`, { client: `v${c}` });
  eq((await busy.read('https://sikhlive.com/new.htm', { client: 'z' })).status, 503, 'in all: a ceiling for the two sites');
  t += 11 * 60 * 1000;
  eq((await busy.read('https://sikhlive.com/new.htm', { client: 'a' })).status, 200, 'after the window, pages are read again');
  console.log(`pageaudio: ${n} checks passed`);
})().catch((e) => { console.error(e); process.exit(1); });
