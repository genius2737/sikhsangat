// Start here: the step-by-step harmonium tutor for a complete beginner. Ten chapters (H1 to H10) of short numbered steps
// that open one after another. Each step: a short explanation with a drawing, Listen, Now you try, then a one-line recap.
// Data only (no imports), so src/harmonium/course.test.mjs can load it in Node; the rules that use it are in
// src/harmonium/logic.ts, and src/harmonium/hooks.ts joins the two. All text here was written for this app. Its Punjabi and
// Hindi are in ./lessonStrings.ts, by the English sentence: a sentence changed here needs its two drafts there (a test says which).

// Punjabi words here have not been checked by a Punjabi speaker yet. The app shows this beside every Gurmukhi word.
export const PA_REVIEW = 'needs review';
export { SWARA_PA } from './basics.ts'; // data too, and without imports

// ---------- plain-words glossary ----------
// `match` finds the word in step text. The first step that uses a word must list it in `words`, so the word is
// explained right there, the first time a learner meets it (checked by the tests).
export type Term = { id: string; term: string; plain: string; pa?: string; match: RegExp };
export const GLOSSARY: Term[] = [
  { id: 'harmonium', term: 'Harmonium', plain: 'A wooden box of reeds. Air from the bellows makes a reed sing when you press its key.', pa: 'ਹਾਰਮੋਨੀਅਮ (ਵਾਜਾ)', match: /\bharmoniums?\b/i },
  { id: 'reed', term: 'Reed', plain: 'A thin metal strip inside the harmonium. Air makes it shake, and that makes the sound.', match: /\breeds?\b/i },
  { id: 'bellows', term: 'Bellows', plain: 'The folding part at the back. Opening and closing it pushes air in.', pa: 'ਧੌਂਕਣੀ', match: /\bbellows\b/i },
  { id: 'key', term: 'Key', plain: 'One of the black or white bars you press. Each key plays one note.', match: /\bkeys?\b/i },
  { id: 'note', term: 'Note', plain: 'One musical sound that stays at one height (not higher, not lower).', match: /\bnotes?\b/i },
  { id: 'kirtan', term: 'Kirtan', plain: 'Singing the shabads of Gurbani with music, as in the Gurdwara.', pa: 'ਕੀਰਤਨ', match: /\bkirtan\b/i },
  { id: 'stop', term: 'Stop', plain: 'A knob on the harmonium. Pull it out to let air reach a set of reeds.', match: /\bstops?\b/i },
  { id: 'drone', term: 'Drone', plain: 'One note that keeps sounding by itself, under everything you play.', match: /\bdrones?\b/i },
  { id: 'sa', term: 'Sa', plain: 'The home note. Most music starts and ends on Sa.', pa: 'ਸਾ', match: /\bSa\b/ },
  { id: 'middle-sa', term: 'Middle Sa', plain: 'The Sa near the middle of the keyboard. In this app it has an orange stripe.', match: /\bmiddle Sa\b/i },
  { id: 'octave', term: 'Octave', plain: 'The keys from one Sa up to the next Sa: twelve keys. Saptak in Punjabi and Hindi.', pa: 'ਸਪਤਕ', match: /\boctaves?\b/i },
  { id: 'swara', term: 'Swara (sur)', plain: 'Another word for a note. The seven swaras are Sa, Re, Ga, Ma, Pa, Dha and Ni.', pa: 'ਸੁਰ', match: /\bswaras?\b/i },
  { id: 'sargam', term: 'Sargam', plain: 'The note names said or written in order: Sa Re Ga Ma Pa Dha Ni.', pa: 'ਸਰਗਮ', match: /\bsargam\b/i },
  { id: 'shuddh', term: 'Shuddh', plain: 'The plain, natural form of a note. Here, the white keys.', pa: 'ਸ਼ੁੱਧ', match: /\bshuddh\b/i },
  { id: 'komal', term: 'Komal', plain: 'The soft form of Re, Ga, Dha or Ni: one key to the left, a little lower. Underlined in this app.', pa: 'ਕੋਮਲ', match: /\bkomal\b/i },
  { id: 'tivra', term: 'Tivra', plain: 'The sharp form of Ma: one key to the right, a little higher. A small line above it in this app.', pa: 'ਤੀਵਰ', match: /\btivra\b/i },
  { id: 'scale', term: 'Scale', plain: 'Notes played one after another in order, going up or coming down.', match: /\bscales?\b/i },
  { id: 'aroh', term: 'Aroh', plain: 'Going up the notes, from Sa towards high Sa.', pa: 'ਆਰੋਹ', match: /\baroh\b/i },
  { id: 'avroh', term: 'Avroh', plain: 'Coming down the notes, from high Sa back to Sa.', pa: 'ਅਵਰੋਹ', match: /\bavroh\b/i },
  { id: 'finger-numbers', term: 'Finger numbers', plain: 'Thumb 1, pointing finger 2, middle 3, ring 4, little finger 5.', match: /\bfinger numbers?\b/i },
  { id: 'pattern', term: 'Pattern (alankar)', plain: 'A small group of notes repeated one step higher each time. Trains the fingers and the ear.', pa: 'ਅਲੰਕਾਰ', match: /\b(patterns?|alankars?)\b/i },
  { id: 'beat', term: 'Beat', plain: 'One tick of the steady pulse in music, like one footstep when you walk.', pa: 'ਮਾਤਰਾ', match: /\bbeats?\b/i },
  { id: 'hold', term: 'Hold (dash)', plain: 'Keep the key down for one more beat. Written as a dash: -', match: /\bdash\b/i },
  { id: 'metronome', term: 'Metronome', plain: 'A clock that clicks on every beat, to help you keep steady time.', match: /\bmetronome\b/i },
  { id: 'bar-line', term: 'Bar line', plain: 'A line ( | ) in written music that only helps the eye. It takes no time.', match: /\bbar lines?\b/i },
  // Toward kirtan (H11 to H13, behind feat_harmonium_course_v2). No earlier step uses these words.
  { id: 'taal', term: 'Taal', plain: 'A cycle of beats that repeats again and again, played on the tabla in kirtan.', pa: 'ਤਾਲ', match: /\btaals?\b/i },
  { id: 'sam', term: 'Sam', plain: 'Beat 1 of a taal: the strongest beat, where each cycle starts again.', pa: 'ਸਮ', match: /\bsam\b/i },
  { id: 'tali', term: 'Tali (clap)', plain: 'A clap on a strong beat of the taal.', pa: 'ਤਾਲੀ', match: /\btali\b/i },
  { id: 'khali', term: 'Khali (wave)', plain: 'The empty beat of the taal, shown with a wave of the hand instead of a clap.', pa: 'ਖਾਲੀ', match: /\bkhali\b/i },
  { id: 'keherva', term: 'Keherva', plain: 'A taal of 8 beats in two groups of 4: clap on beat 1, wave on beat 5.', match: /\bkeherva\b/i },
  { id: 'dadra', term: 'Dadra', plain: 'A taal of 6 beats in two groups of 3: clap on beat 1, wave on beat 4.', match: /\bdadra\b/i },
  { id: 'scale-changer', term: 'Scale changer', plain: 'A part of many harmoniums that moves every key up or down together, so the same fingering fits any voice.', match: /\bscale changer\b/i },
  { id: 'riyaz', term: 'Riyaz', plain: 'Daily practice: a few minutes every day, the same warm-ups, slowly.', pa: 'ਰਿਆਜ਼', match: /\briyaz\b/i },
];
export const termOf = (id: string) => GLOSSARY.find((g) => g.id === id) ?? null;

