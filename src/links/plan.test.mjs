// Job 102 (feat_inapp_links): what a link becomes. Run: npm run test:links
import fs from 'node:fs';
import { planLink, mediaItem, EXTERNAL_TEXT } from './plan.ts';
import { shownOn } from './logic.ts';

let fail = 0;
const ok = (c, msg) => { if (c) console.log('ok  :', msg); else { console.error('FAIL:', msg); fail++; } };
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');

ok(planLink('https://example.org/a/shabad.mp3', 'android') === 'play' && planLink('https://example.org/a/shabad.mp3', 'web') === 'play', 'a direct audio file plays in our player on every platform');
ok(planLink('https://example.org/a/clip.mp4', 'ios') === 'play', 'a direct video file plays in our player');
ok(planLink('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'web') === 'embed' && planLink('https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC', 'android') === 'embed', 'YouTube and Spotify links show the official player in our screen');
ok(planLink('https://sikhlive.com/page', 'android') === 'page', 'a page opens in the in-app viewer on phones');
ok(planLink('https://sikhlive.com/page', 'web') === 'external', 'on the website a page that is not framed gets the labelled button');
ok(planLink('tel:+911234', 'web') === 'none' && planLink('mailto:a@b.c', 'ios') === 'none' && planLink('javascript:alert(1)', 'web') === 'none' && planLink('', 'web') === 'none', 'a phone number, email, script or empty link is never opened');
ok(planLink('http://127.0.0.1/x.mp3', 'web') !== 'external', 'a media address is decided by the resolver, not the page rule');

const it = mediaItem('https://example.org/a.mp3', 'Test title', 'Example');
ok(it.key === 'link:https://example.org/a.mp3' && it.url === 'https://example.org/a.mp3' && it.title === 'Test title' && it.credit === 'Source: Example' && it.license === '', 'the player item has the address, title and source and no licence claim');
ok(mediaItem('https://example.org/a.mp3', 'x'.repeat(500)).title.length === 200, 'a long title is cut');
ok(mediaItem('https://sikhlive.com/a.mp3').title === 'SikhLive.com', 'no title: the site name');

ok(['button', 'note', 'play'].every((k) => ['en', 'pa', 'hi'].every((l) => EXTERNAL_TEXT[k][l].length > 0)), 'every new string has English, Punjabi and Hindi');
ok(!/leaves the app/i.test(JSON.stringify(EXTERNAL_TEXT)) && /Open the website/.test(EXTERNAL_TEXT.button.en) && /Opens the website/.test(EXTERNAL_TEXT.note.en), 'the button says plainly what it does');
ok(!shownOn('web', 'https://www.sikh-history.com/a') && shownOn('web', 'https://www.sikh-history.com/a', false, true), 'with the switch on, a row hidden on the web is shown (it has the labelled button)');

// On by default since 19 Dec 2026 (owner request: every link opens inside the app).
ok(/feat_inapp_links: 'on'/.test(read('../content.tsx')), 'the switch is on in the app defaults');
ok(/key: 'feat_inapp_links'/.test(read('../../backend/server.js')) && /MVP_ON = \[[^\]]*'feat_inapp_links'/.test(read('../../backend/server.js')), 'the switch is in the dashboard list and in the on-by-default list');
ok(/flag: 'feat_inapp_links'/.test(read('../../backend/adminpreview.js')), 'the dashboard preview knows the switch');
ok(/inAppLinksOn\(\) && playMedia/.test(read('./open.ts')), 'openLink plays media only when the switch is on');

if (fail) process.exit(1);
console.log('\nlinks plan: passed');
