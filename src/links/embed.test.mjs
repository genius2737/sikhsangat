// Official embed players for outside links (src/links/embed.ts). Run: npm run test:links
import { embedFit, embedFor, embedHeight, mapEmbed, resolveMedia, webCsp, YOUTUBE_CHANNELS } from './embed.ts';
import { apiBase } from '../apiBase.ts';
import { embedFailedFor, embedNoteFor } from './logic.ts';
import { deadOnWeb } from './plan.ts';
import { directionsUrl, osmUrl } from '../gurdwaras/logic.ts';

let fail = 0;
const ok = (c, msg) => { if (c) console.log('ok  :', msg); else { console.error('FAIL:', msg); fail++; } };

// The website's rules: media from https, plus the app's own server when that server is plain http (this PC only), or
// its own recordings (Sehaj Paath) could not play there.
const media = (api) => webCsp(api).split('; ').find((d) => d.startsWith('media-src'));
ok(media('https://api.example.org') === "media-src 'self' https: blob: data:" && media('') === "media-src 'self' https: blob: data:", 'https server, or none: no http media at all');
ok(media('http://localhost:4001/') === "media-src 'self' https: blob: data: http://localhost:4001", 'http server: that one origin may play, nothing else over http');
ok(media('http://localhost:4001; script-src *') === "media-src 'self' https: blob: data:" && media('not an address') === "media-src 'self' https: blob: data:", 'a bad address adds nothing to the rules');
ok(webCsp('http://localhost:4001').startsWith("frame-src 'self' https://www.youtube-nocookie.com "), 'the frame rule is unchanged');

// The server address built into the app (src/apiBase.ts). "page-origin" is for preview builds only: the API is then on
// the same address as the page.
ok(apiBase('https://api.example.org/', 'https://web.example.org') === 'https://api.example.org' && apiBase(undefined, 'https://web.example.org') === '', 'an address, or none, is used as built');
ok(apiBase('page-origin', 'https://web.example.org') === 'https://web.example.org' && apiBase('page-origin', 'http://localhost:8090') === 'http://localhost:8090', 'page-origin: the address the page came from');
ok(apiBase('page-origin', undefined) === '' && apiBase('page-origin', 'null') === '' && apiBase('page-origin', 'file://') === '', 'page-origin with no web page (phone, file): no server');

const yt = embedFor('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10');
ok(yt?.provider === 'YouTube' && yt.url.startsWith('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?') && /autoplay=0/.test(yt.url), 'YouTube watch link -> youtube-nocookie embed, no autoplay');
ok(embedFor('https://youtu.be/dQw4w9WgXcQ')?.url.includes('/embed/dQw4w9WgXcQ'), 'youtu.be short link');
ok(embedFor('https://www.youtube.com/shorts/dQw4w9WgXcQ')?.url.includes('/embed/dQw4w9WgXcQ'), 'shorts');
ok(embedFor('https://www.youtube.com/playlist?list=PL1234567890abc')?.url.includes('videoseries?list=PL1234567890abc'), 'playlist');
const ch = embedFor('https://www.youtube.com/channel/UC2AHnxSbmtaKrk74noBMv-Q');
ok(ch?.url.includes('videoseries?list=UU2AHnxSbmtaKrk74noBMv-Q') && ch.alt?.url.includes('live_stream?channel=UC2AHnxSbmtaKrk74noBMv-Q'), 'channel: latest videos, with live as the second choice');
const live = embedFor('https://www.youtube.com/@amritvelatrustlive', { live: true });
ok(live?.url.includes(`live_stream?channel=${YOUTUBE_CHANNELS.amritvelatrustlive}`), 'a known handle, live first when asked');
ok(embedFor('https://www.youtube.com/c/SGPCAmritsar-official')?.url.includes(YOUTUBE_CHANNELS['sgpcamritsar-official'].slice(2)), 'a known /c/ address (any case)');
ok(embedFor('https://www.youtube.com/@someunknownhandle') === null, 'an unknown handle has no embed (the id is not guessed)');
ok(embedFor('https://www.youtube.com/watch?v=bad') === null, 'a bad video id is refused');

