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

assert.match(read('../content.tsx'), /feat_list_search: 'off'/);
assert.match(read('../../backend/server.js'), /key: 'feat_list_search'/);
assert.match(read('../../backend/adminpreview.js'), /flag: 'feat_list_search'/);
for (const p of ['../../app/sehaj-paath.tsx', '../../app/granths/keertan.tsx', '../../app/kirtan-karaoke.tsx', '../../app/news.tsx']) {
  const text = read(p);
  assert.match(text, /on\(LIST_SEARCH_FLAG\)/, `${p} asks the switch`);
  assert.match(text, /<SearchBox /, `${p} uses the app's search box`);
}
console.log('ok  : off by default; the four long lists use the app\'s own search box');
