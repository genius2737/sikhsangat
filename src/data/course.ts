// Learn Gurmukhi / Punjabi course: the words on each step, written for someone who has never seen Gurmukhi.
// NEEDS REVIEW BY A PUNJABI SPEAKER: every Gurmukhi word, Roman spelling, meaning and pronunciation note in this file
// (see docs/LEARN-GURMUKHI-PUNJABI.md, "Course checklist"). All of it is written for this app; nothing is copied.
// The Mool Mantar text was checked against BaniDB (api.banidb.com/v2/angs/1, verse 1) on 2026-10-25.
// Letter names, sounds and example words come from ./gurmukhi.ts.

export type Term = { term: string; meaning: string };
// One screen of a lesson. `big` is shown very large; `say` is what Hear it reads (only when the phone has a Punjabi voice).
// Gurbani pages have `recording` instead of `say`: the text whose recording by a person may be played there. No computer
// voice ever reads it (src/learn/sacred.ts), so with no recording the page says so and there is nothing to press.
// `about`: what the page teaches, as review keys ('letter:ਸ', 'word:w12'), for the small Try it under it. Built pages only.
export type Page = { title: string; body: string[]; big?: string; roman?: string; say?: string; recording?: string; terms?: Term[]; about?: string[] };
export type StepKind = 'intro' | 'letters' | 'vowel' | 'sign' | 'joining' | 'words' | 'gurbani' | 'moolmantar';
export type StepSpec = {
  id: string;
  kind: StepKind;
  title: string;
  gurmukhi?: string;
  summary: string; // one line on the step list
  letters?: string[]; // letters steps: the letters taught
  vowel?: string; // vowel steps: a VOWELS name, or 'mukta'
  sign?: 'bindi' | 'tippi' | 'adhak' | 'pairin';
  pages: Page[]; // read before the letter, sign or word pages that the course builds from the data
};

// Words you meet in Gurbani and at the Gurdwara, in today's spelling. Gurbani itself writes some of them
// differently (ਸਿਖ with no addak, ਸੰਗਤਿ, ਅਰਦਾਸਿ); see docs/CONTENT-REVIEW.md, sign-off list.
export type GurbaniWord = { id: string; gurmukhi: string; roman: string; english: string; note?: string };
export const GURBANI_WORDS: GurbaniWord[] = [
  { id: 'g1', gurmukhi: 'ਵਾਹਿਗੁਰੂ', roman: 'Waheguru', english: 'the Wonderful Guru; the Sikh name for God', note: 'ਵਾ + ਹਿ + ਗੁ + ਰੂ. The sihari on ਹ is said lightly: Wahe-guru.' },
  { id: 'g2', gurmukhi: 'ਗੁਰੂ', roman: 'Guru', english: 'the teacher who brings light; the Guru' },
  { id: 'g3', gurmukhi: 'ਸਤਿਗੁਰੂ', roman: 'Satguru', english: 'the True Guru' },
  { id: 'g4', gurmukhi: 'ਸਿੱਖ', roman: 'Sikh', english: 'a learner, a follower of the Guru' },
  { id: 'g5', gurmukhi: 'ਨਾਮ', roman: 'Naam', english: 'the Name; remembering God' },
  { id: 'g6', gurmukhi: 'ਬਾਣੀ', roman: 'Baani', english: 'the sacred words, as in Gurbani' },
  { id: 'g7', gurmukhi: 'ਗੁਰਬਾਣੀ', roman: 'Gurbaani', english: 'the words of the Gurus' },
  { id: 'g8', gurmukhi: 'ਹੁਕਮ', roman: 'Hukam', english: 'the order or will of God' },
  { id: 'g9', gurmukhi: 'ਸੇਵਾ', roman: 'Sevaa', english: 'selfless service' },
  { id: 'g10', gurmukhi: 'ਸੰਗਤ', roman: 'Sangat', english: 'people who gather together, the congregation' },
  { id: 'g11', gurmukhi: 'ਕੀਰਤਨ', roman: 'Keertan', english: 'singing the Guru\'s words' },
  { id: 'g12', gurmukhi: 'ਅਰਦਾਸ', roman: 'Ardaas', english: 'prayer, asking with humility' },
  { id: 'g13', gurmukhi: 'ਅਕਾਲ', roman: 'Akaal', english: 'beyond time, never dying' },
  { id: 'g14', gurmukhi: 'ਸਤਿ', roman: 'Sat', english: 'true, always there', note: 'The sihari at the end is not said: Sat.' },
  { id: 'g15', gurmukhi: 'ਖਾਲਸਾ', roman: 'Khaalsaa', english: 'the Khalsa, the Guru\'s own' },
];

