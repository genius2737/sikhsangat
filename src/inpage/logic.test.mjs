// Row logic for feat_inpage_play (job 209). Run: npm run test:inpage-play
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rowPlay, noPlayerNote, playLabel, sheetHeight, videoRoom } from './logic.ts';
import { openInPage, closeInPage, inPageNow, onInPage, setInPagePlay } from './store.ts';

const SN = 'https://play.sikhnet.com/track/simran';
const YT = 'https://www.youtube.com/watch?v=abcdefghijk';

test('a row whose source has an official player gets Play', () => {
  for (const [url, provider] of [
    [YT, 'YouTube'],
    ['https://soundcloud.com/amritvelatrustofficial/x', 'SoundCloud'],
    ['https://music.apple.com/in/album/x/123', 'Apple Music'],
    ['https://open.spotify.com/artist/0123456789abcdefghij', 'Spotify'],
  ]) assert.equal(rowPlay(url)?.provider, provider);
});

test('no official player: no Play, and never the raw audio file', () => {
  for (const url of [SN, 'https://play.sikhnet.com/album/chaliya2020', 'https://sikhlive.com/x.html',
    'https://www.jiosaavn.com/song/x', 'https://www.deezer.com/en/x', 'https://example.org/a.mp3',
    'https://www.openstreetmap.org/?mlat=1&mlon=2', '']) assert.equal(rowPlay(url), null, url);
});

test('the Play button is labelled with the title', () => {
  assert.equal(playLabel('Simran', 'en'), 'Play Simran');
});

test('the note says honestly what a tap does', () => {
  assert.equal(noPlayerNote(SN, { platform: 'android' }, 'en'), 'Plays in the app’s player', 'SikhNet Play: our own player (src/pageaudio)');
  assert.equal(noPlayerNote(SN, { platform: 'web' }, 'en'), 'Plays in the app’s player', 'on the website too');
  assert.equal(noPlayerNote('https://sikhlive.com/Kirtan1.html', { platform: 'web' }, 'en'), 'Plays in the app’s player');
  assert.equal(noPlayerNote('https://sikh-history.com/x.html', { platform: 'ios' }, 'en'), 'Opens Sikh History (sikh-history.com) inside the app (no player available)');
  assert.equal(noPlayerNote('https://sikh-history.com/x.html', { platform: 'web' }, 'en'), 'No player available. Sikh History (sikh-history.com)’s page cannot be shown on the website');
  for (const platform of ['web', 'android']) assert.equal(noPlayerNote('https://gurmatveechar.com/audios/A_%28B%29/001--Paath.mp3', { platform }, 'en'), 'Plays in the app’s player', 'a direct audio address plays, so its row never says there is no player');
  assert.ok(!/linked on the next screen|website is linked/.test(noPlayerNote('https://sikh-history.com/x.html', { platform: 'web' }, 'en')), 'no word of a way out');
});

test('one player at a time: a second row replaces the first; switch off takes nothing', () => {
  setInPagePlay(false);
  assert.equal(openInPage(YT, { title: 'A' }), false);
  assert.equal(inPageNow(), null);
  setInPagePlay(true);
  let calls = 0;
  const stop = onInPage(() => calls++);
  assert.equal(openInPage(YT, { title: 'A' }), true);
  assert.equal(openInPage('https://soundcloud.com/a/b', { title: 'B' }), true);
  assert.equal(inPageNow().title, 'B');
  assert.equal(openInPage(SN, { title: 'C' }), false);
  closeInPage();
  assert.equal(inPageNow(), null);
  assert.equal(calls, 3);
  stop();
});

