// The More tab in sections (14 Dec review: "More has 40 buttons with no grouping"; round 3, 21 Dec 2026).
// Every tile sits in exactly one section, none is lost, each keeps its own switch, and a section whose tiles are all
// switched off is hidden. Run: npm run test:more (also part of cd backend && npm test).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JOINED, MORE_ROUTES, MORE_SECTIONS, sectionOf, shownSections } from './sections.ts';
import { CHROME_TEXT } from '../chrome/strings.ts';
import { S as AFF } from '../affirmations/strings.ts';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const more = read('../../app/(tabs)/more.tsx');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

// Every place More opened before the sections were made (37 tiles; the Gutkas tile falls back to Kirtan Pothi).
const EVERY = ['/sggs', '/granths', '/hukamnama', '/daily-hukamnama', '/daily-quote', '/status-cards', '/gutkas', '/vyakhya',
  '/kirtan-library', '/kirtan-karaoke', '/paath', '/library', '/radio', '/amritvela', '/sikhnet-play', '/katha', '/videos', '/speeches', '/dhadi',
  '/sakhis', '/gurus', '/history', '/calendar', '/gurdwaras', '/news', '/learn', '/harmonium', '/names', '/familytree', '/affirmations', '/ask',
  '/seva', '/favorites', '/settings', '/credits', '/voice', '/account', '/feedback',
  '/kirat', '/professionals', '/rakhya', '/meditative',
  '/library/artists']; // Nitnem and Paths, the Library's folder of paths (29 Dec 2026); Kirat (feat_kirat) and Professionals (feat_professionals), added with their sections; Rakhiya de Shabad (feat_rakhya)
const TITLES = ['Gurbani and reading', 'Listen', 'Katha and videos', 'Learn', 'History and Gurdwaras', 'Calendar and news', 'Sangat', 'Your things', 'Settings and help'];

// The tiles as written in the screen: "'/route': <switch> ? <ArchTile ... href=...> : null," one per line.
const tileLines = [...more.matchAll(/^\s*'(\/[a-z/-]+)': (.*)$/gm)].map((m) => ({ route: m[1], code: m[2] }));

test('nine sections, in order, each with a Punjabi and Hindi draft', () => {
  assert.deepEqual(MORE_SECTIONS.map((s) => s.title), TITLES);
  for (const s of TITLES) assert.ok(CHROME_TEXT[s] && CHROME_TEXT[s].pa && CHROME_TEXT[s].hi, `no draft for ${s}`);
  assert.equal(new Set(MORE_SECTIONS.map((s) => s.id)).size, MORE_SECTIONS.length, 'section ids are unique');
});

test('every tile lands in exactly one section, and none is lost', () => {
  for (const r of EVERY) assert.equal(MORE_SECTIONS.filter((s) => s.routes.includes(r)).length, 1, `${r}`);
  assert.deepEqual([...MORE_ROUTES].sort(), [...EVERY].sort(), 'a tile was added or lost');
  assert.equal(new Set(MORE_ROUTES).size, MORE_ROUTES.length, 'no tile twice');
  for (const r of EVERY) assert.ok(sectionOf(r), r);
  assert.equal(sectionOf('/nowhere'), null);
  for (const s of MORE_SECTIONS) assert.ok(s.routes.length >= 2 && shownSections(() => true).find((x) => x.id === s.id).routes.length <= 8, `${s.title} has ${s.routes.length} tiles: a section stays short`);
});

