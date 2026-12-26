// Tests for the owner's own words in the app (own.ts, and the table functions of words.ts). Run: npm run test:app-words
import assert from 'node:assert/strict';
import * as O from './own.ts';
import * as W from './words.ts';

let n = 0;
const test = async (name, fn) => { await fn(); O.setOwnWords(undefined); O.setOwnLang('en'); n++; console.log('ok  :', name); };
const set = (k, v = {}) => O.setOwnWords({ k, v });

await test('nothing changed: every function gives back what it was given', () => {
  assert.equal(O.hasOwnWords(), false);
  assert.equal(W.chromeText('en', 'Home'), 'Home');
  assert.equal(O.plain('Home'), 'Home'); assert.equal(O.made('{n} left', { n: 3 }), '3 left'); assert.equal(O.saidOwn('3 left'), '3 left');
  assert.equal(O.ownBani('en', 31), undefined); assert.deepEqual(O.ownBaniNames(31), []);
  const t = { a: 'Home', b: (x) => `${x} left` }; assert.equal(W.wordsIn('en', t), t, 'the table itself, not a copy');
});

await test('a changed word shows in its language, the others keep the app\'s own; the holes are filled', async () => {
  await W.loadWords('pa');
  const own = W.chromeText('pa', 'Home'), hi = W.chromeText('hi', 'Home');
  set({ Home: { en: 'Main page', pa: 'ਘਰ' }, 'Read today: {done} of {total}': { en: '{done} read, {total} in all' }, 'Go to Home': { en: 'Main' } });
  assert.equal(W.chromeText('en', 'Home'), 'Main page'); assert.equal(W.chromeText('pa', 'Home'), 'ਘਰ'); assert.equal(W.chromeText('hi', 'Home'), hi);
  assert.equal(W.chromeText('en', 'Read today: {done} of {total}', { done: 0, total: 8 }), '0 read, 8 in all');
  assert.equal(W.chromeText('pa', 'Home', undefined, false), 'Main page', 'the switch off: English, the owner\'s');
  assert.equal(W.headerTitle('en', 'Home', true, false), 'Main page');
  O.setOwnWords({ k: {}, v: {} });
  assert.equal(W.chromeText('pa', 'Home'), own, 'back to the original'); assert.equal(W.chromeText('en', 'Home'), 'Home');
});

await test('a language nobody wrote falls back to the owner\'s English; an English word already the owner\'s finds its Punjabi', () => {
  set({ 'No such line here': { en: 'Another line' }, Home: { en: 'Main page' } });
  assert.equal(W.chromeText('pa', 'No such line here'), 'Another line');
  O.setOwnWords(undefined); const pa = W.chromeText('pa', 'Home');
  set({ Home: { en: 'Main page' } });
  assert.equal(W.chromeText('pa', 'Main page'), pa);
});

await test('sentences made in the code: English and Punjabi, whole and with their values, and again after a new change', () => {
  set({ '{n} more to go': { en: 'Only {n} still' }, 'Try again.': { en: 'Once more.' } });
  assert.equal(W.saidIn('en', '3 more to go'), 'Only 3 still'); assert.equal(W.saidIn('en', '3 more to go. Try again.'), '3 more to go. Once more.');
  assert.equal(W.saidIn('en', 'One line.\n\n3 more to go'), 'One line.\n\nOnly 3 still', 'paragraphs stay apart');
  O.setOwnWords(undefined);
  const before = W.saidIn('pa', 'Home'); set({ Home: { pa: 'ਘਰ' } });
  assert.equal(W.saidIn('pa', 'Home'), 'ਘਰ', `was ${before}`);
  O.setOwnWords(undefined); assert.equal(W.saidIn('pa', 'Home'), before);
  set({ 'Save it': { en: 'Keep it' } });
  const t = W.wordsIn('en', { save: 'Save it', left: (x) => `${x} left`, list: ['Save it', 'Other'] });
  assert.equal(t.save, 'Keep it'); assert.equal(t.left(2), '2 left'); assert.deepEqual(t.list, ['Keep it', 'Other']);
});

