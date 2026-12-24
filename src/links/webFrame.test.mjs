// Which pages the website shows inside the app in a frame (src/links/webFrame.ts, owner 24 Dec 2026), and the CSP that
// lets only those frames in. Run: node src/links/webFrame.test.mjs (in npm run test:links and backend npm test).
import fs from 'node:fs';
import { FRAME_SITES, FRAME_PAGE_SOURCES, framesOnWeb, notFramedReason, notHereLine } from './webFrame.ts';
import { webCsp, CSP_FRAME_SRC } from './embed.ts';

let fail = 0;
const ok = (c, m) => { if (c) console.log('  ok', m); else { fail++; console.error('  FAIL', m); } };

ok(framesOnWeb('https://www.gurmatveechar.com/audios.php') && framesOnWeb('https://gurugranthdarpan.net/0001.html') && framesOnWeb('https://kirtan.sgpc.net/'), 'pages of sites that allow framing are framed');
ok(framesOnWeb('https://khalsavox.com/news/x') && framesOnWeb('https://www.sikhsiyasatnews.net/x'), 'news sites that allow framing too');
ok(!framesOnWeb('http://www.gurmatveechar.com/'), 'a plain http page is never framed (a secure page cannot frame it)');
ok(!framesOnWeb('https://gurmatveechar.com:8443/'), 'only the default port');
ok(!framesOnWeb('https://user:pw@gurmatveechar.com/'), 'no address with a name and password in it');
ok(!framesOnWeb('https://gurmatveechar.com.evil.example/') && !framesOnWeb('https://evilgurmatveechar.com/'), 'a look-alike host is not framed');
ok(!framesOnWeb('https://sgpc.net/hukamnama') && !framesOnWeb('https://www.sikh-history.com/x.html') && !framesOnWeb('https://akj.org/'), 'sites that block framing, or cannot be checked, are not framed');
ok(!framesOnWeb('https://play.sikhnet.com/album/x') && !framesOnWeb('https://www.sikhnet.com/news/x'), 'SikhNet is never framed (its recordings are the app\'s own screen)');
ok(!framesOnWeb('https://www.youtube.com/watch?v=abcdefghijk') && !framesOnWeb('https://soundcloud.com/x'), 'official players use their embed players, not the page');
ok(!framesOnWeb('') && !framesOnWeb('tel:123') && !framesOnWeb('javascript:alert(1)'), 'nothing that is not a web page');
ok(/X-Frame-Options/.test(notFramedReason('https://sgpc.net/x')) && /403/.test(notFramedReason('https://www.sikh-history.com/x')), 'a plain reason for sites that refuse');
ok(notFramedReason('https://gurmatveechar.com/') === '' && notFramedReason('not a url') === '', 'no reason for a site that allows it');

ok(/SGPC .*X-Frame-Options.*phone app/.test(notHereLine('https://sgpc.net/x')) && /fonts\.google\.com is not one of the sites/.test(notHereLine('https://fonts.google.com/x')), 'a row says plainly why its page is not shown on the website');

const csp = webCsp('http://localhost:4001');
const frameSrc = csp.split('; ').find((d) => d.startsWith('frame-src'));
ok(frameSrc.startsWith(CSP_FRAME_SRC + ' '), 'the CSP keeps the official players and the map first');
ok(FRAME_PAGE_SOURCES.every((s) => frameSrc.split(' ').includes(s)) && FRAME_SITES.every((s) => frameSrc.includes(`https://${s}`)), 'and adds exactly the sites that allow framing');
ok(!/frame-src[^;]*(\*|https:(\s|;|$)|sgpc\.net(?!\S*kirtan)|sikh-history|youtube\.com)/.test(csp.replace('https://kirtan.sgpc.net', '').replace('https://www.kirtan.sgpc.net', '')), 'no wildcard, and no site that blocks framing');
ok(FRAME_PAGE_SOURCES.every((s) => s.startsWith('https://')), 'https sources only');

// The web viewer frames only after the server's header check says allowed, in the shared sandbox.
const viewer = fs.readFileSync(new URL('./Viewer.web.tsx', import.meta.url), 'utf8');
ok(/\/api\/framecheck\?url=/.test(viewer) && /framing === 'allowed'/.test(viewer), 'the web viewer asks the server before it frames a page');
ok(/sandbox: FRAME_SANDBOX/.test(viewer) && /referrerPolicy: FRAME_REFERRER/.test(viewer) && !/allow-popups|allow-top-navigation/.test(viewer), 'the page frame uses the shared sandbox: no popups, no top navigation');
ok(/framesOnWeb\(url\)/.test(viewer), 'only a site on the list is ever framed');

if (fail) { console.error(`\nwebFrame: ${fail} failed`); process.exit(1); }
console.log('\nwebFrame: passed');
