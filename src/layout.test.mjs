// Tests for src/layout.ts: phones are unchanged; a website window below 1024 px keeps pages in a centred column with the
// bottom bar lined up with it; from 1024 px (a website, or a tablet held sideways) a side menu and wider columns.
// Run: npm run test:layout (also part of `cd backend && npm test`).
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import {
  GRID_WIDE, listColumns, sheetCentred, PAGE_MAX_WIDTH, READING_USUAL, READING_WIDE, SECTIONS_PANE_WIDTH, SIDE_NAV_ENTRIES, SIDE_NAV_WIDTH, WIDE_MIN_WIDTH,
  DESKTOP_MIN_WIDTH, DESKTOP_READING, DESKTOP_TEXT_MAX, desktopLayout,
  activeEntry, barInset, columns, contentWidth, isTablet, menuShown, miniPlayerBottom, normalOrientation, tabBarHeight, pageFrame, paneBeside, sideNav, sideNavEntries,
} from './layout.ts';
import { READING_WIDTHS } from './display/logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

test('on the web the page is a centred column no wider than PAGE_MAX_WIDTH', () => {
  const f = pageFrame('web');
  assert.equal(f.maxWidth, PAGE_MAX_WIDTH);
  assert.equal(f.alignSelf, 'center');
  assert.equal(f.width, '100%');
  assert.ok(PAGE_MAX_WIDTH >= 720 && PAGE_MAX_WIDTH <= 1100, 'wide enough for the tablet layout, narrow enough to read');
});

test('on a phone (Android, iPhone) nothing changes', () => {
  for (const os of ['android', 'ios']) assert.deepEqual(pageFrame(os), { flex: 1 });
  for (const [w, h] of [[390, 844], [844, 390], [430, 932], [932, 430]]) {
    assert.equal(sideNav({ flagOn: true, os: 'ios', width: w, height: h }), false, `phone ${w}x${h}`);
    assert.equal(sideNav({ flagOn: true, os: 'android', width: w, height: h }), false, `phone ${w}x${h}`);
    assert.equal(normalOrientation(w, h), 'portrait', 'a phone stays upright');
    assert.deepEqual(columns({ chosen: 640, content: w, side: false }), { reading: 640, grid: 640 });
  }
  assert.equal(barInset(390, 640), 0, 'a phone bar spans the screen');
});

test('the side menu: from 1024 px on a website, or a tablet held sideways, only with the switch on', () => {
  assert.equal(WIDE_MIN_WIDTH, 1024);
  assert.equal(sideNav({ flagOn: true, os: 'web', width: 1280, height: 800 }), true);
  assert.equal(sideNav({ flagOn: true, os: 'web', width: 1024, height: 700 }), true);
  assert.equal(sideNav({ flagOn: true, os: 'web', width: 1023, height: 700 }), false);
  assert.equal(sideNav({ flagOn: false, os: 'web', width: 1920, height: 1080 }), false, 'switch off: the bottom bar as before');
  assert.equal(sideNav({ flagOn: true, os: 'web', width: 1920, height: 1080, layout: 'phone' }), false, 'Display > Phone layout keeps the bottom bar');
  assert.equal(sideNav({ flagOn: true, os: 'ios', width: 1194, height: 834 }), true, 'iPad Pro 11 held sideways');
  assert.equal(sideNav({ flagOn: true, os: 'android', width: 1280, height: 800 }), true, 'Android tablet held sideways');
  assert.equal(sideNav({ flagOn: true, os: 'ios', width: 834, height: 1194 }), false, 'the same iPad upright: bottom bar');
  assert.equal(isTablet(834, 1194), true);
  assert.equal(isTablet(932, 430), false, 'the largest phone held sideways is still a phone');
  assert.equal(normalOrientation(834, 1194), 'any', 'a tablet may turn');
});

