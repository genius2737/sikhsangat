// Job 102 (feat_inapp_links): what a link becomes. Run: npm run test:links
import fs from 'node:fs';
import { planLink, mediaItem, EXTERNAL_TEXT, takenByApp, crossSite, isPlayerFrame, appScreen } from './plan.ts';
import { shownOn } from './logic.ts';

let fail = 0;
const ok = (c, msg) => { if (c) console.log('ok  :', msg); else { console.error('FAIL:', msg); fail++; } };
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

ok(planLink('https://example.org/a/shabad.mp3', 'android') === 'play' && planLink('https://example.org/a/shabad.mp3', 'web') === 'play', 'a direct audio file plays in our player on every platform');
ok(planLink('https://example.org/a/clip.mp4', 'ios') === 'play', 'a direct video file plays in our player');
ok(planLink('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'web') === 'embed' && planLink('https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', 'android') === 'embed', 'YouTube and Spotify links show the official player in our screen');
ok(planLink('https://sikhlive.com/page', 'android') === 'page', 'a page opens in the in-app viewer on phones');
ok(planLink('https://sikhlive.com/page', 'web') === 'external', 'on the website a page that is not framed gets our card (no button leaves)');
ok(planLink('tel:+911234', 'web') === 'none' && planLink('mailto:a@b.c', 'ios') === 'none' && planLink('javascript:alert(1)', 'web') === 'none' && planLink('', 'web') === 'none', 'a phone number, email, script or empty link is never opened');
ok(planLink('http://127.0.0.1/x.mp3', 'web') !== 'external', 'a media address is decided by the resolver, not the page rule');

const it = mediaItem('https://example.org/a.mp3', 'Test title', 'Example');
ok(it.key === 'link:https://example.org/a.mp3' && it.url === 'https://example.org/a.mp3' && it.title === 'Test title' && it.credit === 'Source: Example' && it.license === '', 'the player item has the address, title and source and no licence claim');
ok(mediaItem('https://example.org/a.mp3', 'x'.repeat(500)).title.length === 200, 'a long title is cut');
ok(mediaItem('https://sikhlive.com/a.mp3').title === 'SikhLive.com', 'no title: the site name');

ok(['play'].every((k) => ['en', 'pa', 'hi'].every((l) => EXTERNAL_TEXT[k][l].length > 0)), 'every string has English, Punjabi and Hindi');
ok(!('button' in EXTERNAL_TEXT) && !/website/i.test(JSON.stringify(EXTERNAL_TEXT)), 'no "Open the website" button words are left (owner, 19 Dec 2026)');
ok(!shownOn('web', 'https://www.sikh-history.com/a') && shownOn('ios', 'https://www.sikh-history.com/a'), 'a site that forbids framing stays hidden on the website (no button leaves the app), shown on phones');

ok(/feat_inapp_links: 'on'/.test(read('../content.tsx')) && /ALWAYS_ON = \[[^\]]*'feat_inapp_links'/.test(read('../content.tsx')), 'always on in the app (owner, 19 Dec 2026)');
ok(/key: 'feat_inapp_links'[^\n]*options: \['on'\]/.test(read('../../backend/server.js')) && /ALWAYS_ON = \[[^\]]*'feat_inapp_links'/.test(read('../../backend/server.js')), 'always on on the server: no off choice in the dashboard');
ok(/flag: 'feat_inapp_links'/.test(read('../../backend/adminpreview.js')), 'the dashboard preview knows the switch');
ok(/inAppLinksOn\(\) && playMedia/.test(read('./open.ts')), 'openLink plays media only when the switch is on');

// 19 Dec 2026: inside the phone viewer, a tap the app handles itself goes to openLink, never the page (or that site's app).
const START = 'https://www.gurmatveechar.com/audios/x';
ok(takenByApp('https://sikhlive.com/a/b.mp3', START) && takenByApp('https://www.youtube.com/watch?v=dQw4w9WgXcQ', START) && takenByApp('https://soundcloud.com/a/b', START), 'audio, YouTube and SoundCloud taps go to our player');
ok(takenByApp('https://play.sikhnet.com/track/x', START) && takenByApp('https://sikhlive.com/Kirtan1.html', START), 'SikhNet Play and SikhLive pages go to our Recordings screen');
ok(!takenByApp('https://www.gurmatveechar.com/audios/y', START) && !takenByApp('tel:123', START) && !takenByApp(START, START), 'an ordinary page, a phone number and the page itself stay with the viewer');
ok(!takenByApp('https://www.sikhlive.com/Kirtan1.html?x=1', 'https://sikhlive.com/Kirtan1.html'), 'the page the viewer was opened on (Show the page in the app) is never taken away, in any of its forms');
ok(crossSite('https://www.facebook.com/x', 'https://sikhlive.com/a.htm') && !crossSite('https://sikhlive.com/b.htm', 'https://sikhlive.com/a.htm'), 'a tap to another host is told from a tap on the same host');
ok(crossSite('https://www.example.com/b', 'https://example.com/a') && crossSite('https://m.facebook.com/b', 'https://facebook.com/a'), 'hosts are compared exactly, as iOS does (www. and m. are other hosts)');
ok(appScreen('https://play.sikhnet.com') === '/sikhnet-play' && appScreen('https://play.sikhnet.com/') === '/sikhnet-play' && appScreen('https://play.sikhnet.com/radio/') === '/radio', 'SikhNet Play home and radio pages open the app screens');
ok(appScreen('https://play.sikhnet.com/album/x') === null && appScreen('https://play.sikhnet.com/radio/mixed') === null && appScreen('https://evil.com/?play.sikhnet.com') === null && appScreen('https://u@play.sikhnet.com/') === null, 'other pages, look-alikes and addresses with a user are not app screens');
{ const v = read('../../app/view.tsx'); const a = v.indexOf('appScreen(url)'), b = v.indexOf('opensAsRecordings(url) &&');
  ok(a > 0 && b > a && /one\(p\.page\) !== '1' \? appScreen\(url\)/.test(v), 'view.tsx sends app-screen addresses to the app screen first, and page=1 keeps the page'); }
{ const h = read('../pageaudio/hooks.ts'); ok(/reason === 'gone' \? 'gone' : 'failed'/.test(h), 'only a 404 that says gone reads as gone'); }
ok(takenByApp('https://play.sikhnet.com/', 'https://www.sikhnet.com/news'), 'a tap on SikhNet Play home inside a page goes to the app screen');
ok(['https://www.youtube.com/embed/abc', 'https://youtube.com/embed/abc', 'https://www.youtube-nocookie.com/embed/abc', 'https://player.vimeo.com/video/1', 'https://w.soundcloud.com/player/?url=x', 'https://open.spotify.com/embed/track/1', 'https://embed.music.apple.com/in/album/1', 'https://www.openstreetmap.org/export/embed.html?bbox=1'].every(isPlayerFrame), 'player frames pass on Android');
ok(!['https://www.youtube.com/watch?v=abc', 'https://soundcloud.com/a/b', 'https://play.sikhnet.com/track/x', 'http://www.youtube.com/embed/abc', 'https://evil.com/?https://www.youtube.com/embed/x'].some(isPlayerFrame), 'pages, plain http and look-alikes are not player frames');
ok(!takenByApp('https://sikhlive.com/Contact.html', 'https://sikhlive.com/Kirtan1.html', { keepSite: true }) && takenByApp('https://sikhlive.com/a.mp3', 'https://sikhlive.com/Kirtan1.html', { keepSite: true }), 'a page shown as a page keeps its own site\'s pages; its audio still plays in our player');
if (fail) process.exit(1);

console.log('\nlinks plan: passed');