// ---------- the steps ----------
export type PartId = 'bellows' | 'keys' | 'stops' | 'drone';
export const PARTS: { id: PartId; label: string }[] = [
  { id: 'bellows', label: 'Bellows' }, { id: 'keys', label: 'Keys' }, { id: 'stops', label: 'Stops' }, { id: 'drone', label: 'Drone stops' },
];
export type TryIt =
  | { kind: 'keys'; notation: string; count?: boolean } // play these keys in order (count: show 1 2 3 4 as you go)
  | { kind: 'parts'; parts: PartId[] } // tap these parts of the drawn harmonium in order
  | { kind: 'checks'; checks: string[] } // tick these lines in order
  | { kind: 'pump'; strokes: number } // drag the bellows pad this many times
  | { kind: 'taal'; taal: 'keherva' | 'dadra'; cycles: number }; // clap, wave or finger-tap each beat of the taal, evenly
export type StepTool = 'drone' | 'metronome' | 'sa';
export type CourseStep = {
  id: string; chapter: string; title: string;
  explain: string[]; // short paragraphs
  pa?: string; // Gurmukhi shown with the step (needs review)
  show: string; // sargam of the keys lit on the drawn keyboard ('' for no keyboard drawing)
  listen: string; // sargam the Listen button plays
  bpm: number;
  doing: string; // what to do in Now you try
  tryIt: TryIt;
  hints: string[]; // gentle hints, shown one at a time after a slip
  lead?: string; // the line the step opens with, where the recap does not suit a first look (src/harmonium/path.ts)
  recap: string; // one line
  reminder: string; // the Quick reminder
  words: string[]; // glossary ids explained in this step
  tools?: StepTool[];
};
type Chapter = { code: string; title: string; goal: string };
export const CHAPTERS: Chapter[] = [
  { code: 'H1', title: 'Meet the harmonium', goal: 'What it is and its four parts.' },
  { code: 'H2', title: 'Sitting and pumping', goal: 'How to sit, and how to move the bellows.' },
  { code: 'H3', title: 'Finding middle Sa', goal: 'Find home on the keyboard.' },
  { code: 'H4', title: 'The seven notes', goal: 'Sa Re Ga Ma Pa Dha Ni, in English letters and Gurmukhi.' },
  { code: 'H5', title: 'White and black keys', goal: 'Shuddh, komal and tivra notes.' },
  { code: 'H6', title: 'Up and down the scale', goal: 'Aroh and avroh: going up and coming down.' },
  { code: 'H7', title: 'Little patterns', goal: 'Finger numbers, then 3-note and 5-note patterns.' },
  { code: 'H8', title: 'The drone', goal: 'Play over a note that keeps sounding.' },
  { code: 'H9', title: 'Counting and keeping time', goal: 'Count 4 beats and stay steady.' },
  { code: 'H10', title: 'Play along', goal: 'Tiny exercises, then a line written in sargam.' },
];