const sc = embedFor('https://soundcloud.com/amritvelatrustofficial');
ok(sc?.provider === 'SoundCloud' && sc.url.startsWith('https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Famritvelatrustofficial') && /auto_play=false/.test(sc.url) && /download=false/.test(sc.url), 'SoundCloud profile -> widget, no autoplay, no download');
ok(embedFor('https://soundcloud.com/discover/sets/artist-stations:695814632') === null, 'SoundCloud automatic station has no widget');
const am = embedFor('https://music.apple.com/in/artist/bhai-x/1731451338');
ok(am?.provider === 'Apple Music' && am.url === 'https://embed.music.apple.com/in/artist/bhai-x/1731451338', 'Apple Music -> embed.music.apple.com');
ok(embedFor('https://open.spotify.com/album/4aawyAB9vmqN3uQ7FjRGTy')?.url === 'https://open.spotify.com/embed/album/4aawyAB9vmqN3uQ7FjRGTy', 'Spotify');
ok(embedFor('https://vimeo.com/76979871') === null, 'Vimeo is not on the allowlist (v5): no embed');
const map = embedFor('https://www.openstreetmap.org/?mlat=31.62&mlon=74.8765#map=15/31.62/74.8765');
ok(map?.kind === 'map' && map.url.startsWith('https://www.openstreetmap.org/export/embed.html?bbox=') && map.url.includes('marker=31.62000,74.87650'), 'OpenStreetMap point -> its embeddable map');
ok(mapEmbed(0, 0).includes('marker=0.00000,0.00000'), 'map embed for a point');

ok(embedFor('https://sikhlive.com/x') === null && embedFor('javascript:alert(1)') === null && embedFor('') === null, 'other links have no embed');
ok(embedHeight(yt, 360) === 203 && embedHeight(yt, 2000) === 720 && embedHeight(yt, 320) === 200 && embedHeight(sc, 360) === 400, 'player heights');
const low = embedFit(yt, 900, 330);
ok(low.height === 330 && low.width === 587 && embedFit(yt, 900, 0).height === 506 && embedFit(yt, 1600, 0).width === 1280 && embedFit(yt, 358, 300).width === 358 && embedFit(yt, 700, 90).height === 200 && embedFit(sc, 360, 90).height === 400, 'a video fits the room it has, so its own play bar is not cut off');

ok(resolveMedia('https://sikhlive.com/x').kind === 'blocked' && resolveMedia('https://a.org/x.mp3').kind === 'native-audio', 'the app reaches the shared resolver');
// The Gurdwara Map button (src/gurdwaras/hooks.ts openMap): OpenStreetMap's map, and its words never speak of a player
// or of pressing play (14 Dec review). Directions are OpenStreetMap's route page, not an embed.
const gMap = embedFor(osmUrl({ lat: 31.62, lon: 74.8765 }));
ok(gMap && gMap.kind === 'map' && gMap.provider === 'OpenStreetMap', 'the Gurdwara map is a map embed');
ok(embedNoteFor(gMap) === "OpenStreetMap's own map, inside Sangat Saathi." && !/player|play/i.test(embedNoteFor(gMap)) && !/player|play/i.test(embedFailedFor(gMap)), 'the map says map, never player or press play');
ok(/own player/.test(embedNoteFor(embedFor('https://soundcloud.com/a/b'))), 'a real player still says player');
ok(embedNoteFor(yt) === '' && embedFailedFor(yt) === 'This video cannot play here just now.', 'a video: no line above it, and a plain word when it cannot play; never YouTube (owner, 31 Dec 2026)');
ok(embedFor(directionsUrl({ lat: 31.62, lon: 74.8765 })) === null, 'directions open the route page, not an embed');
// The website cannot show OpenStreetMap's route page, so the card leaves Directions out there (no button that only says
// it cannot open); the phone app shows it in its own viewer.
ok(deadOnWeb('web', directionsUrl({ lat: 31.62, lon: 74.8765 })) && !deadOnWeb('android', directionsUrl({ lat: 31.62, lon: 74.8765 })) && !deadOnWeb('ios', directionsUrl({ lat: 31.62, lon: 74.8765 })), 'Directions: phone app only');
// Google's own map (owner, 25 Dec 2026): the website may frame its two exact addresses and no other page of Google's.
ok(webCsp('').includes(' https://www.google.com/maps https://www.google.com/maps/embed ') && !/google\.com(?!\/maps(\/embed)? )/.test(webCsp('')) , 'the website frames Google\'s map address, never the rest of Google');
if (fail) process.exit(1);
console.log('\nembed: passed');
