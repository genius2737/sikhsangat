// Tests for the sentences the app makes in code, in Punjabi and Hindi (src/chrome/said.ts, src/chrome/pageStrings.ts).
// Run: node src/chrome/said.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { saidIn, wordsIn } from './said.ts';
import { PAGE_GROUPS, PAGE_TEXT, SAID_ALSO } from './pageStrings.ts';
import { CHROME_TEXT } from './strings.ts';
import { SHELL_TEXT } from './shellStrings.ts';
import { LEARN_AREA_TEXT } from './learnArea.ts';
import { READING_TEXT } from './readingStrings.ts';
import { LISTEN_TEXT } from '../listen/words.ts';
import { HARM_SCREEN_TEXT } from '../harmonium/screenStrings.ts';
import { TUTOR_TEXT } from '../harmonium/tutor/strings.ts';
import { BASE_SOUND, LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '../data/gurmukhi.ts';
import { COURSE, GURBANI_WORDS, INTRO_CHECK, MOOL_MANTAR, WRITING_TIP } from '../data/course.ts';
import { CONFUSIONS } from '../data/confusions.ts';
import * as L from '../learn/logic.ts';
import * as A from '../learn/adapt.ts';
import * as C from '../learn/coach.ts';
import * as AMRIT from '../amritvela/logic.ts';
import { LOCAL_TEXT } from '../amritvela/local.ts';
import { LINK_TEXT } from '../links/logic.ts';
import * as VOICE from '../voice/scripts.ts';
import * as SCORE from '../library/practiceScore.ts';
import * as KIRAT from '../kirat/logic.ts';
import * as AFF from '../affirmations/strings.ts';
import * as HT from '../harmonium/tutor/teacher.ts';
import * as HC from '../harmonium/coach.ts';
import * as HL from '../harmonium/logic.ts';
import * as SH from '../harmonium/shabads.ts';
import { LEVELS as TUTOR_LEVELS } from '../harmonium/tutor/lessons.ts';
import { COURSE as HARM_COURSE } from '../harmonium/course.ts';
import { sayTutor } from '../harmonium/tutor/say.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };

test('no line is written twice, or over a line another table already writes', () => {
  const count = PAGE_GROUPS.reduce((k, g) => k + Object.keys(g.text).length, 0);
  assert.equal(count, Object.keys(PAGE_TEXT).length, 'twice in pageStrings.ts');
  for (const [name, t] of Object.entries({ SHELL_TEXT, LEARN_AREA_TEXT, READING_TEXT, LISTEN_TEXT, HARM_SCREEN_TEXT, TUTOR_TEXT })) {
    for (const en of Object.keys(PAGE_TEXT)) assert.ok(!Object.hasOwn(t, en), `also in ${name}: ${en}`);
  }
  for (const [en, v] of Object.entries(PAGE_TEXT)) assert.deepEqual(CHROME_TEXT[en], v, `the main table has other words for: ${en}`);
  for (const en of SAID_ALSO) assert.ok(CHROME_TEXT[en] && !PAGE_TEXT[en], `SAID_ALSO: ${en}`);
});

test('a made sentence is turned whole or not at all', () => {
  assert.equal(saidIn('en', 'Oops! Try again.'), 'Oops! Try again.');
  assert.equal(saidIn('pa', 'Oops! Try again. The first 2 are right.', 'learn'), 'ਓਹੋ! ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। ਪਹਿਲੇ 2 ਸਹੀ ਹਨ।', 'two lines, one after the other');
  assert.equal(saidIn('pa', 'Oops! Try again. This line is in no table.'), 'Oops! Try again. This line is in no table.', 'never half and half');
  assert.equal(saidIn('hi', 'Find work now'), 'Find work now', 'a lesson line is not used for another screen');
  assert.equal(saidIn('pa', 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ'), 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', 'Gurmukhi is copied');
});

test('a table of words: strings, sentence makers and lists', () => {
  const T = { again: 'Try again', some: (k) => `${k} days ago`, list: ['All', 'Not in any table'] };
  const pa = wordsIn('pa', T);
  assert.equal(pa.again, CHROME_TEXT['Try again'].pa);
  assert.equal(pa.some(3), '3 ਦਿਨ ਪਹਿਲਾਂ');
  assert.deepEqual(pa.list, [CHROME_TEXT.All.pa, 'Not in any table']);
  assert.equal(wordsIn('en', T), T);
});

// ---------- Learn Gurmukhi: every question, answer line and coach message comes out in Punjabi and in Hindi ----------
const seed = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));
const data = { letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, base: BASE_SOUND, words: L.toWords(seed('learn_words')), sentences: L.toSentences(seed('learn_sentences')), passages: L.toPassages(seed('learn_passages')) };
const course = { ...data, steps: COURSE, gurbani: GURBANI_WORDS, mool: MOOL_MANTAR, introCheck: INTRO_CHECK, writingTip: WRITING_TIP };
const GUR = /[\u0A00-\u0A7F]/, DEVA = /[\u0900-\u0963\u0966-\u097F]/;
const left = new Set();
// Hindi must show Devanagari (the Gurmukhi letters of the lesson stay); Punjabi must differ from the English line.
const turned = (text, where) => {
  if (!text || !/[A-Za-z]{2}/.test(text)) return;
  const pa = saidIn('pa', text, 'learn'), hi = saidIn('hi', text, 'learn');
  if (pa === text || !GUR.test(pa) || !DEVA.test(hi)) left.add(`${where}: ${text}`);
};
const rand = (s) => () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };

