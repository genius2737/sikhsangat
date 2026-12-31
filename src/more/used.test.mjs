// "You open most" at the top of More (feat_more_used). Run: npm run test:more (also part of cd backend && npm test).
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ENTER, HALF_LIFE_DAYS, MAX_SCORE, MAX_TILES, NONE, addOpening, cleanUsed, isEmpty, placeOf, scoreOf, step, topTiles } from './used.ts';
import { JOINED, MORE_ROUTES, MOST_TITLE, shownSections } from './sections.ts';
import { NITNEM_PATHS } from '../library/logic.ts';
import { CHROME_TEXT } from '../chrome/strings.ts';

const read = (rel) => readFileSync(new URL('../../' + rel, import.meta.url), 'utf8');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const DAY = 86400000, T = 1_800_000_000_000;
const all = () => true;
const opens = (list, at = T, from = NONE) => list.reduce((u, r) => addOpening(u, r, at), from);
const times = (r, k) => Array(k).fill(r);
/** Walks through the app: [address, name of the screen, extra]. Returns what was counted. */
const walk = (...pages) => { let trail = null; const out = []; for (const [path, key, more] of pages) { const s = step(trail, { path, key, ...more }); trail = s.trail; if (s.opened) out.push(s.opened); } return out; };
const tileOf = (p, h) => { const x = placeOf(p, h); return x.kind === 'tile' ? x.tile : x.kind; };

test('a page belongs to its tile, also when its address begins with another word', () => {
  for (const r of MORE_ROUTES) {
    if (['/settings', '/feedback', '/credits', '/account'].includes(r)) { assert.equal(tileOf(r), 'hub', r); continue; }
    const p = placeOf(r, r === '/library/artists' ? NITNEM_PATHS : undefined);
    assert.deepEqual(p, { kind: 'tile', tile: r, first: true }, r);
  }
  const want = { '/library/album': '/library', '/library/artists': '/library', '/library/artist': '/library', '/bani/2': '/gutkas', '/pothi/shabad': '/gutkas', '/sing/12': '/kirtan-karaoke', '/harmonium/lesson/': '/harmonium', '/guru/3': '/gurus',
    '/gurus': '/gurus', '/sakhi/x': '/sakhis', '/topic/5': '/history', '/news-item?u=1': '/news', '/amritvela': '/amritvela', '/amritvela-routine/read': '/amritvela', '/kirat/9': '/kirat', '/rakhya/shabad': '/rakhya', '/player': 'other', '/libraryx': 'other', '/more': 'hub', '/': 'hub', '': 'hub' };
  for (const [p, t] of Object.entries(want)) assert.equal(tileOf(p), t, p);
});

