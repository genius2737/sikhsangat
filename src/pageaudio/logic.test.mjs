// SikhNet Play and SikhLive.com pages as our own Recordings screen (src/pageaudio). Run: npm run test:page-audio
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { recordingsPage, opensAsRecordings, cleanAnswer, playerItems, words, siteLabel } from './logic.ts';
import { videoPage } from './video.ts';

const require = createRequire(import.meta.url);
const server = require('../../backend/pageaudio.js');
const tests = [];
const test = (n, f) => tests.push([n, f]);

const SAMPLE = [
  'https://play.sikhnet.com/track/simran', 'https://play.sikhnet.com/album/x/', 'https://play.sikhnet.com/artist/a/tracks', 'https://play.sikhnet.com/artist/a/albums','https://play.sikhnet.com/playlist/p?x=1#y',
  'https://play.sikhnet.com/collection/kirtan-fi', 'http://play.sikhnet.com/track/x', 'https://play.sikhnet.com/browse/artist-directory', 'https://play.sikhnet.com/radio/mixed',
  'https://play.sikhnet.com/', 'https://play.sikhnet.com/track/a/b', 'https://sikhlive.com/Kirtan1.html', 'http://www.sikhlive.com/Kirtan/A/x/x.htm',
  'https://sikhlive.com/katha/j/', 'https://sikhlive.com/a/b.mp3', 'https://sikhlive.com/a/b.pdf', 'https://sikhlive.com', 'https://sikhlive.com:8443/a.htm',
  'https://user:pw@sikhlive.com/a.htm', 'https://sikhlive.com.evil.example/a.htm', 'https://www.sikhnet.com/gurbani/audio/play/5404', 'https://soundcloud.com/a/b',
  'https://www.youtube.com/watch?v=abcdefghijk', 'tel:123', '', 'not a url', 'https://sikh-history.com/x.html',
];

