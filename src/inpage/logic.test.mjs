// Row logic for feat_inpage_play (job 209). Run: npm run test:inpage-play
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rowPlay, noPlayerNote, playLabel, framedOnWeb } from './logic.ts';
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

test('the note says honestly where the page opens', () => {
  assert.equal(noPlayerNote(SN, { platform: 'android', framed: false, external: false }, 'en'), 'Opens SikhNet inside the app (no player available)');
  assert.equal(noPlayerNote(SN, { platform: 'web', framed: true, external: false }, 'en'), 'Opens SikhNet inside the app (no player available)');
  assert.equal(noPlayerNote(SN, { platform: 'web', framed: false, external: false }, 'en'), 'No player available. SikhNet’s page cannot be shown on the website');
  assert.equal(noPlayerNote(SN, { platform: 'web', framed: false, external: true }, 'en'), 'No player available. SikhNet’s website is linked on the next screen');
});

test('the website frames only a SikhNet track, also while our player screen is on (it leaves the track to the viewer)', () => {
  assert.equal(framedOnWeb(SN, { sikhnetLinks: true }), true);
  assert.equal(framedOnWeb(SN, { sikhnetLinks: false }), false);
  assert.equal(framedOnWeb('https://play.sikhnet.com/album/x', { sikhnetLinks: true }), false);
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

test('turning the switch off closes an open player', () => {
  setInPagePlay(true);
  openInPage(YT, { title: 'A' });
  setInPagePlay(false);
  assert.equal(inPageNow(), null);
});

test('the switch is on by default (owner request, 19 Dec 2026) everywhere it is listed', () => {
  const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
  assert.match(read('src/content.tsx'), /feat_inpage_play: 'on'/);
  assert.match(read('backend/server.js').match(/const MVP_ON = \[[\s\S]*?\];/)[0], /'feat_inpage_play'/);
  for (const f of ['backend/server.js', 'backend/admin.html', 'backend/adminpreview.js', 'docs/FEATURE-SWITCHES.md']) assert.match(read(f), /feat_inpage_play/, f);
});

test('website dead ends (feat_web_hide_pages): only rows the website can neither play nor show; the phone keeps all', async () => {
  const { webDeadEnd, onPhoneNote } = await import('./logic.ts');
  const page = 'https://www.sikhnet.com/news/some-article';
  assert.equal(webDeadEnd('web', page, { plays: false, framed: false }), true, 'a plain page on the website');
  assert.equal(webDeadEnd('ios', page, { plays: false, framed: false }), false, 'the phone app opens it in its own viewer');
  assert.equal(webDeadEnd('android', page, { plays: false, framed: false }), false);
  assert.equal(webDeadEnd('web', page, { plays: true, framed: false }), false, 'a direct stream plays');
  assert.equal(webDeadEnd('web', page, { plays: false, framed: true }), false, 'a page the website frames');
  assert.equal(webDeadEnd('web', 'https://www.youtube.com/watch?v=abcdefghijk', { plays: false, framed: false }), false, 'an official player');
  assert.equal(onPhoneNote(0, 'en'), '', 'nothing left out: no line');
  assert.match(onPhoneNote(190, 'en'), /^190 more pages open inside the Sangat Saathi phone app/);
  assert.match(onPhoneNote(1234, 'pa'), /^1,234 /);
  assert.match(onPhoneNote(3, 'xx'), /^3 more pages/, 'unknown language falls back to English');
  const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
  assert.match(read('src/content.tsx'), /feat_web_hide_pages: 'on'/, 'on by default (owner request, 19 Dec 2026)');
  for (const f of ['backend/server.js', 'backend/admin.html', 'backend/adminpreview.js', 'docs/FEATURE-SWITCHES.md']) assert.match(read(f), /feat_web_hide_pages/, f);
  const hook = read('src/officiallinks/webPages.ts');
  assert.match(hook, /const hide = on\('web_hide_pages'\)/);
  assert.match(hook, /!hide\s*\n?\s*\|\| !webDeadEnd/, 'switch off: every row is kept');
  assert.match(read('src/officiallinks/OfficialLinks.tsx'), /list === 'history_links' \? listed : listed\.filter\(keep\)/, 'History keeps every row');
  assert.match(read('src/search/SectionResults.tsx'), /kathaAll\.filter\(keepOnWeb\)/, 'Search leaves out the same Katha rows');
});
