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

test('the website frames only a SikhNet track, and not when another player screen takes the link', () => {
  assert.equal(framedOnWeb(SN, { sikhnetLinks: true, ownPlayerScreen: false }), true);
  assert.equal(framedOnWeb(SN, { sikhnetLinks: false, ownPlayerScreen: false }), false);
  assert.equal(framedOnWeb(SN, { sikhnetLinks: true, ownPlayerScreen: true }), false);
  assert.equal(framedOnWeb('https://play.sikhnet.com/album/x', { sikhnetLinks: true, ownPlayerScreen: false }), false);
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

test('the switch is off by default everywhere it is listed', () => {
  const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
  assert.match(read('src/content.tsx'), /feat_inpage_play: 'off'/);
  for (const f of ['backend/server.js', 'backend/admin.html', 'backend/adminpreview.js', 'docs/FEATURE-SWITCHES.md']) assert.match(read(f), /feat_inpage_play/, f);
});