test('the app and the server agree on which pages are read', () => {
  for (const u of SAMPLE) {
    const s = server.readable(u);
    assert.equal(recordingsPage(u), s ? s.url : '', u);
  }
});
test('SikhNet Play pages and SikhLive.com pages open as Recordings; files, other sites and the SikhNet home do not', () => {
  for (const u of ['https://play.sikhnet.com/track/simran', 'https://play.sikhnet.com/artist/acapella-jatha', 'https://sikhlive.com/Kirtan1.html', 'https://sikhlive.com/Kirtan/A/x/x.htm']) assert.ok(opensAsRecordings(u), u);
  for (const u of ['https://sikhlive.com/a/b.mp3', 'https://play.sikhnet.com/', 'https://soundcloud.com/a/b', 'https://sikh-history.com/x.html', 'https://www.sikhnet.com/gurbani/audio/play/5404']) assert.ok(!opensAsRecordings(u), u);
});
test('the answer is checked: https only, names on everything, folders only to readable pages, no repeats', () => {
  const a = cleanAnswer({
    url: 'https://play.sikhnet.com/album/x', site: 'play.sikhnet.com', title: ' Album  X ', readAt: '2026-12-19T00:00:00Z',
    tracks: [
      { title: 'One', artist: 'A', album: 'B', duration: '7:33', audio: 'https://www.sikhnet.com/gurbani/audio/play/1', page: 'https://play.sikhnet.com/track/one', kind: 'audio' },
      { title: 'One again', audio: 'https://www.sikhnet.com/gurbani/audio/play/1' },
      { title: 'Plain', audio: 'http://x.example/a.mp3' },
      { title: '', audio: 'https://x.example/b.mp3' },
      { title: 'Video', audio: 'https://sikhlive.com/v.mp4', kind: 'video' },
      { title: 'Odd kind', audio: 'https://sikhlive.com/c.mp3', kind: 'script' },
      'junk', null,
    ],
    folders: [{ title: 'Two', url: 'https://play.sikhnet.com/album/two' }, { title: 'Elsewhere', url: 'https://evil.example/a.htm' }, { title: 'Itself', url: 'https://play.sikhnet.com/album/x' }, { title: '', url: 'https://play.sikhnet.com/album/three' }],
  });
  assert.equal(a.title, 'Album X');
  assert.deepEqual(a.tracks.map((t) => [t.title, t.kind]), [['One', 'audio'], ['Video', 'video'], ['Odd kind', 'audio']]);
  assert.deepEqual(a.folders, [{ title: 'Two', url: 'https://play.sikhnet.com/album/two' }]);
  assert.equal(cleanAnswer({ url: 'https://evil.example/', tracks: [] }), null, 'an answer for another site is refused');
  assert.equal(cleanAnswer('x'), null);
});
// 24 Dec 2026: SikhLive.com pages write their YouTube players as http://www.youtube.com/embed/<id>. The app used to drop
// them (https only), so the Speeches and Videos rows that are YouTube videos showed only the site's menu.
test('a YouTube player written as http on the page is kept as its https address; other http stays out', () => {
  const a = cleanAnswer({ url: 'https://sikhlive.com/s/p.htm', site: 'sikhlive.com', title: 'Speech', tracks: [
    { title: 'YouTube video', audio: 'http://www.youtube.com/embed/zY8IGDLSjH8', kind: 'embed' },
    { title: 'Same again', audio: 'https://www.youtube.com/embed/zY8IGDLSjH8', kind: 'embed' },
    { title: 'Plain file', audio: 'http://sikhlive.com/a.mp3', kind: 'audio' },
    { title: 'Not a player', audio: 'http://evil.example/embed/x', kind: 'embed' },
    { title: 'Look-alike', audio: 'http://www.youtube.com.evil.example/embed/zY8IGDLSjH8', kind: 'embed' },
  ] });
  assert.deepEqual(a.tracks.map((t) => [t.title, t.audio, t.kind]), [['YouTube video', 'https://www.youtube.com/embed/zY8IGDLSjH8', 'embed']]);
  assert.equal(cleanAnswer({ url: 'https://sikhlive.com/s/p.htm', tracks: [{ title: 'x', audio: 'http://sikhlive.com/v.mp4', kind: 'video' }] }).tracks.length, 0, 'an http video file is still left out');
});
// The page's only player is the old Flash player (.swf / .flv), which no browser or phone plays any more.
test('a page whose only player is Flash says so', () => {
  const flash = cleanAnswer({ url: 'https://sikhlive.com/v/p.htm', site: 'sikhlive.com', title: 'Katha', tracks: [], folders: [], oldPlayer: 'flash' });
  assert.equal(flash.oldPlayer, 'flash');
  assert.equal(cleanAnswer({ url: 'https://sikhlive.com/v/p.htm', tracks: [], oldPlayer: 'script' }).oldPlayer, '', 'only a known kind is taken');
  assert.equal(cleanAnswer({ url: 'https://sikhlive.com/v/p.htm', tracks: [] }).oldPlayer, '');
  for (const l of ['en', 'pa', 'hi']) assert.ok(words('flash', l, { s: 'SikhLive.com' }).length > 20 && !words('flash', l, { s: 'SikhLive.com' }).includes('{s}'), `flash.${l}`);
});
test('the player list: audio only, in order, with a stable key and the source named', () => {
  const a = cleanAnswer({ url: 'https://sikhlive.com/a.htm', site: 'sikhlive.com', title: 'Asa Kee Vaar', tracks: [
    { title: 'Part 1', audio: 'https://sikhlive.com/1.mp3' }, { title: 'Clip', audio: 'https://sikhlive.com/v.mp4', kind: 'video' }, { title: 'Part 2', audio: 'https://sikhlive.com/2.mp3' }] });
  const items = playerItems(a);
  assert.deepEqual(items.map((i) => i.title), ['Part 1', 'Part 2']);
  assert.equal(items[0].key, 'page:https://sikhlive.com/1.mp3');
  assert.equal(items[0].url, 'https://sikhlive.com/1.mp3');
  assert.equal(items[0].credit, 'Source: SikhLive.com');
  assert.equal(items[0].theme, 'Asa Kee Vaar');
  assert.equal(siteLabel('play.sikhnet.com'), 'SikhNet Play');
});
test('words: English, Punjabi and Hindi for every line; placeholders filled', () => {
  for (const k of ['loading', 'playAll', 'recordings', 'videos', 'more', 'playsHere', 'videoHere', 'opens', 'failed', 'busy', 'offline', 'noServer', 'gone', 'empty', 'retry', 'showPage', 'search', 'close', 'credit']) {
    for (const l of ['en', 'pa', 'hi']) assert.ok(words(k, l).length > 1, `${k}.${l}`);
  }
  assert.equal(words('search', 'en', { t: 'Japji' }), 'Search the app for “Japji”');
  assert.ok(!words('credit', 'pa', { s: 'SikhLive.com' }).includes('{s}'));
  assert.equal(words('retry', 'xx'), 'Try again', 'an unknown language falls back to English');
});
test('the phone video page: one video, the address escaped, it starts from the press that opened it, by no script', () => {
  const h = videoPage('https://sikhlive.com/a b.mp4?x=1&y="2"<', '#172A3D');
  assert.ok(h.includes('background:#172A3D'), 'the theme colour, not a colour of its own');
  assert.ok(videoPage('https://sikhlive.com/a.mp4', 'red;}</style><script>').includes('background:black'), 'only a colour is taken');
  assert.equal((h.match(/<video\b/g) || []).length, 1);
  assert.ok(/<video controls autoplay playsinline /.test(h) && !/muted/.test(h) && !/\.play\(\)/.test(h));
  assert.ok(h.includes('&amp;y=&quot;2&quot;&lt;'));
});
test('no way out: the Recordings screen opens nothing outside the app', () => {
  const here = new URL('.', import.meta.url);
  const strip = (s) => s.replace(/^\s*\/\/.*$/gm, '');
  const all = readdirSync(here).filter((f) => /\.tsx?$/.test(f)).map((f) => strip(readFileSync(new URL(f, here), 'utf8'))).join('\n');
  assert.ok(!/Linking|window\.open|href=|openBrowserAsync|target=/.test(all));
  const view = readFileSync(new URL('../../app/view.tsx', import.meta.url), 'utf8');
  assert.match(view, /opensAsRecordings\(url\) && one\(p\.page\) !== '1'/, 'app/view.tsx shows every such link as Recordings');
  assert.ok(view.indexOf('opensAsRecordings(url)') < view.indexOf('playerPlan(url'), 'before any other player screen');
});

let failed = 0;
for (const [n, f] of tests) { try { await f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n    ', e.message); } }
console.log(failed ? `${failed} failed` : `page audio: ${tests.length} passed`);
process.exit(failed ? 1 : 0);
