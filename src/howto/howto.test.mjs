// "How this works" (feat_howto). Run: npm run test:howto
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BY_PART, GUIDES } from './pages/index.ts';
import { HOWTO_PAGES } from './routes.ts';
import { cleanKept, findKey, LIST_OF, pageKey, showsRows, showStrip, slideMs, slidesFor } from './logic.ts';
import { filmsOf } from './video.ts';
import { hasGlyph } from '../art/glyphs.ts';
import * as words from '../words/all.ts';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => readFileSync(ROOT + p, 'utf8');
const GUR = /[\u0A05-\u0A39]/, DEV = /[\u0905-\u0939]/;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const all = GUIDES.flatMap((g) => slidesFor(g, { on: () => true, phone: true }).map((x) => ({ g: g.at[0], ...x })));
/** Every word of a drawing. */
const inPic = (o, out = []) => { for (const [k, v] of Object.entries(o)) { if (['k', 'icon', 'after', 'icon2', 'right', 'does', 'tone', 'typed', 'press', 'by', 'from', 'to'].includes(k)) continue; if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach((x, i) => (Array.isArray(x) ? out.push(x[1]) : x && typeof x === 'object' ? out.push(x) : typeof x === 'string' && k !== 'items' ? out.push(x) : typeof x === 'string' ? out.push(o.k === 'letters' ? null : x) : 0)); else if (v && typeof v === 'object') out.push(v); } return out.filter(Boolean); };