export const COURSE: CourseStep[] = [
  // H1 Meet the harmonium
  {
    id: 'what', chapter: 'H1', title: 'What a harmonium is',
    explain: [
      'A harmonium is a small wooden box that makes music when air goes through it. Inside are thin metal strips called reeds. When air passes over a reed, it sings one note.',
      'You push air in with the bellows, the folding part at the back. You choose which reeds sing by pressing the keys at the front.',
      'In the Gurdwara the harmonium is played for kirtan, the singing of shabads. In this app the sound comes from the phone, and you play the keys with your finger.',
    ],
    pa: 'ਹਾਰਮੋਨੀਅਮ (ਵਾਜਾ)', show: 'S', listen: 'S:3', bpm: 60,
    doing: 'Press the glowing key and keep your finger on it. Lift your finger and the sound ends.',
    tryIt: { kind: 'keys', notation: 'S' },
    hints: ['The glowing key is the yellow one. Press it with one finger.', 'The sound lasts as long as you hold the key down.'],
    lead: 'Press a key and the harmonium sings one note.',
    recap: 'A harmonium is a box of reeds: air from the bellows makes them sing when you press a key.',
    reminder: 'Bellows give air. Keys choose the note. Hold a key to keep the sound.',
    words: ['harmonium', 'reed', 'bellows', 'key', 'note', 'kirtan'],
  },
  {
    id: 'parts', chapter: 'H1', title: 'The four parts',
    explain: [
      'Bellows: the folding part at the back. Your left hand opens and closes it to push air in.',
      'Keys: the black and white keys at the front. Your right hand plays them.',
      'Stops: the knobs along the front. Pull a stop out to let air reach a set of reeds. With every stop pushed in, no sound comes out.',
      'Drone stops: some harmoniums have extra knobs that keep one note sounding by itself, with no key pressed. That steady note is called a drone.',
    ],
    show: '', listen: 'S:2 G:2 P:2 S\':3', bpm: 70,
    doing: 'Tap each part of the drawing when it glows.',
    tryIt: { kind: 'parts', parts: ['bellows', 'keys', 'stops', 'drone'] },
    hints: ['Tap the part with the glowing yellow edge.', 'The parts glow in this order: bellows, keys, stops, drone stops.'],
    recap: 'Bellows for air, keys for notes, stops to open the reeds, drone stops for a note that keeps going.',
    reminder: 'Left hand: bellows. Right hand: keys. Pull a stop out before you play.',
    words: ['stop', 'drone'],
  },
  // H2 Sitting and pumping
  {
    id: 'sit', chapter: 'H2', title: 'How to sit',
    explain: [
      'Sit on the floor with your legs crossed, or on a chair at a table. Put the harmonium flat in front of you, close enough that your elbows bend easily.',
      'Keep your back straight and your shoulders soft. The keys should be about level with your tummy, or a little higher.',
      'Your left hand rests on the bellows. Your right hand rests on the keys, fingers gently curved, as if holding a small ball. No harmonium yet? Sit the same way with the phone flat on a table.',
    ],
    show: '', listen: 'S:4', bpm: 60,
    doing: 'Get comfortable, then tick each line when it is true for you.',
    tryIt: { kind: 'checks', checks: ['I am sitting comfortably, with a straight back', 'The harmonium (or phone) is flat in front of me', 'My left hand is on the bellows (or resting)', 'My right hand is resting on the keys'] },
    hints: ['Tick the line that glows.', 'No rush. Shake out your hands if they feel stiff.'],
    recap: 'Sit tall and relaxed: left hand on the bellows, right hand on the keys.',
    reminder: 'Straight back, soft shoulders, curved fingers.',
    words: [],
  },
  {
    id: 'pump', chapter: 'H2', title: 'Pumping the bellows',
    explain: [
      'Open the bellows a little, then push gently and steadily. Small, smooth strokes are better than big, fast ones.',
      'Keep the air going the whole time you play. If the air runs out the sound fades; if you push too hard it gets loud and harsh.',
      'In this app the bellows bar on the playing screens sets how loud the keys are. Here you can practise the movement on the pad.',
    ],
    show: '', listen: 'S:2 S:2 S:2', bpm: 60,
    doing: 'Slide your finger across the pad, slowly, four times. Each slide is one stroke.',
    tryIt: { kind: 'pump', strokes: 4 },
    hints: ['Put your finger on the pad, slide it across, then lift.', 'Slow and even is perfect.'],
    recap: 'Gentle, steady strokes keep the air, and the sound, flowing.',
    reminder: 'Small, smooth strokes. Never press keys with no air.',
    words: [],
  },
  // H3 Finding middle Sa
  {
    id: 'find-sa', chapter: 'H3', title: 'Black keys in twos and threes',
    explain: [
      'Look at the black keys. They come in groups: two together, then three together, again and again.',
      'Sa is the white key just to the left of each group of two black keys. Sa is home: most music starts and ends there.',
      'There are several Sa keys. The one near the middle is middle Sa. In this app it has an orange stripe at the top.',
    ],
    pa: 'ਸਾ', show: 'S', listen: 'S:2 _ S:2', bpm: 60,
    doing: 'Press middle Sa: the glowing key with the orange stripe.',
    tryIt: { kind: 'keys', notation: 'S S' },
    hints: ['Find two black keys side by side. Sa is the white key just left of them.', 'Look for the orange stripe at the top of the key.'],
    recap: 'Sa is the white key just left of the two black keys. Middle Sa has the orange stripe.',
    reminder: 'Two black keys together: Sa is on their left.',
    words: ['sa', 'middle-sa'],
  },
  {
    id: 'octaves', chapter: 'H3', title: 'Sa, low and high',
    explain: [
      'Count twelve keys to the right of Sa (seven white and five black) and you reach Sa again, sounding higher. Twelve keys to the left is a lower Sa.',
      'The keys from one Sa up to the next are called an octave. This keyboard has three: low, middle and high.',
      'A dot above a note name means the high octave. A dot below means the low one.',
    ],
    show: "S, S S'", listen: "S,:2 S:2 S':2", bpm: 60,
    doing: 'Play low Sa, then middle Sa, then high Sa. Follow the glow.',
    tryIt: { kind: 'keys', notation: "S, S S'" },
    hints: ['Use the Low, Middle and High buttons under the keys to move along the keyboard.', 'The glow moves for you. Press it, then look for the next one.'],
    lead: 'Sa comes again and again along the keys: low, middle and high.',
    recap: 'Every Sa sounds like home; the octave tells you how high or low.',
    reminder: 'Twelve keys up from Sa is Sa again: one octave higher.',
    words: ['octave'],
  },
  // H4 The seven notes
  {
    id: 'sa-re-ga', chapter: 'H4', title: 'Sa, Re, Ga',
    explain: [
      'Kirtan uses seven main notes, called swaras (or sur): Sa, Re, Ga, Ma, Pa, Dha and Ni. Said in order, they are called sargam.',
      'Start with the first three. From middle Sa, walk right along the white keys: Sa, Re, Ga.',
      'In writing, each note is often shortened to its first letter: S, R, G.',
    ],
    pa: 'ਸਾ ਰੇ ਗਾ', show: 'S R G', listen: 'S R G:2', bpm: 60,
    doing: 'Play Sa, Re, Ga: one white key at a time, moving right.',
    tryIt: { kind: 'keys', notation: 'S R G' },
    hints: ['Each note is the next white key to the right.', 'Say the names aloud as you press: Sa, Re, Ga.'],
    recap: 'Sa, Re, Ga are three white keys in a row, starting from Sa.',
    reminder: 'S R G = Sa Re Ga: three white keys in a row.',
    words: ['swara', 'sargam'],
  },
  {
    id: 'ma-to-ni', chapter: 'H4', title: 'Ma, Pa, Dha, Ni',
    explain: [
      'Keep walking right on the white keys. After Ga come Ma, Pa, Dha and Ni.',
      'Pa sounds strong and steady with Sa, like a second home. Listen for it.',
      'Their letters are M, P, D and N.',
    ],
    pa: 'ਮਾ ਪਾ ਧਾ ਨੀ', show: 'M P D N', listen: 'M P D N:2', bpm: 60,
    doing: 'Play Ma, Pa, Dha, Ni, moving right on the white keys.',
    tryIt: { kind: 'keys', notation: 'M P D N' },
    hints: ['Ma is the white key just after Ga.', 'Ni is the last white key before the next Sa.'],
    recap: 'Ma, Pa, Dha, Ni follow Ga on the white keys.',
    reminder: 'M P D N = Ma Pa Dha Ni.',
    words: [],
  },
  {
    id: 'all-seven', chapter: 'H4', title: 'All seven, and Sa again',
    explain: [
      'Now all of them: Sa Re Ga Ma Pa Dha Ni. After Ni comes Sa again, one octave higher.',
      'That high Sa makes eight keys in all, from Sa to Sa.',
    ],
    pa: 'ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ ਸਾ', show: "S R G M P D N S'", listen: "S R G M P D N S':2", bpm: 70,
    doing: 'Play all seven notes and the high Sa, one after another.',
    tryIt: { kind: 'keys', notation: "S R G M P D N S'" },
    hints: ['Every note here is a white key. Just keep moving right.', 'If you lose your place, look for the glow.'],
    recap: 'Sa Re Ga Ma Pa Dha Ni, then Sa again: eight white keys.',
    reminder: 'S R G M P D N S\'. The dot or mark after S means the high Sa.',
    words: [],
  },
  // H5 White and black keys
  {
    id: 'komal', chapter: 'H5', title: 'Soft notes on black keys',
    explain: [
      'The seven notes you know are all white keys. These plain forms are called shuddh, which means natural.',
      'Re, Ga, Dha and Ni also have a softer form one key to the left, on a black key. The soft form is called komal. In this app komal notes are underlined.',
      'Listen to Re, then komal Re: the komal one is a little lower and gentler.',
    ],
    pa: 'ਸ਼ੁੱਧ, ਕੋਮਲ', show: 'R r G g', listen: 'R:2 r:2 G:2 g:2', bpm: 60,
    doing: 'Play Re, then komal Re, then Ga, then komal Ga.',
    tryIt: { kind: 'keys', notation: 'R r G g' },
    hints: ['Komal is one key to the left: the black key just before the white one.', 'The underlined name is the komal note.'],
    lead: 'Komal means soft: the key just to the left, a little lower.',
    recap: 'Shuddh notes are the white keys; komal Re, Ga, Dha and Ni are one key to the left.',
    reminder: 'Komal = soft = one key left. Only Re, Ga, Dha and Ni can be komal.',
    words: ['shuddh', 'komal'],
  },
  {
    id: 'tivra', chapter: 'H5', title: 'Tivra Ma',
    explain: [
      'Ma is different. Its other form is one key to the right, on a black key, and sounds a little higher. It is called tivra Ma, which means sharp Ma.',
      'In this app tivra Ma has a small line above its name.',
      'Sa and Pa never change. They have only one form each.',
    ],
    pa: 'ਤੀਵਰ ਮਾ', show: 'M M#', listen: 'M:2 M#:2 M:2', bpm: 60,
    doing: 'Play Ma, then tivra Ma, then Ma again.',
    tryIt: { kind: 'keys', notation: 'M M# M' },
    hints: ['Tivra Ma is the black key just to the right of Ma.', 'Back to Ma: the white key just to the left.'],
    lead: 'Tivra means sharp: tivra Ma is the key just to the right of Ma, a little higher.',
    recap: 'Tivra Ma is one key to the right of Ma; Sa and Pa never change.',
    reminder: 'Tivra = sharp = one key right. Only Ma can be tivra.',
    words: ['tivra'],
  },
  {
    id: 'twelve', chapter: 'H5', title: 'All twelve keys',
    explain: [
      'From Sa up to the next Sa there are twelve keys: seven white and five black. Now every one of them has a name.',
      'Play them all, one after another, white and black. Go slowly and listen to each one.',
    ],
    show: "S r R g G M M# P d D n N S'", listen: "S r R g G M M# P d D n N S':2", bpm: 80,
    doing: 'Play every key from middle Sa to high Sa, white and black, moving right.',
    tryIt: { kind: 'keys', notation: "S r R g G M M# P d D n N S'" },
    hints: ['Every next key is the very next one to the right, black or white.', 'Missed one? Just press the glowing key; nothing is lost.'],
    lead: 'From Sa up to the next Sa there are twelve keys, white and black.',
    recap: 'Twelve keys make an octave: seven shuddh, four komal and one tivra.',
    reminder: 'White and black, every key in turn: S r R g G M M# P d D n N S\'.',
    words: [],
  },
  // H6 Up and down the scale
  {
    id: 'aroh', chapter: 'H6', title: 'Going up: aroh',
    explain: [
      'Playing the notes one after another in order is playing a scale.',
      'Going up from Sa to high Sa is called aroh.',
      'Keep each key down until you press the next one, so the notes join smoothly.',
    ],
    pa: 'ਆਰੋਹ', show: "S R G M P D N S'", listen: "S R G M P D N S':2", bpm: 70,
    doing: 'Play up from middle Sa to high Sa, smoothly.',
    tryIt: { kind: 'keys', notation: "S R G M P D N S'" },
    hints: ['Up means moving right.', 'Press the next key just as you lift the last one.'],
    recap: 'Aroh is the scale going up, from Sa to high Sa.',
    reminder: 'Aroh: up, to the right.',
    words: ['scale', 'aroh'],
  },
  {
    id: 'avroh', chapter: 'H6', title: 'Coming down: avroh',
    explain: [
      'Coming down from high Sa back to Sa is called avroh.',
      'It is the same keys in the other direction, moving left.',
    ],
    pa: 'ਅਵਰੋਹ', show: "S' N D P M G R S", listen: "S' N D P M G R S:2", bpm: 70,
    doing: 'Play down from high Sa to middle Sa.',
    tryIt: { kind: 'keys', notation: "S' N D P M G R S" },
    hints: ['Down means moving left.', 'Start on high Sa: the glowing key on the right.'],
    recap: 'Avroh is the scale coming down, from high Sa to Sa.',
    reminder: 'Avroh: down, to the left.',
    words: ['avroh'],
  },
  {
    id: 'up-down', chapter: 'H6', title: 'Up and down together',
    explain: [
      'Now join them: aroh then avroh, up to high Sa and straight back down.',
      'Play high Sa once only, at the top, then turn around.',
    ],
    show: "S R G M P D N S'", listen: "S R G M P D N S' N D P M G R S:2", bpm: 80,
    doing: 'Play up to high Sa and back down to Sa.',
    tryIt: { kind: 'keys', notation: "S R G M P D N S' N D P M G R S" },
    hints: ['At high Sa, turn around and go left.', 'Steady is better than fast.'],
    recap: 'Up and down the scale in one go: aroh and avroh.',
    reminder: 'Up to high Sa, then straight back down.',
    words: [],
  },
  // H7 Little patterns
  {
    id: 'fingers', chapter: 'H7', title: 'Finger numbers',
    explain: [
      'Give the fingers of your right hand numbers: thumb 1, pointing finger 2, middle finger 3, ring finger 4, little finger 5. These are finger numbers.',
      'Put 1 on Sa, 2 on Re, 3 on Ga, 4 on Ma and 5 on Pa. Now each finger has its own key and your hand hardly moves.',
      'On a phone one finger is fine. On a real harmonium, use the numbers.',
    ],
    show: 'S R G M P', listen: 'S R G M P:2', bpm: 70,
    doing: 'Play Sa to Pa, one finger for each key: 1 2 3 4 5.',
    tryIt: { kind: 'keys', notation: 'S R G M P' },
    hints: ['Thumb on Sa, little finger on Pa.', 'Keep your fingers curved and close to the keys.'],
    recap: 'Fingers 1 to 5 sit on Sa to Pa.',
    reminder: 'Thumb 1 on Sa, 2 Re, 3 Ga, 4 Ma, 5 Pa.',
    words: ['finger-numbers'],
  },
  {
    id: 'three-notes', chapter: 'H7', title: 'A 3-note pattern',
    explain: [
      'A pattern is a little group of notes that you repeat, starting one step higher each time. Patterns like these are called alankars. They make your fingers even and train your ear.',
      'This one uses three notes at a time: Sa Re Ga, then Re Ga Ma, then Ga Ma Pa.',
    ],
    pa: 'ਅਲੰਕਾਰ', show: 'S R G M P', listen: 'S R G R G M G M P:2', bpm: 70,
    doing: 'Play three notes, start one higher, play three again, three times in all.',
    tryIt: { kind: 'keys', notation: 'S R G | R G M | G M P' },
    hints: ['After Ga, go back to Re and climb again.', 'Each group starts one key higher than the last.'],
    recap: 'A 3-note pattern: three up, step back, three up again.',
    reminder: 'S R G, R G M, G M P.',
    words: ['pattern'],
  },
  {
    id: 'five-notes', chapter: 'H7', title: 'A 5-note pattern',
    explain: [
      'Now five notes up and five back: Sa Re Ga Ma Pa, then Pa Ma Ga Re Sa.',
      'Fingers 1 2 3 4 5 going up, then 5 4 3 2 1 coming down. Play Pa once only, at the top.',
    ],
    show: 'S R G M P', listen: 'S R G M P M G R S:2', bpm: 70,
    doing: 'Play up from Sa to Pa and back down to Sa.',
    tryIt: { kind: 'keys', notation: 'S R G M P M G R S' },
    hints: ['At Pa, turn around.', 'Fingers 5 4 3 2 1 on the way down.'],
    recap: 'A 5-note pattern: Sa to Pa and back, one finger per key.',
    reminder: 'S R G M P M G R S.',
    words: [],
  },
  // H8 The drone
  {
    id: 'drone-sa', chapter: 'H8', title: 'A note that keeps going',
    explain: [
      'The drone is one note that keeps sounding while you play. Most often it is Sa.',
      'Switch on the Sa drone below. Then play a few notes over it and listen to how each one sits with Sa: some sound calm, some sound as if they want to move.',
      'The drone stops by itself when you leave the harmonium.',
    ],
    show: 'S G P', listen: 'S:2 G:2 P:2 S:2', bpm: 60, tools: ['drone'],
    doing: 'With the Sa drone on, play Sa, Ga, Pa and Sa.',
    tryIt: { kind: 'keys', notation: 'S G P S' },
    hints: ['Switch on the drone with the Sa button below.', 'Hold each note and listen to it with the drone.'],
    recap: 'A drone holds Sa under everything you play.',
    reminder: 'Drone on, then play. It stops when you leave.',
    words: [],
  },
  {
    id: 'drone-pa', chapter: 'H8', title: 'Sa and Pa drone',
    explain: [
      'Many players hold Pa together with Sa. It makes a steady, open sound to sing on.',
      'Switch on the Pa drone as well, then play a gentle little line over both.',
    ],
    show: 'S R G', listen: 'S:2 R:2 G:2 R:2 S:2', bpm: 60, tools: ['drone'],
    doing: 'With the Sa and Pa drone on, play Sa Re Ga Re Sa.',
    tryIt: { kind: 'keys', notation: 'S R G R S' },
    hints: ['Both drone buttons, Sa and Pa, can be on together.', 'Go slowly and enjoy the sound.'],
    recap: 'Sa and Pa together make an open drone to sing and play on.',
    reminder: 'Sa and Pa drone: a calm floor under the tune.',
    words: [],
  },
  // H9 Counting and keeping time
  {
    id: 'beat', chapter: 'H9', title: 'Counting to 4',
    explain: [
      'Music has a steady pulse, like a clock ticking or feet walking. Each tick is called a beat.',
      'Count the beats aloud in fours: 1, 2, 3, 4, then start again. Press Sa once on every count.',
    ],
    show: 'S', listen: 'S S S S', bpm: 60,
    doing: 'Count 1, 2, 3, 4 aloud and press Sa on each count.',
    tryIt: { kind: 'keys', notation: 'S S S S', count: true },
    hints: ['Say the number, press Sa, lift. Then the next number.', 'Even and steady, like walking.'],
    recap: 'A beat is one steady tick; we count them in fours.',
    reminder: '1, 2, 3, 4: one press on each count.',
    words: ['beat'],
  },
  {
    id: 'hold', chapter: 'H9', title: 'Long notes',
    explain: [
      'A note can last longer than one beat. Press the key and keep holding it while you count.',
      'In written sargam a dash (-) means keep holding for one more beat. So S - is Sa held for 2 beats.',
    ],
    show: 'S R G', listen: 'S - R - G - - -', bpm: 60,
    doing: 'Play Sa for 2 counts, Re for 2 counts, then Ga for 4 counts. Count aloud while you hold.',
    tryIt: { kind: 'keys', notation: 'S - R - G - - -', count: true },
    hints: ['Keep your finger down and count before you move.', 'Ga is held the longest: 1, 2, 3, 4.'],
    recap: 'A dash means hold on for one more beat.',
    reminder: 'S - = Sa for 2 beats. Count while you hold.',
    words: ['hold'],
  },
  {
    id: 'clicks', chapter: 'H9', title: 'Keeping time with clicks',
    explain: [
      'A metronome clicks on every beat. Switch it on below. Slow is best: use the minus button to bring it down to 60, which is one click a second.',
      'Play one note on each click. If you miss a click, just join in on the next one. Steady matters more than fast.',
    ],
    show: 'S R G M', listen: 'S R G M | G R S -', bpm: 60, tools: ['metronome'],
    doing: 'With the clicks on, play one note on each click.',
    tryIt: { kind: 'keys', notation: 'S R G M | G R S -', count: true },
    hints: ['Wait for the click, then press.', 'Lost? Stop, listen to two clicks, and join in again.'],
    recap: 'With a metronome, one note per click keeps you steady.',
    reminder: 'Click, press. Click, press. Slow is good.',
    words: ['metronome'],
  },
  // H10 Play along
  {
    id: 'stepping', chapter: 'H10', title: 'Tiny exercise: stepping stones',
    explain: [
      'A small warm-up written for this app: jump up two, step back one, again and again, like crossing a stream on stones.',
      'Sa Ga, Re Ma, Ga Pa, and rest on Ma.',
    ],
    show: 'S R G M P', listen: 'S G R M G P M:2', bpm: 70,
    doing: 'Play the stepping stones: up two, back one.',
    tryIt: { kind: 'keys', notation: 'S G R M G P M:2' },
    hints: ['Skip a key going up, then step back one.', 'The glow always shows the next stone.'],
    recap: 'Up two, back one: your fingers are learning to jump.',
    reminder: 'S G, R M, G P, M.',
    words: [],
  },
  {
    id: 'echo', chapter: 'H10', title: 'Tiny exercise: echo',
    explain: [
      'Three notes coming down, then the same shape again one step lower, like an echo.',
      'Pa Ma Ga, then Ma Ga Re, then Ga Re Sa.',
    ],
    show: 'S R G M P', listen: 'P M G M G R G R S:2', bpm: 70,
    doing: 'Play the three echoes, each one a step lower.',
    tryIt: { kind: 'keys', notation: 'P M G | M G R | G R S' },
    hints: ['Each group starts one key lower than the last.', 'Listen first if the shape is new.'],
    recap: 'The same 3-note shape, moved down step by step.',
    reminder: 'P M G, M G R, G R S.',
    words: [],
  },
  {
    id: 'read', chapter: 'H10', title: 'Reading a line of sargam',
    explain: [
      'Tunes are written as a line of sargam: the note letters in order. S is Sa, R is Re, G is Ga, and so on.',
      'A dash (-) holds the note before it for one more beat. A bar line ( | ) only helps your eyes; it takes no time.',
      'Read the line below before you play it. Say the note names aloud.',
    ],
    show: 'S R G', listen: 'S R G - | G R S -', bpm: 60,
    doing: 'Read the line and play it, note by note.',
    tryIt: { kind: 'keys', notation: 'S R G - | G R S -' },
    hints: ['The lit box in the line is the note to play now.', 'A dash is not a key: just keep holding.'],
    recap: 'Letters are notes, a dash holds, a bar line is only for the eye.',
    reminder: 'S R G - | G R S -: read left to right.',
    words: ['bar-line'],
  },
  {
    id: 'along', chapter: 'H10', title: 'Play along',
    explain: [
      'Here is a short line written for this app. Press Listen first and follow the light on the drawing.',
      'Then play it yourself, note by note. The glow waits for you, so take your time.',
    ],
    show: 'S R G M', listen: 'S S R G | M - G - | R G R S | S - - -', bpm: 70,
    doing: 'Play the whole line, following the lit note.',
    tryIt: { kind: 'keys', notation: 'S S R G | M - G - | R G R S | S - - -' },
    hints: ['Watch the line: the lit box is the next note.', 'Listen again whenever you like.'],
    lead: 'Listen, then play. The glow waits for you.',
    recap: 'You read and played a whole line of sargam. Well done!',
    reminder: 'Listen, then play. The glow waits for you.',
    words: [],
  },
];

