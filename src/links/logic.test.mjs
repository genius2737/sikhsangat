// Rules of the in-app viewer (src/links/logic.ts). Run: npm run test:links
import { LINK_TEXT, hostOf, linkKind, parseFraming, shownOn, siteName, stayInViewer, viewerParams } from './logic.ts';

let fail = 0;
const ok = (c, msg) => { if (c) console.log('ok  :', msg); else { console.error('FAIL:', msg); fail++; } };

ok(linkKind('https://sikhlive.com/x') === 'web' && linkKind('http://a.b') === 'web', 'web pages');
ok(linkKind('tel:+911234') === 'phone' && linkKind('mailto:a@b.c') === 'email', 'phone and email');
ok(linkKind('market://details?id=x') === 'other' && linkKind('javascript:alert(1)') === 'other' && linkKind('') === 'other', 'anything else is not opened');
ok(hostOf('https://www.Sikh-History.com/a') === 'sikh-history.com' && hostOf('nope') === '', 'host, without www');
ok(siteName('https://www.sikh-history.com/x') === 'Sikh History (sikh-history.com)', 'known site names');
ok(siteName('https://example.org/x') === 'example.org', 'other sites show their address');
ok(siteName('https://example.org/x', 'Given credit') === 'Given credit', 'a row\'s own credit wins');
const v = viewerParams('https://sikhlive.com/a', { title: 'x'.repeat(300) });
ok(v.url === 'https://sikhlive.com/a' && v.title.length === 200 && v.source === 'SikhLive.com', 'viewer params');
ok(parseFraming({ framing: 'allowed' }) === 'allowed' && parseFraming({ framing: 'blocked' }) === 'blocked', 'framing answers');
ok(parseFraming(null) === 'unknown' && parseFraming({ framing: 'yes' }) === 'unknown' && parseFraming('allowed') === 'unknown', 'anything else is unknown: the page is not framed');
ok(stayInViewer('https://a.b/c') && stayInViewer('about:blank') && !stayInViewer('intent://x') && !stayInViewer('tel:1') && !stayInViewer('whatsapp://send'), 'the phone viewer keeps web pages and stops other apps');
ok(!('openSite' in LINK_TEXT) && !('openOther' in LINK_TEXT) && !Object.values(LINK_TEXT).some((v) => /leaves the app/.test(typeof v === 'function' ? v('X') : v)), 'no text offers a way out of the app');
ok(!shownOn('web', 'https://www.sikh-history.com/a') && shownOn('android', 'https://www.sikh-history.com/a') && shownOn('web', 'https://sikhlive.com/a') && shownOn('web', 'https://www.akj.org/x', true), 'rows whose site forbids framing are hidden on the web only (an embed always shows)');
ok(shownOn('web', 'https://www.sikh-history.com/a.html', false, true), 'a row with a saved copy shows on the web (the app\'s own reader)');
ok(!/proxy|copied here/i.test(LINK_TEXT.blocked('X')) || /not copied/.test(LINK_TEXT.blocked('X')), 'the blocked card says the page is not copied');

const vs = viewerParams('https://www.sikhpa.com/a/', { title: 'T', source: 'Sikh Press Association', snippet: 's'.repeat(400), published: '2026-12-01T08:00:00Z' });
ok(vs.snippet.length === 300 && vs.published === '2026-12-01T08:00:00Z' && !('snippet' in v) && !('published' in viewerParams('https://x.org/', { published: 'bad' })), 'a headline carries its snippet and time for the story card');
ok(/does not copy/.test(LINK_TEXT.storyNote('X')), 'the story card says the story is not copied');

if (fail) process.exit(1);
console.log('\nlinks logic: passed');
