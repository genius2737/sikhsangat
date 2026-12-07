import assert from 'node:assert/strict';
import { verseCardSvg, progressCardSvg, wrap, esc, cardFileName, APP_NAME } from './logic.ts';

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
console.log('sharecard ok');