// Mool Mantar, word by word. `meaning` is a short plain explanation written for this app, not a translation from a book.
export type MoolWord = { gurmukhi: string; roman: string; meaning: string; note?: string };
export const MOOL_MANTAR_TEXT = 'ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਨਿਰਭਉ ਨਿਰਵੈਰੁ ਅਕਾਲ ਮੂਰਤਿ ਅਜੂਨੀ ਸੈਭੰ ਗੁਰ ਪ੍ਰਸਾਦਿ ॥';
export const MOOL_MANTAR: MoolWord[] = [
  { gurmukhi: 'ੴ', roman: 'Ik Oankaar', meaning: 'There is One. The One Creator is in everything.', note: 'A special sign: ੧ (the number one, "ik") joined to ਓ ("oankaar") with a long line over the top.' },
  { gurmukhi: 'ਸਤਿ', roman: 'Sat', meaning: 'True; always there.', note: 'The sihari at the end is not said out loud.' },
  { gurmukhi: 'ਨਾਮੁ', roman: 'Naam', meaning: 'Name. Together, ਸਤਿ ਨਾਮੁ: whose Name is true.', note: 'The aunkar at the end is grammar, not a sound: say "Naam".' },
  { gurmukhi: 'ਕਰਤਾ', roman: 'Kartaa', meaning: 'The one who makes everything; the Creator.' },
  { gurmukhi: 'ਪੁਰਖੁ', roman: 'Purakh', meaning: 'The being who is present in all.', note: 'The end aunkar is not said: "Purakh".' },
  { gurmukhi: 'ਨਿਰਭਉ', roman: 'Nirbhau', meaning: 'Without fear.' },
  { gurmukhi: 'ਨਿਰਵੈਰੁ', roman: 'Nirvair', meaning: 'Without hate for anyone.', note: 'The end aunkar is not said: "Nirvair".' },
  { gurmukhi: 'ਅਕਾਲ', roman: 'Akaal', meaning: 'Beyond time; never dies.' },
  { gurmukhi: 'ਮੂਰਤਿ', roman: 'Moorat', meaning: 'Form, being. Together, ਅਕਾਲ ਮੂਰਤਿ: a being beyond time.', note: 'The end sihari is not said: "Moorat".' },
  { gurmukhi: 'ਅਜੂਨੀ', roman: 'Ajooni', meaning: 'Not born; beyond birth and death.' },
  { gurmukhi: 'ਸੈਭੰ', roman: 'Saibhang', meaning: 'Exists by itself; made by no one.' },
  { gurmukhi: 'ਗੁਰ', roman: 'Gur', meaning: 'The Guru.' },
  { gurmukhi: 'ਪ੍ਰਸਾਦਿ', roman: 'Parsaad', meaning: 'By grace. Together, ਗੁਰ ਪ੍ਰਸਾਦਿ: known by the Guru\'s grace.', note: 'The end sihari is not said: "Parsaad".' },
];

const vowelStep = (vowel: string, title: string, gurmukhi: string, summary: string, pages: Page[]): StepSpec => ({ id: 'v-' + vowel, kind: 'vowel', vowel, title, gurmukhi, summary, pages });
const signStep = (sign: StepSpec['sign'] & string, title: string, gurmukhi: string, summary: string, pages: Page[]): StepSpec => ({ id: 's-' + sign, kind: 'sign', sign, title, gurmukhi, summary, pages });
const row = (n: number, letters: string[], about: string, extra: string[] = []): StepSpec => ({
  id: 'row-' + n, kind: 'letters', letters, title: `Letters, row ${n}`, gurmukhi: letters.join(' '), summary: about,
  pages: [{ title: `Row ${n} of the 35 letters`, big: letters.join(' '), body: [about, ...extra, 'Next, one page for each letter: its name, its sound written in English letters, and an everyday word that uses it.'] }],
});