test('every question and answer line of the levels, the games and the course', () => {
  const EN = new Set([...data.words, ...data.sentences].map((w) => w.english).concat(data.words.map((w) => w.roman)));
  const see = (q, where) => {
    turned(q.prompt.text, where);
    // Under a question: a sound or a sign's description. A word's own meaning or spelling is lesson data and stays.
    const e = q.prompt.english;
    if (e && q.kind === 'pick' && q.key.startsWith('sign') && !EN.has(e)) turned(e, where + ' english');
    if (q.explain && !/ = /.test(q.explain) && (q.kind === 'pick' || q.kind === 'match')) // a sum of letter and sign has no words
      turned(q.explain, where + ' explain');
  };
  for (const age of ['little', 'kids', 'adults', 'seniors']) {
    const x = L.experience(age);
    for (let level = 1; level <= 9; level++) for (let k = 0; k < 6; k++) for (const q of L.makeRound(level, data, x, rand(level * 100 + k))) if (q.kind !== 'read') see(q, `level ${level}`);
    for (let i = 0; i < COURSE.length; i++) for (const q of L.stepCheck(course, i, x, rand(i + 7))) see(q, `step ${i + 1}`);
    for (const g of L.GAMES) for (const q of L.courseGame(g.id, 20, course, x, rand(5))) see(q, g.id);
  }
  for (const s of COURSE) { turned(s.title, 'step title'); turned(s.summary, 'step summary'); }
  for (const c of INTRO_CHECK) for (const o of c.options) turned(o, 'intro option');
});

test('sounds of the letters, vowel signs and signs', () => {
  for (const l of [...LETTERS, ...NUKTA_LETTERS]) turned(l.sound, 'letter sound');
  for (const v of VOWELS) turned(v.sound, 'vowel sound');
  for (const s of SIGNS) turned(s.what, 'sign');
});