test('the names of the pages: from a file in app/ and from the address', () => {
  assert.deepEqual(['(tabs)', '(tabs)/index', '(tabs)/nitnem', 'learn/index', 'bani/[id]', 'radio', ''].map(pageKey), ['home', 'home', 'nitnem', 'learn', 'bani/[id]', 'radio', 'home']);
  const keys = ['settings', 'settings?page=reading', 'radio'];
  assert.equal(findKey(keys, 'settings'), 'settings'); assert.equal(findKey(keys, 'settings', { page: 'reading' }), 'settings?page=reading'); assert.equal(findKey(keys, 'settings', { page: 'x' }), 'settings'); assert.equal(findKey(keys, 'news'), null);
});
test('every guide is for a page that exists, no page has two, and the short list is new (node scripts/howto/routes.mjs)', () => {
  const at = GUIDES.flatMap((g) => g.at);
  assert.equal(new Set(at).size, at.length, 'a page with two guides');
  assert.deepEqual([...HOWTO_PAGES], at);
  for (const k of at) { const p = k.split('?')[0]; if (p === 'home' || p === 'home-easy') continue; assert.ok([`app/${p}.tsx`, `app/${p}/index.tsx`, `app/(tabs)/${p}.tsx`].some((f) => existsSync(ROOT + f)), `no page ${k}`); }
});
test('every word is in the three languages, in the right letters, and short', () => {
  for (const x of all) {
    const where = `${x.g}: ${x.title.en ?? x.title}`;
    for (const y of [x.title, x.text, ...inPic(x.pic)]) {
      if (typeof y === 'string') continue;
      assert.ok(y.en && y.pa && y.hi, `${where}: a language is missing`);
      assert.ok(!GUR.test(y.en + y.hi) && !DEV.test(y.en + y.pa), `${where}: letters of another language: ${JSON.stringify(y)}`);
      if (/[A-Za-z]{3}/.test(y.en)) assert.ok(GUR.test(y.pa) && DEV.test(y.hi), `${where}: not translated: ${y.en}`);
      assert.ok(!/[—–]/.test(y.en + y.pa + y.hi), `${where}: no dashes`);
    }
    assert.ok(x.text.en.split(/\s+/).length <= 36, `${where}: too long for a slide (${x.text.en.split(/\s+/).length} words)`);
    const title = x.title.en ?? x.title; assert.ok(title.length <= 44, `${where}: a long title`);
  }
});
// Names of stations, as they are written in the app in every language.
const NAMES = new Set(['SGPC Live Kirtan', 'All Gurbani Styles', 'Harman Radio']);
test('a word given only in English is one the app has in Punjabi and Hindi (else write it as w(…))', () => {
  const bad = new Set();
  for (const x of all) for (const y of [x.title, ...inPic(x.pic)]) if (typeof y === 'string' && /[A-Za-z]{3}/.test(y) && !NAMES.has(y) && (words.chromeText('pa', y) === y || words.chromeText('hi', y) === y)) bad.add(`${x.g}: ${y}`);
  assert.deepEqual([...bad], []);
});
test('every icon has a drawing', () => {
  for (const g of GUIDES) assert.ok(hasGlyph(g.icon), `${g.at[0]}: ${g.icon}`);
  for (const x of all) { const p = x.pic, icons = [p.icon, p.after, p.icon2, p.by, p.right === 'none' ? null : p.right, ...(p.k === 'tiles' ? p.items.map((i) => i[0]) : [])].filter(Boolean); for (const i of icons) assert.ok(hasGlyph(i), `${x.g}: no drawing for ${i}`); }
});
test('the switches a slide names are switches of the app', () => {
  const content = read('src/content.tsx');
  for (const x of all) for (const f of [...(x.on ?? []), ...(x.off ?? [])]) assert.ok(content.includes(`feat_${f}:`), `${x.g}: feat_${f}`);
});
test('a page has 2 to 16 slides, each with a name of its own; a slide goes when its switch is off', () => {
  for (const g of GUIDES) {
    const s = slidesFor(g, { on: () => true, phone: true }), t = s.map((x) => x.title.en ?? x.title);
    assert.ok(s.length >= 2 && s.length <= 16, `${g.at[0]}: ${s.length}`);
    assert.equal(new Set(t.slice(1)).size, t.length - 1, `${g.at[0]}: two slides with one name`);
    assert.ok(slidesFor(g, { on: () => false, phone: true }).length >= 1);
  }
});
test('no Gurbani in the slides: no danda and no end mark of a line in Gurmukhi', () => {
  for (const x of all) for (const y of [x.title, x.text, ...inPic(x.pic)]) { const pa = y.pa ?? y; assert.ok(!/॥|ੴ/.test(pa), `${x.g}: ${pa}`); }
  for (const f of readdirSync(ROOT + 'src/howto/pages')) assert.ok(!/॥|ੴ/.test(read('src/howto/pages/' + f)), f);
});
test('the time of a slide: enough to read it slowly, 6 to 16 seconds', () => {
  assert.equal(slideMs('Press here'), 6000); assert.equal(slideMs('a '.repeat(20)), 11400); assert.equal(slideMs('a '.repeat(90)), 16000);
});
test('the line at the top of a page goes once its slides were opened, or on every page when it was closed', () => {
  assert.equal(showStrip({ seen: [], strip: true }, 'radio'), true); assert.equal(showStrip({ seen: ['radio'], strip: true }, 'radio'), false); assert.equal(showStrip({ seen: [], strip: false }, 'radio'), false);
  for (const [w, h, line] of [[740, 360, false], [844, 390, false], [390, 844, true], [360, 400, true], [1280, 800, true]]) assert.equal(showStrip({ seen: [], strip: true }, 'harmonium/step', w, h), line, `${w}x${h}: a phone held sideways has no room for a line of its own`);
  assert.deepEqual(cleanKept({ seen: ['a', 3], strip: 'x' }), { seen: ['a'], strip: true }); assert.deepEqual(cleanKept(null), { seen: [], strip: true });
});
test('the slides are not in the first script; the switch is the same in the app and the server', () => {
  for (const f of ['src/howto/Button.tsx', 'src/howto/Host.tsx', 'src/howto/store.ts', 'app/_layout.tsx']) assert.ok(!/howto\/(pages|Show|Picture)|from '\.\/(pages(?!\/load')|Show|Picture)/.test(read(f)), f);
  for (const f of ['load.ts', 'load.web.ts']) assert.deepEqual([...read('src/howto/pages/' + f).matchAll(/^  (\w+): /gm)].map((m) => m[1]), Object.keys(BY_PART), `${f}: every file of slides has its line`);
  assert.match(read('src/content.tsx'), /feat_howto: 'on'/); assert.match(read('backend/server.js'), /key: 'feat_howto'[\s\S]*'feat_howto',/);
});
test('the film of the app: its row shows only when the links of all three languages play in the app’s own player', () => {
  const y = (id) => `https://youtu.be/${id}`, all3 = { how_video_en: y('aaaaaaaaaaa'), how_video_hi: ` ${y('bbbbbbbbbbb')} `, how_video_pa: 'https://www.youtube.com/watch?v=ccccccccccc' };
  assert.equal(filmsOf({}), null); assert.equal(filmsOf({ ...all3, how_video_hi: '' }), null); assert.equal(filmsOf({ ...all3, how_video_pa: 'https://example.com/film' }), null); assert.equal(filmsOf({ ...all3, how_video_en: 'javascript:alert(1)' }), null);
  assert.deepEqual(filmsOf(all3), { en: all3.how_video_en, hi: y('bbbbbbbbbbb'), pa: all3.how_video_pa });
  for (const l of ['en', 'hi', 'pa']) { assert.match(read('src/content.tsx'), new RegExp(`how_video_${l}: ''`)); assert.match(read('backend/server.js'), new RegExp(`key: 'how_video_${l}'`)); }
});
test('a page whose list is still empty has no slides, and no slide sends anyone to it', () => {
  const on = () => true; assert.equal(showsRows('topics', on, { topics: [] }), false); assert.equal(showsRows('topics', on, { topics: [1] }), true); assert.equal(showsRows('topics', () => false, { topics: [1] }), false); assert.equal(showsRows('radio', on, {}), true);
  for (const [page, list] of Object.entries(LIST_OF)) { assert.ok(HOWTO_PAGES.includes(page), page); assert.match(read('src/content.tsx'), new RegExp(`feat_${list}: |feat_${list}'`)); assert.match(read('src/content.tsx'), new RegExp(`${list}: \\[\\]`)); }
});
console.log(`\n${n} checks passed, ${GUIDES.length} pages, ${all.length} slides`);
