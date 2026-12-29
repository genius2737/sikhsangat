// Tests for the Hear your lessons (src/voice/logic.ts and src/voice/scripts.ts). Run: npm run test:voice
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from './scripts.ts';
import {
  acted, canSpeak, clean, clipList, coachLines, current, DEFAULT_PREFS, EMPTY_QUEUE, gameIntro, harmoniumLearn, harmoniumPrompt, harmoniumRecap,
  harmoniumSlip, harmoniumTry, isQuiet, isSacred, load, mayPlay, pageClips, parsePrefs, savePrefs, voiceLangFor, pause, pickVoice, play, prompt, punjabiPage, QUIET_NONE,
  rateOf, repeat, sargamClips, sentences, spoken, swaraWord, toDevanagari, toItems, voiceStatus,
} from './logic.ts';
import { courseFor, SWARA_PA } from '../harmonium/course.ts';
const HCOURSE = courseFor(true); // H1 to H13: every step has a Hindi script, also those behind feat_harmonium_course_v2
import { MIDDLE_SA, targetsOf } from '../harmonium/logic.ts';
import { BASE_SOUND, LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '../data/gurmukhi.ts';
import { COURSE, GURBANI_WORDS, INTRO_CHECK, MOOL_MANTAR, WRITING_TIP } from '../data/course.ts';
import { GAMES, stepPages, toSentences, toWords } from '../learn/logic.ts';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  :', name); };
const seed = (f) => JSON.parse(readFileSync(new URL(`../data/seed/${f}.json`, import.meta.url), 'utf8'));
const d = {
  letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, base: BASE_SOUND,
  words: toWords(seed('learn_words')), sentences: toSentences(seed('learn_sentences')), passages: [],
  steps: COURSE, gurbani: GURBANI_WORDS, mool: MOOL_MANTAR, introCheck: INTRO_CHECK, writingTip: WRITING_TIP,
};
const texts = (items) => items.map((i) => i.text);
const GURMUKHI = /[਀-੿]/;
const LATIN = /[A-Za-z]/;
const hstep = (id) => HCOURSE.find((s) => s.id === id);
// Every Hindi line written in scripts.ts, to check them all at once.
const allHindi = () => {
  const out = [];
  for (const s of Object.values(V.HARMONIUM_HI)) out.push(...s.explain, s.doing, s.recap, ...(s.checks ?? []));
  for (const pages of Object.values(V.PUNJABI_HI)) for (const p of pages) out.push(...p);
  out.push(...Object.values(V.GAME_HI), ...V.COACH_HI.cheer, ...Object.values(V.COACH_HI.fix), ...V.SACRED_PAGE.hi, ...V.BUILT_HI.words);
  out.push(V.BUILT_HI.tonal, V.BUILT_HI.example, V.BUILT_HI.writing, V.BUILT_HI.plain, V.BUILT_HI.rare, ...Object.values(V.BUILT_HI.carrier), V.SAMPLE.hi, V.NO_HINDI_VOICE.hi);
  for (const [k, v] of Object.entries(V.LINES.hi)) if (typeof v === 'string') out.push(v); else if (k !== 'low' && k !== 'high') out.push(v('सा'));
  return out;
};

// ---------- the scripts ----------
test('every Start here step has a Hindi script, with a tick line for each check', () => {
  for (const s of HCOURSE) {
    const hi = V.HARMONIUM_HI[s.id];
    assert.ok(hi, s.id);
    assert.ok(hi.explain.length >= 1 && hi.doing && hi.recap, s.id);
    if (s.tryIt.kind === 'checks') assert.equal(hi.checks?.length, s.tryIt.checks.length, s.id);
  }
  assert.deepEqual(Object.keys(V.HARMONIUM_HI).sort(), HCOURSE.map((s) => s.id).sort(), 'no scripts for steps that do not exist');
});
test('every Learn Gurmukhi / Punjabi step has a Hindi script for each of its written pages', () => {
  for (const s of COURSE) {
    const pages = V.PUNJABI_HI[s.id];
    assert.ok(pages, s.id);
    assert.equal(pages.length, s.pages.length, s.id);
    assert.ok(pages.every((p) => p.length >= 1), s.id);
  }
  for (const id of ['gurbani', 'moolmantar']) assert.equal(V.PUNJABI_EN_FIXED[id].length, COURSE.find((s) => s.id === id).pages.length);
});
test('the Hindi script is Devanagari only: no Gurmukhi, no English letters, nothing sacred, nothing dropped', () => {
  for (const line of allHindi()) {
    assert.ok(!GURMUKHI.test(line), line);
    assert.ok(!LATIN.test(line), line);
    assert.ok(/[ऀ-ॿ]/.test(line), line);
    assert.ok(!isSacred(line), line);
    // Every sentence survives cleaning, so what is said is exactly what was written.
    assert.equal(texts(toItems([line])).join(' '), sentences(line).join(' '), line);
  }
});
test('plain words: the Hindi script avoids heavy Sanskrit words a beginner may not know', () => {
  const heavy = ['अनामिका', 'शिरोरेखा', 'अनुस्वार', 'उच्चारण', 'मध्यमा', 'तर्जनी', 'प्रारंभ', 'अभ्यर्थी', 'कृपया'];
  for (const line of allHindi()) for (const w of heavy) assert.ok(!line.includes(w), `${w} in: ${line}`);
});
test('letter, vowel-sign and sign names cover the whole course, in Devanagari', () => {
  for (const l of LETTERS) { assert.ok(V.LETTER_NAME_HI[l.glyph], l.glyph); assert.ok(!GURMUKHI.test(V.LETTER_NAME_HI[l.glyph])); }
  for (const v of ['mukta', ...VOWELS.map((y) => y.name)]) assert.ok(V.VOWEL_NAME_HI[v], v);
  for (const s of ['bindi', 'tippi', 'adhak', 'pairin', 'nukta']) assert.ok(V.SIGN_NAME_HI[s], s);
  for (const g of V.TONAL) assert.ok(LETTERS.some((l) => l.glyph === g && /tonal/.test(l.sound)), g);
});
test('each of the 35 letters has a Devanagari letter with the same sound', () => {
  for (const l of LETTERS) {
    const dv = toDevanagari(l.glyph);
    assert.equal(Array.from(dv.normalize('NFD').replace('़', '')).length, 1, l.glyph);
    assert.ok(/[ऀ-ॿ]/.test(dv), l.glyph);
  }
  assert.equal(toDevanagari('ਸ'), 'स');
  assert.equal(toDevanagari('ਘ'), 'घ');
  assert.equal(toDevanagari('ੜ').normalize('NFD'), 'ड़');
  assert.equal(toDevanagari('ੳ'), 'उ');
});

// ---------- cleaning and the sacred-word guard ----------
test('Gurmukhi and symbols are taken out before a line is read; sentences split on । and .', () => {
  assert.equal(clean('ਕ + ਾ = ਕਾ (kaa). On Aira it makes ਆ (aa).'), 'kaa. On Aira it makes aa.');
  assert.equal(clean('The word above is two letters, ਘ and ਰ, joined by the top line.'), 'The word above is two letters, and, joined by the top line.');
  assert.deepEqual(sentences('पहला वाक्य। दूसरा वाक्य! तीसरा?'), ['पहला वाक्य।', 'दूसरा वाक्य!', 'तीसरा?']);
  assert.deepEqual(texts(toItems(['ਵਾਹਿਗੁਰੂ', '  '])), [], 'a line of only Gurmukhi says nothing');
});
test('sacred words are never given to the voice, in any script', () => {
  for (const s of ['Waheguru', 'waheguru ji', 'Vahiguru', 'वाहेगुरु', 'वाहिगुरू', 'Ik Oankaar', 'इक ओंकार', 'Sat Naam', 'सतिनाम', 'the Guru Granth Sahib', 'गुरु ग्रंथ साहिब', 'ੴ', 'ਸਤਿ ਨਾਮੁ', 'Mool Mantar']) {
    assert.ok(isSacred(s), s);
  }
  for (const s of ['Gurbani is read with respect.', 'गुरुद्वारे में कीर्तन', 'सा रे गा मा', 'Now press Sa.']) assert.ok(!isSacred(s), s);
  assert.deepEqual(texts(toItems(['Say Waheguru now.', 'Then rest.'])), ['Then rest.']);
});

// ---------- Start here ----------
test('Learn: the Hindi explanation, then "press Now you try"; Indian English reads the app text', () => {
  const s = hstep('what');
  const hi = harmoniumLearn(s, 'hi-IN', V);
  assert.equal(hi[0].text, sentences(V.HARMONIUM_HI.what.explain[0])[0]);
  assert.equal(hi.at(-1).kind, 'next');
  assert.equal(hi.at(-1).text, V.LINES.hi.learnNext);
  assert.ok(hi.slice(0, -1).every((i) => i.kind === 'say'));
  const en = harmoniumLearn(s, 'en-IN', V);
  assert.equal(en[0].text, sentences(s.explain[0])[0]);
  assert.equal(en.at(-1).text, 'When you are ready, press Now you try.');
});
test('Now you try: what to do, then "Now press Sa" for the key being waited for', () => {
  const s = hstep('what');
  assert.deepEqual(texts(harmoniumTry(s, 'hi-IN', V)), sentences(V.HARMONIUM_HI.what.doing));
  const t = targetsOf(s);
  assert.equal(harmoniumPrompt(s, t[0], 0, t.length, MIDDLE_SA, 'hi-IN', V).text, 'अब सा दबाइए।');
  assert.equal(harmoniumPrompt(s, t[0], 0, t.length, MIDDLE_SA, 'en-IN', V).text, 'Now press Sa.');
  assert.equal(harmoniumPrompt(s, t[0], 0, t.length, MIDDLE_SA, 'hi-IN', V).kind, 'next');
  assert.equal(harmoniumPrompt(s, t[0], 1, 1, MIDDLE_SA, 'hi-IN', V), null, 'nothing once the step is done');
});
test('key names: all twelve, komal and tivra, low and high Sa, in both voices', () => {
  assert.deepEqual(Array.from({ length: 12 }, (_, i) => swaraWord(MIDDLE_SA + i, MIDDLE_SA, 'hi-IN', V)), V.SWARA_HI);
  assert.equal(swaraWord(MIDDLE_SA - 12, MIDDLE_SA, 'hi-IN', V), 'नीचे वाला सा');
  assert.equal(swaraWord(MIDDLE_SA + 12, MIDDLE_SA, 'hi-IN', V), 'ऊपर वाला सा');
  assert.equal(swaraWord(MIDDLE_SA + 6, MIDDLE_SA, 'en-IN', V), 'tivra Ma');
  assert.equal(swaraWord(MIDDLE_SA - 1, MIDDLE_SA, 'en-IN', V), 'low Ni');
  const s = hstep('octaves'), t = targetsOf(s);
  assert.deepEqual(t.map((k, i) => harmoniumPrompt(s, k, i, t.length, MIDDLE_SA, 'hi-IN', V).text), ['अब नीचे वाला सा दबाइए।', 'अब सा दबाइए।', 'अब ऊपर वाला सा दबाइए।']);
});
test('parts, ticks and the bellows pad each get their own "what next" line', () => {
  const parts = hstep('parts'), pt = targetsOf(parts);
  assert.equal(harmoniumPrompt(parts, pt[0], 0, pt.length, MIDDLE_SA, 'hi-IN', V).text, 'अब धौंकनी पर टैप कीजिए।');
  assert.equal(harmoniumPrompt(parts, pt[3], 3, pt.length, MIDDLE_SA, 'en-IN', V, 'Drone stops').text, 'Now tap the drone stops.');
  const sit = hstep('sit'), st = targetsOf(sit);
  assert.equal(harmoniumPrompt(sit, st[1], 1, st.length, MIDDLE_SA, 'hi-IN', V).text, `अब इस लाइन पर टिक कीजिए: ${V.HARMONIUM_HI.sit.checks[1]}।`);
  const pump = hstep('pump'), pp = targetsOf(pump);
  assert.match(harmoniumPrompt(pump, pp[0], 0, pp.length, MIDDLE_SA, 'hi-IN', V).text, /4 बार और/);
  assert.match(harmoniumPrompt(pump, pp[3], 3, pp.length, MIDDLE_SA, 'hi-IN', V).text, /बस एक बार और/);
});
test('after a slip: kind words and the key again; at the end: well done, the recap, then Next', () => {
  assert.equal(harmoniumSlip(MIDDLE_SA + 2, MIDDLE_SA, 'hi-IN', V).text, 'कोई बात नहीं। चमकती हुई चाबी ढूँढिए: रे।');
  const r = harmoniumRecap(hstep('what'), false, 'hi-IN', V);
  assert.equal(r[0].text, 'बहुत अच्छे!');
  assert.equal(r.at(-1).text, V.LINES.hi.nextStep);
  assert.equal(texts(harmoniumRecap(hstep('along'), true, 'en-IN', V).filter((i) => i.kind === 'next')).join(' '), V.LINES.en.allDone);
});
test('every Start here step, in both voices, says something and never Gurmukhi or a sacred word', () => {
  for (const s of HCOURSE) for (const lang of ['hi-IN', 'en-IN']) {
    const t = targetsOf(s);
    const all = [...harmoniumLearn(s, lang, V), ...harmoniumTry(s, lang, V), ...t.map((k, i) => harmoniumPrompt(s, k, i, t.length, MIDDLE_SA, lang, V)), ...harmoniumRecap(s, false, lang, V)];
    assert.ok(all.every(Boolean), `${s.id} ${lang}: a prompt for every target`);
    for (const it of all) { assert.ok(!GURMUKHI.test(it.text) && !isSacred(it.text) && it.text.length > 1, `${s.id}: ${it.text}`); }
  }
});

// ---------- Learn Gurmukhi / Punjabi ----------
const pagesOf = (i) => stepPages(d, i);
test('every page of every course step has a script in both voices that ends with what to do next', () => {
  COURSE.forEach((s, i) => {
    const pages = pagesOf(i);
    pages.forEach((p, k) => {
      for (const lang of ['hi-IN', 'en-IN']) {
        const last = k === pages.length - 1;
        const items = punjabiPage(s, k, p, last, lang, V, LETTERS);
        assert.ok(items.length >= 2, `${s.id} page ${k} ${lang}`);
        assert.equal(items.at(-1).kind, 'next');
        const end = s.kind === 'gurbani' || s.kind === 'moolmantar' ? 'lastRead' : 'lastPage'; // the Gurbani steps have no check
        assert.equal(texts(items.filter((i) => i.kind === 'next')).join(' '), last ? V.LINES[lang === 'hi-IN' ? 'hi' : 'en'][end] : V.LINES[lang === 'hi-IN' ? 'hi' : 'en'].nextPage);
        for (const it of items) assert.ok(!GURMUKHI.test(it.text) && !isSacred(it.text), `${s.id} page ${k}: ${it.text}`);
        if (lang === 'hi-IN') for (const it of items) assert.ok(!LATIN.test(it.text), `${s.id} page ${k}: ${it.text}`);
      }
    });
  });
});
test('Gurbani words and the first lines of Gurbani are never read: a fixed, respectful line instead', () => {
  for (const id of ['gurbani', 'moolmantar']) {
    const i = COURSE.findIndex((s) => s.id === id), s = COURSE[i];
    pagesOf(i).forEach((p, k) => {
      for (const lang of ['hi-IN', 'en-IN']) {
        const said = texts(punjabiPage(s, k, p, false, lang, V, LETTERS)).join(' ');
        // Not the Roman words of the page either (Waheguru, Sat, Naam, Purakh...).
        for (const w of [...GURBANI_WORDS.map((g) => g.roman), ...MOOL_MANTAR.map((m) => m.roman)]) {
          if (['Guru', 'Gur'].includes(w)) continue; // "Gurbani" and "Gurdwara" are ordinary words in the lines
          assert.ok(!new RegExp(`\\b${w}\\b`, 'i').test(said), `${id} page ${k} (${lang}) says ${w}`);
        }
        if (k >= s.pages.length) assert.equal(said.startsWith(lang === 'hi-IN' ? V.SACRED_PAGE.hi[0] : V.SACRED_PAGE.en[0]), true);
      }
    });
  }
});
test('letter pages: the Hindi voice says the letter name; tonal letters are never given a Hindi sound', () => {
  const i = COURSE.findIndex((s) => s.id === 'row-2'), s = COURSE[i];
  const pages = pagesOf(i);
  const page = (g) => { const k = pages.findIndex((p) => p.big === g); return texts(punjabiPage(s, k, pages[k], false, 'hi-IN', V, LETTERS)); };
  const ka = page('ਕ');
  assert.equal(ka[0], 'यह अक्षर है कक्का।');
  assert.ok(ka.includes('इसकी आवाज़ हिंदी के क जैसी है।'));
  const gha = page('ਘ');
  assert.equal(gha[0], 'यह अक्षर है घग्गा।');
  assert.ok(!gha.some((t) => t.includes('हिंदी के घ')), 'no Hindi sound for a tonal letter');
  assert.ok(gha.some((t) => t.includes('सुर नीचे गिरता है')));
  // The example word itself is never said: only that there is one.
  const row1 = COURSE.findIndex((x) => x.id === 'row-1');
  const sa = pagesOf(row1).findIndex((p) => p.big === 'ਸ');
  const said = texts(punjabiPage(COURSE[row1], sa, pagesOf(row1)[sa], false, 'hi-IN', V, LETTERS)).join(' ');
  assert.ok(!said.includes('सेब') && said.includes('रोज़ का पंजाबी शब्द'));
});
test('vowel pages name the vowel sign in Devanagari; Indian English reads the page without its Gurmukhi', () => {
  const i = COURSE.findIndex((s) => s.id === 'v-kanna'), s = COURSE[i];
  const pages = pagesOf(i);
  const built = texts(punjabiPage(s, 1, pages[1], false, 'hi-IN', V, LETTERS));
  assert.ok(built[0].includes('कन्ना'));
  const en = texts(punjabiPage(s, 0, pages[0], false, 'en-IN', V, LETTERS));
  assert.equal(en[0], 'Kanna.');
  assert.ok(en.every((t) => !GURMUKHI.test(t)));
});
test('game intros in both voices for every game', () => {
  for (const g of GAMES) {
    assert.ok(V.GAME_HI[g.id], g.id);
    const hi = texts(gameIntro(g.id, g.title, g.about, 'hi-IN', V));
    assert.equal(hi.at(-1), sentences(V.GAME_END.hi).at(-1));
    assert.equal(texts(gameIntro(g.id, g.title, g.about, 'en-IN', V))[0], `${g.title}.`);
  }
});
test('coach hints: what to look for by name, what was picked, how to fix it, and Show me', () => {
  const note = { why: 'That one is ਗ, gagga.', fix: 'Say the sound to yourself.', tip: '', cheer: 'Good try.', showMe: false, focus: 'L:ਕ', big: null, picked: null };
  const hi = texts(coachLines(note, 'hi-IN', V));
  assert.deepEqual(hi, [...sentences(V.COACH_HI.cheer[0]), 'ढूँढना है: कक्का।', ...sentences(V.COACH_HI.fix['L:'])]);
  const more = texts(coachLines({ ...note, showMe: true, big: { id: 'L:ਕ' }, picked: { id: 'L:ਗ' } }, 'hi-IN', V));
  assert.ok(more.includes('आपने चुना: गग्गा।') && more.includes(V.COACH_HI.showMe) && more[0] === sentences(V.COACH_HI.cheer[2])[0]);
  assert.ok(texts(coachLines({ ...note, focus: 'V:mukta' }, 'hi-IN', V)).includes(V.COACH_HI.mukta));
  assert.ok(texts(coachLines({ ...note, focus: 'S:pairin' }, 'hi-IN', V)).includes('ढूँढना है निशान: पैरीं अक्षर।'));
  const en = texts(coachLines(note, 'en-IN', V));
  assert.deepEqual(en, ['That one is, gagga.', 'Say the sound to yourself.', 'Good try.']);
});

// ---------- the queue: play, pause, repeat, wait ----------
const items = (...t) => t.map((x) => ({ text: x, kind: x.startsWith('Now') ? 'next' : 'say' }));
test('new items wait for Play, unless Auto-read is on', () => {
  assert.equal(load(items('a.', 'b.'), false).status, 'idle');
  assert.equal(load(items('a.', 'b.'), true).status, 'playing');
  assert.equal(load([], true).status, 'idle');
  assert.equal(play(EMPTY_QUEUE), EMPTY_QUEUE);
});
test('sentence by sentence; pause keeps the place and Play goes on from the same sentence; Repeat starts over', () => {
  let q = load(items('a.', 'b.', 'c.'), true);
  q = spoken(q);
  assert.equal(current(q).text, 'b.');
  q = pause(q);
  assert.equal(q.status, 'paused');
  assert.equal(spoken(q), q, 'a sentence ending while paused does not move on');
  q = play(q);
  assert.equal(current(q).text, 'b.');
  q = spoken(spoken(q));
  assert.equal(q.status, 'done');
  assert.equal(current(q), null);
  assert.equal(play(q).at, 0, 'Play after the end starts again');
  q = repeat(spoken(load(items('a.', 'b.'), true)));
  assert.equal(q.at, 0);
  assert.equal(q.status, 'playing');
});
test('"what next" lines: a newer one replaces one not yet said; the learner acting drops it', () => {
  let q = load(items('a.', 'Now press Sa.'), true);
  q = spoken(q); // now at "Now press Sa."
  q = prompt(q, { text: 'Now press Re.', kind: 'next' }, true);
  assert.deepEqual(texts(q.items), ['a.', 'Now press Re.']);
  assert.equal(current(q).text, 'Now press Re.');
  q = acted(q);
  assert.deepEqual(texts(q.items), ['a.']);
  assert.equal(q.status, 'done');
  // A spoken "what next" stays in the record; only unsaid ones go.
  let r = spoken(spoken(load(items('Now press Sa.', 'b.'), true)));
  r = prompt(r, { text: 'Now press Ga.', kind: 'next' }, false);
  assert.deepEqual(texts(r.items), ['Now press Sa.', 'b.', 'Now press Ga.']);
  assert.equal(r.status, 'paused', 'without Auto-read, a new prompt after the end waits for Play');
  assert.equal(prompt(r, { text: 'Now press Ma.', kind: 'next' }, true).status, 'playing');
  // While still reading the explanation, a prompt is added at the end and does not cut in.
  const s = prompt(load(items('a.', 'b.'), true), { text: 'Now press Sa.', kind: 'next' }, true);
  assert.equal(current(s).text, 'a.');
});
test('quiet rules: never over the microphone, a held note, the app playing, or a screen that is closed', () => {
  const q = load(items('a.'), true);
  const on = { ...QUIET_NONE, screen: true };
  assert.ok(canSpeak(q, on));
  for (const k of ['mic', 'note', 'listen']) { assert.ok(isQuiet({ ...on, [k]: true }), k); assert.ok(!canSpeak(q, { ...on, [k]: true }), k); }
  assert.ok(!canSpeak(q, { ...on, screen: false }));
  assert.ok(!canSpeak(pause(q), on));
  // Being made quiet does not move on: the cut-off sentence is said again afterwards.
  assert.equal(current(q).text, 'a.');
});

// ---------- voice, speed and saved preferences ----------
test('the Hindi voice: hi-IN first, better quality first, any Hindi voice next; missing means the note shows', () => {
  const vs = [
    { identifier: 'en', language: 'en-US' }, { identifier: 'hi1', language: 'hi-IN', quality: 'Default' },
    { identifier: 'hi2', language: 'hi_IN', quality: 'Enhanced' }, { identifier: 'enin', language: 'en-IN' },
  ];
  assert.equal(pickVoice(vs, 'hi-IN').identifier, 'hi2');
  assert.equal(pickVoice(vs, 'en-IN').identifier, 'enin');
  assert.equal(pickVoice([{ identifier: 'h', language: 'hin-IND' }], 'hi-IN').identifier, 'h');
  assert.equal(voiceStatus(vs, 'hi-IN'), 'ok');
  assert.equal(voiceStatus([{ identifier: 'en', language: 'en-US' }], 'hi-IN'), 'missing');
  assert.equal(voiceStatus([{ identifier: 'en', language: 'en-US' }], 'en-IN'), 'ok', 'another English voice will do');
  assert.equal(voiceStatus([], 'hi-IN'), 'unknown');
  assert.equal(voiceStatus(null, 'hi-IN'), 'unknown');
  assert.ok(!mayPlay('missing', 'hi-IN'), 'Hindi text is never read by a voice that cannot speak Hindi');
  assert.ok(mayPlay('unknown', 'hi-IN') && mayPlay('ok', 'hi-IN') && mayPlay('missing', 'en-IN'));
});
test('preferences: off, the app language, normal speed and no Auto-read by default; bad saved data falls back', () => {
  assert.deepEqual(DEFAULT_PREFS, { on: false, lang: null, speed: 'normal', auto: false });
  assert.deepEqual(parsePrefs(null), DEFAULT_PREFS);
  assert.deepEqual(parsePrefs('not json'), DEFAULT_PREFS);
  assert.deepEqual(parsePrefs('[1]'), DEFAULT_PREFS);
  assert.deepEqual(parsePrefs(JSON.stringify({ on: 'yes', lang: 'fr', speed: 9, auto: 1 })), DEFAULT_PREFS);
  assert.deepEqual(parsePrefs(JSON.stringify({ on: true, lang: 'en-IN', speed: 'slow', auto: true })), { on: true, lang: 'en-IN', speed: 'slow', auto: true });
  // M26: an English app gets the English voice, a Hindi one Hindi, and a Punjabi one the nearest there is (Hindi).
  assert.deepEqual(['en', 'hi', 'pa', 'xx'].map(voiceLangFor), ['en-IN', 'hi-IN', 'hi-IN', 'en-IN']);
  // Hindi was saved for everyone who touched any switch before, so only a marked Hindi counts as chosen.
  assert.equal(parsePrefs(JSON.stringify({ on: true, lang: 'hi-IN', speed: 'normal', auto: false })).lang, null);
  for (const lang of ['hi-IN', 'en-IN', null]) assert.equal(parsePrefs(savePrefs({ ...DEFAULT_PREFS, lang })).lang, lang, 'a choice is kept');
  const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
  assert.match(read('./store.ts'), /saved\.lang \?\? voiceLangFor\(app\)/);
  // L14: the Hear your lessons page's own bar has no Settings button, since that opens the page it is on.
  assert.match(read('../../app/voice.tsx'), /<VoiceBar voice=\{sample\} onSettings \/>/);
  assert.match(read('./components.tsx'), /\{onSettings \? null : <Pill label=\{ct\('Settings'\)\}/);
  assert.ok(rateOf('slow') < rateOf('normal') && rateOf('normal') <= 1);
});

test('no English sentence is left with a hole where its Gurmukhi was', () => {
  const said = COURSE.filter((s) => !['gurbani', 'moolmantar'].includes(s.kind)).flatMap((s) => s.pages.flatMap((p) => [p.title + '.', ...p.body].flatMap(sentences)));
  // Gurmukhi with its sound in brackets after it may go: "On Eri it makes ... (i)".
  const holed = said.filter((x) => /[\u0A00-\u0A7F]/.test(x.replace(/[\u0A00-\u0A7F]+ \([^)]*\)/g, '')) || /[+=]/.test(x));
  assert.ok(holed.length > 10);
  for (const x of holed) assert.ok(V.PUNJABI_EN_SAID[x], `${x} => ${toItems([x]).map((i) => i.text).join(' ')}`);
  for (const [x, y] of Object.entries(V.PUNJABI_EN_SAID)) { assert.ok(said.includes(x), `not in the course any more: ${x}`); assert.equal(toItems([y]).map((i) => i.text).join(' '), y); }
});

// ---------- human recordings ----------
const clips = clipList({ letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, swara: SWARA_PA });
test('one recording name for every letter, vowel sign, sign, example word and note name, all different', () => {
  assert.equal(new Set(clips.map((c) => c.file)).size, clips.length);
  assert.ok(clips.every((c) => /^[a-z0-9-]+\.m4a$/.test(c.file)), 'plain file names');
  for (const l of [...LETTERS, ...NUKTA_LETTERS]) assert.ok(clips.some((c) => c.kind === 'letter' && c.gurmukhi === l.glyph), l.glyph);
  assert.equal(clips.filter((c) => c.kind === 'vowel').length, VOWELS.length + 1);
  assert.equal(clips.filter((c) => c.kind === 'sign').length, SIGNS.length);
  assert.deepEqual(clips.filter((c) => c.kind === 'sargam').map((c) => c.file), ['sargam-sa.m4a', 'sargam-re.m4a', 'sargam-ga.m4a', 'sargam-ma.m4a', 'sargam-pa.m4a', 'sargam-dha.m4a', 'sargam-ni.m4a']);
  const words = new Set([...LETTERS.flatMap((l) => l.examples), ...VOWELS.map((v) => v.example), ...SIGNS.flatMap((s) => s.examples), ...NUKTA_LETTERS.flatMap((l) => l.examples)].map((w) => w.word));
  assert.equal(clips.filter((c) => c.kind === 'word').length, words.size);
  assert.ok(!clips.some((c) => c.gurmukhi.includes('ੴ')), 'nothing from the first lines of Gurbani');
});
test('docs/VOICE-RECORDING-LIST.md lists every file name the app looks for', () => {
  const doc = readFileSync(new URL('../../docs/VOICE-RECORDING-LIST.md', import.meta.url), 'utf8');
  for (const c of clips) assert.ok(doc.includes(c.file), c.file);
});
test('Hear it finds the right recordings for a page, and none on sacred pages', () => {
  const r2 = COURSE.findIndex((s) => s.id === 'row-2'), pages = pagesOf(r2);
  const k = pages.findIndex((p) => p.big === 'ਕ');
  assert.deepEqual(pageClips(COURSE[r2], k, pages[k], clips).map((c) => c.file), ['letter-06-kakka.m4a']);
  const vk = COURSE.findIndex((s) => s.id === 'v-kanna');
  assert.deepEqual(pageClips(COURSE[vk], 0, pagesOf(vk)[0], clips).map((c) => c.file), ['vowel-kanna.m4a']);
  const sp = COURSE.findIndex((s) => s.id === 's-pairin');
  assert.equal(pageClips(COURSE[sp], 0, pagesOf(sp)[0], clips).length, 1);
  const g = COURSE.findIndex((s) => s.id === 'gurbani');
  assert.ok(pagesOf(g).every((p, i) => pageClips(COURSE[g], i, p, clips).length === 0));
  assert.deepEqual(sargamClips('ਸਾ ਰੇ ਗਾ', SWARA_PA, clips).map((c) => c.file), ['sargam-sa.m4a', 'sargam-re.m4a', 'sargam-ga.m4a']);
  assert.deepEqual(sargamClips(undefined, SWARA_PA, clips), []);
});
test('no recordings are bundled yet, so no Hear it button shows', () => {
  const src = readFileSync(new URL('./recordings.ts', import.meta.url), 'utf8');
  assert.match(src, /RECORDINGS: Record<string, number> = \{\};/);
});

// ---------- review marks and wiring ----------
test('Hindi and Punjabi text is marked for review, and the switch is off by default everywhere', () => {
  assert.match(V.HI_REVIEW, /needs review/);
  const src = readFileSync(new URL('./scripts.ts', import.meta.url), 'utf8');
  assert.match(src, /NEEDS REVIEW BY A NATIVE HINDI SPEAKER/);
  const content = readFileSync(new URL('../content.tsx', import.meta.url), 'utf8');
  assert.match(content, /feat_voice: 'off'/);
  const server = readFileSync(new URL('../../backend/server.js', import.meta.url), 'utf8');
  assert.ok(server.includes("key: 'feat_voice'") && !/MVP_ON = \[[^\]]*feat_voice/.test(server));
});

console.log(`\n${n} voice tests passed`);