test('what the games say after an answer, at the end of a round and when they get harder or easier', () => {
  for (const age of ['little', 'kids', 'seniors']) {
    for (let k = 0; k < 4; k++) { turned(L.feedback(age, true, k), 'feedback'); turned(L.feedback(age, false, k), 'feedback'); turned(C.cheer(age, k), 'cheer'); }
    turned(L.notThisOne(age), 'pale'); turned(L.hintNote(age), 'hint'); turned(L.afterRetry(age), 'after');
    for (const r of [0, 0.5, 0.8, 1]) turned(L.roundMessage(age, r * 10, 10), 'round');
  }
  for (let t = 0; t <= A.TOP; t++) { turned(A.levelUpMessage(t), 'up'); turned(A.levelDownMessage(t), 'down'); }
  for (const labels of [['ਕ'], ['ਕਾ (kanna)', 'ਕਿ (sihari)']]) for (const f of [A.masteredMessage, A.addedMessage, A.slippedMessage]) turned(f(labels), f.name);
  turned(A.addedMessage([]), 'added');
  const T = (tier, rights) => ({ tier, rights });
  for (const [free, crs] of [[T(1, 1), null], [T(0, 5), T(2, 3)], [null, T(3, 1)]]) turned(A.gameProgressText({ played: true, free, course: crs, tier: 1, score: 0, rights: 3, ids: [] }), 'progress');
  for (const id of ['level:3', 'course:letter-pop', 'letter-pop:letters', 'barakhadi:ਕ']) turned(L.trackLabel(id), 'track');
  for (const c of [0, 1, 5]) turned(C.practiceIntro(c), 'practice intro');
  turned(L.SOUND_COUNT, 'sounds');
});

test('the coach after a miss', () => {
  const cd = { ...data, confusions: CONFUSIONS, clusters: L.clusters, unitsOf: L.unitsOf };
  const x = L.experience('adults');
  const note = (c, where) => { turned(c.why, where + ' why'); turned(c.fix, where + ' fix'); turned(c.cheer, where); if (c.show.split('. ').length < 4) turned(c.show, where + ' show'); };
  for (let level = 1; level <= 9; level++) for (let k = 0; k < 4; k++) for (const q of L.makeRound(level, data, x, rand(level * 31 + k))) {
    if (q.kind === 'pick') for (const o of q.options) { if (o.id !== q.answer) note(C.coachPick(q, o.id, 1, cd), `coach level ${level}`); }
    if (q.kind === 'build') { note(C.coachBuild(q, [q.answer[1]], 1, cd), 'build'); note(C.coachBuild(q, [q.answer[0], 'ਝ'], 1, cd), 'build'); }
    if (q.kind === 'match') note(C.coachMatch(q, q.pairs[0].id, q.pairs[1].id, 1, cd), 'match');
  }
  const state = { v: 1, miss: Object.fromEntries(['L:ਸ', 'V:kanna', 'V:mukta', 'S:tippi'].map((k) => [k, { n: 1, last: '2026-12-24' }])) };
  for (const q of C.practiceRound(state, cd, x, rand(3))) turned(q.prompt.text, 'practice');
});

// ---------- Kirat, Positive affirmations, Learn Harmonium ----------
const english = (s) => /[A-Za-z]{2}/.test(s.replace(/BaniDB|AMRITVELA TRUST LIVE|SoundCloud|WhatsApp|YouTube|Vimeo|JPEG|PNG|WebP|MB|Refresh lists|https?:\S+|\S+@\S+/g, ''));
const inBoth = (make, where) => { for (const lang of ['pa', 'hi']) { const out = make(lang); if (english(out)) left.add(`${lang} (${where}): ${out}`); } };
// Every word of a screen's table, sentence makers too (called with numbers).
function table(words, where, skip = []) {
  for (const lang of ['pa', 'hi']) {
    const walk = (v, k) => {
      if (skip.includes(k)) return;
      if (typeof v === 'string') { if (english(v)) left.add(`${lang} (${where} ${k}): ${v}`); }
      else if (typeof v === 'function') walk(v(3, 5), k);
      else if (v && typeof v === 'object') for (const [x, y] of Object.entries(v)) walk(y, x);
    };
    walk(wordsIn(lang, words), 'table');
  }
}