export const COURSE: StepSpec[] = [
  {
    id: 'intro', kind: 'intro', title: 'What is Gurmukhi?', gurmukhi: 'ਗੁਰਮੁਖੀ', summary: 'The letters Punjabi is written in, and how to read them.',
    pages: [
      { title: 'Welcome', big: 'ਗੁਰਮੁਖੀ', roman: 'Gurmukhi', body: ['Gurmukhi is the set of letters used to write Punjabi.', 'It is also the writing of Gurbani, the words of the Sikh Gurus. By the end of this course you will read the first lines of Gurbani yourself.'],
        terms: [{ term: 'Gurmukhi', meaning: 'the letters Punjabi is written in (say: gur-mu-khee)' }, { term: 'Punjabi', meaning: 'the language spoken in Punjab and by Punjabis all over the world' }, { term: 'Gurbani', meaning: 'the words of the Sikh Gurus, in the Guru Granth Sahib' }] },
      { title: 'Left to right', body: ['Gurmukhi is read from left to right, like English.', 'There are no capital letters. Each letter has one shape.'] },
      { title: 'The line on top', big: 'ਘਰ', roman: 'ghar (home)', body: ['Most letters have a line along the top. In a word, these lines join up, so the word looks like it hangs from one line.', 'The word above is two letters, ਘ and ਰ, joined by the top line.'] },
      { title: 'Letters and signs', big: 'ਕ  ਕਾ', roman: 'ka   kaa', body: ['There are 35 main letters. Each one is a sound.', 'Small signs added around a letter change its vowel sound, like the line after ਕ that turns "ka" into "kaa".', 'You will learn the letters first, a few at a time, then the signs one by one.'],
        terms: [{ term: 'letter (akhar, ਅੱਖਰ)', meaning: 'one of the 35 main shapes' }, { term: 'vowel sound', meaning: 'a sound like a, ee, oo or o, that you can hold' }] },
      { title: 'How this course works', body: ['Every step is short. Read the pages, using Back and Repeat as often as you like.', 'Then a quick check of a few questions. Pass it and go on to the next step. If not, read the step again; there is no limit and no hurry. Every step is open, so you can also go straight to the one you want.', 'After the check, Play a game uses only what you have learned so far. Letters you find hard come back later for review.', 'Everything is saved on this phone and works without the internet.'] },
    ],
  },
  {
    id: 'carriers', kind: 'letters', letters: ['ੳ', 'ਅ', 'ੲ'], title: 'Ura, Aira, Eri', gurmukhi: 'ੳ ਅ ੲ', summary: 'The three letters that carry vowel sounds.',
    pages: [{ title: 'The first three letters', big: 'ੳ ਅ ੲ', roman: 'Ura   Aira   Eri', body: ['The 35 letters start with these three. Their names are Ura, Aira and Eri (also spelled oorha, airha and eerhi).', 'They are special: they carry vowel sounds. When a word starts with a vowel sound, like "a" or "ee", it starts with one of these.', 'Aira on its own says a short "a". Ura and Eri are almost always written with a vowel sign, which you will learn later.'],
      terms: [{ term: 'vowel carrier', meaning: 'a letter whose job is to hold a vowel sound at the start of a word or syllable' }] }],
  },
  row(1, ['ੳ', 'ਅ', 'ੲ', 'ਸ', 'ਹ'], 'Row 1: the three vowel carriers you know, then ਸ (s) and ਹ (h).', ['Only ਸ and ਹ are new here.']),
  row(2, ['ਕ', 'ਖ', 'ਗ', 'ਘ', 'ਙ'], 'Row 2: sounds made at the back of the mouth, like k and g.', ['Some letters are said "with a puff of air": hold your hand in front of your mouth and you feel the air. Others have a "falling tone": the voice drops a little, like a sigh.']),
  row(3, ['ਚ', 'ਛ', 'ਜ', 'ਝ', 'ਞ'], 'Row 3: sounds made with the middle of the tongue, like ch and j.'),
  row(4, ['ਟ', 'ਠ', 'ਡ', 'ਢ', 'ਣ'], 'Row 4: sounds made with the tongue curled back to touch the roof of the mouth.', ['English has no exact match. Curl the tip of your tongue up and back, then say t or d.']),
  row(5, ['ਤ', 'ਥ', 'ਦ', 'ਧ', 'ਨ'], 'Row 5: sounds made with the tongue against the top teeth.', ['Compare with row 4: here the tongue stays flat and touches the teeth.']),
  row(6, ['ਪ', 'ਫ', 'ਬ', 'ਭ', 'ਮ'], 'Row 6: sounds made with the lips, like p, b and m.'),
  row(7, ['ਯ', 'ਰ', 'ਲ', 'ਵ', 'ੜ'], 'Row 7: the last five letters. After this you know all 35.'),
  vowelStep('mukta', 'No sign (mukta)', 'ਮੁਕਤਾ', 'Every letter has a short "a" of its own.', [
    { title: 'Letters with no sign', big: 'ਕ  ਘਰ', roman: 'ka   ghar', body: ['A letter with no vowel sign has a short "a" sound in it: ਕ says "ka", ਮ says "ma".', 'This is called mukta. It is the first of the vowel signs, and it has no shape at all.', 'At the end of a word the "a" is usually not said: ਘਰ is "ghar", not "ghara".'],
      terms: [{ term: 'mukta (ਮੁਕਤਾ)', meaning: 'no vowel sign; the letter says its short "a"' }, { term: 'lagan matra (ਲਗਾਂ ਮਾਤਰਾਂ)', meaning: 'the vowel signs: small marks added to a letter to change its vowel sound' }] },
  ]),
  vowelStep('kanna', 'Kanna ਾ', 'ਕੰਨਾ', 'A standing line after the letter: aa.', [
    { title: 'Kanna', big: 'ਕਾ  ਆ', roman: 'kaa   aa', body: ['Kanna is a standing line written after the letter. It makes a long "aa", as in "father".', 'ਕ + ਾ = ਕਾ (kaa). On Aira it makes ਆ (aa).'], terms: [{ term: 'kanna (ਕੰਨਾ)', meaning: 'the vowel sign ਾ, says "aa"' }] },
  ]),
  vowelStep('sihari', 'Sihari ਿ', 'ਸਿਹਾਰੀ', 'Written before the letter, said after it: i.', [
    { title: 'Sihari', big: 'ਕਿ  ਇ', roman: 'ki   i', body: ['Sihari is a line with a hook, written BEFORE the letter. But it is said AFTER it: ਕਿ is "ki", a short i as in "sit".', 'This is the only sign that goes before its letter. Read the letter first, then the sound.', 'On Eri it makes ਇ (i).'], terms: [{ term: 'sihari (ਸਿਹਾਰੀ)', meaning: 'the vowel sign ਿ, says a short "i"' }] },
  ]),
  vowelStep('bihari', 'Bihari ੀ', 'ਬਿਹਾਰੀ', 'A hooked line after the letter: ee.', [
    { title: 'Bihari', big: 'ਕੀ  ਈ', roman: 'kee   ee', body: ['Bihari is a line with a hook, written AFTER the letter. It says a long "ee", as in "see".', 'Sihari (before) is short i; bihari (after) is long ee.', 'On Eri it makes ਈ (ee).'], terms: [{ term: 'bihari (ਬਿਹਾਰੀ)', meaning: 'the vowel sign ੀ, says "ee"' }] },
  ]),
  vowelStep('aunkar', 'Aunkar ੁ', 'ਔਂਕੜ', 'One small hook under the letter: u.', [
    { title: 'Aunkar', big: 'ਕੁ  ਉ', roman: 'ku   u', body: ['Aunkar is one small hook under the letter. It says a short "u", as in "put".', 'On Ura it makes ਉ (u).'], terms: [{ term: 'aunkar (ਔਂਕੜ)', meaning: 'the vowel sign ੁ, says a short "u"' }] },
  ]),
  vowelStep('dulainkar', 'Dulainkar ੂ', 'ਦੁਲੈਂਕੜ', 'Two small hooks under the letter: oo.', [
    { title: 'Dulainkar', big: 'ਕੂ  ਊ', roman: 'koo   oo', body: ['Dulainkar is two small hooks under the letter. It says a long "oo", as in "moon".', 'One hook (aunkar) is short u; two hooks (dulainkar) is long oo.', 'On Ura it makes ਊ (oo).'], terms: [{ term: 'dulainkar (ਦੁਲੈਂਕੜ)', meaning: 'the vowel sign ੂ, says "oo"' }] },
  ]),
  vowelStep('lavan', 'Lavan ੇ', 'ਲਾਂਵ', 'One stroke on top: e.', [
    { title: 'Lavan', big: 'ਕੇ  ਏ', roman: 'ke   e', body: ['Lavan is one small stroke on top of the letter. It says "e", as in "they".', 'On Eri it makes ਏ (e).'], terms: [{ term: 'lavan (ਲਾਂਵ)', meaning: 'the vowel sign ੇ, says "e"' }] },
  ]),
  vowelStep('dulavan', 'Dulavan ੈ', 'ਦੁਲਾਂਵ', 'Two strokes on top: ai.', [
    { title: 'Dulavan', big: 'ਕੈ  ਐ', roman: 'kai   ai', body: ['Dulavan is two small strokes on top. It says "ai", as in "hair".', 'One stroke (lavan) is "e"; two strokes (dulavan) is "ai".', 'On Aira it makes ਐ (ai).'], terms: [{ term: 'dulavan (ਦੁਲਾਂਵ)', meaning: 'the vowel sign ੈ, says "ai"' }] },
  ]),
  vowelStep('hora', 'Hora ੋ', 'ਹੋੜਾ', 'A curl on top: o.', [
    { title: 'Hora', big: 'ਕੋ  ਓ', roman: 'ko   o', body: ['Hora is a small curl on top of the letter. It says "o", as in "go".', 'On Ura it makes ਓ (o). Notice that ਓ has its own open shape on top.'], terms: [{ term: 'hora (ਹੋੜਾ)', meaning: 'the vowel sign ੋ, says "o"' }] },
  ]),
  vowelStep('kanaura', 'Kanaura ੌ', 'ਕਨੌੜਾ', 'A double curl on top: au.', [
    { title: 'Kanaura', big: 'ਕੌ  ਔ', roman: 'kau   au', body: ['Kanaura has two parts on top. It says "au", as in "saw".', 'On Aira it makes ਔ (au).', 'That is all ten vowel signs. You can now read many words.'], terms: [{ term: 'kanaura (ਕਨੌੜਾ)', meaning: 'the vowel sign ੌ, says "au"' }] },
  ]),
  signStep('bindi', 'Bindi ਂ', 'ਬਿੰਦੀ', 'A dot on top: the sound goes through the nose.', [
    { title: 'Bindi', big: 'ਮਾਂ', roman: 'maan (mother)', body: ['Bindi is a small dot on the top right. It makes the vowel go through the nose, like the end of the French word "bon".', 'It goes with these vowel signs: kanna, bihari, lavan, dulavan, hora and kanaura. It is also used on ਉ and ਊ, as in ਉਂਗਲ (ungal, finger).', 'ਮਾ is "maa"; ਮਾਂ is "maan", with the sound in the nose.'], terms: [{ term: 'bindi (ਬਿੰਦੀ)', meaning: 'the dot ਂ that makes a vowel nasal' }, { term: 'nasal', meaning: 'said partly through the nose' }] },
  ]),
  signStep('tippi', 'Tippi ੰ', 'ਟਿੱਪੀ', 'A small curve on top: adds n or m.', [
    { title: 'Tippi', big: 'ਅੰਬ', roman: 'amb (mango)', body: ['Tippi is a small curve on top. It adds an "n" or "m" sound.', 'It goes with no sign (mukta), sihari, aunkar and dulainkar, as in ਮੂੰਹ (moonh, mouth).', 'Bindi and tippi do a similar job; which one is used depends on the vowel.'], terms: [{ term: 'tippi (ਟਿੱਪੀ)', meaning: 'the curve ੰ that adds n or m' }] },
  ]),
  signStep('adhak', 'Addak ੱ', 'ਅੱਧਕ', 'A small mark on top: say the next letter twice.', [
    { title: 'Addak', big: 'ਬਿੱਲੀ', roman: 'billi (cat)', body: ['Addak is a small curved mark on top (also spelled adhak). It doubles the NEXT letter: you hold it a moment, firmly.', 'ਬਿਲੀ would be "bi-li"; ਬਿੱਲੀ is "bil-li".'], terms: [{ term: 'addak (ਅੱਧਕ)', meaning: 'the mark ੱ that doubles the next letter' }] },
  ]),
  signStep('pairin', 'Pairin letters', 'ਪੈਰੀਂ ਅੱਖਰ', 'Small letters joined at the foot.', [
    { title: 'Letters at the foot', big: 'ਪ੍ਰ  ੜ੍ਹ', roman: 'pr   rh', body: ['Three letters can be written small, under another letter: ਰ, ਹ and ਵ. These are called pairin letters ("at the feet").', 'Pairin rara joins an r to the sound: ਪ੍ਰ is "pr", as in ਪ੍ਰੀਤ (preet, love).', 'Pairin haha gives a tone rather than a clear h: ਪੜ੍ਹਨਾ (parhnaa, to read).', 'Pairin vava is rare today.'], terms: [{ term: 'pairin (ਪੈਰੀਂ)', meaning: 'a small letter joined under another one' }] },
  ]),
  {
    id: 'joining', kind: 'joining', title: 'Joining letters into words', gurmukhi: 'ਸ਼ਬਦ ਜੋੜਨਾ', summary: 'Read a word one letter-and-sign at a time.',
    pages: [
      { title: 'Read in pieces', big: 'ਕਿਤਾਬ', roman: 'ki - taa - b', body: ['A word is a row of letters, each with its signs. Read each letter with its sign, left to right, then put them together.', 'ਕਿ (ki) + ਤਾ (taa) + ਬ (b) = ਕਿਤਾਬ, "kitaab", a book.', 'Remember: sihari is written before its letter but said after.'] },
      { title: 'The end of a word', big: 'ਘਰ  ਕਮਲ', roman: 'ghar   kamal', body: ['The short "a" of the last letter is usually not said.', 'Read slowly at first. Speed comes by itself.'] },
      { title: 'Build it', body: ['In the check you will build words from bubbles. Each bubble is one letter with its signs. Tap them in order, left to right.'] },
    ],
  },
  {
    id: 'words', kind: 'words', title: 'Short everyday words', gurmukhi: 'ਸ਼ਬਦ', summary: 'Read common words and say what they mean.',
    pages: [{ title: 'Words you can read', body: ['You know all the letters and signs you need. Next come everyday words: family, food, the home.', 'Read each one in pieces, then check the meaning.'] }],
  },
  {
    id: 'gurbani', kind: 'gurbani', title: 'Gurbani words', gurmukhi: 'ਗੁਰਬਾਣੀ ਦੇ ਸ਼ਬਦ', summary: 'Waheguru and other words from Gurbani.',
    pages: [{ title: 'Words from Gurbani', big: 'ਵਾਹਿਗੁਰੂ', roman: 'Waheguru', body: ['Now some words you will meet in Gurbani and at the Gurdwara.', 'Gurbani is read with respect. Many people cover their head and sit calmly when they read it.', 'In Gurbani, a sihari or aunkar at the very end of a word is often grammar, not a sound. The notes tell you when.'], terms: [{ term: 'Gurdwara', meaning: 'a Sikh place of worship' }] }],
  },
  {
    id: 'moolmantar', kind: 'moolmantar', title: 'Mool Mantar, word by word', gurmukhi: 'ਮੂਲ ਮੰਤਰ', summary: 'The first lines of the Guru Granth Sahib.',
    pages: [
      { title: 'The Mool Mantar', big: MOOL_MANTAR_TEXT, body: ['These are the first words of the Guru Granth Sahib. Mool Mantar means "the root teaching".', 'The steps before this teach every letter and sign in it except the first one, ੴ, which comes next. Then one word at a time, with what it means.', 'Please ask a Giani or teacher to listen to you read it; that is the best way to learn the right sound.'],
        terms: [{ term: 'Mool Mantar (ਮੂਲ ਮੰਤਰ)', meaning: 'the opening lines of the Guru Granth Sahib' }, { term: 'Guru Granth Sahib', meaning: 'the holy book of the Sikhs, honoured as the living Guru' }, { term: 'Giani', meaning: 'a person learned in Gurbani' }] },
      { title: 'The end mark', big: '॥', body: ['Two standing lines mark the end of a line in Gurbani. It is not said out loud; just pause.'], terms: [{ term: 'double danda (॥)', meaning: 'the mark at the end of a line of Gurbani' }] },
    ],
  },
];

// The quick check after "What is Gurmukhi?". The first option is the right one; the course shuffles them.
export const INTRO_CHECK: { q: string; options: string[]; explain: string }[] = [
  { q: 'Which way is Gurmukhi read?', options: ['Left to right', 'Right to left', 'Top to bottom'], explain: 'Gurmukhi is read from left to right, like English.' },
  { q: 'How many main letters are there?', options: ['35', '26', '10'], explain: 'There are 35 main letters.' },
  { q: 'What joins the letters of a word?', options: ['The line along the top', 'A dot between them', 'Nothing at all'], explain: 'The top lines of the letters join into one line.' },
  { q: 'What does a vowel sign do?', options: ['Changes the vowel sound', 'Makes a capital letter', 'Ends a sentence'], explain: 'A vowel sign changes the sound, like ਕ "ka" to ਕਾ "kaa".' },
];

// How to write any letter, shown with each letter page. A general guide only, not a per-letter stroke order.
export const WRITING_TIP = 'To write it: draw the body of the letter first, from the left, then the line along the top. Trace it a few times in the game.';
