// The Guru Granth Sahib screen's link parameter (/sggs?ang=700) and its Ang helpers.
// Run: node src/sggs/ang.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { angBack, angMove, angParam, bothScripts, clampAng, cleanQuery, isAng, lineParam, menuUnder, parseAng, touch } from './ang.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('a link names an Ang: plain, Gurmukhi or Hindi digits', () => {
  assert.equal(angParam('700'), 700);
  assert.equal(angParam(' 1 '), 1);
  assert.equal(angParam('੭੦੦'), 700);
  assert.equal(angParam('1430'), 1430);
});

test('a link with the Ang given twice (an array) opens the first, and does not crash', () => {
  assert.equal(angParam(['5', '9']), 5);
  assert.equal(angParam([]), null);
});

test('a missing or wrong Ang opens the index', () => {
  for (const bad of [undefined, null, '', '0', '1431', 'abc', '5.5', 7, {}]) assert.equal(angParam(bad), null, String(bad));
});

test('parseAng, clampAng, isAng and touch keep their rules', () => {
  assert.deepEqual(parseAng('12'), { ang: 12 });
  assert.ok('error' in parseAng('x'));
  assert.equal(clampAng(0), 1);
  assert.equal(clampAng(5000), 1430);
  assert.equal(isAng(1430), true);
  assert.equal(isAng(1431), false);
  assert.deepEqual(touch([1, 2, 3], 2, 2), { order: [2, 1], dropped: [3] });
});

test('Hindi words with Gurmukhi letters among them are drawn with both faces, not in boxes', () => {
  assert.equal(bothScripts('पहले अक्षर, जैसे ਸਨਕਪ'), true);
  for (const one of ['ਪਹਿਲੇ ਅੱਖਰ, ਜਿਵੇਂ ਸਨਕਪ', 'First letters, e.g. ਸਨਕਪ', 'अंग संख्या', 'ਸਬਦੁ ॥੧॥', '']) assert.equal(bothScripts(one), false, one);
  for (const f of ['Search.tsx', 'ShabadSearch.tsx']) assert.equal(readFileSync(new URL('./' + f, import.meta.url), 'utf8').match(/mixedFace\(/g)?.length, 2, f + ': the box and the line under it');
});

test('the first-letter box drops vowel signs, spaces and marks, as the shabad search does', () => {
  assert.equal(cleanQuery('ਸਿਨਕਪ'), 'ਸਨਕਪ');
  assert.equal(cleanQuery('ਸ ਨ ਕ ਪ ॥੧॥'), 'ਸਨਕਪ');
  assert.equal(cleanQuery('snkp'), 'snkp');
  assert.equal(cleanQuery('ਸੰਨਕਪ'), 'ਸਨਕਪ');
});

test('a Search result opens its Ang at the line found, not wherever that Ang was left', () => {
  assert.equal(lineParam('12345'), '12345');
  assert.equal(lineParam(['77', '88']), '77');
  assert.equal(lineParam(undefined), null);
  assert.equal(lineParam(''), null);
  assert.equal(lineParam('12a'), null);
  assert.equal(lineParam({}), null);
  const s = readFileSync(new URL('../../app/sggs.tsx', import.meta.url), 'utf8');
  assert.match(s, /lineParam\(params\.line\)/);
  // The place is saved before the Reader opens (it restores once, on its first load).
  assert.match(s, /placeAt\(linkedAng, linkedLine\)\.finally/);
  assert.match(s, /if \(ang != null && placing && ang === linkedAng\)/);
});

test('the screen reads its link through angParam', () => {
  const s = readFileSync(new URL('../../app/sggs.tsx', import.meta.url), 'utf8');
  assert.match(s, /angParam\(params\.ang\)/);
  assert.doesNotMatch(s, /parseAng\(params\.ang/, 'parseAng expects text, and a repeated parameter is an array');
});

test('Android Back is set up once per reading, not again on every Ang (it would jump ahead of the Reader\'s own Back)', () => {
  const s = readFileSync(new URL('../../app/sggs.tsx', import.meta.url), 'utf8');
  const at = s.indexOf("BackHandler.addEventListener('hardwareBackPress', () => {");
  assert.ok(at > 0);
  assert.match(s.slice(at, at + 300), /backRef\.current\(\); return true; \}\);\s+return \(\) => sub\.remove\(\);\s+\}, \[reading\]\);/);
});

test('M10: every Ang has its own address, and Back returns to the Ang menu', () => {
  const s = readFileSync(new URL('../../app/sggs.tsx', import.meta.url), 'utf8');
  assert.match(s, /const ang = linkedAng;/, 'the address says which Ang is open');
  assert.doesNotMatch(s, /useState<number \| null>\(linkedAng\)/, 'no second copy of it');
  assert.equal(angMove(null), 'push', 'from the menu: a screen over it, so Back returns there');
  assert.equal(angMove(12), 'replace', 'from Ang to Ang: only the address changes');
  assert.equal(angBack({ name: '(tabs)' }), 'angs', 'a shared address has only Home under it: the menu first');
  assert.equal(angBack(undefined), 'angs');
  assert.equal(angBack({ name: 'sggs' }), 'back');
  assert.equal(angBack({ name: 'favorites' }), 'back', 'from Saved, back to Saved');
  assert.equal(menuUnder({ name: 'sggs' }), true);
  assert.equal(menuUnder({ name: 'sggs', params: { ang: '5' } }), false);
  assert.equal(menuUnder({ name: '(tabs)' }), false);
  assert.match(s, /if \(ang != null && angBack\(under\(\)\) === 'angs'\) showMenu\(\); else router\.back\(\)/, 'from the menu itself Back leaves');
});

test('the Ang slider is at least 48 px tall to touch', () => {
  const s = readFileSync(new URL('./AngSlider.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(s, /height: 44/);
  assert.match(s, /height: MIN_TOUCH/);
});

test('a link to an Ang that there is not says so on the index', () => {
  assert.equal(angParam('1500'), null); assert.equal(angParam('0'), null);
  const s = readFileSync(new URL('../../app/sggs.tsx', import.meta.url), 'utf8');
  assert.match(s, /const noSuchAng = params\.ang \? ct\('Guru Granth Sahib has Angs 1 to 1430\.'\)/);
  assert.match(s, /\{noSuchAng \? <Text/);
});
test('a saved Ang is asked for again once a run, so BaniDB\'s corrections reach it', () => {
  const s = readFileSync(new URL('../sggsState.ts', import.meta.url), 'utf8');
  assert.match(s, /const after = refresh\(String\(ang\)\);\s+if \(after !== null\) setTimeout\(\(\) => \{ download\(ang\)/);
});

console.log(`sggs ang: ${n} tests passed`);