test('the screen draws one tile for each place in the sections, and every tile opens the place it is listed under', () => {
  assert.deepEqual(tileLines.map((t) => t.route).sort(), [...EVERY].sort());
  for (const t of tileLines) {
    const hrefs = [...t.code.matchAll(/href=(?:"([^"]+)"|\{'([^']+)' as never\}|\{\{ pathname: '([^']+)')/g)].map((m) => m[1] || m[2] || m[3]);
    if (t.route === '/gutkas') assert.deepEqual(hrefs, ['/gutkas', '/pothi'], 'Gutkas and Pothi Sahib, or Kirtan Pothi in its place');
    else assert.deepEqual(hrefs, [t.route], t.route);
  }
  assert.match(more, /const tiles: Record<MoreRoute, React\.ReactNode> = \{/, 'typed by the sections, so a tile cannot go missing');
  assert.match(more, /shownSections\(\(r\) => !!tiles\[r\], top\)\.map\(\(s\) => \(\s*<TileGroup key=\{s\.id\} title=\{ct\(s\.title\)\}>/);
  const screen = more.slice(more.indexOf('<Screen'), more.indexOf('</Screen>'));
  assert.doesNotMatch(screen, /<ArchTile/, 'no tile drawn outside the sections');
});

test('each tile keeps its own switch (Saved and Settings are always there)', () => {
  for (const t of tileLines) {
    if (t.route === '/favorites' || t.route === '/settings') { assert.match(t.code, /^<ArchTile/); continue; }
    assert.match(t.code, /^(?:on\('[a-z_]+'\)|learnOn\(on\))[^?]*\? <ArchTile/, `${t.route} has no switch`);
  }
});

test('shownSections: only tiles that are on, and a section with none is hidden', () => {
  assert.equal(shownSections(() => true).length, MORE_SECTIONS.length);
  const few = new Set(['/favorites', '/settings', '/sggs']);
  const shown = shownSections((r) => few.has(r));
  assert.deepEqual(shown.map((s) => s.id), ['gurbani', 'yours', 'about'], 'empty sections are not shown');
  assert.deepEqual(shown.map((s) => s.routes), [['/sggs'], ['/favorites'], ['/settings']], 'order kept within a section');
  assert.deepEqual(shownSections(() => false), []);
  assert.match(read('../page/parts.tsx'), /export function TileGroup[^\n]*\n\s*if \(!React\.Children\.toArray\(children\)\.length\) return null;/, 'TileGroup draws nothing for an empty section too');
});

test('near copies are one tile; with the tile that took it in off, a joined one is back (owner, 26 Dec 2026)', () => {
  assert.deepEqual(JOINED, { '/daily-hukamnama': '/hukamnama', '/daily-quote': '/hukamnama', '/vyakhya': '/katha', '/gurus': '/history', '/sggs': '/granths', '/sakhis': '/history', '/sikhnet-play': '/kirtan-library', '/library': '/kirtan-library' });
  const all = shownSections(() => true).flatMap((s) => s.routes);
  assert.equal(all.length, MORE_ROUTES.length - 8);
  for (const [gone, into] of Object.entries(JOINED)) {
    assert.ok(all.includes(into) && !all.includes(gone), gone);
    assert.equal(sectionOf(gone), sectionOf(into), `${gone} was beside ${into}`);
    assert.ok(shownSections((r) => r !== into).flatMap((s) => s.routes).includes(gone), `${gone} has its own tile while ${into} is off`);
    assert.ok(!shownSections((r) => r !== gone).flatMap((s) => s.routes).includes(gone), 'switched off stays off');
  }
  // Where each is found: a page of its own beside, or inside, the one its tile opens.
  assert.match(read('../../app/daily-hukamnama.tsx'), /pathname: '\/hukamnama'/);
  assert.match(read('../../app/katha.tsx'), /on\('vyakhya'\) \? \([\s\S]*href="\/vyakhya"/);
  assert.match(read('../../app/history.tsx'), /on\('gurus'\) && gurus\.length \?[^\n]*router\.push\('\/gurus'\)/);
  assert.match(read('../../app/history.tsx'), /on\('sakhis'\) \?[^\n]*router\.push\('\/sakhis'\)/);
  assert.match(read('../../app/granths/index.tsx'), /router\.push\('\/sggs'\)/);
  assert.match(read('../kirtanlibrary/KirtanLibraryView.tsx'), /href=\{'\/sikhnet-play' as never\}/);
  assert.match(read('../kirtanlibrary/KirtanLibraryView.tsx'), /on\('library'\) \?[^\n]*href="\/library"/);
  assert.match(read('../../app/hukamnama.tsx'), /on\('daily_quote'\)[\s\S]*router\.push\('\/daily-quote'\)/); assert.ok(CHROME_TEXT['One line of this Hukamnama as a picture, to save or send']?.pa);
  for (const w of ['Gurbani explained, by speaker or by bani', 'Read and listen, from Sri Harmandir Sahib']) assert.ok(more.includes(`'${w}'`) && CHROME_TEXT[w]?.pa && CHROME_TEXT[w]?.hi, w);
});

test('the sections hold what their names say', () => {
  const expect = {
    gurbani: ['/paath', '/library/artists', '/rakhya', '/sggs', '/hukamnama', '/daily-hukamnama', '/gutkas'],
    listen: ['/meditative', '/kirtan-library', '/kirtan-karaoke', '/radio', '/amritvela', '/library'],
    katha: ['/katha', '/vyakhya', '/dhadi', '/videos'],
    learn: ['/learn', '/harmonium'],
    history: ['/history', '/sakhis', '/gurus', '/gurdwaras'],
    news: ['/calendar', '/news'],
    sangat: ['/kirat', '/professionals', '/names'],
    yours: ['/favorites', '/account', '/affirmations'],
    about: ['/settings', '/feedback', '/credits'],
  };
  for (const [s, routes] of Object.entries(expect)) for (const r of routes) assert.equal(sectionOf(r), s, `${r} belongs in ${s}`);
  assert.notEqual(sectionOf('/gurdwaras'), sectionOf('/news'), 'Gurdwaras and News are kept apart (owner, 29 Dec 2026)');
});

test('paath audio stands once, with the Granths (owner, 29 Dec 2026)', () => {
  const all = shownSections(() => true), at = (r) => all.filter((s) => s.routes.includes(r)).map((s) => s.id);
  assert.deepEqual(at('/paath'), ['gurbani']); assert.deepEqual(at('/library/artists'), ['gurbani']); assert.deepEqual(at('/library'), []);
  assert.match(more, /href=\{\{ pathname: '\/library\/artists', params: \{ heading: NITNEM_PATHS \} \}\}/);
  assert.match(read('../library/logic.ts'), /NITNEM_PATHS = 'Nitnem and Paths'/);
  assert.match(read('../../app/library/index.tsx'), /h\.name !== NITNEM_PATHS/, 'the Library does not list it again');
  for (const f of ['../../app/(tabs)/listen.tsx', '../../app/library/index.tsx']) assert.doesNotMatch(read(f), /['"]\/paath['"]/, f);
  assert.doesNotMatch(read('../../app/paath/index.tsx'), /library\/artists/);
  for (const w of ['Recordings by reciter', 'Katha, dhadi, Sikh songs', 'Nitnem and Paths']) assert.ok(CHROME_TEXT[w]?.pa && CHROME_TEXT[w]?.hi, w);
});

test('Positive affirmations: the tile uses the name the affirmations screens use, not "Subliminal Affirmation"', () => {
  assert.equal(AFF.title, 'Positive affirmations');
  assert.match(more, new RegExp(`label=\\{ct\\('${AFF.title}'\\)\\}[^\\n]*href="/affirmations"`));
  assert.ok(CHROME_TEXT[AFF.title], 'the tile name has its drafts');
  assert.doesNotMatch(more, /Subliminal/);
  assert.doesNotMatch(JSON.stringify(JSON.parse(read('../../app.json'))), /Subliminal/, 'the microphone reason on the phone uses the same name');
  assert.doesNotMatch(read('../../tv/app/index.html'), /Subliminal/, 'the TV calls it by the same name, on its own screen and where it points to the phone');
});

console.log(`${n} More section tests passed`);