test('Kirat: every word, list, message of the form and shared post', () => {
  table(KIRAT.TEXT, 'Kirat', ['otherUse']); // Use "..." goes through ct() in Picker.tsx
  for (const list of [KIRAT.TABS, KIRAT.TYPES, KIRAT.CATEGORIES, KIRAT.SEVA_CATEGORIES, KIRAT.REASONS]) for (const x of list) for (const s of [x.label, x.pick]) if (s) inBoth((l) => saidIn(l, s), 'Kirat list');
  for (const type of ['', 'hiring', 'other', 'satsang', 'ardas-request', 'seva-offer']) for (const id of [1, 2, 4]) {
    const long = 'ਕ'.repeat(id === 4 ? 2000 : id);
    for (const over of [{}, { title: long }, { title: 'ਕੰਮ ਦੀ', description: long }, { title: 'ਕੰਮ ਦੀ', description: 'ਕੰਮ ਦੀ ਲੋੜ ਹੈ ਜੀ', firstName: long, venue: long, category: 'other', customCategory: long, customType: long },
      { title: 'ਕੰਮ ਦੀ', description: 'ਕੰਮ ਦੀ ਲੋੜ ਹੈ ਜੀ', firstName: 'ਕੌਰ', venue: 'ਹਾਲ ਜੀ', startsOn: '2027-01-15', category: 'food', customType: 'ਗੱਡੀ', city: long, country: long },
      { title: 'ਕੰਮ ਦੀ', description: 'ਕੰਮ ਦੀ ਲੋੜ ਹੈ ਜੀ', firstName: 'ਕੌਰ', venue: 'ਹਾਲ ਜੀ', startsOn: '2027-01-15', category: 'other', customType: 'ਗੱਡੀ', city: 'ਸ਼ਹਿਰ', country: 'ਦੇਸ਼', phone: long, whatsapp: id === 1 ? '' : '12', email: id === 2 ? '' : 'x' }]) {
      const e = KIRAT.draftError({ ...KIRAT.emptyDraft(type), ...over }, Date.UTC(2027, 0, 1));
      if (e) inBoth((l) => saidIn(l, e.msg), `Kirat form ${e.field}`);
    }
  }
  for (const s of [KIRAT.ownNameProblem(''), KIRAT.ownNameProblem('a'), KIRAT.ownNameProblem('x'.repeat(99)), KIRAT.ownNameProblem('+1 604 555 0123'), KIRAT.photoFailText(429)]) inBoth((l) => saidIn(l, s), 'Kirat');
  const w = (lang) => ({ lang, say: (s) => saidIn(lang, s) });
  const post = { ...KIRAT.emptyDraft('satsang'), id: 'a', title: 'ਸਤਸੰਗ', description: 'ਜੀ', venue: 'ਹਾਲ', startsOn: '2027-01-15', startTime: '18:30', phone: '1', whatsapp: '2', email: '3', videoUrl: 'https://vimeo.com/123456', postedAt: 1, expiresAt: Date.now() + 9e8 };
  for (const type of ['satsang', 'hiring', 'ardas-request']) inBoth((l) => KIRAT.shareMessage({ ...post, type, category: 'food', anonymous: true }, w(l)) + KIRAT.whenText({ ...post, type }, undefined, w(l)), 'Kirat post');
  // What the author wrote is never turned, even where it is a word the app knows.
  assert.equal(KIRAT.kindLabel({ type: 'service', customType: 'Seva' }, (s) => saidIn('pa', s)), 'Seva');
  // In English nothing changes.
  assert.equal(KIRAT.satsangWhen(post), '15 January 2027, 18:30');
});

test('Positive affirmations: every word of the screens', () => {
  const { sleepLeft, copyName, ...S } = AFF.S; // copyName: in Punjabi and Hindi the name is ct('My words: {theme}')
  table({ S, THEMES: AFF.THEME_TEXT, MODES: AFF.MODE_TEXT, VOICES: AFF.VOICE_TEXT, SCHEMES: AFF.SCHEME_TEXT }, 'affirmations');
  inBoth((l) => saidIn(l, sleepLeft('4:30')), 'affirmations');
  assert.ok(copyName);
});

