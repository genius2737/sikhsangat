// Search inside a long list (feat_list_search). Run: npm run test:list-search
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { angTrackMatches, listMatches } from './listFilter.ts';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const track = { original_name: 'SGGS Ang-0014-0022', angFrom: 14, angTo: 22 };

assert.ok(listMatches('', 'anything'));
assert.ok(listMatches('punjab news', 'News from Punjab'));
assert.ok(!listMatches('punjab delhi', 'News from Punjab'));
assert.ok(listMatches('ਸਿਰੀ', 'ਸਿਰੀ ਰਾਗੁ', undefined));
assert.ok(angTrackMatches('14', track) && angTrackMatches('22', track) && angTrackMatches('੧੮', track));
assert.ok(!angTrackMatches('23', track));
assert.ok(angTrackMatches('ang-0014', track));
console.log('ok  : words and Ang numbers find the right rows');

{
  const { filterRows, soundScore } = (await import('../../backend/searchkey.js')).default;
  const names = ['Amrik Singh 2', 'Amrik Singh 20', 'Bakshish Singh 21', 'Amrik Singh 22', 'Bakshish Singh 23'];
  assert.deepEqual(filterRows(names, 'singh 22', (x) => x), ['Amrik Singh 22'], '22 is a number, not a doubled letter');
  const at = (t) => soundScore('Test track 7', t);
  assert.ok(at('Test track 7 long') > at('Test track 75') && at('Test track 7 long') > at('Test track 70 long'), 'the number that was typed comes before one that begins with it');
  assert.ok(at('Test track 75') > 0, 'which stays found while the number is being typed');
  console.log('ok  : numbers in a search are whole numbers');
}

assert.match(read('../content.tsx'), /feat_list_search: 'off'/);
assert.match(read('../../backend/server.js'), /key: 'feat_list_search'/);
assert.match(read('../../backend/adminpreview.js'), /flag: 'feat_list_search'/);
for (const p of ['../../app/sehaj-paath.tsx', '../../app/granths/keertan.tsx', '../../app/kirtan-karaoke.tsx', '../../app/news.tsx']) {
  const text = read(p);
  assert.match(text, /on\(LIST_SEARCH_FLAG\)/, `${p} asks the switch`);
  assert.match(text, /<SearchBox /, `${p} uses the app's search box`);
}
console.log('ok  : off by default; the four long lists use the app\'s own search box');
