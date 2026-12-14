import assert from 'node:assert/strict';
import { verseCardSvg, progressCardSvg, wrap, esc, cardFileName, rasterHtml, pngBase64, APP_NAME } from './logic.ts';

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
console.log('sharecard ok');