// ---------- Toward kirtan: H11 to H13 (feat_harmonium_course_v2, off by default) ----------
// They follow H10 and use only the notes, signs and tools taught before them. Taal facts (beats, clap and wave) are
// the standard ones already in TAALS (src/harmonium/logic.ts). No shabad tune is written here: shabads need notation
// from a teacher or a published book, which the owner adds with its source.
export const CHAPTERS_MORE: Chapter[] = [
  { code: 'H11', title: 'Taal: Keherva and Dadra', goal: 'Clap and wave a taal, then play sargam in it.' },
  { code: 'H12', title: 'Your own Sa, and singing', goal: 'Choose a Sa for your voice and sing with the harmonium.' },
  { code: 'H13', title: 'Daily riyaz', goal: 'Alankars with the clicks, and a ten-minute daily plan.' },
];
export const COURSE_MORE: CourseStep[] = [
  // H11 Taal
  {
    id: 'taal-what', chapter: 'H11', title: 'What a taal is',
    explain: [
      'In kirtan the tabla plays a taal: a cycle of beats that repeats again and again. Every shabad is sung in a taal.',
      'Beat 1 is the sam, the strongest beat, where each cycle starts again. Players show a taal with the hands: a clap (tali) on the strong beats, a wave (khali) on the empty beat, and a finger tap on the others.',
      'Keherva has 8 beats in two groups of 4: clap on 1, finger taps on 2, 3 and 4, wave on 5, finger taps on 6, 7 and 8. In Listen, high Sa is the clap, low Sa is the wave and middle Sa is a finger tap.',
    ],
    pa: 'ਤਾਲ', show: '', listen: "S' S S S S, S S S", bpm: 70,
    doing: 'Do one cycle of Keherva with the buttons: clap, tap, tap, tap, wave, tap, tap, tap. Keep the beats even.',
    tryIt: { kind: 'taal', taal: 'keherva', cycles: 1 },
    hints: ['Beat 1 is a clap, beat 5 is a wave. Every other beat is a finger tap.', 'Say the numbers aloud: 1, 2, 3, 4, 5, 6, 7, 8.'],
    recap: 'A taal is a cycle of beats: clap on the sam, wave on the khali.',
    reminder: 'Keherva: clap 2 3 4, wave 6 7 8.',
    words: ['taal', 'sam', 'tali', 'khali', 'keherva'],
  },
  {
    id: 'keherva-twice', chapter: 'H11', title: 'Keherva, twice round',
    explain: [
      'Now two cycles in a row, with no stop between them. After beat 8 comes the sam again.',
      'Steady beats matter more than speed. If the beats are uneven, the step starts again from beat 1.',
    ],
    show: '', listen: "S' S S S S, S S S S' S S S S, S S S", bpm: 70,
    doing: 'Do Keherva two times round, evenly: 16 beats.',
    tryIt: { kind: 'taal', taal: 'keherva', cycles: 2 },
    hints: ['After beat 8, clap again: that is the sam.', 'Walk the beats, do not run them.'],
    recap: 'Two even cycles of Keherva: the sam comes round again after beat 8.',
    reminder: 'Clap 2 3 4, wave 6 7 8, and clap again.',
    words: [],
  },
  {
    id: 'dadra', chapter: 'H11', title: 'Dadra: six beats',
    explain: [
      'Dadra has 6 beats in two groups of 3: clap on 1, finger taps on 2 and 3, wave on 4, finger taps on 5 and 6.',
      'It has a gentle swing. Many shabads are sung in Dadra or Keherva.',
    ],
    show: '', listen: "S' S S S, S S S' S S S, S S", bpm: 70,
    doing: 'Do Dadra two times round, evenly: clap, tap, tap, wave, tap, tap.',
    tryIt: { kind: 'taal', taal: 'dadra', cycles: 2 },
    hints: ['Beat 4 is the wave.', 'Count 1, 2, 3, 4, 5, 6 aloud.'],
    recap: 'Dadra is 6 beats: clap 2 3, wave 5 6.',
    reminder: 'Dadra: clap 2 3, wave 5 6.',
    words: ['dadra'],
  },
  {
    id: 'keherva-sargam', chapter: 'H11', title: 'Sargam in Keherva',
    explain: [
      'Now play notes in the taal: one note on each beat, two rounds of Keherva.',
      'Switch on the clicks below and set them slow. The first note of each line of four falls on a clap or a wave.',
    ],
    show: 'S R G M P', listen: 'S S R R | G G M M | P P M M | G G R R', bpm: 70, tools: ['metronome'],
    doing: 'Play one note on each click: 16 notes, two rounds of Keherva.',
    tryIt: { kind: 'keys', notation: 'S S R R | G G M M | P P M M | G G R R', count: true },
    hints: ['Each note comes twice: Sa Sa, Re Re, and so on.', 'Wait for the click, then press.'],
    lead: 'One note per click. Two rounds of 8.',
    recap: 'You played sargam in Keherva: notes on the beat, two rounds.',
    reminder: 'One note per click. Two rounds of 8.',
    words: [],
  },
  // H12 Your own Sa, and singing
  {
    id: 'your-sa', chapter: 'H12', title: 'A Sa that suits your voice',
    explain: [
      'Kirtan is sung, and every voice is different. So singers choose where Sa sounds. Many harmoniums have a scale changer that moves every key together.',
      'In this app the Sa buttons below do the same: the keys and their names stay put, only the sound moves. Many kirtan players name the Sa by its key: Safed 1 (white 1) is C and Kaali 1 (black 1) is C sharp.',
      'Switch on the Sa drone and hum along. Then press Listen, which ends on high Sa, and hum that too. If high Sa strains your voice, choose a lower Sa; if Sa is too low to hum, choose a higher one.',
    ],
    show: "S P S'", listen: "S:2 P:2 S':2", bpm: 60, tools: ['sa', 'drone'],
    doing: 'Choose your Sa, then tick each line when it is true. The app does not listen here: you are the judge.',
    tryIt: { kind: 'checks', checks: ['I chose a Sa with the Sa buttons below', 'I can hum Sa with the drone without straining', 'I can hum high Sa too, or I chose a lower Sa until I could'] },
    hints: ['Tick the line that glows.', 'No right or wrong Sa: only the one that is easy for your voice.'],
    recap: 'Your Sa is the one you can hum low and high without strain.',
    reminder: 'Choose Sa for your voice; the keys stay the same.',
    words: ['scale-changer'],
  },
  {
    id: 'sing-sa', chapter: 'H12', title: 'Sing with the keys',
    explain: [
      'Now sing as you play. Press a key, hold it, and sing the note name on the same sound: Saa, Re, Gaa.',
      'Hold each note for 4 counts. Listen for your voice and the key becoming one sound, with no wobble between them.',
      'The app checks that each key stays down for all 4 counts. To match your voice to it, listen to yourself closely.',
    ],
    pa: 'ਸਾ ਰੇ ਗਾ', show: 'S R G', listen: 'S - - - R - - - G - - - R - - - S - - -', bpm: 60, tools: ['drone'],
    doing: 'Press, hold and sing each note for 4 counts: Sa, Re, Ga, Re, Sa.',
    tryIt: { kind: 'keys', notation: 'S - - - R - - - G - - - R - - - S - - -', count: true },
    hints: ['Keep the key down while you sing all 4 counts.', 'Sing softly. A soft voice finds the note more easily.'],
    recap: 'Voice and harmonium on the same note: the heart of kirtan.',
    reminder: 'Press, hold, sing: 4 counts each.',
    words: [],
  },
  // H13 Daily riyaz
  {
    id: 'alankar-up-down', chapter: 'H13', title: 'Alankar of three, up and down',
    explain: [
      'Riyaz means daily practice. Players warm up with alankars every day.',
      'This one uses steps of three all the way up to high Sa, then the same shape back down. Switch on the clicks and keep one note per click.',
    ],
    pa: 'ਅਲੰਕਾਰ', show: "S R G M P D N S'", listen: "S R G R G M G M P M P D P D N D N S' | S' N D N D P D P M P M G M G R G R S", bpm: 70, tools: ['metronome'],
    doing: 'Play the alankar up to high Sa and back down, one note per click.',
    tryIt: { kind: 'keys', notation: "S R G | R G M | G M P | M P D | P D N | D N S' || S' N D | N D P | D P M | P M G | M G R | G R S" },
    hints: ['Each group of three starts one key higher than the last.', 'At the top, turn round and do the same shape going down.'],
    recap: 'A full alankar, up and down: the classic daily warm-up.',
    reminder: "S R G, R G M ... D N S'. Then S' N D ... G R S.",
    words: ['riyaz'],
  },
  {
    id: 'riyaz-plan', chapter: 'H13', title: 'A ten-minute daily plan',
    explain: [
      'Little and often works best. Ten minutes a day does more than an hour once a week.',
      'Here is a plan using only what you have learned. Do it once now, ticking each part as you finish it.',
    ],
    show: '', listen: "S:4 S R G M P D N S':2", bpm: 60, tools: ['drone', 'metronome'],
    doing: 'Do each part of the plan, then tick it. The app does not time you: go at your own pace.',
    tryIt: { kind: 'checks', checks: ['2 minutes: sing Sa with the drone', '3 minutes: aroh and avroh, slowly', '3 minutes: one alankar with the clicks', '2 minutes: Keherva and Dadra on your hands'] },
    hints: ['Tick the line that glows when you have done it.', 'Shorter is fine on a busy day. Every day is what counts.'],
    recap: 'Sa, scale, alankar, taal: ten minutes of riyaz a day.',
    reminder: 'Sing Sa, aroh-avroh, alankar, taal. Every day.',
    words: [],
  },
];
// The course a learner sees: H1 to H10, and H11 to H13 when the switch is on.
export const courseFor = (more: boolean): CourseStep[] => (more ? [...COURSE, ...COURSE_MORE] : COURSE);
export const chaptersFor = (more: boolean): Chapter[] => (more ? [...CHAPTERS, ...CHAPTERS_MORE] : CHAPTERS);
