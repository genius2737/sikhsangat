// Listen > Kirtan is the Kirtan library (feature/listen-kirtan-library): the app's Listen tab and More > Kirtan library
// show the same view (src/kirtanlibrary/KirtanLibraryView.tsx) from the same data (GET /api/kirtan-library); the
// dashboard has one Kirtan library item, the page with every recorded track, the Portals in their own section and
// filter; Katha and Videos are on by default with an entry point in Listen and in More, and in the dashboard sidebar.
// Static checks of the source, no server. Run: npm run test:listen-kirtan-library (also part of npm test --prefix backend).
const assert = require('assert');
const fs = require('fs'); const path = require('path');
const read = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
const listen = read('app/(tabs)/listen.tsx');
const more = read('app/kirtan-library.tsx');
const view = read('src/kirtanlibrary/KirtanLibraryView.tsx');
const content = read('src/content.tsx');
const server = read('backend/server.js');
const admin = read('backend/admin.html');
const moreTab = read('app/(tabs)/more.tsx');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('Listen > Kirtan shows the Kirtan library view (tracks, search, Karaoke, Play), not only the portal links', () => {
  // The one view of src/kirtanlibrary, loaded with its part on the website (src/page/areas/listening.ts, docs/WEB-START.md).
  assert.match(listen, /const KirtanLibraryView = lazyPiece\(\(\) => listening\(\(m\) => m\.KirtanLibraryView\)\);/);
  assert.match(read('src/page/areas/listening.ts'), /export \{ KirtanLibraryView \} from '@\/kirtanlibrary\/KirtanLibraryView';/);
  assert.match(listen, /tab === 'kirtan' && libraryHere \? \(\s*<KirtanLibraryView embedded playerRagi=\{playerRagi\} \/>/);
  assert.match(listen, /libraryHere = on\('kirtan_library'\)/);
  assert.match(listen, /links\.length && !\(tab === 'kirtan' && libraryHere\)/, 'the old portal links are not shown twice');
});

test('More > Kirtan library uses the same view and data', () => {
  assert.match(more, /<KirtanLibraryView langState=\{langState\} \/>/);
  assert.match(view, /useKirtanLibrary\(/);
  assert.ok(!/useKirtanLibrary\(/.test(more), 'no second copy of the fetch');
});

test('the view: tracks first in Listen with Play, Portals as their own short section, Karaoke filter and search', () => {
  assert.match(view, /e\.from === 'library'\)\.slice\(0, 10\)/, 'the first ten recorded tracks straight away');
  // Portals once, below the recordings, in Listen and on the Kirtan library's own page alike (ease-of-use pass, 27 Dec 2026).
  assert.equal(view.split('{portalSection}').length, 2, 'Portals once');
  assert.ok(view.indexOf('{portalSection}') > view.indexOf('<ListGroup>{first.map(entry)}</ListGroup>'), 'Portals below the first recordings');
  assert.match(view, /L\.karaokeOnly/); assert.match(view, /<TextBox /); assert.match(view, /L\.play/);
  assert.ok(!/TextInput/.test(view), 'TextBox, never TextInput');
});

test('Kirtan library, Katha, Videos and Sikh History are on by default in the server and the app', () => {
  const mvp = server.match(/const MVP_ON = \[([^\]]*)\]/)[1];
  for (const f of ['feat_kirtan_library', 'feat_katha', 'feat_videos', 'feat_history']) {
    assert.ok(mvp.includes(`'${f}'`), `${f} in MVP_ON`);
    assert.match(content, new RegExp(`${f}: 'on'`), `${f} on in DEFAULT_CONFIG`);
    assert.ok(!new RegExp(`${f}: 'off'`).test(content), `${f} not also off`);
  }
  for (const f of ['feat_speeches', 'feat_dhadi']) assert.ok(!mvp.includes(`'${f}'`), `${f} stays off`);
  assert.ok(mvp.includes("'feat_listen'"), 'the Listen tab is on since 20 Dec (owner: Merge and switch on)');
});

test('Katha and Videos have an entry point in the app (Listen and More) and a list in the dashboard', () => {
  assert.match(listen, /href=\{'\/katha' as never\}/); assert.match(listen, /href=\{'\/videos' as never\}/);
  assert.match(moreTab, /href="\/katha"/); assert.match(moreTab, /href="\/videos"/);
  assert.match(server, /officialLinks\.NAMES\.map/, 'every official links list, Katha and Videos included, is a dashboard list');
});

test('the dashboard: one Kirtan library item with every track, Portals in their own section and filter', () => {
  assert.match(admin, /<span class="lbl">Kirtan library<\/span><span class="count" id="klNavCount">/);
  assert.match(admin, /\$\('#navList \[data-k="kirtan"\]'\); if \(kItem\) kItem\.replaceWith\(\$\('#navKirtanLib'\)\)/, 'the list item becomes the library page');
  assert.match(admin, /<h1>Kirtan library<\/h1>/);
  assert.match(admin, /Portals only \(\$\{n\(D\.from\.list\)\}\)/); assert.match(admin, /Recorded tracks only/);
  assert.match(admin, /id="klEditPortals"/); assert.match(admin, /id="goKirtanLib"/);
  // The first screen shows recorded tracks: the Portals section is drawn after the track table and its paging.
  const page = admin.slice(admin.indexOf('function renderKirtanLib'), admin.indexOf('<h2>Counts</h2>'));
  assert.ok(page.indexOf('Recorded kirtan tracks, grouped by raga') < page.lastIndexOf('${portalBlock}'), 'Portals come after the tracks');
  assert.match(page, /id="klToPortals"/, 'a button jumps down to the Portals');
  assert.match(admin, /stats\.kirtanLibrary/); assert.match(server, /kirtanLibrary: \(\(\) =>/);
});

console.log(`\n${n} listen kirtan library tests passed`);
