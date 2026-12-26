// Share links: what leaves the app when someone shares a Gurdwara, and how the viewer names a link and refuses other
// apps (src/gurdwaras/logic.ts, src/links/logic.ts). Tests only. Run: npm run test:share
import assert from 'node:assert/strict';
import { osmUrl, shareText } from '../gurdwaras/logic.ts';
import { WEB_HIDDEN_HOSTS, otherAppName, shownOn, sourceLine } from './logic.ts';

let n = 0;
function test(name, fn) { try { fn(); n++; } catch (e) { console.error(`FAIL ${name}\n`, e); process.exitCode = 1; } }
const place = { id: '1', name: 'Gurdwara Test', altName: '', address: '1 Main St', lat: 31.62, lon: 74.87, km: 3.2 };

test('the shared text has the name, address, map link and credit, one per line', () => {
  const lines = shareText(place).split('\n');
  assert.equal(lines[0], 'Gurdwara Test');
  assert.equal(lines[1], '1 Main St');
  assert.equal(lines[2], osmUrl(place));
  assert.ok(lines[3].includes('OpenStreetMap'));
});
test('a place with no address leaves no blank line', () => {
  const lines = shareText({ ...place, address: '' }).split('\n');
  assert.equal(lines.length, 3);
  assert.ok(lines.every((l) => l.trim()));
});
test('sharing never includes the distance from the person', () => {
  assert.ok(!shareText(place).includes('3.2'));
  assert.ok(!/\bkm\b/i.test(shareText(place)));
});
test('the map link is https and carries the place point', () => {
  const u = new URL(osmUrl(place));
  assert.equal(u.protocol, 'https:');
  assert.equal(u.hostname, 'www.openstreetmap.org');
  assert.equal(u.searchParams.get('mlat'), '31.62');
  assert.equal(u.searchParams.get('mlon'), '74.87');
});
test('links that open other apps are named, web links are not', () => {
  assert.equal(otherAppName('tel:+911234'), 'the phone dialler');
  assert.equal(otherAppName('MAILTO:a@b.c'), 'your email app');
  assert.equal(otherAppName('sms:123'), 'your messages app');
  assert.equal(otherAppName('whatsapp://send'), 'WhatsApp');
  assert.equal(otherAppName('market://details?id=x'), 'the Play Store');
  assert.equal(otherAppName('itms-apps://x'), 'the App Store');
  for (const u of ['https://a.com', 'http://a.com/tel:1', '', undefined]) assert.equal(otherAppName(u), null);
});
test('the source line always names the real address and says it is not ours', () => {
  assert.equal(sourceLine('https://sgpc.net/x'), 'From sgpc.net (SGPC). Not made by Sangat Saathi.');
  assert.equal(sourceLine('https://a.com/x'), 'From a.com. Not made by Sangat Saathi.');
  assert.equal(sourceLine('https://sgpc.net/x', undefined, (en, v) => en.replace('From {site}. Not made by Sangat Saathi.', `[${v?.site}]`)), '[sgpc.net (SGPC)]', 'the line goes through the word table whole');
  assert.equal(sourceLine(''), 'From an outside site. Not made by Sangat Saathi.');
});
test('a long given name is capped so it cannot hide the address', () => {
  const line = sourceLine('https://a.com', 'x'.repeat(200));
  assert.ok(line.startsWith('From a.com ('));
  assert.ok(line.length < 120);
});
test('hidden hosts are hidden on the web build, unless an embed plays, and shown on phones', () => {
  assert.ok(WEB_HIDDEN_HOSTS.length > 0);
  for (const h of WEB_HIDDEN_HOSTS) {
    assert.equal(shownOn('web', `https://${h}/x`), false, h);
    assert.equal(shownOn('web', `https://www.${h}/x`), false, h);
    assert.equal(shownOn('web', `https://${h}/x`, true), true, h);
    assert.equal(shownOn('android', `https://${h}/x`), true, h);
  }
  assert.equal(shownOn('web', 'https://example.com/x'), true);
});

if (!process.exitCode) console.log(`share link: ${n} tests passed`);
