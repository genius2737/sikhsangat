// Tests for the in-app outside-audio player (src/inapp, feat_inapp_external_player). Run: npm run test:inapp-player
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { playerPlan, screenPlan, mayOpenOutside, nextMode, timedOut, readWidget, readPage, pageMayLoad, sikhnetMayLoad, playerPage, widgetCommand, TEXT, openOn, MSG_SOURCE } from './logic.ts';

const here = dirname(fileURLToPath(import.meta.url));
const tests = [];
const test = (n, f) => tests.push([n, f]);

test('SoundCloud track, profile and playlist links get the official widget, nothing else', () => {
  for (const u of ['https://soundcloud.com/amritvelatrustofficial', 'https://soundcloud.com/a/b', 'https://soundcloud.com/a/sets/c', 'https://m.soundcloud.com/a/b']) {
    const p = playerPlan(u, 'web');
    assert.equal(p.kind, 'soundcloud', u);
    assert.ok(p.widgetUrl.startsWith('https://w.soundcloud.com/player/?url='), u);
    assert.match(p.widgetUrl, /auto_play=false/); assert.match(p.widgetUrl, /download=false/);
    assert.ok(p.outside.startsWith('https://soundcloud.com/'), 'secondary button goes to the page, not the widget');
  }
});
test('SoundCloud pages with no widget say "cannot"; other sites and http are not ours', () => {
  assert.equal(playerPlan('https://soundcloud.com/discover/sets/artist-stations:1', 'web').kind, 'cannot');
  assert.equal(playerPlan('http://soundcloud.com/a/b', 'web'), null);
  assert.equal(playerPlan('https://example.com/a', 'web'), null);
  assert.equal(playerPlan('https://soundcloud.com.evil.test/a/b', 'web'), null);
  assert.equal(playerPlan('not a url', 'web'), null);
});
test('SikhNet Play: framed on phones only; the website CSP is not changed so it says cannot', () => {
  const u = 'https://play.sikhnet.com/track/abc';
  assert.equal(playerPlan(u, 'android').kind, 'sikhnet');
  assert.equal(playerPlan(u, 'ios').kind, 'sikhnet');
  const w = playerPlan(u, 'web');
  assert.equal(w.kind, 'cannot'); assert.equal(w.outside, u);
  assert.equal(playerPlan('https://play.sikhnet.com/', 'android'), null);
  assert.equal(playerPlan('https://sikhnet.com.evil.test/track/x', 'android'), null);
});
test('screenPlan: our player screen only while its switch is on; on the website a SikhNet track goes to the viewer while SikhNet links frame it', () => {
  const sn = 'https://play.sikhnet.com/track/abc';
  const sc = 'https://soundcloud.com/a/b';
  assert.equal(screenPlan(sc, 'web', { ownPlayer: false, sikhnetLinks: true }), null);
  assert.equal(screenPlan(sc, 'web', { ownPlayer: true, sikhnetLinks: true }).kind, 'soundcloud');
  assert.equal(screenPlan(sn, 'web', { ownPlayer: true, sikhnetLinks: true }), null);
  assert.equal(screenPlan(sn, 'web', { ownPlayer: true, sikhnetLinks: false }).kind, 'cannot');
  assert.equal(screenPlan('https://play.sikhnet.com/album/x', 'web', { ownPlayer: true, sikhnetLinks: true }).kind, 'cannot');
  assert.equal(screenPlan(sn, 'android', { ownPlayer: true, sikhnetLinks: true }).kind, 'sikhnet');
});
test('modes: loading, ready, playing, paused, cannot (sticky); silence only counts while loading', () => {
  assert.equal(nextMode('loading', 'ready'), 'ready');
  assert.equal(nextMode('loading', 'play'), 'loading');
  assert.equal(nextMode('ready', 'play'), 'playing');
  assert.equal(nextMode('playing', 'pause'), 'paused');
  assert.equal(nextMode('playing', 'finish'), 'paused');
  assert.equal(nextMode('playing', 'error'), 'cannot');
  assert.equal(nextMode('cannot', 'ready'), 'cannot');
  assert.equal(timedOut('loading'), 'cannot'); assert.equal(timedOut('playing'), 'playing');
});
test('widget messages: only SoundCloud\'s origin, known events, title clipped', () => {
  assert.deepEqual(readWidget(JSON.stringify({ method: 'ready' }), 'https://w.soundcloud.com'), { event: 'ready' });
  assert.equal(readWidget(JSON.stringify({ method: 'ready' }), 'https://evil.test'), null);
  assert.equal(readWidget('{oops', 'https://w.soundcloud.com'), null);
  assert.equal(readWidget({ method: 'seek' }, 'https://w.soundcloud.com'), null);
  assert.deepEqual(readWidget({ method: 'getCurrentSound', value: { title: '  Japji   Sahib ' } }, 'https://w.soundcloud.com'), { title: 'Japji Sahib' });
  assert.equal(readWidget({ method: 'getCurrentSound', value: { title: 'x'.repeat(500) } }, 'https://w.soundcloud.com').title.length, 120);
  assert.equal(widgetCommand('next'), '{"method":"next"}');
});
test('phone page: widget only, no autoplay, Widget API events and commands, valid script', () => {
  const h = playerPage('https://w.soundcloud.com/player/?url=x&auto_play=false');
  assert.match(h, /auto_play=false/); assert.doesNotMatch(h, /\.play\(\)|auto_play=true/);
  const urls = h.match(/https:\/\/[^\s"'<>]+/g) || [];
  assert.ok(urls.every((x) => x.startsWith('https://w.soundcloud.com/player/')), urls.join(' '));
  assert.doesNotThrow(() => new Function(h.split('<script>')[1].split('</script>')[0]));
  assert.deepEqual(readPage(JSON.stringify({ source: MSG_SOURCE, event: 'play' })), { event: 'play' });
  assert.equal(readPage(JSON.stringify({ source: 'other', event: 'play' })), null);
});
test('phone WebViews refuse every other address', () => {
  assert.ok(pageMayLoad('https://w.soundcloud.com/player/?url=x', true));
  assert.ok(pageMayLoad('https://api.soundcloud.com/x', false));
  assert.ok(!pageMayLoad('https://evil.test/', true) && !pageMayLoad('https://evil.test/', false) && !pageMayLoad('market://x', true));
  assert.ok(sikhnetMayLoad('https://play.sikhnet.com/track/1') && !sikhnetMayLoad('https://evil.test/') && !sikhnetMayLoad('http://play.sikhnet.com/'));
});
test('the way out: only https SoundCloud or SikhNet, and only from the labelled button', () => {
  assert.ok(mayOpenOutside('https://soundcloud.com/a') && mayOpenOutside('https://play.sikhnet.com/track/1'));
  assert.ok(!mayOpenOutside('http://soundcloud.com/a') && !mayOpenOutside('https://soundcloud.com.evil.test/') && !mayOpenOutside('tel:123') && !mayOpenOutside('https://example.com'));
  const strip = (s) => s.replace(/^\s*\/\/.*$/gm, '');
  const users = readdirSync(here).filter((f) => /\.tsx?$/.test(f) && f !== 'openOutside.ts').filter((f) => /openOutside\(/.test(strip(readFileSync(join(here, f), 'utf8'))));
  assert.deepEqual(users, ['ExternalPlayer.tsx'], 'openOutside( is called from one file only');
  const src = strip(readFileSync(join(here, 'ExternalPlayer.tsx'), 'utf8'));
  assert.equal(src.match(/openOutside\(/g).length, 1);
  assert.match(src, /title=\{t3\(openOn\(plan\.provider\), lang\)\}[^]*onPress=\{\(\) => openOutside\(plan\.outside\)\}/, 'the call sits on the labelled button');
  assert.ok(!/Linking|window\.open|href=/.test(strip(readdirSync(here).filter((f) => /\.tsx?$/.test(f) && f !== 'openOutside.ts').map((f) => readFileSync(join(here, f), 'utf8')).join('\n'))));
});
test('words: English, Punjabi and Hindi for every label; the honest message and secondary labels are exact', () => {
  for (const [k, v] of Object.entries(TEXT)) for (const l of ['en', 'pa', 'hi']) assert.ok(v[l] && v[l].length > 1, `${k}.${l}`);
  assert.equal(TEXT.cannot.en, 'This track cannot play inside the app');
  assert.equal(openOn('SoundCloud').en, 'Open on SoundCloud');
  assert.equal(openOn('SikhNet').en, 'Open on SikhNet');
  assert.match(TEXT.cannot.pa, /[\u0A00-\u0A7F]/); assert.match(TEXT.cannot.hi, /[\u0900-\u097F]/);
});

let failed = 0;
for (const [n, f] of tests) { try { await f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n    ', e.message); } }
console.log(failed ? `${failed} failed` : `${tests.length} passed`);
process.exit(failed ? 1 : 0);
