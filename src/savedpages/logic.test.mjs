// Saved pages: the app's rules (src/savedpages/logic.ts), and that its page key agrees with the server's
// (backend/savedpages.js). Run: node src/savedpages/logic.test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { savedKey, cleanPage, cleanKeys, linkTap, imageRatio, savedDate, creditLine, clampStep, sizeFor, word } from './logic.ts';

const require = createRequire(import.meta.url);
const server = require('../../backend/savedpages.js');

let n = 0;
const test = (name, fn) => { try { fn(); n++; } catch (e) { console.error(`FAIL ${name}`); throw e; } };

const SAMPLES = [
  'https://www.sikh-history.com/sikhhist/gurus/nanak1.html', 'http://sikh-history.com/sikhhist/gurus/nanak1.html#x', 'https://gurugranthdarpan.net/0001.html',
  'https://gurugranthdarpan.net', 'https://www.gurmatveechar.com', 'https://www.gurmatveechar.com/', 'https://www.sikhnet.com/news/a-story/', 'https://sikhnet.com/news?page=2',
  'https://play.sikhnet.com/track/x', 'https://radio.sikhnet.com/proxy/channel1/stream_high_autodj', 'https://www.sikhnet.com/gurbani/audio/play/5404',
  'https://www.gurmatveechar.com/audios/Katha/a.mp3', 'https://gurugranthdarpan.net/{ang4}.html', 'https://gurugranthdarpan.net/%7Bang4%7D.html', 'https://example.com/',
  'https://a:b@sikh-history.com/a.html', 'https://sikh-history.com:444/a.html', 'https://sikh-history.com//double//slash.html', 'https://SIKH-HISTORY.com/Upper.HTML',
  'https://sikh-history.com/a.php?id=3', 'https://sikh-history.com/img.png', 'mailto:x@y.z', '', '   https://gurugranthdarpan.net/0002.html  ',
];

test('the page key is the same in the app and on the server', () => {
  for (const s of SAMPLES) assert.equal(savedKey(s), server.savedKey(s), s);
  assert.equal(savedKey('https://www.sikh-history.com/sikhhist/gurus/nanak1.html'), 'https://sikh-history.com/sikhhist/gurus/nanak1.html');
  assert.equal(savedKey('https://play.sikhnet.com/track/x'), '');
});

const good = {
  key: 'https://gurugranthdarpan.net/0001.html', url: 'https://gurugranthdarpan.net/0001.html', title: '  Page   1 ', savedAt: '2026-12-20T01:00:00.000Z',
  blocks: [
    { t: 'h', level: 9, runs: [{ text: 'Page 1', b: true }] },
    { t: 'p', runs: [{ text: 'ਸਤਿ ਨਾਮੁ', href: 'javascript:alert(1)' }, { text: ' more', href: 'https://gurugranthdarpan.net/0002.html', i: true }] },
    { t: 'img', file: `${'a'.repeat(40)}.png`, alt: 'x', w: 640, h: 480 },
    { t: 'img', file: 'https://evil.example/x.png' },
    { t: 'script', runs: [{ text: 'x' }] },
    { t: 'li', runs: [] },
    { t: 'hr' },
  ],
};
test('cleanPage keeps only known blocks, saved picture names and http links', () => {
  const p = cleanPage(good, 'http://www.gurugranthdarpan.net/0001.html#top');
  assert.ok(p);
  assert.equal(p.title, 'Page 1');
  assert.equal(p.site, 'gurugranthdarpan.net');
  assert.equal(p.siteName, 'Sri Guru Granth Darpan');
  assert.deepEqual(p.blocks.map((b) => b.t), ['h', 'p', 'img', 'hr']);
  assert.equal(p.blocks[0].level, 6);
  assert.equal(p.blocks[1].runs[0].href, undefined);
  assert.equal(p.blocks[1].runs[1].href, 'https://gurugranthdarpan.net/0002.html');
  assert.equal(p.blocks[1].runs[1].i, true);
});
test('cleanPage refuses another page, nothing to read, or junk', () => {
  assert.equal(cleanPage(good, 'https://gurugranthdarpan.net/0002.html'), null);
  assert.equal(cleanPage({ ...good, blocks: [{ t: 'hr' }] }, good.key), null);
  assert.equal(cleanPage(null, good.key), null);
  assert.equal(cleanPage({ ...good, key: 'https://evil.example/' }, 'https://evil.example/'), null);
});
test('cleanKeys keeps only proper keys', () => {
  assert.deepEqual(cleanKeys({ keys: ['https://gurugranthdarpan.net/0001.html', 'https://www.gurugranthdarpan.net/0001.html', 3, 'https://evil.example/'] }), ['https://gurugranthdarpan.net/0001.html']);
  assert.deepEqual(cleanKeys(null), []);
});
test('a tap on a link: saved page, the app, a page on phones, plain text on the website', () => {
  assert.equal(linkTap('https://gurugranthdarpan.net/0002.html', { saved: true, appHandles: false, platform: 'web' }), 'saved');
  assert.equal(linkTap('https://x/a.mp3', { saved: false, appHandles: true, platform: 'web' }), 'app');
  assert.equal(linkTap('https://gurugranthdarpan.net/0003.html', { saved: false, appHandles: false, platform: 'web' }), 'text');
  assert.equal(linkTap('https://gurugranthdarpan.net/0003.html', { saved: false, appHandles: false, platform: 'ios' }), 'page');
  assert.equal(linkTap('mailto:a@b.c', { saved: true, appHandles: true, platform: 'ios' }), 'text');
});
test('pictures, dates, credit and text size', () => {
  assert.equal(imageRatio(640, 480), 640 / 480);
  assert.equal(imageRatio(0, 0), 4 / 3);
  assert.equal(imageRatio(100, 1000), 1 / 1.6);
  assert.equal(savedDate('2026-12-20T01:00:00.000Z'), '20 Dec 2026');
  assert.equal(savedDate('soon'), '');
  assert.equal(creditLine({ siteName: 'Sri Guru Granth Darpan', site: 'gurugranthdarpan.net', savedAt: '2026-12-20T01:00:00Z' }, 'en'),
    'From Sri Guru Granth Darpan (gurugranthdarpan.net), saved on 20 Dec 2026. The text belongs to Sri Guru Granth Darpan.');
  assert.equal(creditLine({ siteName: 'Sikh History (sikh-history.com)', site: 'sikh-history.com', savedAt: '' }, 'en'), 'From Sikh History (sikh-history.com). The text belongs to Sikh History.', 'the address once');
  assert.ok(creditLine({ siteName: 'SikhNet', site: 'sikhnet.com', savedAt: '' }, 'pa').includes('SikhNet'));
  assert.equal(clampStep(9), 3); assert.equal(clampStep(-9), -2); assert.equal(sizeFor(18, 1), 20);
  assert.equal(word('retry', 'xx'), 'Try again');
});

console.log(`savedpages logic: ${n} passed`);
