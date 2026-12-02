// Unit tests for the one media resolver (backend/mediaresolve.js; owner request v5, part 1.2 and 1.6).
// Run: node backend/mediaresolve.test.js (part of backend npm test, so CI runs it).
const M = require('./mediaresolve');

let fail = 0;
const ok = (c, msg) => { if (c) console.log('ok  :', msg); else { console.error('FAIL:', msg); fail++; } };
const kind = (u, o) => M.resolveMedia(u, o).kind;

// YouTube: always the youtube-nocookie.com embed, never youtube.com
const yt = M.resolveMedia('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10');
ok(yt.kind === 'official-embed' && yt.url.startsWith('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?') && /autoplay=0/.test(yt.url), 'YouTube watch -> youtube-nocookie embed, no autoplay');
ok(M.resolveMedia('https://youtu.be/dQw4w9WgXcQ').url.startsWith('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'), 'youtu.be short link');
ok(M.resolveMedia('https://www.youtube.com/shorts/dQw4w9WgXcQ').kind === 'official-embed', 'shorts');
ok(M.resolveMedia('https://www.youtube.com/embed/dQw4w9WgXcQ').url.startsWith('https://www.youtube-nocookie.com/embed/'), 'a youtube.com/embed address is moved to youtube-nocookie');
ok(M.resolveMedia('https://www.youtube.com/playlist?list=PL1234567890abc').url.includes('youtube-nocookie.com/embed/videoseries?list=PL1234567890abc'), 'playlist');
const ch = M.resolveMedia('https://www.youtube.com/@amritvelatrustlive', { live: true });
ok(ch.kind === 'official-embed' && ch.url.includes('live_stream?channel=UCsWEj3uf31iAF_STEvO3A2A') && ch.alt && ch.alt.url.includes('videoseries'), 'known channel handle: live first when asked, latest videos as the second choice');
ok(kind('https://www.youtube.com/@someunknownhandle') === 'blocked', 'unknown YouTube handle is blocked (no id is guessed)');
ok(kind('https://www.youtube.com/watch?v=bad') === 'blocked', 'a bad video id is blocked');
ok(kind('https://www.youtube.com/') === 'blocked', 'the YouTube home page is blocked');

// SoundCloud: only the w.soundcloud.com/player widget
const sc = M.resolveMedia('https://soundcloud.com/amritvelatrustofficial');
ok(sc.kind === 'official-embed' && sc.url.startsWith('https://w.soundcloud.com/player/?url=') && /auto_play=false/.test(sc.url), 'SoundCloud profile -> widget, no autoplay');
ok(kind('https://soundcloud.com/discover/sets/artist-stations:695814632') === 'blocked', 'SoundCloud automatic station has no widget: blocked');
ok(kind('https://w.soundcloud.com/player/?url=x') === 'official-embed', 'a widget address stays a widget');

// Spotify and Apple Music
ok(M.resolveMedia('https://open.spotify.com/album/4aawyAB9vmqN3uQ7FjRGTy').url === 'https://open.spotify.com/embed/album/4aawyAB9vmqN3uQ7FjRGTy', 'Spotify album -> open.spotify.com/embed');
ok(M.resolveMedia('https://open.spotify.com/intl-de/track/4aawyAB9vmqN3uQ7FjRGTy').url === 'https://open.spotify.com/embed/track/4aawyAB9vmqN3uQ7FjRGTy', 'Spotify intl track');
ok(kind('https://open.spotify.com/') === 'blocked', 'Spotify home page blocked');
ok(M.resolveMedia('https://music.apple.com/in/artist/bhai-x/1731451338').url === 'https://embed.music.apple.com/in/artist/bhai-x/1731451338', 'Apple Music -> embed.music.apple.com');

// Unknown hosts, pages and other apps are blocked
ok(kind('https://example.com/some/page') === 'blocked', 'unknown host page: blocked');
ok(kind('https://www.sikhlive.com/katha/some-page') === 'blocked', 'a media site page (not a file): blocked');
ok(kind('https://vimeo.com/76979871') === 'blocked', 'Vimeo is not on the allowlist: blocked');
ok(kind('intent://x#Intent;end') === 'blocked' && kind('tel:123') === 'blocked' && kind('javascript:alert(1)') === 'blocked', 'other apps and scripts: blocked');
ok(kind('') === 'blocked', 'empty: blocked');
ok(kind('https://evil.example/embed/youtube-nocookie.com/embed/x') === 'blocked', 'an allowlist name inside another address does not pass');