await test('one word and whole tables in three languages read the owner\'s word when looked at, and their own afterwards', () => {
  const one = O.live({ en: 'Go', pa: 'ਜਾਓ', hi: 'जाएँ' });
  const T = O.live({ en: { a: 'Go', deep: { b: 'Stay' }, days: ['Mon', 'Tue'], f: () => 'x' }, pa: { a: 'ਜਾਓ', deep: { b: 'ਰੁਕੋ' }, days: ['ਸੋਮ', 'ਮੰਗਲ'] }, hi: { a: 'जाएँ', deep: { b: 'रुकें' }, days: ['सोम', 'मंगल'] } });
  set({ Go: { en: 'Move', pa: 'ਚੱਲੋ' }, Stay: { hi: 'ठहरें' }, Tue: { pa: 'ਮੰਗਲਵਾਰ' } });
  assert.deepEqual({ ...one }, { en: 'Move', pa: 'ਚੱਲੋ', hi: 'जाएँ' });
  assert.equal(T.en.a, 'Move'); assert.equal(T.hi.deep.b, 'ठहरें'); assert.deepEqual([...T.pa.days], ['ਸੋਮ', 'ਮੰਗਲਵਾਰ']);
  assert.deepEqual(O.firstWords(one), ['Go', 'ਜਾਓ', 'जाएँ'], 'search finds the old name too');
  // a table put together after the words came keeps its own word behind the owner's
  const late = O.live({ en: { ...T.en }, pa: { a: 'ਜਾਓ' }, hi: {} });
  assert.equal(late.pa.a, 'ਚੱਲੋ');
  O.setOwnWords(undefined);
  assert.equal(one.en, 'Go'); assert.equal(T.hi.deep.b, 'रुकें'); assert.equal(late.en.a, 'Go'); assert.equal(late.pa.a, 'ਜਾਓ');
});

await test('an English table and its Punjabi in another file, joined later', () => {
  const S = O.liveEnglish({ title: 'Save', off: 'Not on' });
  set({ Save: { en: 'Keep', pa: 'ਰੱਖੋ' } });
  assert.equal(S.title, 'Keep');
  const all = O.live({ en: S, pa: { title: 'ਸੰਭਾਲੋ', off: 'ਬੰਦ' }, hi: { title: 'सहेजें', off: 'बंद' } });
  assert.equal(all.pa.title, 'ਰੱਖੋ'); assert.equal(all.hi.title, 'सहेजें');
  O.setOwnWords(undefined); assert.equal(all.pa.title, 'ਸੰਭਾਲੋ'); assert.equal(S.title, 'Save');
});

await test('words written on a screen follow the language of the page; made lines go by their own text', () => {
  O.setOwnWords({ k: { 'Letter {n}': { en: 'Number {n}', pa: 'ਅੱਖਰ {n}' } }, v: { '{n} days': '{n} nights' } });
  assert.equal(O.plain('Letter {n}', { n: 2 }), 'Number 2'); O.setOwnLang('pa'); assert.equal(O.plain('Letter {n}', { n: 2 }), 'ਅੱਖਰ 2');
  O.setOwnLang('hi'); assert.equal(O.plain('Letter {n}', { n: 2 }), 'Number 2');
  assert.equal(O.made('{n} days', { n: 4 }), '4 nights');
});

await test('the banis: a new name by number, everywhere a name is asked for; the text and the number stay', async () => {
  const { NITNEM } = await import('../data/nitnem.ts');
  const P = await import('../paath/logic.ts'), S = await import('../search/logic.ts');
  const japji = NITNEM.find((b) => b.id === 2), rows = [{ id: 2, token: 'japji', gurmukhi: 'ਜਪੁਜੀ ਸਾਹਿਬ', en: 'japujee saahib', hi: 'जपुजी साहिब', source: 'G' }];
  set({ 'bani:2': { en: 'Morning Bani', pa: 'ਸਵੇਰ ਦੀ ਬਾਣੀ' } });
  assert.equal(japji.title, 'Morning Bani'); assert.equal(japji.gurmukhi, 'ਸਵੇਰ ਦੀ ਬਾਣੀ'); assert.equal(japji.id, 2);
  assert.equal(P.baniName(2), 'Morning Bani'); assert.equal(P.readerTitle('Japji Sahib', '2'), 'Morning Bani');
  const [item] = S.baniItems(rows);
  assert.equal(item.title, 'Morning Bani'); assert.equal(item.id, 'bani:2');
  for (const q of ['japji', 'Morning Bani', 'ਜਪੁਜੀ']) assert.equal(S.searchIndex(S.buildIndex([item]), q).length, 1, q);
  O.setOwnWords(undefined);
  assert.equal(japji.title, 'Japji Sahib'); assert.equal(P.readerTitle('Japji Sahib', '2'), 'Japji Sahib');
});

await test('an answer of any shape does no harm, and the same words again change nothing', () => {
  for (const bad of [null, 5, 'x', [], { k: 5 }, { k: { Home: 'x' } }, { k: { Home: { en: 5 } }, v: { a: 1 } }]) { O.setOwnWords(bad); assert.equal(O.plain('Home'), 'Home'); }
  set({ Home: { en: 'A' } }); const was = O.ownVersion(); set({ Home: { en: 'A' } }); assert.equal(O.ownVersion(), was);
  set({ Home: { en: 'B' } }); assert.notEqual(O.ownVersion(), was);
});

console.log(`\n${n} tests passed`);
