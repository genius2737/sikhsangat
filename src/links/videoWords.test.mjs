// The names beside a video. Run: node src/links/videoWords.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { plainName, stationName } from './videoWords.ts';
import { embedFit, embedFor, isYoutubeEmbed, playNow, YT_LISTEN, youtubeCannotPlay } from './embed.ts';

const says = { 'YouTube channel Meditative Mind': 'Meditative Mind', 'YouTube: Punjab De Hire': 'Punjab De Hire', 'YouTube channel Jarnail Singh - Topic': 'Jarnail Singh', YouTube: '', 'SGPC, Sri Amritsar (YouTube)': 'SGPC, Sri Amritsar',
  "SikhNet (YouTube channel @SikhNet); plays in YouTube's own player": 'SikhNet', 'Nanded; the live channel linked from hazursahib.com, on YouTube': 'Nanded; the live channel linked from hazursahib.com', 'https://www.youtube.com/watch?v=abcdefghijk': '', 'Shabad Gurbani (T-Series)': 'Shabad Gurbani (T-Series)', '': '' };
for (const [from, to] of Object.entries(says)) assert.equal(plainName(from), to, from);
assert.equal(plainName(null), '');
assert.equal(stationName('SGPC Live Kirtan, Sri Harmandir Sahib (YouTube)'), 'SGPC Live Kirtan, Sri Harmandir Sahib (video)');
// Every credit and site of the lists: never the word, never an address, and a channel's credit never comes out empty.
for (const f of ['videos_links', 'speeches_links', 'meditative_app', 'dhadi_links', 'amritvela_links', 'granth_audio']) {
  for (const r of JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'))) {
    for (const v of [r.credit, r.site]) assert.doesNotMatch(plainName(v), /youtu|https?:/i, `${f} ${r.id}`);
    if (/youtu/i.test(r.url || '')) assert.ok(plainName(r.credit), `${f} ${r.id}: the channel is named`);
  }
}
// One press: YouTube's player starts, nothing else does; its address stays YouTube's own, never muted, its logo and controls never switched off.
const yt = embedFor('https://www.youtube.com/watch?v=abcdefghijk'), now = playNow(yt.url);
assert.match(yt.url, /[?&]autoplay=0(&|$)/);
assert.match(now, /^https:\/\/www\.youtube-nocookie\.com\/embed\/abcdefghijk\?autoplay=1&playsinline=1&rel=0&enablejsapi=1$/);
assert.equal(playNow(now), now);
for (const u of [yt.url, now]) assert.doesNotMatch(u, /mute=|controls=0|modestbranding/);
const sc = embedFor('https://soundcloud.com/a/b').url;
assert.equal(playNow(sc), sc);
assert.ok(isYoutubeEmbed(now) && !isYoutubeEmbed(sc) && !isYoutubeEmbed('https://www.youtube-nocookie.com.evil.test/embed/x'));
assert.ok(YT_LISTEN.every((m) => JSON.parse(m)) && youtubeCannotPlay('{"event":"onError","info":150}') && !youtubeCannotPlay('{"event":"onReady"}') && !youtubeCannotPlay('x') && !youtubeCannotPlay(null));
// Large: the whole width of a phone, never under YouTube's least size, never higher than its room.
assert.deepEqual(embedFit(yt, 360, 600), { width: 360, height: 203 });
assert.deepEqual(embedFit(yt, 320, 600), { width: 320, height: 200 });
assert.ok(embedFit(yt, 1040, 594).height === 585 && embedFit(yt, 1040, 400).height === 400);
console.log('video words: passed');