test('with the side menu the frame is the whole window and the screens draw beside the menu', () => {
  assert.deepEqual(pageFrame('web', 960, true), { flex: 1, width: '100%', flexDirection: 'row' });
  assert.equal(contentWidth({ os: 'web', width: 1280, page: 960, side: true }), 1280 - SIDE_NAV_WIDTH);
  assert.equal(contentWidth({ os: 'web', width: 1280, page: 960, side: false }), 960, 'no menu: the centred page');
  assert.equal(contentWidth({ os: 'web', width: 800, page: 960, side: false }), 800);
  assert.equal(contentWidth({ os: 'android', width: 400, page: 960, side: false }), 400);
});

test('columns: a comfortable reading width and a wider one for screens of tiles, never past the edges', () => {
  // 1280 px desktop (the review): 1032 px beside the menu.
  const at1280 = columns({ chosen: 640, content: 1280 - SIDE_NAV_WIDTH, side: true });
  assert.equal(at1280.reading, READING_WIDE);
  assert.ok(at1280.reading >= 760 && at1280.reading <= 860, 'a reading column of about 760 to 860 px');
  assert.ok(at1280.grid > at1280.reading && at1280.grid <= 1280 - SIDE_NAV_WIDTH - 48, 'tiles wider, inside the edges');
  assert.ok(at1280.grid / 3 >= 300, 'three tiles of 300 px or more');
  // 1920 px: the reading column stays a reading width, the tile column stops at GRID_WIDE.
  assert.deepEqual(columns({ chosen: 640, content: 1920 - SIDE_NAV_WIDTH, side: true }), { reading: READING_WIDE, grid: GRID_WIDE });
  // 1024 px: both squeeze into the room left, 24 px from each edge.
  const at1024 = columns({ chosen: 640, content: 1024 - SIDE_NAV_WIDTH, side: true });
  assert.equal(at1024.reading, 1024 - SIDE_NAV_WIDTH - 48);
  assert.equal(at1024.grid, at1024.reading);
  // A wider chosen reading width (Settings > Display) is kept.
  assert.equal(columns({ chosen: 960, content: 1672, side: true }).reading, 960);
  assert.deepEqual(columns({ chosen: 720, content: 960, side: false }), { reading: 720, grid: 720 }, 'no menu: as chosen');
  // Each choice in Settings > Display does something on a computer: "Narrow" was the same as "Normal". Tiles stay wide.
  assert.equal(READING_WIDTHS.normal, READING_USUAL);
  for (const desktop of [true, false]) {
    const w = Object.values(READING_WIDTHS).map((chosen) => columns({ chosen, content: 1440 - SIDE_NAV_WIDTH, side: true, desktop }));
    assert.equal(w[0].reading, READING_WIDTHS.narrow);
    assert.ok(w[0].reading < w[1].reading && w[1].reading <= w[2].reading && w[2].reading < w[3].reading, w.map((x) => x.reading).join());
    assert.equal(w[0].grid, w[1].grid);
  }
});