// Direct files and streams play in our own player
const mp3 = M.resolveMedia('https://media.example.org/kirtan/track%201.mp3');
ok(mp3.kind === 'native-audio' && mp3.https && mp3.url === 'https://media.example.org/kirtan/track%201.mp3', 'direct https mp3: native-audio');
ok(kind('https://cdn.example.org/a.m4a?x=1') === 'native-audio', 'm4a with a query: native-audio');
ok(kind('https://cdn.example.org/v.mp4') === 'native-video', 'mp4: native-video');
ok(kind('https://cdn.example.org/live.m3u8') === 'native-audio' && kind('https://cdn.example.org/live.m3u8', { video: true }) === 'native-video', 'HLS: audio unless the row says video');
ok(kind('https://radio.example.org:8000/live') === 'blocked', 'a stream address outside a stream list is not guessed');
ok(kind('https://radio.example.org:8000/live', { stream: true }) === 'native-audio', 'a radio stream (from a stream list): native-audio');
ok(kind('https://radio.example.org/;', { stream: true }) === 'native-audio', 'a Shoutcast /; mount: native-audio');

// Plain http
const http = M.resolveMedia('http://radio.example.org/stream.mp3');
ok(http.kind === 'native-audio' && http.https === false && http.reason, 'http mp3: native-audio, marked not secure with a reason');
ok(!M.playsOn(http, 'web-https') && M.playsOn(http, 'web-http'), 'http audio cannot play on a secure web page; can on a plain http page');
ok(!M.playsOn(http, 'phone', []) && M.playsOn(http, 'phone', ['example.org']), 'http audio plays on a phone only for allowed cleartext hosts');
ok(kind('http://www.youtube.com/watch?v=dQw4w9WgXcQ') === 'official-embed' && M.resolveMedia('http://www.youtube.com/watch?v=dQw4w9WgXcQ').url.startsWith('https://'), 'http YouTube link becomes the https embed');

// The allowlist itself
ok(M.EMBED_ORIGINS.length === 4 && M.EMBED_ORIGINS.join(' ') === 'https://www.youtube-nocookie.com https://w.soundcloud.com https://open.spotify.com https://embed.music.apple.com', 'exactly the four allowed origins');
ok(M.isAllowedEmbed('https://www.youtube-nocookie.com/embed/abc') && !M.isAllowedEmbed('https://www.youtube.com/embed/abc') && !M.isAllowedEmbed('https://open.spotify.com/album/x') && !M.isAllowedEmbed('http://w.soundcloud.com/player/'), 'isAllowedEmbed: origin and path');
ok(!/allow-popups|allow-top-navigation/.test(M.FRAME_SANDBOX) && M.FRAME_SANDBOX === 'allow-scripts allow-same-origin allow-presentation', 'frame sandbox has no popups and no top navigation');
ok(M.CSP_FRAME_SRC.includes('https://www.youtube-nocookie.com') && !/youtube\.com(?!-)/.test(M.CSP_FRAME_SRC.replace('youtube-nocookie.com', '')), 'CSP frame-src: the allowlist, not youtube.com');

// Phone and TV embed WebViews: only the player's own address in the top frame
const P = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=0';
ok(M.embedMayLoad(P, P, true), 'the player itself loads');
ok(!M.embedMayLoad(P, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', true), '"Watch on YouTube" in the top frame is refused');
ok(!M.embedMayLoad(P, 'vnd.youtube://dQw4w9WgXcQ', true) && !M.embedMayLoad(P, 'intent://watch?v=x#Intent;scheme=vnd.youtube;end', true), 'the YouTube app is never opened');
ok(!M.embedMayLoad(P, 'https://www.youtube-nocookie.com/', true), 'the provider home page (logo tap) is refused');
ok(M.embedMayLoad(P, 'https://www.google.com/recaptcha/x', false) && !M.embedMayLoad(P, 'intent://x', false), 'frames inside the player: https only');
ok(M.embedMayLoad(P, 'about:blank', true), 'about:blank');

// Maps are not media
ok(M.mapFor('https://www.openstreetmap.org/?mlat=31.62&mlon=74.8765#map=15/31.62/74.8765').url.startsWith('https://www.openstreetmap.org/export/embed.html?bbox='), 'OpenStreetMap link -> its embeddable map');
ok(kind('https://www.openstreetmap.org/?mlat=31.62&mlon=74.8765') === 'blocked', 'a map is not media');

if (fail) { console.error(`\n${fail} failed`); process.exit(1); }
console.log('\nmediaresolve: all passed');
