// Tests for News in the app (src/news/logic.ts, app/news.tsx). Run: npm run test:news
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as L from './logic.ts';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

const reply = {
  sources: [{ id: 'sgpc', name: 'SGPC (official)', lang: 'Punjabi and English', site: 'https://sgpc.net/', official: true }, { id: 'nawanzamana', name: 'Nawan Zamana', lang: 'Punjabi', site: 'https://nawanzamana.in/', official: false }],
  topics: [{ id: 'panth', label: 'Gurdwaras and Panth' }, { id: 'punjab', label: 'Punjab' }, { id: 'abroad', label: 'Sikhs abroad' }, { id: 'other', label: 'Other news' }],
  items: [
    { id: 'a', title: 'Fixture: a notice', snippet: 'Short.', link: 'https://sgpc.net/a/', source: 'sgpc', sourceName: 'SGPC (official)', published: '2026-11-25T06:00:00.000Z', topic: 'panth' },
    { id: 'b', title: 'ਫਿਕਸਚਰ: ਪੰਜਾਬ', snippet: '', link: 'https://nawanzamana.in/?p=1', source: 'nawanzamana', sourceName: 'Nawan Zamana', published: '2026-11-24T06:00:00.000Z', topic: 'punjab' },
    { id: 'c', title: 'Bad link', snippet: '', link: 'javascript:alert(1)', source: 'sgpc', sourceName: 'SGPC (official)', published: '2026-11-25T06:00:00.000Z', topic: 'panth' },
    { id: 'd', title: 'Plain http', snippet: '', link: 'http://sgpc.net/x', source: 'sgpc', sourceName: 'SGPC (official)', published: '2026-11-25T06:00:00.000Z', topic: 'panth' },
  ],
  fetchedAt: '2026-11-25T06:30:00.000Z',
  alerts: { on: true, expo: true, web: false, vapidKey: '', perDay: 2 },
};

test('parseNews: keeps what the screen uses; items without a safe https link are dropped', () => {
  const v = L.parseNews(reply);
  assert.equal(v.items.length, 2);
  assert.deepEqual(v.items.map((i) => i.id), ['a', 'b']);
  assert.equal(v.sources[0].official, true);
  assert.equal(v.alerts.on, true);
  assert.equal(v.alerts.perDay, 2);
  assert.equal(L.parseNews({}), null);
  assert.equal(L.parseNews(null), null);
});

test('isSafeLink: https pages only', () => {
  assert.ok(L.isSafeLink('https://sgpc.net/a/'));
  for (const bad of ['http://sgpc.net', 'javascript:alert(1)', 'sangatsaathi://x', 'https://user:pw@sgpc.net/', '', 5, null]) assert.ok(!L.isSafeLink(bad), String(bad));
});

test('cleanPrefs: only lists of ids and a true/false, nothing else is kept', () => {
  assert.deepEqual(L.cleanPrefs({ hiddenTopics: ['punjab', 'punjab', 7], hiddenSources: ['sgpc'], alerts: 'yes', name: 'x' }), { hiddenTopics: ['punjab'], hiddenSources: ['sgpc'], alerts: false });
  assert.deepEqual(L.cleanPrefs(null), L.DEFAULT_PREFS);
  assert.deepEqual(L.toggle(['a'], 'a'), []);
  assert.deepEqual(L.toggle([], 'a'), ['a']);
});

test('visibleItems: the person\'s topics and sources, and the one topic picked', () => {
  const v = L.parseNews(reply);
  assert.equal(L.visibleItems(v.items, L.DEFAULT_PREFS, null).length, 2);
  assert.deepEqual(L.visibleItems(v.items, { ...L.DEFAULT_PREFS, hiddenSources: ['sgpc'] }, null).map((i) => i.id), ['b']);
  assert.deepEqual(L.visibleItems(v.items, { ...L.DEFAULT_PREFS, hiddenTopics: ['punjab'] }, null).map((i) => i.id), ['a']);
  assert.deepEqual(L.visibleItems(v.items, L.DEFAULT_PREFS, 'punjab').map((i) => i.id), ['b']);
});

test('timeAgo: plain times', () => {
  const now = Date.parse('2026-11-25T07:00:00.000Z');
  assert.equal(L.timeAgo('2026-11-25T06:59:40.000Z', now), 'just now');
  assert.equal(L.timeAgo('2026-11-25T06:55:00.000Z', now), '5 min ago');
  assert.equal(L.timeAgo('2026-11-25T04:00:00.000Z', now), '3 h ago');
  assert.equal(L.timeAgo('2026-11-24T06:00:00.000Z', now), 'yesterday');
  assert.equal(L.timeAgo('2026-11-01T06:00:00.000Z', now), '2026-11-01');
  assert.equal(L.timeAgo('nope', now), '');
});

test('alertLink: a tap on an alert opens only the paper\'s own https link', () => {
  assert.equal(L.alertLink({ kind: 'sangat-saathi-news', url: 'https://sgpc.net/a/' }), 'https://sgpc.net/a/');
  assert.equal(L.alertLink({ kind: 'sangat-saathi-news', url: 'javascript:alert(1)' }), null);
  assert.equal(L.alertLink({ kind: 'other', url: 'https://sgpc.net/a/' }), null);
});

test('the screen, the web worker and the wiring', () => {
  const screen = read('../../app/news.tsx');
  assert.ok(screen.includes("on('news')") && screen.includes('Linking.openURL') && !/TextInput/.test(screen), 'the screen is behind feat_news, opens links in the browser and has no TextInput');
  assert.ok(read('../../app/(tabs)/more.tsx').includes("on('news')"), 'More has the News card');
  assert.ok(read('../../app/_layout.tsx').includes('name="news"'), 'the stack knows the News screen');
  assert.ok(/feat_news: 'off'/.test(read('../content.tsx')) && /feat_news_alerts: 'off'/.test(read('../content.tsx')), 'both switches are off in the bundled config');
  const sw = read('../../public/news-sw.js');
  assert.ok(sw.includes("addEventListener('push'") && sw.includes("addEventListener('notificationclick'") && sw.includes("startsWith('https://')"), 'the web worker shows the alert and opens only https links');
  assert.ok(existsSync(new URL('../../docs/NEWS.md', import.meta.url)), 'docs/NEWS.md exists');
});

console.log(`\nnews (app): ${n} passed`);
