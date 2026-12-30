import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { wallpaperSvg, WALL_W, WALL_H, CARD_W, CARD_H, verseCardSvg, progressCardSvg, wrap, esc, cardFileName, rasterHtml, pngBase64, APP_NAME, cardFont, fontsIn, putFonts, CARD_FONTS } from './logic.ts';

const g = 'ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖਾਲਸਾ & <ਫਤਹਿ>';
const v = verseCardSvg({ gurmukhi: g, english: 'Truth is first', ang: 1 });
assert(v.includes(APP_NAME) && v.includes('Ang 1') && v.includes('Truth is first'));
for (const w of g.split(' ')) assert(v.includes(esc(w)), 'Gurmukhi words kept, only escaped');
assert(!v.includes('<ਫਤਹਿ>'));
assert.deepEqual(wrap('a bb ccc', 4), ['a bb', 'ccc']);
const p = progressCardSvg({ title: 'Learn Gurmukhi', done: 99, total: 35 });
assert(p.includes('35 / 35') && p.includes(APP_NAME));
assert(progressCardSvg({ title: 't', done: 0, total: 0 }).includes('0 / 1'));
assert.equal(cardFileName('verse', new Date(2026, 0, 5)), 'sangat-saathi-verse-20260105');
// A verse longer than 6 rows is marked as cut; a short one is not.
const long = verseCardSvg({ gurmukhi: Array(60).fill('ਵਾਹਿਗੁਰੂ').join(' '), english: Array(100).fill('truth').join(' ') });
assert.equal(long.split(' …</text>').length - 1, 2, 'both cut texts are marked');
assert(!v.includes('…'));
// Phones: the card is drawn to a PNG inside a hidden WebView.
const html = rasterHtml(v);
assert(html.includes('toDataURL') && html.includes('ReactNativeWebView.postMessage'));
assert.equal(html.split('</script>').length, 2, 'the card cannot close the script');
assert.equal(pngBase64('data:image/png;base64,iVBORw0KGgo='), 'iVBORw0KGgo=');
assert.equal(pngBase64('error'), null);
// 30 Dec 2026: the Pangti of the day is up to 130 letters long (src/dailyquote/logic.ts). On the wallpaper its end was cut
// without a word, and a long meaning lost its last lines or ran over the band at the foot. Filler letters, not Gurbani.
const texts = (svg) => [...svg.matchAll(/<text x="\d+" y="(\d+)" font-size="(\d+)"[^>]*>([^<]*)<\/text>/g)].map((m) => ({ y: +m[1], size: +m[2], text: m[3] }));
const filler = (word, max) => { let s = word; while ((s + ' ' + word).length <= max) s += ' ' + word; return s; };
for (const word of ['ਕਖ', 'ਕਖਗਘ', 'ਕਖਗਘਙਚ', 'ਕਖਗਘਙਚਛਜਝਞ', 'ਕਖਗਘਙਚਛਜਝਞਟ']) for (const [name, svg, foot] of [['card', verseCardSvg, CARD_H - 120], ['wallpaper', wallpaperSvg, WALL_H - 240]]) for (const long of [60, 250, 420]) {
  const gurmukhi = filler(word, 130), english = filler('ਅਰਥ', long);
  const all = texts(svg({ gurmukhi, english, ang: 5, angWord: 'ਅੰਗ' }));
  const inside = all.filter((x) => x.y < foot && /[ਕਅ]/.test(x.text)), g = inside.filter((x) => x.text.includes('ਕ')), e = inside.filter((x) => x.text.startsWith('ਅ') && !/\d/.test(x.text));
  assert.equal(g.map((x) => x.text).join(' '), gurmukhi, `${name}: the whole line is there`);
  const said = e.map((x) => x.text).join(' ');
  if (long < 400) assert.equal(said, english, `${name}: the whole meaning of ${long} letters is there`);
  else assert(said === english || (said.endsWith(' …') && english.startsWith(said.slice(0, -2))), `${name}: a very long meaning is cut only with its mark`);
  assert(e[0].y - e[0].size > g[g.length - 1].y, `${name}: the meaning stands under the line`);
  assert(e[e.length - 1].y < foot, `${name}: nothing runs over the foot`);
  assert(all.some((x) => x.text.includes('ਅੰਗ 5')), `${name}: the Ang in the reader's own word`);
}
// On a phone the picture was always drawn 1080 by 1350, so the tall wallpaper came out pressed flat.
assert(rasterHtml(wallpaperSvg({ gurmukhi: g }), WALL_W, WALL_H).includes(`c.width = ${WALL_W}; c.height = ${WALL_H}`));
assert(html.includes(`c.width = ${CARD_W}; c.height = ${CARD_H}`));
assert(/renderPng\(svg, w, h\)/.test(readFileSync(new URL('./share.ts', import.meta.url), 'utf8')) && /rasterHtml\(svg, w, h\)/.test(readFileSync(new URL('./raster.tsx', import.meta.url), 'utf8')), 'the size asked for reaches the phone\'s picture maker');
// The app's own letters: on a device with no Gurmukhi or Hindi letters the picture showed empty boxes. Each text names the
// app's font that has its letters, and the files are written into the picture before it is drawn.
const has = (font, text) => (/[\u0904-\u0939]/.test(text) ? /^Mukta_/ : /^(TiroGurmukhi|MuktaMahee)_/).test(font);
const named = (svg) => [...svg.matchAll(/font-family="([^",]+)[^>]*>([^<]*)</g)].map((m) => ({ font: m[1], text: m[2] }));
for (const svg of [v, verseCardSvg({ gurmukhi: 'ਵਾਹਿਗੁਰੂ', english: 'वाहेगुरु', ang: 1, angWord: 'अंग' }), wallpaperSvg({ gurmukhi: 'ਵਾਹਿਗੁਰੂ', english: 'ਅਰਥ', ang: 1, angWord: 'ਅੰਗ' }), p]) {
  for (const { font, text } of named(svg)) assert(CARD_FONTS.includes(font) && has(font, text), `${text}: ${font}`);
  assert.doesNotMatch(svg, /font-weight/, 'each family carries its own weight');
}
const inside = putFonts(verseCardSvg({ gurmukhi: 'ਵਾਹਿਗੁਰੂ', english: 'वाहेगुरु' }), Object.fromEntries(CARD_FONTS.map((f) => [f, 'QUJD'])));
assert.match(inside, /^<svg[^>]*><defs><style>@font-face\{font-family:TiroGurmukhi_400Regular;src:url\(data:font\/ttf;base64,QUJD\)/);
assert.deepEqual(fontsIn(verseCardSvg({ gurmukhi: 'ਵਾਹਿਗੁਰੂ', english: 'one' })), ['TiroGurmukhi_400Regular', 'MuktaMahee_400Regular', 'MuktaMahee_600SemiBold'], 'the Hindi font is read only for Hindi');
assert.equal(putFonts(v, {}), v, 'no font could be read: the card is drawn as it is');
assert.match(cardFont('ਅੰਗ 5', true), /^MuktaMahee_600SemiBold,/);
for (const f of ['./share.ts', '../statuscards/output.ts']) assert.match(readFileSync(new URL(f, import.meta.url), 'utf8'), /new Blob\(\[await withFonts\(svg\)\]/, f);
assert.match(readFileSync(new URL('./raster.tsx', import.meta.url), 'utf8'), /await withFonts\(card\)/);
console.log('sharecard ok');
