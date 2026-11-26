// Tests for the official links in the app (src/officiallinks/logic.ts and the screens that show them).
// Run: npm run test:official-links
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { LISTS, TEXT, buttonText, cleanRows, creditLine, detailOf, groupsOf, matches, sectionsOf, tapAction, toPlayerItem } from './logic.ts';
import { PLAY_TEXT } from '../listen/logic.ts';

const require = createRequire(import.meta.url);
const B = require('../../backend/officiallinks.js');
const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const seed = (n) => JSON.parse(read(`../data/seed/${n}.json`));
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('the lists, switches and sections match the server (backend/officiallinks.js)', () => {
  assert.deepEqual(Object.keys(LISTS), B.NAMES);
  for (const n of B.NAMES) {
    assert.equal(`feat_${LISTS[n].flag}`, B.LISTS[n].flag, n);
    assert.deepEqual(LISTS[n].sections, B.LISTS[n].sections, n);
  }
});

test('the button says Opens official site (the same words as the Listen tab and Radio)', () => {
  assert.equal(TEXT.opens, 'Opens official site');
  assert.equal(TEXT.opens, PLAY_TEXT.opensSite);
  const r = cleanRows(seed('katha_links'))[0];
  assert.equal(tapAction(r), 'open'); assert.equal(buttonText(r), 'Opens official site');
});

test('cleanRows: the server answer or the bundled list, shown rows with an https link only', () => {
  const rows = cleanRows({ items: [
    { id: 'a', title: 'A', section: 'Katha', url: 'https://x.org/a', credit: 'X' },
    { id: 'b', title: 'B', section: 'Katha', url: 'http://x.org/b' },
    { id: 'c', title: '', url: 'https://x.org/c' },
    { id: 'd', title: 'D', url: 'https://x.org/d', status: 'needs review' },
    { id: 'e', title: 'E', url: 'https://x.org/e', stream: 'http://x.org/live' },
    { id: 'a', title: 'A again', url: 'https://x.org/a2' },
  ] });
  assert.deepEqual(rows.map((r) => r.id), ['a', 'e']);
  assert.ok(!('stream' in rows[1]), 'an http stream is dropped');
  assert.equal(cleanRows(seed('history_links')).length, 1, 'bundled: the needs review rows stay out');
  assert.equal(cleanRows(seed('media_links')).length, seed('media_links').length);
});

test('sections and groups keep the source order; search finds names, groups and sites', () => {
  const rows = cleanRows(seed('media_links'));
  assert.deepEqual(sectionsOf('media_links', rows), ['Videos', 'Speeches', 'Dhadi Vaar', 'SikhSong']);
  const dhadi = groupsOf(rows, 'Dhadi Vaar');
  assert.ok(dhadi.length > 20, 'one group per dhadi jatha or kavishar');
  assert.equal(dhadi[0].name, 'SikhLive.com dhadi vaaran');
  const hits = groupsOf(rows, '', 'chamkaur');
  assert.ok(hits.length >= 2 && hits.every((g) => g.rows.every((r) => matches(r, 'chamkaur'))));
  assert.equal(groupsOf(rows, 'Videos', 'zzzz-nothing').length, 0);
});

test('a row with an official https stream plays in the player bar, with the page and the credit', () => {
  const r = { id: 'x', title: 'Live', section: 'Katha', group: 'G', site: 'SikhLive.com', url: 'https://sikhlive.com/x.htm', credit: 'SikhLive.com', stream: 'https://example.org/live' };
  assert.equal(tapAction(r), 'play'); assert.equal(buttonText(r), 'Plays here');
  const it = toPlayerItem(r);
  assert.equal(it.url, 'https://example.org/live'); assert.equal(it.page, r.url); assert.equal(it.credit, 'Source: SikhLive.com');
  assert.equal(detailOf(r), 'G · SikhLive.com');
});

test('the credit line names every source once', () => {
  const line = creditLine(cleanRows(seed('katha_links')));
  assert.match(line, /SikhNet \(play\.sikhnet\.com\)/); assert.match(line, /SikhLive\.com/);
  assert.match(line, /not affiliated/);
});

test('the screens: Katha and Videos and more behind their switches, the rest inside the existing screens', () => {
  const more = read('../../app/(tabs)/more.tsx');
  assert.match(more, /on\('katha'\) \? <FeatureCard[^>]*href="\/katha"/);
  assert.match(more, /on\('videos'\) \? <FeatureCard[^>]*href="\/videos"/);
  assert.match(read('../../app/katha.tsx'), /if \(!on\('katha'\)\)[\s\S]*list="katha_links"/);
  assert.match(read('../../app/videos.tsx'), /if \(!on\('videos'\)\)[\s\S]*list="media_links"/);
  assert.match(read('../../app/kirtan-library.tsx'), /on\('sources'\) \? <OfficialLinks list="kirtan_links"/);
  assert.match(read('../../app/paath/index.tsx'), /on\('sources'\) \? <OfficialLinks list="paath_links"/);
  assert.match(read('../../app/gurus.tsx'), /on\('sources'\) \? <OfficialLinks list="history_links"/);
  const cfg = read('../content.tsx');
  assert.match(cfg, /feat_katha: 'off', feat_videos: 'off'/, 'off by default in the app too');
  const comp = read('./OfficialLinks.tsx');
  assert.match(comp, /from '@\/keyboard\/Keyboard'/, 'the search box is the app TextBox');
  assert.doesNotMatch(comp, /\bTextInput\b/);
});

let n = 0;
for (const [name, fn] of tests) { fn(); n++; console.log('ok  :', name); }
console.log(`\n${n} official links app tests passed`);