test('rows of a list: one across on a phone and in the reading column, two on a laptop, three on a big screen', () => {
  assert.equal(listColumns(350), 1);
  assert.equal(listColumns(READING_WIDE), 1, 'the reading column keeps one');
  assert.equal(listColumns(1280 - SIDE_NAV_WIDTH - 48), 2);
  assert.equal(listColumns(GRID_WIDE - 40), 3, 'the tile column of a 1920 px window, inside its padding');
  assert.equal(listColumns(1280 - SIDE_NAV_WIDTH - 48, 1.5), 1, 'large words need the whole line');
  // The rows of a card and loose rows both ask it, with the width they really have.
  const ui = read('./ui.tsx');
  assert.match(ui, /export function ListGroup\([\s\S]{0,260}useListColumns\(items\.length\)/);
  assert.match(ui, /export function Cols\([\s\S]{0,260}useListColumns\(items\.length\)/);
});

test('a dialog stands in the middle of a tablet or computer window, never stuck to the bottom edge', () => {
  assert.equal(sheetCentred(390), false);
  assert.ok(sheetCentred(820) && sheetCentred(1280));
  for (const f of ['./favourites/FavSheet.tsx', './favourites/FavFolders.tsx', './kirat/Picker.tsx', './onboarding/store.tsx', './affirmations/components.tsx']) {
    assert.match(read(f), /\.\.\.sheet\.place/, f);
    assert.match(read(f), /\.\.\.sheet\.corners/, f);
  }
});

test('the bottom bar lines up with the column below 1024 px (never wider than the content)', () => {
  // A 1000 px website window: the 960 frame, the 640 column: the bar's buttons sit 160 px in on each side.
  const frame = contentWidth({ os: 'web', width: 1000, page: PAGE_MAX_WIDTH, side: false });
  const inset = barInset(frame, 640);
  assert.equal(inset, 160);
  assert.equal(frame - 2 * inset, 640, 'the bar is exactly as wide as the column');
  assert.equal(barInset(700, 640), 30);
  assert.equal(barInset(600, 640), 0, 'narrower than the column: no inset');
  const tabs = read('../app/(tabs)/_layout.tsx');
  assert.match(tabs, /paddingLeft: inset, paddingRight: inset/, 'the bar uses the inset');
  assert.match(tabs, /side\s*\?\s*\{ display: 'none' \}/, 'with the side menu the bottom bar is hidden');
});

test('the side menu holds the bottom bar\'s places with the same icons, each only while its switch is on, More last', () => {
  const tabs = read('../app/(tabs)/_layout.tsx');
  const fromTabs = [...tabs.matchAll(/name="(\w+)"[\s\S]*?title: ct\('(\w+)'\)[\s\S]*?icon\('([\w-]+)'\)/g)].map((m) => ({ name: m[1], label: m[2], icon: m[3] }));
  assert.equal(fromTabs.length, 5);
  assert.deepEqual(SIDE_NAV_ENTRIES.map((e) => [e.href, e.label, e.icon]), fromTabs.map((x) => [x.name === 'index' ? '/' : `/${x.name}`, x.label, x.icon]));
  const screens = tabs.split('<Tabs.Screen').slice(1);
  for (const e of SIDE_NAV_ENTRIES.filter((x) => x.flag)) {
    const own = screens.find((x) => x.includes(`name="${e.href.slice(1)}"`));
    assert.ok(own && own.includes(`href: on('${e.flag}')`), `${e.label} hides with feat_${e.flag} in both`);
  }
  const all = sideNavEntries(SIDE_NAV_ENTRIES, () => true).map((e) => e.label);
  assert.deepEqual(all, ['Home', 'Nitnem', 'Listen', 'Simran', 'More']);
  assert.deepEqual(sideNavEntries(SIDE_NAV_ENTRIES, (f) => f !== 'listen').map((e) => e.label), ['Home', 'Nitnem', 'Simran', 'More']);
  assert.deepEqual(sideNavEntries(SIDE_NAV_ENTRIES, () => false).map((e) => e.label), ['Home', 'More'], 'Home and More are always there');
  const nav = read('./chrome/SideNav.tsx');
  assert.match(nav, /sideNavEntries\(SIDE_NAV_ENTRIES, on\)/);
  assert.match(nav, /role="navigation"/);
});

test('the lit menu entry follows the screen; Home only on the home screen', () => {
  const hrefs = SIDE_NAV_ENTRIES.map((e) => e.href);
  assert.equal(activeEntry('/', hrefs), '/');
  assert.equal(activeEntry('/nitnem', hrefs), '/nitnem');
  assert.equal(activeEntry('/nitnem/', hrefs), '/nitnem');
  assert.equal(activeEntry('/more', hrefs), '/more');
  for (const p of ['/bani/2', '/paath', '/paath/4', '/gutkas']) assert.equal(activeEntry(p, hrefs), '/nitnem', 'the pages of Nitnem light Nitnem');
  assert.equal(activeEntry('/hukamnama', hrefs), null, 'a screen opened from elsewhere lights nothing');
  assert.equal(activeEntry('/learn/letters', ['/learn', '/']), '/learn');
  assert.equal(activeEntry('/listening', ['/listen']), null, 'a longer word is not under the entry');
});

test('the menu is not drawn over the welcome tour', () => {
  assert.equal(menuShown('/onboarding'), false);
  assert.equal(menuShown('/welcome'), false);
  assert.equal(menuShown('/hukamnama'), true);
  assert.equal(menuShown('/'), true);
  // The harmonium's playing screens size the key row to the window: no menu there, so no key runs under it.
  for (const p of ['/harmonium/play', '/harmonium/instrument', '/harmonium/step', '/harmonium/missed', '/harmonium/tutor-play', '/harmonium/game-play']) assert.equal(menuShown(p), false, p);
  assert.equal(menuShown('/harmonium'), true, 'the Harmonium home and its lists keep the menu');
  assert.equal(menuShown('/harmonium/shabads'), true);
});

test('the Sections pane stands beside the text only with room for the pane and a full reading column', () => {
  assert.equal(paneBeside(PAGE_MAX_WIDTH), false, 'the 960 px website frame: a sheet, not a third of the screen');
  assert.equal(paneBeside(1280 - SIDE_NAV_WIDTH), true, '1280 px with the side menu: beside');
  assert.equal(paneBeside(1024 - SIDE_NAV_WIDTH), false, '1024 px with the side menu: a sheet');
  assert.equal(paneBeside(390), false, 'a phone: a sheet');
  assert.ok(1280 - SIDE_NAV_WIDTH - SECTIONS_PANE_WIDTH >= 640, 'the text keeps 640 px or more beside the pane');
  const reader = read('./Reader.tsx');
  assert.match(reader, /const wide = paneBeside\(/, 'the reader asks the layout module');
  assert.doesNotMatch(reader, /winW >= 1280/, 'no fixed window width');
  assert.match(reader, /on\('path_side_pane'\) && !noSections/);
  assert.match(read('../app/hukamnama.tsx'), /<Reader noSections /, 'the Hukamnama has no Sections pane');
});

test('the root layout puts the side menu, the navigator and the mini player inside the frame', () => {
  const src = read('../app/_layout.tsx');
  const at = (x) => src.indexOf(x);
  const open = at('<View style={pageFrame(Platform.OS, display.page, side)}>');
  assert.ok(open > 0, 'the frame exists');
  assert.ok(open < at('<SideNav />') && at('<SideNav />') < at('<Stack'), 'the menu stands left of the screens');
  assert.match(src, /side && menuShown\(path\) \? <SideNav \/> : null/);
  assert.ok(at('<Stack') < at('</Stack>') && at('</Stack>') < at('<MiniPlayer />') && at('<MiniPlayer />') < src.indexOf('</View>', open));
  assert.doesNotMatch(src, /\(tabs\)\/more/, 'the root layout does not reach into the More screen');
});

test('the mini player sits at the bottom edge when the side menu hides the tab bar', () => {
  const gap = 8;
  assert.equal(miniPlayerBottom({ inTabs: true, side: false, bottomInset: 34, gap }), tabBarHeight(34) + gap, 'phone: above the tab bar');
  assert.equal(miniPlayerBottom({ inTabs: true, side: true, bottomInset: 0, gap }), gap, 'side menu: no tab bar to clear');
  assert.equal(miniPlayerBottom({ inTabs: false, side: false, bottomInset: 20, gap }), 20 + gap);
  assert.equal(tabBarHeight(0), 84);
  assert.match(read('./listen/placement.ts'), /miniPlayerBottom\(\{ inTabs, side, /);
  assert.match(read('./listen/placement.ts'), /useDisplay\(\)\.side/);
  const tabs = read('../app/(tabs)/_layout.tsx');
  assert.match(tabs, /height: tabBarHeight\(insets\.bottom\)/, 'one height for the bar and for the player above it');
  assert.match(tabs, /tabBarStyle: side\s*\? \{ display: 'none' \}/);
});

test('one source for the wide-screen rules: the old desktopMenu module is gone and the switch is on by default', () => {
  const display = read('./display/DisplayProvider.tsx');
  assert.match(display, /sideNav\(\{ flagOn: menuOn/);
  assert.doesNotMatch(display, /desktopMenu/);
  assert.match(read('./content.tsx'), /feat_desktop_menu: 'on'/);
  assert.match(read('../backend/server.js'), /const MVP_ON = \[[\s\S]*'feat_desktop_menu'[\s\S]*?\];/);
});

// Desktop layout (feat_desktop_layout, off by default; docs/DESKTOP-LAYOUT.md).
test('desktop layout: a website window from 900 px only, with the switch on, never with Phone layout', () => {
  assert.equal(DESKTOP_MIN_WIDTH, 900);
  assert.equal(desktopLayout({ flagOn: true, os: 'web', width: 1280 }), true, 'the review: 1280 px');
  assert.equal(desktopLayout({ flagOn: true, os: 'web', width: 900 }), true);
  assert.equal(desktopLayout({ flagOn: true, os: 'web', width: 899 }), false);
  assert.equal(desktopLayout({ flagOn: false, os: 'web', width: 1920 }), false, 'off by default: nothing changes');
  assert.equal(desktopLayout({ flagOn: true, os: 'web', width: 1920, layout: 'phone' }), false, 'Display > Phone layout');
  for (const os of ['ios', 'android']) assert.equal(desktopLayout({ flagOn: true, os, width: 1280 }), false, `${os}: not the website`);
});

test('desktop layout: the side menu from 900 px on the website, even with feat_desktop_menu off', () => {
  for (const flagOn of [true, false]) {
    assert.equal(sideNav({ flagOn, os: 'web', width: 1280, height: 800, desktopOn: true }), true, `1280, menu switch ${flagOn}`);
    assert.equal(sideNav({ flagOn, os: 'web', width: 900, height: 700, desktopOn: true }), true, `900, menu switch ${flagOn}`);
    assert.equal(sideNav({ flagOn, os: 'web', width: 960, height: 700, desktopOn: true }), true, `960, menu switch ${flagOn}`);
  }
  assert.equal(sideNav({ flagOn: true, os: 'web', width: 1920, height: 1080, layout: 'phone', desktopOn: true }), false, 'Phone layout keeps the bottom bar');
  // Switch off: exactly the old rules.
  assert.equal(sideNav({ flagOn: true, os: 'web', width: 960, height: 700, desktopOn: false }), false);
  assert.equal(sideNav({ flagOn: false, os: 'web', width: 1280, height: 800, desktopOn: false }), false);
});

test('desktop layout: below 900 px and on phones and tablets the result is the same as with the switch off', () => {
  const cases = [];
  for (const os of ['web', 'ios', 'android']) {
    for (const [width, height] of [[320, 640], [390, 844], [430, 932], [600, 900], [768, 1024], [834, 1194], [899, 700], [932, 430], [1024, 768], [1194, 834], [1280, 800]]) {
      if (os === 'web' && width >= DESKTOP_MIN_WIDTH) continue; // the website from 900 px is what the switch changes
      for (const flagOn of [true, false]) for (const layout of ['auto', 'phone', 'wide']) cases.push({ os, width, height, flagOn, layout });
    }
  }
  for (const c of cases) {
    const off = sideNav({ ...c, desktopOn: false });
    const onn = sideNav({ ...c, desktopOn: true });
    assert.equal(onn, off, `menu ${JSON.stringify(c)}`);
    const desktop = desktopLayout({ flagOn: true, os: c.os, width: c.width, layout: c.layout });
    assert.equal(desktop, false, `no desktop layout ${JSON.stringify(c)}`);
    const content = contentWidth({ os: c.os, width: c.width, page: PAGE_MAX_WIDTH, side: off });
    assert.deepEqual(columns({ chosen: 640, content, side: off, desktop }), columns({ chosen: 640, content, side: off }), `columns ${JSON.stringify(c)}`);
  }
  // An 899 px website window: the centred frame, the 640 column, the bottom bar lined up with it, as before.
  assert.equal(barInset(contentWidth({ os: 'web', width: 899, page: PAGE_MAX_WIDTH, side: false }), 640), 130);
});

test('desktop layout: text lines of about 720 px at most, tiles still three across', () => {
  assert.equal(DESKTOP_TEXT_MAX, 720);
  assert.equal(DESKTOP_READING - 48, DESKTOP_TEXT_MAX, 'the column less the reader\'s 24 px padding each side');
  assert.match(read('./Reader.tsx'), /contentContainerStyle=\{\[COLUMN, \{ paddingHorizontal: 24,/, 'the reader pads its text 24 px');
  for (const w of [1280, 1440, 1920, 2560]) {
    const { reading, grid } = columns({ chosen: 640, content: w - SIDE_NAV_WIDTH, side: true, desktop: true });
    assert.equal(reading, DESKTOP_READING, `${w} px`);
    assert.equal(reading - 48, DESKTOP_TEXT_MAX, `${w} px: reader lines 720 px (a 20 px padded screen: 728)`);
    assert.ok(reading > 640, `${w} px: wider than the phone column`);
    assert.ok(grid / 3 >= 300 && grid <= w - SIDE_NAV_WIDTH - 48, `${w} px: three tiles inside the edges`);
  }
  // 900 to 1023 px: the column fits the room beside the menu, 24 px from each edge.
  for (const w of [900, 960, 1000]) {
    const { reading } = columns({ chosen: 640, content: w - SIDE_NAV_WIDTH, side: true, desktop: true });
    assert.equal(reading, w - SIDE_NAV_WIDTH - 48, `${w} px`);
  }
  // A wider reading width chosen in Settings > Display is the person's own choice and is kept.
  assert.equal(columns({ chosen: 960, content: 1672, side: true, desktop: true }).reading, 960);
  // Without the desktop layout the side menu's column is as before.
  assert.equal(columns({ chosen: 640, content: 1032, side: true }).reading, READING_WIDE);
});

test('desktop layout at 1280 px: no bottom bar, the Hukamnama reads without a Sections pane, other readers keep a full column', () => {
  const content = contentWidth({ os: 'web', width: 1280, page: PAGE_MAX_WIDTH, side: true });
  assert.equal(content, 1280 - SIDE_NAV_WIDTH);
  assert.match(read('../app/(tabs)/_layout.tsx'), /tabBarStyle: side\s*\? \{ display: 'none' \}/, 'the bar is hidden while the menu shows');
  assert.match(read('../app/hukamnama.tsx'), /<Reader noSections /);
  // A reader with sections: the pane stands beside the text only with room for a 640 px column next to it.
  assert.equal(paneBeside(content), true);
  assert.ok(content - SECTIONS_PANE_WIDTH - 48 >= 640);
  assert.equal(paneBeside(900 - SIDE_NAV_WIDTH), false, '900 px: the pane is a sheet over the text');
});

test('desktop layout: the switch is off by default, listed in the dashboard and read by the display provider', () => {
  assert.match(read('./content.tsx'), /feat_desktop_layout: 'off'/);
  const server = read('../backend/server.js');
  assert.match(server, /key: 'feat_desktop_layout'/);
  assert.doesNotMatch(server.match(/const MVP_ON = \[[\s\S]*?\];/)[0], /feat_desktop_layout/, 'not in MVP_ON');
  assert.match(read('../backend/adminpreview.js'), /flag: 'feat_desktop_layout'/);
  const display = read('./display/DisplayProvider.tsx');
  assert.match(display, /on\('desktop_layout'\)/);
  assert.match(display, /desktopLayout\(\{ flagOn: desktopOn, os: Platform\.OS, width, layout: base\.layout \}\)/);
  assert.match(display, /sideNav\(\{ flagOn: menuOn, [^}]*desktopOn \}\)/);
  assert.match(display, /columns\(\{ chosen: base\.column, content, side, desktop \}\)/);
});

// 24 Dec 2026 (job 8): Learn Harmonium, the family tree, About Sikhism, the Gurdwara finder, the event page and others ran
// their words across the whole window: lines of up to 1,478 px (225 letters) at 1920 px, where a comfortable line is about
// 780. Every page that scrolls down now keeps its words in the reading column (or the tile column).
function tags(src, name) { // the opening tags of one component, whole, however many lines and braces they take
  const out = [];
  for (let at = src.indexOf('<' + name); at >= 0; at = src.indexOf('<' + name, at + 1)) {
    if (!/[\s>]/.test(src[at + name.length + 1]) || /[\w)]/.test(src[at - 1] || '')) continue; // useRef<ScrollView>
    let depth = 0, i = at;
    for (; i < src.length; i++) { const c = src[i]; if (c === '{') depth++; else if (c === '}') depth--; else if (c === '>' && !depth && src[i - 1] !== '=') break; }
    out.push({ tag: src.slice(at, i + 1), line: src.slice(0, at).split('\n').length });
  }
  return out;
}
const screens = () => { const out = []; const walk = (rel) => { for (const f of readdirSync(new URL(rel, import.meta.url))) { const r = `${rel}/${f}`; if (statSync(new URL(r, import.meta.url)).isDirectory()) walk(r); else if (/\.tsx$/.test(f)) out.push(r); } }; walk('../app'); walk('.'); return out; };

test('the words of every page that scrolls down stay in a column on a wide window', () => {
  // Pages that hold no line of words in the scrolling box itself, each with its reason.
  const OK = {
    './learn/pages/step.tsx': 1, // the empty page while the step loads; the step itself has the column
    './calendar/EventDetail.tsx': 1, // the navy band is as wide as the page; its words and the cards below have the column
    './harmonium/screens.tsx': 1, // the harmonium held upright: only while the window is taller than it is wide
  };
  const bare = {};
  let seen = 0;
  for (const f of screens()) {
    const src = read(f);
    for (const { tag, line } of tags(src, 'ScrollView')) {
      if (/\bhorizontal\b/.test(tag) || !/flex: 1\b/.test(tag)) continue; // a sideways row, or a part of a page
      seen++;
      if (!/[cC]olumn|COLUMN|maxWidth/.test(tag)) (bare[f] ||= []).push(line);
    }
  }
  assert.match(read('./library/components.tsx'), /function useListStyle\(\)[\s\S]{0,300}contentContainerStyle: \[gridColumn, /, 'the Library lists');
  assert.ok(seen >= 25, `found ${seen} pages: the test still sees the screens`);
  for (const [f, lines] of Object.entries(bare)) assert.equal(lines.length, OK[f] ?? 0, `${f}:${lines.join(', ')} scrolls words across the whole window: contentContainerStyle={[column, ...]}`);
});

test('no screen opts out of the reading column', () => {
  for (const f of screens()) for (const { tag, line } of tags(read(f), 'Screen')) assert.doesNotMatch(tag, /\swide\b/, `${f}:${line} <Screen wide> stretches its words and cards across a 1920 px window`);
});

test('a component that is a ListItem says so to ListGroup, so its row lines up with the rows around it', () => {
  // Without the mark ListGroup adds its 14 px to the ListItem's own 14 ("Positive affirmations" in Settings, the station
  // with sound qualities in Listen, and the answers in Search stood 14 px in).
  const inGroups = new Set(screens().flatMap((f) => [...read(f).matchAll(/<ListGroup>([\s\S]*?)<\/ListGroup>/g)].flatMap((g) => [...g[1].matchAll(/<([A-Z]\w*)/g)].map((m) => m[1]))));
  for (const f of screens()) for (const m of read(f).matchAll(/function ([A-Z]\w*)\([^\n]*\{\n(?:(?!\n\}).)*?\n  return <ListItem\b/gs)) if (inGroups.has(m[1])) assert.ok(read(f).includes(`${m[1]}.padsItself = true`), `${f}: ${m[1]}`);
  assert.match(read('../app/settings.tsx'), /AffirmRow\.padsItself = true/);
  assert.match(read('./search/ResultRow.tsx'), /ResultRow\.padsItself = true/);
  assert.match(read('../app/(tabs)/listen.tsx'), /<ListBlock key=\{station\.key\}>/);
});

console.log(`
${n} layout tests passed`);
