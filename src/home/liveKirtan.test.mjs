// Tests for the gapsA Home additions (src/home/liveKirtan.ts): the Live kirtan rows (feat_home_live_kirtan) and the
// Dasam Granth tile (feat_home_dasam), each off by default.
// Run: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/home/liveKirtan.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DASAM_TILE, LIVE_KIRTAN_TITLE, dasamTileOn, liveKirtanLinks } from './liveKirtan.ts';
import { listedSections } from '../display/home.ts';
import { CHROME_TEXT, PENDING_NATIVE } from '../chrome/strings.ts';
import { isSourceId } from '../sources/logic.ts';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const onOf = (list) => (f) => list.includes(f);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('Live kirtan: nothing while its switch is off, whatever Radio and Amritvela say', () => {
  assert.deepEqual(liveKirtanLinks(onOf(['radio', 'amritvela'])), []);
});
test('Live kirtan: one row per screen that is on, Radio first', () => {
  assert.deepEqual(liveKirtanLinks(onOf(['home_live_kirtan', 'radio', 'amritvela'])).map((l) => l.href), ['/radio', '/amritvela']);
  assert.deepEqual(liveKirtanLinks(onOf(['home_live_kirtan', 'radio'])).map((l) => l.key), ['radio']);
  assert.deepEqual(liveKirtanLinks(onOf(['home_live_kirtan', 'amritvela'])).map((l) => l.key), ['amritvela']);
  assert.deepEqual(liveKirtanLinks(onOf(['home_live_kirtan'])), [], 'both screens off: no row');
});
test('Live kirtan: the rows open screens that exist, and their words have Punjabi and Hindi or wait for a reader', () => {
  for (const l of liveKirtanLinks(onOf(['home_live_kirtan', 'radio', 'amritvela']))) {
    assert.ok(read(`../../app${l.href}.tsx`).length > 0, l.href);
    for (const w of [l.label, l.detail]) assert.ok(CHROME_TEXT[w], `no Punjabi/Hindi for ${w}`);
  }
  assert.ok(CHROME_TEXT[LIVE_KIRTAN_TITLE] && !PENDING_NATIVE.includes(LIVE_KIRTAN_TITLE), 'shown in Punjabi and Hindi, as a draft');
});
test('Live kirtan: Home lists the listening section for it even with Listen and Calendar off', () => {
  const o = { polish: true, hasApi: true };
  assert.ok(!listedSections(['listening'], onOf(['radio']), o).includes('listening'));
  assert.ok(listedSections(['listening'], onOf(['home_live_kirtan', 'radio']), o).includes('listening'));
  assert.ok(!listedSections(['listening'], onOf(['home_live_kirtan']), o).includes('listening'), 'no Radio and no Amritvela: still hidden');
});
test('Dasam Granth tile: needs its own switch and Granths and Banis', () => {
  assert.equal(dasamTileOn(onOf([])), false);
  assert.equal(dasamTileOn(onOf(['sources'])), false);
  assert.equal(dasamTileOn(onOf(['home_dasam'])), false);
  assert.equal(dasamTileOn(onOf(['home_dasam', 'sources'])), true);
});
test('Dasam Granth tile: opens the Dasam Bani source screen (src D), which that screen accepts', () => {
  assert.equal(DASAM_TILE.pathname, '/granths/source');
  assert.equal(DASAM_TILE.params.src, 'D');
  assert.ok(isSourceId(DASAM_TILE.params.src));
  assert.match(read('../../app/granths/source.tsx'), /src === 'D' \? <Dasam \/>/);
  assert.ok(CHROME_TEXT[DASAM_TILE.label] && !PENDING_NATIVE.includes(DASAM_TILE.label), 'shown in Punjabi and Hindi, as a draft');
});
test('Home uses both, and the switches are off by default in the app and on the server', () => {
  const home = read('../../app/(tabs)/index.tsx');
  assert.match(home, /liveKirtanLinks\(on\)\.map/);
  assert.match(home, /dasamTileOn\(on\) \? <ArchTile/);
  const content = read('../content.tsx');
  const server = read('../../backend/server.js');
  const mvp = server.match(/const MVP_ON = \[([^\]]*)\]/s)[1];
  for (const f of ['feat_home_live_kirtan', 'feat_home_dasam']) {
    assert.match(content, new RegExp(`${f}: 'off'`));
    assert.match(server, new RegExp(`key: '${f}'`));
    assert.ok(!mvp.includes(`'${f}'`), `${f} is not on by default`);
    assert.match(read('../../backend/adminpreview.js'), new RegExp(`flag: '${f}'`));
  }
});
console.log(`home live kirtan and Dasam tile: ${n} tests ok`);
