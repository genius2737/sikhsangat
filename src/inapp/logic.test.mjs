// Tests for the in-app outside-audio player (src/inapp, feat_inapp_external_player). Run: npm run test:inapp-player
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { playerPlan, nextMode, timedOut, readWidget, readPage, pageMayLoad, playerPage, widgetCommand, TEXT, MSG_SOURCE } from './logic.ts';

const here = dirname(fileURLToPath(import.meta.url));
const tests = [];
const test = (n, f) => tests.push([n, f]);

test('SoundCloud track, profile and playlist links get the official widget, nothing else', () => {
  for (const u of ['https://soundcloud.com/amritvelatrustofficial', 'https://soundcloud.com/a/b', 'https://soundcloud.com/a/sets/c', 'https://m.soundcloud.com/a/b']) {
    const p = playerPlan(u, 'web');
    assert.equal(p.kind, 'soundcloud', u);
    assert.ok(p.widgetUrl.startsWith('https://w.soundcloud.com/player/?url='), u);
    assert.match(p.widgetUrl, /auto_play=false/); assert.match(p.widgetUrl, /download=false/);
  }
});
test('SoundCloud pages with no widget say "cannot"; other sites and http are not ours', () => {
  assert.equal(playerPlan('https://soundcloud.com/discover/sets/artist-stations:1', 'web').kind, 'cannot');
  assert.equal(playerPlan('http://soundcloud.com/a/b', 'web'), null);
  assert.equal(playerPlan('https://example.com/a', 'web'), null);
  assert.equal(playerPlan('https://soundcloud.com.evil.test/a/b', 'web'), null);
  assert.equal(playerPlan('not a url', 'web'), null);
});
test('SikhNet Play is not this player\'s: its recordings play in the app\'s own player (src/pageaudio)', () => {
  for (const pl of ['android', 'ios', 'web']) assert.equal(playerPlan('https://play.sikhnet.com/track/abc', pl), null);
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
});
test('no way out (owner, 19 Dec 2026): nothing in src/inapp opens another site or app', () => {
  const strip = (x) => x.replace(/^\s*\/\/.*$/gm, '');
  const all = readdirSync(here).filter((f) => /\.tsx?$/.test(f)).map((f) => strip(readFileSync(join(here, f), 'utf8'))).join('\n');
  assert.ok(!/Linking|window\.open|href=|openOutside|openWebsite/.test(all));
  assert.ok(!readdirSync(here).includes('openOutside.ts'), 'the old way out is gone');
});
test('words: English, Punjabi and Hindi for every label; the honest message and secondary labels are exact', () => {
  for (const [k, v] of Object.entries(TEXT)) for (const l of ['en', 'pa', 'hi']) assert.ok(v[l] && v[l].length > 1, `${k}.${l}`);
  assert.equal(TEXT.cannot.en, 'This track cannot play inside the app');
  assert.match(TEXT.cannot.pa, /[\u0A00-\u0A7F]/); assert.match(TEXT.cannot.hi, /[\u0900-\u097F]/);
});

let failed = 0;
for (const [n, f] of tests) { try { await f(); console.log('ok  ', n); } catch (e) { failed++; console.log('FAIL', n, '\n    ', e.message); } }
console.log(failed ? `${failed} failed` : `${tests.length} passed`);
process.exit(failed ? 1 : 0);