test('Save on the docked player keeps the title of the source, and says the one of the page (3 Jan 2027)', () => {
  setInPagePlay(true);
  openInPage(YT, { title: 'ਲਾਈਵ ਰਿਕਾਰਡਿੰਗਾਂ', kept: 'Live Recordings' }); assert.equal(inPageNow().kept, 'Live Recordings');
  openInPage(YT, { title: 'A' }); assert.equal('kept' in inPageNow(), false); setInPagePlay(false);
  const src = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
  assert.match(src('./Sheet.tsx'), /<SaveButton name=\{title\} item=\{now\.save \?\? saveLink\(now\.url, now\.kept \|\| title,/);
  assert.match(src('./Sheet.tsx'), /e\.key === 'Escape' && !document\.querySelector\('\[aria-modal="true"\]'\)\) closeInPage\(\)/, 'Escape in the box of folders does not close the video');
  assert.match(src('../listen/EmbedCard.tsx'), /saveLink\(station\.embed \|\| station\.url, station\.kept \|\| station\.title\)/);
  assert.match(src('../officiallinks/OfficialLinks.tsx'), /openLink\(r\.url, \{ title: nameOf\(r\), kept: r\.title,/);
  assert.match(src('../officiallinks/OfficialLinks.tsx'), /\{ title: nameOf\(n\), go:/, 'the next video by the name its row has');
});

test('turning the switch off closes an open player', () => {
  setInPagePlay(true);
  openInPage(YT, { title: 'A' });
  setInPagePlay(false);
  assert.equal(inPageNow(), null);
});

test('the switch is off by default everywhere it is listed', () => {
  const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
  assert.match(read('src/content.tsx'), /feat_inpage_play: 'on'/);
  for (const f of ['backend/server.js', 'backend/admin.html', 'backend/adminpreview.js', 'docs/FEATURE-SWITCHES.md']) assert.match(read(f), /feat_inpage_play/, f);
});

test('website dead ends (feat_web_hide_pages): only rows the website can neither play nor show; the phone keeps all', async () => {
  const { webDeadEnd, onPhoneNote } = await import('./logic.ts');
  const page = 'https://www.sikhnet.com/news/some-article';
  assert.equal(webDeadEnd('web', page, { plays: false }), true, 'a plain page on the website');
  assert.equal(webDeadEnd('ios', page, { plays: false }), false, 'the phone app opens it in its own viewer');
  assert.equal(webDeadEnd('web', page, { plays: false, saved: true }), false, 'a page with a saved copy opens in the app\'s own reader on the website');
  assert.equal(webDeadEnd('android', page, { plays: false }), false);
  assert.equal(webDeadEnd('web', page, { plays: true }), false, 'a direct stream plays');
  assert.equal(webDeadEnd('web', SN, { plays: false }), false, 'a SikhNet Play page plays its recordings in our player');
  assert.equal(webDeadEnd('web', 'https://sikhlive.com/Kirtan/A/x/x.htm', { plays: false }), false, 'a SikhLive.com page too');
  assert.equal(webDeadEnd('web', 'https://www.youtube.com/watch?v=abcdefghijk', { plays: false }), false, 'an official player');
  assert.equal(onPhoneNote(0, 'en'), '', 'nothing left out: no line');
  assert.match(onPhoneNote(190, 'en'), /^190 more pages open inside the Sangat Saathi phone app/);
  assert.match(onPhoneNote(1, 'en'), /^One more page opens inside/, 'one page: singular');
  assert.match(onPhoneNote(1234, 'pa'), /^1,234 /);
  assert.match(onPhoneNote(3, 'xx'), /^3 more pages/, 'unknown language falls back to English');
  const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
  assert.match(read('src/content.tsx'), /feat_web_hide_pages: 'on'/);
  for (const f of ['backend/server.js', 'backend/admin.html', 'backend/adminpreview.js', 'docs/FEATURE-SWITCHES.md']) assert.match(read(f), /feat_web_hide_pages/, f);
  const hook = read('src/officiallinks/webPages.ts');
  assert.match(hook, /const hide = on\('web_hide_pages'\)/);
  assert.match(hook, /!hide\s*\n?\s*\|\| !webDeadEnd/, 'switch off: every row is kept');
  const ol = read('src/officiallinks/OfficialLinks.tsx');
  assert.match(ol, /const rows = useMemo\(\(\) => listed\.filter\(keep\)\.filter\(\(r\) => !\(list === 'history_links' && Platform\.OS === 'web' && !hasSavedCopy\(r\.url\)\)\)/, 'History too: no row on the website ends on the cannot-be-shown card (owner, 20 Dec 2026)');
  assert.match(ol, /if \(!rows\.length && ownTop\) return/, 'a list with no rows left still shows its own section top');
  assert.match(ol, /sectionsOf\(list, rows, Object\.keys\(sectionTop \|\| \{\}\)\)/, 'a section with its own top (the Gurus timeline) stays when its rows go');
  assert.match(hook, /\|\| !isDeadHere\(r\.url\)/, 'a row with a saved copy of its page stays');
  assert.match(read('src/search/SectionResults.tsx'), /kathaAll\.filter\(keepOnWeb\)/, 'Search leaves out the same Katha rows');
});

test('the docked player leaves room for a whole video on a phone on its side', () => {
  assert.equal(sheetHeight(844), 506); assert.equal(sheetHeight(1200), 520);
  assert.ok(videoRoom(800) >= 203 && videoRoom(900) === 540 && videoRoom(360) === 244 && videoRoom(300) === 200, 'a video: whole on a phone, six tenths of a computer, never under 200');
  assert.equal(sheetHeight(390), 334, 'not 234, where the small player covers all but a strip of the video');
});