test('Learn Harmonium: the coach, the hints, the scores and the teacher guide', () => {
  // The same order as src/harmonium/useSay.ts.
  const say = (l, s) => { const a = sayTutor(l, s); return a !== s ? a : saidIn(l, s, 'harm'); };
  const chk = (s) => inBoth((l) => say(l, s), 'harmonium');
  const best = (passed, accuracy, speed, tries) => ({ passed, accuracy, speed, tries });
  const plan = (p, m) => { const q = HT.nextPlan(p, m); [q.title, q.what, q.why, ...q.how].forEach(chk); };
  for (const mem of [HT.EMPTY_MEMORY, { v: 1, last: 'level', lastLevel: 'T3', rounds: 2 }, { v: 1, last: 'practice', lastLevel: 'T3', rounds: 2 }]) {
    for (const h of [8, 14, 20]) for (let r = 1; r <= 15; r++) for (const notes of [{}, { 12: 1, 14: 2, 17: 4 }]) for (const b of [null, best(false, 60, 5, 1), best(false, 95, 5, 5), best(false, 95, 60, 1), best(true, 95, 60, 1)]) {
      const done = {};
      for (let i = 1; i < r; i++) done[`T${i}`] = best(true, 90, 30, 2);
      if (b) done[`T${r}`] = b;
      const p = { v: 1, reached: r, best: done, weak: { v: 1, notes, steps: {} } };
      chk(HT.greet(p, mem, h));
      plan(p, { ...mem, lastLevel: mem.last === 'level' ? `T${r}` : mem.lastLevel });
      chk(HT.levelReason(TUTOR_LEVELS[r - 1], b ?? undefined));
    }
  }
  const weaks = [[], [{ key: 12, name: 'Sa', wrong: 1, why: 'missed' }], [{ key: 12, name: 'Sa', wrong: 2, why: 'missed' }, { key: 14, name: 'Re', wrong: 0, why: 'slow' }, { key: 13, name: 'komal Re', wrong: 5, why: 'missed' }, { key: 16, name: 'Ga', wrong: 0, why: 'slow' }], [{ key: 16, name: 'Ga', wrong: 0, why: 'slow' }]];
  for (const level of TUTOR_LEVELS) for (const practice of [true, false]) for (const accuracy of [40, 100]) for (const speed of [3, 99]) for (const onTime of [null, 0.2, 1]) for (const before of [undefined, best(false, 30, 2, 1), best(true, 99, 2, 1)]) for (const weak of weaks) for (const notes of [1, 8]) {
    const f = HT.roundFeedback({ level, practice, r: { notes, slips: weak.length, accuracy, speed, onTime, weak }, verdict: practice ? null : { passed: accuracy > 90, words: [] }, before, weakBefore: 1 });
    [f.headline, ...f.good, ...f.work].forEach(chk);
  }
  chk('Your teacher guide: this round is Sa, komal Re, the notes your saved marks show you miss most.');
  for (let a = 0; a < 36; a++) for (let b = 0; b < 36; b++) { chk(HC.wrongKeyHint(a, b)); chk(HL.keyHint(a, b)); chk(HC.tutorLine(a, b).say); chk(HC.missLabel(a, (b % 4) + 1)); }
  chk(HC.tutorLine(0, null).say); chk(HC.tutorLine(null, null).say);
  for (let k = 0; k < 36; k++) for (let c = -700; c < 700; c += 35) chk(HC.judgePitch(HC.hzOfKey(k, 0) * 2 ** (c / 1200), k, 0).words);
  for (const notes of [0, 1, 5]) for (const slips of [0, 1, 7]) { chk(HC.harmoniumScore(notes, slips).words); chk(HC.finishWords(slips)); }
  for (const st of HARM_COURSE) {
    for (const want of HL.targetsOf(st)) for (const got of st.tryIt.kind === 'parts' ? ['keys', 'bellows', 'drone', 'stops'] : [12, 'clap', 'wave', 'tap']) if (typeof want === typeof got) chk(HL.slipHint({ ...st, hints: [] }, want, got, 1));
    HL.counts(st).forEach((c) => chk(HL.countLabel(c)));
  }
  Object.values(HL.STEADY_HINT).forEach(chk);
  chk(HL.releasedEarly(HL.START_TUTOR, 3).hint);
  for (const age of ['adults', 'seniors', 'little']) for (const m of [{ slips: 0, done: true, timed: 0, onTime: 0 }, { slips: 2, done: true, timed: 9, onTime: 1 }]) chk(HL.pieceMessage(age, { ...HL.START_MATCH, ...m }, []));
  for (const l of [{ checked: true, checkedBy: 'ਜੀ', checkedOn: '2026-12-24' }, { checked: true, checkedBy: 'ਜੀ' }, { edited: true }, {}]) chk(SH.checkNote(l));
});