test('every page of the app has been thought of: it belongs to a tile, is a place to choose from, or is named here as neither', () => {
  const NEITHER = ['/player', '/view', '/saved-page', '/alarm', '/privacy', '/my-library', '/oauthredirect', '/+not-found'];
  const dir = fileURLToPath(new URL('../../routes', import.meta.url));
  const pages = readdirSync(dir, { recursive: true }).map(String).map((f) => f.replace(/\\/g, '/')).filter((f) => f.endsWith('.tsx') && !f.endsWith('_layout.tsx'))
    .map((f) => '/' + f.replace(/\.tsx$/, '').replace(/^\(tabs\)\//, '').replace(/(^|\/)index$/, ''));
  assert.ok(pages.length > 100);
  assert.deepEqual(pages.filter((p) => placeOf(p).kind === 'other').sort(), [...NEITHER].sort());
});

test('an opening: coming into a part, from anywhere; not a reload, not Back, not moving inside it', () => {
  assert.deepEqual(walk(['/more', 'm'], ['/katha', 'a']), ['/katha']);
  assert.deepEqual(walk(['/', 'h'], ['/harmonium', 'a'], ['/harmonium/lesson', 'b'], ['/harmonium', 'a'], ['/', 'h']), ['/harmonium'], 'inside the part and Back');
  assert.deepEqual(walk(['/katha', 'a']), [], 'the first page after a start can be a reload');
  assert.deepEqual(walk(['/katha', 'a'], ['/more', 'm'], ['/katha', 'b']), ['/katha'], 'and the next opening counts');
  assert.deepEqual(walk(['/more', 'm'], ['/katha', 'a'], ['/radio', 'b'], ['/katha', 'a'], ['/more', 'm']), ['/katha', '/radio'], 'Back to a screen that is still there');
  assert.deepEqual(walk(['/more', 'm'], ['/katha', 'a'], ['/more', 'm'], ['/katha', 'b']), ['/katha', '/katha'], 'opened twice');
  assert.deepEqual(walk(['/radio', 'a'], ['/katha', 'b', { back: true }]), [], 'the browser went back after a reload');
  assert.deepEqual(walk(['/search', 's'], ['/bani/2', 'a']), ['/gutkas'], 'from Search, straight to a page inside');
  assert.deepEqual(walk(['/more', 'm'], ['/katha', 'a'], ['/player', 'p'], ['/katha', 'a']), ['/katha'], 'the player is not a way out');
});

test('one thing opened is one opening: a page that two parts share, and a joined page, do not count a second part', () => {
  assert.deepEqual(walk(['/more', 'm'], ['/paath', 'a'], ['/bani/2', 'b']), ['/paath'], 'a bani opened from Paath audio is Paath audio');
  assert.deepEqual(walk(['/more', 'm'], ['/gutkas', 'a'], ['/bani/2', 'b']), ['/gutkas']);
  assert.deepEqual(walk(['/more', 'm'], ['/katha', 'a'], ['/vyakhya', 'b']), ['/katha'], 'Vyakhya is in Katha');
  assert.deepEqual(walk(['/more', 'm'], ['/kirtan-library', 'a'], ['/library/album', 'b']), ['/kirtan-library']);
  assert.deepEqual(walk(['/more', 'm'], ['/library/artists', 'a', { heading: NITNEM_PATHS }], ['/library/artist', 'b']), ['/library/artists']);
  assert.deepEqual(walk(['/more', 'm'], ['/katha', 'a'], ['/radio', 'b']), ['/katha', '/radio'], 'another part is another opening');
});

test('a new person has nothing at the top; a tile comes at its third opening, the most used first', () => {
  assert.deepEqual(topTiles(NONE, all, T), []);
  assert.deepEqual(topTiles(opens(times('/katha', 2)), all, T), []);
  assert.deepEqual(topTiles(opens(times('/katha', 3)), all, T), ['/katha']);
  assert.deepEqual(topTiles(opens([...times('/katha', 3), ...times('/harmonium', 5)]), all, T), ['/harmonium', '/katha']);
  const weekly = [0, 7, 14].reduce((u, d) => addOpening(u, '/katha', T + d * DAY), NONE);
  assert.deepEqual(topTiles(weekly, all, T + 14 * DAY), ['/katha'], 'once a week counts as a habit');
  const many = MORE_ROUTES.filter((r) => !JOINED[r]).slice(0, 9).flatMap((r) => times(r, 4));
  assert.equal(topTiles(opens(many), all, T).length, MAX_TILES);
});

test('a habit that ends sinks: behind a new one, then back to its group', () => {
  let u = opens(times('/katha', 400));
  assert.ok(scoreOf(u, '/katha', T) <= MAX_SCORE);
  for (let d = 1; d <= 60; d++) u = addOpening(u, '/radio', T + d * DAY);
  assert.deepEqual(topTiles(u, all, T + 60 * DAY), ['/radio', '/katha']);
  assert.deepEqual(topTiles(u, all, T + 200 * DAY).includes('/katha'), false);
  assert.deepEqual(topTiles(u, all, T + 400 * DAY), []);
  assert.ok(Math.abs(scoreOf(opens(['/katha']), '/katha', T + HALF_LIFE_DAYS * DAY) - 0.5) < 1e-9);
});

test('two tiles opened about equally often do not change places every day', () => {
  let u = NONE, orders = new Set();
  for (let d = 0; d < 90; d++) { u = addOpening(u, '/katha', T + d * DAY); if (d > 10) orders.add(topTiles(u, all, T + d * DAY).join()); u = addOpening(u, '/radio', T + d * DAY + DAY / 2); if (d > 10) orders.add(topTiles(u, all, T + d * DAY + DAY / 2).join()); }
  assert.deepEqual([...orders], ['/katha,/radio']);
});

test('switches: a tile that is off is not there and the next takes its place; a joined place counts for the tile that shows it', () => {
  const u = opens([...times('/katha', 5), ...times('/radio', 4)]);
  assert.deepEqual(topTiles(u, (r) => r !== '/katha', T), ['/radio']);
  const v = opens(['/katha', '/vyakhya', '/vyakhya']);
  assert.deepEqual(topTiles(v, all, T), ['/katha'], 'three openings together');
  assert.deepEqual(topTiles(opens(times('/vyakhya', 3)), (r) => r !== '/katha', T), ['/vyakhya'], 'Katha is off: Vyakhya has its own tile');
  assert.deepEqual(topTiles(opens(times('/katha', 3)), (r) => r !== '/katha', T), []);
});

test('the tiles move: each stands once, its group closes up, and an empty group goes with its heading', () => {
  assert.deepEqual(shownSections(all, []), shownSections(all), 'nothing counted: More as it was');
  const top = topTiles(opens([...times('/calendar', 4), ...times('/news', 4), ...times('/vyakhya', 3)]), all, T);
  assert.deepEqual([...top].sort(), ['/calendar', '/katha', '/news']);
  const below = shownSections(all, top);
  assert.ok(!below.some((s) => s.id === 'news'), 'Calendar and news is empty');
  const seen = [...top, ...below.flatMap((s) => s.routes)];
  assert.equal(new Set(seen).size, seen.length, 'no tile twice');
  assert.deepEqual([...seen].sort(), shownSections(all).flatMap((s) => s.routes).sort(), 'none lost, and what is joined stays joined');
});

test('broken or old stored data: what is right is kept, the rest is dropped', () => {
  for (const raw of [null, undefined, 3, 'x', [], {}, { tiles: null }, { tiles: [1], order: {} }]) assert.ok(isEmpty(cleanUsed(raw, T)), JSON.stringify(raw));
  const u = cleanUsed(JSON.parse('{"tiles":{"/katha":{"n":4,"at":1},"/radio":{"n":5,"at":9e15},"/news":{"n":"9","at":1},"/names":{"n":-1,"at":1},"/videos":null,"/gone":{"n":9,"at":1},"/settings":{"n":9,"at":1},"__proto__":{"n":1,"at":1}},"order":["/gone",7,"/vyakhya","/radio","/radio"]}'), T);
  assert.deepEqual(Object.keys(u.tiles).sort(), ['/katha', '/radio']);
  assert.equal(u.tiles['/radio'].at, T, 'a clock that was wrong does not keep a tile up for ever');
  assert.deepEqual(u.order, ['/radio']);
  assert.deepEqual(cleanUsed({ tiles: { '/katha': { n: ENTER, at: T } } }, T).order, ['/katha'], 'a lost order is made again');
  const w = opens([...times('/katha', 3), ...times('/radio', 6)]);
  assert.deepEqual(cleanUsed(JSON.parse(JSON.stringify(w)), T), w, 'what we store comes back the same');
});

test('wired: counted in the root layout, drawn from the same tiles, cleared in Settings, never sent, with its switch and words', () => {
  const more = read('app/(tabs)/more.tsx'), store = read('src/more/usedStore.ts'), settings = read('app/settings.tsx'), server = read('backend/server.js');
  assert.match(read('app/_layout.tsx'), /<CountOpenings \/>/);
  assert.match(more, /topTiles\(most\.used, \(r\) => !!tiles\[r\], most\.at\)/); assert.match(more, /\{top\.map\(\(r\) => <React\.Fragment key=\{r\}>\{tiles\[r\]\}<\/React\.Fragment>\)\}/);
  assert.match(more, /useMostNow\(on\('more_used'\)\)/); assert.doesNotMatch(more, /useUsed/, 'the order does not follow the counts while the page is looked at');
  assert.doesNotMatch(store, /fetch\(|API_URL/); assert.match(store, /if \(on && s\.opened\) count/);
  assert.match(settings, /on\('more_used'\) \? <MostRow \/> : null/);
  assert.match(server, /key: 'feat_more_used'/); assert.match(server.match(/const MVP_ON = \[[\s\S]*?\];/)[0], /'feat_more_used'/); assert.match(read('src/content.tsx'), /feat_more_used: 'on'/);
  assert.match(read('backend/adminpreview.js'), /flag: 'feat_more_used'/); assert.match(read('docs/FEATURE-SWITCHES.md'), /\| `feat_more_used` \| on/);
  for (const w of [MOST_TITLE, 'Put More back in its usual order', 'Nothing has been counted yet']) assert.ok(CHROME_TEXT[w]?.pa && CHROME_TEXT[w]?.hi, w);
});

console.log(`${n} tests of what is opened most passed`);
