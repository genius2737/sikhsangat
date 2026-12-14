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
  assert.ok(screen.includes("on('news')") && screen.includes('openLink(i.link') && !/TextInput/.test(screen), 'the screen is behind feat_news, opens papers in the in-app viewer and has no TextInput');
  assert.ok(read('../../app/(tabs)/more.tsx').includes("on('news')"), 'More has the News card');
  assert.ok(read('../../app/_layout.tsx').includes('name="news"'), 'the stack knows the News screen');
  assert.ok(/feat_news: 'off'/.test(read('../content.tsx')) && /feat_news_alerts: 'off'/.test(read('../content.tsx')), 'both switches are off in the bundled config');
  const sw = read('../../public/news-sw.js');
  assert.ok(sw.includes("addEventListener('push'") && sw.includes("addEventListener('notificationclick'") && sw.includes("startsWith('https://')"), 'the web worker shows the alert and opens only https links');
  assert.ok(existsSync(new URL('../../docs/NEWS.md', import.meta.url)), 'docs/NEWS.md exists');
});

test('own items, the gallery and the story card time (owner request v4, part 3)', () => {
  const base = { sources: [{ id: 'own', name: 'x' }], topics: [], fetchedAt: '' };
  const n2 = L.parseNews({ ...base, gallery: 2, items: [
    { id: 'own-1', title: 'Langar seva', snippet: 'All welcome', text: 'All welcome.\nBring a friend.', link: '', source: 'own', sourceName: 'Sangat Saathi', published: '2026-12-01T08:00:00Z', topic: 'panth', own: true },
    { id: 'p1', title: 'No link and not ours', link: '', source: 'x', sourceName: 'X', published: '2026-12-01T08:00:00Z' },
  ] });
  assert.equal(n2.items.length, 1, 'an own item needs no link; any other item still does');
  assert.equal(n2.items[0].text, 'All welcome.\nBring a friend.');
  assert.equal(n2.gallery, 2);
  assert.equal(L.parseNews({ ...base, items: [], gallery: -1 }).gallery, 0);
  const g = L.parseGallery({ photos: [
    { id: 'abcdef0123456789', caption: 'c', credit: 'Photo by the owner', added: '2026-12-01T08:00:00Z', src: '/api/news/gallery/abcdef0123456789' },
    { id: 'abcdef0123456780', caption: 'c', credit: '', src: '/api/news/gallery/abcdef0123456780' },
    { id: 'abcdef0123456781', caption: 'c', credit: 'x', src: 'https://evil.example/x.jpg' },
  ] });
  assert.deepEqual(g.map((p) => p.id), ['abcdef0123456789'], 'only photos with a credit, from our own server');
  assert.deepEqual(L.parseGallery(null), []);
  assert.match(L.storyTime('2026-12-01T08:30:00Z'), /2026/);
  assert.equal(L.storyTime('nope'), '');
  const screen = read('../../app/news.tsx');
  assert.ok(screen.includes("pathname: '/news-item'") && screen.includes('snippet: i.snippet, published: i.published') && screen.includes("'/news-gallery'"), 'own items open our card; papers carry their snippet and time; the gallery is under News');
  assert.ok(read('../../app/(tabs)/index.tsx').includes("router.push('/news')"), 'Home has the News card');
  for (const f of ['../../app/news-item.tsx', '../../app/news-gallery.tsx', './StoryCard.tsx']) assert.ok(!/TextInput|Linking\.|window\.open/.test(read(f)), f + ': nothing leaves the app');
});

test('Sikh news (feat_sikh_news): the flag, the offline cache and the Read full story label', () => {
  const base = { sources: [{ id: 's', name: 'S', lang: 'English', site: 'https://s.example/', official: false }], topics: [{ id: 'sikh-news', label: 'Sikh news' }],
    items: Array.from({ length: 80 }, (_, i) => ({ id: 'i' + i, title: 'Gurdwara ' + i, snippet: '', link: 'https://s.example/' + i, source: 's', sourceName: 'S', published: '2026-12-01T08:30:00Z', topic: 'sikh-news' })),
    fetchedAt: '', alerts: {}, gallery: 0 };
  assert.equal(L.parseNews(base).sikh, false, 'sikh is false unless the server says true');
  const n = L.parseNews({ ...base, sikh: true });
  assert.equal(n.sikh, true);
  const back = L.readCache(L.cacheText(n, 1700000000000));
  assert.equal(back.savedAt, 1700000000000);
  assert.equal(back.news.items.length, L.CACHE_ITEMS, 'the cache never holds more than CACHE_ITEMS headlines');
  assert.equal(back.news.sikh, true);
  assert.equal(L.readCache(null), null); assert.equal(L.readCache('not json'), null);
  assert.equal(L.readCache(JSON.stringify({ savedAt: 1, news: { items: 'x' } })), null, 'a damaged cache shows nothing');
  assert.equal(L.readCache(JSON.stringify({ savedAt: 1, news: { ...base, items: [{ ...base.items[0], link: 'javascript:alert(1)' }] } })).news.items.length, 0, 'a cached item is checked again: no unsafe link');
  assert.equal(L.TEXT.readFull, 'Read full story');
  const screen = read('../../app/news.tsx');
  assert.ok(screen.includes('T.readFull') && screen.includes('news.sikh') && screen.includes('CACHE_KEY') && screen.includes('T.offlineNote'), 'the screen shows the label, and the saved list with a note when offline');
});
console.log(`\nnews (app): ${n} passed`);