test('loading, offline and not-shown messages: Amritvela Trust, a link opened in the app, the Voice Tutor, a sung take', () => {
  // subtitle, artist: a person's name, as it is written. headingPa and the rest: already in their own script.
  table(AMRIT.TEXT, 'Amritvela', ['subtitle']);
  table(AMRIT.SOUND_TEXT, 'Amritvela SoundCloud');
  table(LOCAL_TEXT, 'Amritvela recordings', ['artist']);
  for (const m of ['loading', 'live', 'recent', 'failed']) { const t = AMRIT.modeText(m); inBoth((l) => saidIn(l, t.heading) + saidIn(l, t.detail), 'Amritvela'); }
  for (const x of AMRIT.OUTSIDE_LINKS) inBoth((l) => saidIn(l, x.detail).replace(/Apple Music/g, ''), 'Amritvela link');
  const { searchApp, ...links } = LINK_TEXT; // searchApp has its own three languages
  table(links, 'link');
  assert.equal(Object.keys(searchApp).length, 3);
  inBoth((l) => saidIn(l, LINK_TEXT.blocked('BBC')).replace('BBC', ''), 'link');
  inBoth((l) => saidIn(l, VOICE.NO_HINDI_VOICE.en) + saidIn(l, VOICE.NO_HINDI_VOICE.other), 'voice');
  const words = (...matched) => ({ lines: matched.map((ok, i) => ({ occurrence: i, matched: ok ? 2 : 1, total: 2, missed: ok ? [] : ['ਜੀ'] })), score: 50 });
  for (const w of [words(), words(true), words(true, true), words(true, false)]) for (const f of SCORE.wordFeedback(w)) inBoth((l) => saidIn(l, f), 'sung take');
});

// Every English line a screen of H22 asks for by name has a Punjabi and Hindi line: ct('...'), say('...').
const SCREENS = ['app/voice.tsx', 'src/voice/components.tsx', 'app/amritvela.tsx', 'app/view.tsx', 'src/links/EmbedView.tsx', 'src/links/Viewer.tsx', 'src/links/Viewer.web.tsx', 'app/kirat/index.tsx', 'app/kirat/[id].tsx', 'app/kirat/mine.tsx',
  'app/kirat/post.tsx', 'src/kirat/Picker.tsx', 'app/affirmations/index.tsx', 'app/affirmations/list.tsx', 'app/affirmations/play.tsx', 'src/harmonium/tutor.tsx', 'src/harmonium/tutor/screens.tsx', 'src/harmonium/tutor/DrawnHarmonium.tsx',
  'src/harmonium/coachUi.tsx', 'src/library/KirtanSing.tsx', 'src/listen/NowPlaying.tsx', 'src/listen/ContinueListening.tsx', 'src/listen/SeekBar.tsx', 'src/gurus/Timeline.tsx', 'app/kirtan-karaoke.tsx', 'app/news.tsx', 'app/news-item.tsx', 'app/news-gallery.tsx', 'app/names.tsx',
  'src/learn/games.tsx', 'src/learn/components.tsx', 'src/learn/screens.tsx', 'src/learn/pages/progress.tsx', 'src/learn/pages/course.tsx', 'src/learn/pages/letters.tsx', 'src/learn/pages/placement.tsx', 'src/gurdwaras/PlaceCard.tsx'];
test('no screen asks for a line that is not written', () => {
  const missing = [];
  for (const f of SCREENS) {
    const src = readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
    for (const m of src.matchAll(/\b(?:ct|say)\((?:'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)")/g)) {
      const en = (m[1] ?? m[2]).replace(/\\(['"])/g, '$1');
      if (!Object.hasOwn(CHROME_TEXT, en)) missing.push(`${f}: ${en}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('nothing of these stays in English', () => assert.deepEqual([...left].slice(0, 40), []));

console.log(`said: ${n} tests ok`);
