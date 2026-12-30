// The harmonium tutor's coach in Punjabi (Gurmukhi) and Hindi: the sentences the tutor engine (./engine.ts) and the
// coach (../coach.ts) put together while you play (the next key with hand and finger, help for a wrong key, a word of
// cheer, the end of a round, pass or try again). They are made in English with note names and numbers in them, so they
// cannot be looked up whole in a table: each sentence is matched to its pattern and said again with the same values.
// The engine is left as it is, so its tests and the English screen do not change.
// A sentence this file does not know comes back in English, whole: a line is never half Punjabi and half English.
// Pure functions only (no React), so say.test.mjs runs them in Node. Labels and teaching only: no Gurbani is written here.
// EVERY Punjabi and Hindi word below is a NEW DRAFT and has NOT been read by a native speaker. They are listed in
// docs/HARMONIUM-NATIVE-READER-LIST.md (section "Harmonium tutor"), with the note names, octaves and finger names, which
// also need a harmonium teacher. The note names follow Learn Harmonium home (src/harmhome/strings.ts).

import { ownWord } from '../../words/own.ts';

export const SAY_NEEDS_REVIEW = true;

type Lang = 'en' | 'pa' | 'hi';
type W = { pa: string; hi: string };
type Out = 'pa' | 'hi';

// ---------- words ----------
export const NOTE_WORDS: Record<string, W> = {
  Sa: { pa: 'ਸਾ', hi: 'सा' }, Re: { pa: 'ਰੇ', hi: 'रे' }, Ga: { pa: 'ਗਾ', hi: 'ग' }, Ma: { pa: 'ਮਾ', hi: 'म' },
  Pa: { pa: 'ਪਾ', hi: 'प' }, Dha: { pa: 'ਧਾ', hi: 'ध' }, Ni: { pa: 'ਨੀ', hi: 'नि' },
};
export const KIND_WORDS: Record<string, W> = { komal: { pa: 'ਕੋਮਲ', hi: 'कोमल' }, tivra: { pa: 'ਤੀਵਰ', hi: 'तीव्र' } };
// "(middle octave)" after a note, and "in the high octave".
export const OCTAVE_WORDS: Record<string, W> = {
  low: { pa: 'ਨੀਵਾਂ ਸਪਤਕ', hi: 'निचला सप्तक' }, middle: { pa: 'ਵਿਚਕਾਰਲਾ ਸਪਤਕ', hi: 'मध्य सप्तक' },
  high: { pa: 'ਉੱਚਾ ਸਪਤਕ', hi: 'ऊँचा सप्तक' }, top: { pa: 'ਸਭ ਤੋਂ ਉੱਚਾ ਸਪਤਕ', hi: 'सबसे ऊँचा सप्तक' },
};
export const IN_OCTAVE_WORDS: Record<string, W> = {
  low: { pa: 'ਨੀਵੇਂ ਸਪਤਕ ਵਿੱਚ', hi: 'निचले सप्तक में' }, middle: { pa: 'ਵਿਚਕਾਰਲੇ ਸਪਤਕ ਵਿੱਚ', hi: 'मध्य सप्तक में' },
  high: { pa: 'ਉੱਚੇ ਸਪਤਕ ਵਿੱਚ', hi: 'ऊँचे सप्तक में' }, top: { pa: 'ਸਭ ਤੋਂ ਉੱਚੇ ਸਪਤਕ ਵਿੱਚ', hi: 'सबसे ऊँचे सप्तक में' },
};
export const FINGER_WORDS: Record<string, W> = {
  thumb: { pa: 'ਅੰਗੂਠਾ', hi: 'अँगूठा' }, 'index finger': { pa: 'ਪਹਿਲੀ ਉਂਗਲ', hi: 'तर्जनी' },
  'middle finger': { pa: 'ਵਿਚਕਾਰਲੀ ਉਂਗਲ', hi: 'बीच की उँगली' }, 'ring finger': { pa: 'ਤੀਜੀ ਉਂਗਲ', hi: 'अनामिका' },
  'little finger': { pa: 'ਛੋਟੀ ਉਂਗਲ', hi: 'सबसे छोटी उँगली' },
};
const SIDE: Record<string, W> = { right: { pa: 'ਸੱਜੇ', hi: 'दाईं' }, left: { pa: 'ਖੱਬੇ', hi: 'बाईं' } };
const COUNT: Record<string, W> = {
  two: { pa: 'ਦੋ', hi: 'दो' }, three: { pa: 'ਤਿੰਨ', hi: 'तीन' }, four: { pa: 'ਚਾਰ', hi: 'चार' },
  five: { pa: 'ਪੰਜ', hi: 'पाँच' }, six: { pa: 'ਛੇ', hi: 'छह' }, seven: { pa: 'ਸੱਤ', hi: 'सात' },
};

// Whole sentences said the same way every time.
export const FIXED_SAY: Record<string, W> = {
  'Keep the bellows moving gently with your left hand.': { pa: 'ਖੱਬੇ ਹੱਥ ਨਾਲ ਧੌਂਕਣੀ ਹੌਲੀ-ਹੌਲੀ ਚਲਦੀ ਰੱਖੋ।', hi: 'बाएँ हाथ से धौंकनी धीरे-धीरे चलती रखें।' },
  'Right hand, any comfortable finger.': { pa: 'ਸੱਜਾ ਹੱਥ, ਕੋਈ ਵੀ ਆਰਾਮਦਾਇਕ ਉਂਗਲ।', hi: 'दायाँ हाथ, कोई भी आरामदायक उँगली।' },
  'Good. Now the next key of the chord.': { pa: 'ਵਧੀਆ। ਹੁਣ ਕੌਰਡ ਦੀ ਅਗਲੀ ਕੁੰਜੀ।', hi: 'अच्छा। अब कॉर्ड की अगली कुंजी।' },
  'Tap Show me: I will play it slowly, then you try again.': { pa: '"ਮੈਨੂੰ ਵਿਖਾਓ" ਦਬਾਓ: ਮੈਂ ਇਸ ਨੂੰ ਹੌਲੀ ਵਜਾਵਾਂਗਾ, ਫਿਰ ਤੁਸੀਂ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰਨਾ।', hi: '"मुझे दिखाओ" दबाएँ: मैं इसे धीरे बजाऊँगा, इसके बाद आप फिर से कोशिश करें।' },
  'Listen: here it is again, slowly. Press the bright key.': { pa: 'ਸੁਣੋ: ਇਹ ਫਿਰ ਹੈ, ਹੌਲੀ। ਚਮਕਦੀ ਕੁੰਜੀ ਦਬਾਓ।', hi: 'सुनें: यह फिर से है, धीरे। चमकती कुंजी दबाएँ।' },
  // cheer (coach.ts)
  'There it is!': { pa: 'ਇਹ ਰਿਹਾ!', hi: 'यह रहा!' },
  'Yes, you found it.': { pa: 'ਹਾਂ, ਤੁਸੀਂ ਲੱਭ ਲਿਆ।', hi: 'हाँ, आपने ढूँढ़ लिया।' },
  'That is the one. Well done.': { pa: 'ਇਹੀ ਹੈ। ਸ਼ਾਬਾਸ਼।', hi: 'यही है। शाबाश।' },
  'Good, you kept going.': { pa: 'ਵਧੀਆ, ਤੁਸੀਂ ਰੁਕੇ ਨਹੀਂ।', hi: 'अच्छा, आप रुके नहीं।' },
  'Lovely.': { pa: 'ਬਹੁਤ ਸੋਹਣਾ।', hi: 'बहुत सुंदर।' },
  'Nice and steady.': { pa: 'ਵਧੀਆ ਅਤੇ ਟਿਕਵਾਂ।', hi: 'बढ़िया और सधा हुआ।' },
  'Good.': { pa: 'ਵਧੀਆ।', hi: 'अच्छा।' },
  'Keep going.': { pa: 'ਜਾਰੀ ਰੱਖੋ।', hi: 'जारी रखें।' },
  // the end of a round, pass or try again (engine.ts)
  'Round finished. Every note right.': { pa: 'ਗੇੜ ਪੂਰਾ। ਹਰ ਸੁਰ ਸਹੀ।', hi: 'दौर पूरा। हर सुर सही।' },
  'Finish the round first.': { pa: 'ਪਹਿਲਾਂ ਗੇੜ ਪੂਰਾ ਕਰੋ।', hi: 'पहले दौर पूरा करें।' },
};
const FIXED_ORDER = Object.keys(FIXED_SAY).sort((a, b) => b.length - a.length); // "Good. Now ..." before "Good."

// ---------- the pieces ----------
const NOTE_RE = '((?:komal |tivra )?(?:Sa|Re|Ga|Ma|Pa|Dha|Ni))';
/** A note name from the coach ("komal Re") in the language; English, or an unknown name, comes back as it is. */
export function noteWord(lang: Lang, name: string): string {
  if (lang === 'en') return name;
  const m = /^(?:(komal|tivra) )?(Sa|Re|Ga|Ma|Pa|Dha|Ni)$/.exec(name);
  if (!m) return name;
  const base = NOTE_WORDS[m[2]][lang];
  return m[1] ? `${KIND_WORDS[m[1]][lang]} ${base}` : base;
}
const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

// "the white key just left of Ga" and the other ways coach.ts whereFrom says where a key is. Null: not known.
function where(l: Out, s: string): string | null {
  let m: RegExpExecArray | null;
  const n = (x: string) => noteWord(l, x);
  if (s === 'the same key') return l === 'pa' ? 'ਉਹੀ ਕੁੰਜੀ' : 'वही कुंजी';
  if ((m = /^the same note in the (low|middle|high|top) octave, further to the (right|left)$/.exec(s))) {
    return fill(l === 'pa' ? 'ਇਹੀ ਸੁਰ {oct}, ਹੋਰ {side} ਪਾਸੇ' : 'यही सुर {oct}, और {side} ओर', { oct: IN_OCTAVE_WORDS[m[1]][l], side: SIDE[m[2]][l] });
  }
  if ((m = new RegExp(`^the black key just (right|left) of ${NOTE_RE}$`).exec(s))) {
    return fill(l === 'pa' ? '{note} ਦੇ ਬਿਲਕੁਲ {side} ਪਾਸੇ ਵਾਲੀ ਕਾਲੀ ਕੁੰਜੀ' : '{note} के ठीक {side} ओर वाली काली कुंजी', { note: n(m[2]), side: SIDE[m[1]][l] });
  }
  if ((m = new RegExp(`^the black key between ${NOTE_RE} and ${NOTE_RE}, to the (right|left)$`).exec(s))) {
    return fill(l === 'pa' ? '{a} ਅਤੇ {b} ਵਿਚਕਾਰਲੀ ਕਾਲੀ ਕੁੰਜੀ, {side} ਪਾਸੇ' : '{a} और {b} के बीच की काली कुंजी, {side} ओर', { a: n(m[1]), b: n(m[2]), side: SIDE[m[3]][l] });
  }
  if ((m = new RegExp(`^the white key just (right|left) of ${NOTE_RE}$`).exec(s))) {
    return fill(l === 'pa' ? '{note} ਦੇ ਬਿਲਕੁਲ {side} ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ' : '{note} के ठीक {side} ओर वाली सफ़ेद कुंजी', { note: n(m[2]), side: SIDE[m[1]][l] });
  }
  if ((m = new RegExp(`^(two|three|four|five|six|seven|\\d+) white keys to the (right|left) of ${NOTE_RE}$`).exec(s))) {
    const count = COUNT[m[1]]?.[l] ?? m[1];
    return fill(l === 'pa' ? '{note} ਦੇ {side} ਪਾਸੇ {count} ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ' : '{note} के {side} ओर {count} सफ़ेद कुंजियाँ', { note: n(m[3]), side: SIDE[m[2]][l], count });
  }
  return null;
}

// Sentences with values in them. Each takes the rest of the text and, when it starts with its sentence, gives the
// words and how many characters of English it used.
type Rule = (l: Out, s: string) => { say: string; used: number } | null;
const rule = (re: RegExp, make: (l: Out, m: RegExpExecArray) => string | null): Rule => (l, s) => {
  const m = re.exec(s);
  if (!m) return null;
  const say = make(l, m);
  return say == null ? null : { say, used: m[0].length };
};
const RULES: Rule[] = [
  // engine.ts nextTarget: "Press Ga (middle octave)." / "Once more: press Ga (middle octave)."
  rule(new RegExp(`^(Once more: press|Press) ${NOTE_RE} \\((low|middle|high|top) octave\\)\\.`), (l, m) => {
    const lead = m[1] === 'Press' ? '' : l === 'pa' ? 'ਇੱਕ ਵਾਰ ਹੋਰ: ' : 'एक बार और: ';
    return lead + fill(l === 'pa' ? '{note} ({oct}) ਦਬਾਓ।' : '{note} ({oct}) दबाएँ।', { note: noteWord(l, m[2]), oct: OCTAVE_WORDS[m[3]][l] });
  }),
  // engine.ts handWords: "Right hand, finger 3 (middle finger)."
  rule(/^Right hand, finger ([1-5]) \((thumb|index finger|middle finger|ring finger|little finger)\)\./, (l, m) =>
    fill(l === 'pa' ? 'ਸੱਜਾ ਹੱਥ, ਉਂਗਲ {n} ({finger})।' : 'दायाँ हाथ, उँगली {n} ({finger})।', { n: m[1], finger: FINGER_WORDS[m[2]][l] })),
  // coach.ts wrongKeyHint: "You pressed Re. The next note is Ga, the white key just right of Re."
  rule(new RegExp(`^You pressed ${NOTE_RE}\\.`), (l, m) => fill(l === 'pa' ? 'ਤੁਸੀਂ {note} ਦਬਾਇਆ।' : 'आपने {note} दबाया।', { note: noteWord(l, m[1]) })),
  rule(new RegExp(`^The next note is ${NOTE_RE}, ([^.]+)\\.`), (l, m) => {
    const w = where(l, m[2]);
    return w == null ? null : fill(l === 'pa' ? 'ਅਗਲਾ ਸੁਰ {note} ਹੈ: {where}।' : 'अगला सुर {note} है: {where}।', { note: noteWord(l, m[1]), where: w });
  }),
  // engine.ts finishLine
  rule(/^Round finished, with (\d+) (slip|slips)\. The notes you missed come back in the practice round\./, (l, m) =>
    fill(l === 'pa' ? 'ਗੇੜ ਪੂਰਾ, {n} {slips} ਨਾਲ। ਜਿਹੜੇ ਸੁਰ ਖੁੰਝੇ, ਉਹ ਅਭਿਆਸ ਦੇ ਗੇੜ ਵਿੱਚ ਮੁੜ ਆਉਂਦੇ ਹਨ।' : 'दौर पूरा, {n} {slips} के साथ। जो सुर छूटे, वे अभ्यास के दौर में लौट आते हैं।',
      { n: m[1], slips: m[2] === 'slip' ? (l === 'pa' ? 'ਭੁੱਲ' : 'चूक') : (l === 'pa' ? 'ਭੁੱਲਾਂ' : 'चूकों') })),
  // engine.ts judge
  rule(/^Aim for (\d+)% right; you had (\d+)%\. Go slowly: speed comes by itself\./, (l, m) =>
    fill(l === 'pa' ? '{goal}% ਸਹੀ ਦਾ ਨਿਸ਼ਾਨਾ ਰੱਖੋ; ਤੁਹਾਡੇ {had}% ਸਨ। ਹੌਲੀ ਚੱਲੋ: ਰਫ਼ਤਾਰ ਆਪਣੇ ਆਪ ਆਉਂਦੀ ਹੈ।' : '{goal}% सही का लक्ष्य रखें; आपके {had}% थे। धीरे चलें: गति अपने आप आती है।', { goal: m[1], had: m[2] })),
  rule(/^Right notes\. Now a little quicker: aim for (\d+) notes a minute; you played (\d+)\./, (l, m) =>
    fill(l === 'pa' ? 'ਸੁਰ ਸਹੀ ਹਨ। ਹੁਣ ਥੋੜ੍ਹਾ ਤੇਜ਼: ਇੱਕ ਮਿੰਟ ਵਿੱਚ {goal} ਸੁਰਾਂ ਦਾ ਨਿਸ਼ਾਨਾ ਰੱਖੋ; ਤੁਸੀਂ {had} ਵਜਾਏ।' : 'सुर सही हैं। अब थोड़ा तेज़: एक मिनट में {goal} सुरों का लक्ष्य रखें; आपने {had} बजाए।', { goal: m[1], had: m[2] })),
  rule(/^Stay with the clicks: aim for (\d+)% of notes on the beat; you had (\d+)%\./, (l, m) =>
    fill(l === 'pa' ? 'ਕਲਿੱਕਾਂ ਦੇ ਨਾਲ ਰਹੋ: {goal}% ਸੁਰ ਤਾਲ ਉੱਤੇ ਹੋਣ ਦਾ ਨਿਸ਼ਾਨਾ ਰੱਖੋ; ਤੁਹਾਡੇ {had}% ਸਨ।' : 'क्लिक के साथ रहें: {goal}% सुर ताल पर होने का लक्ष्य रखें; आपके {had}% थे।', { goal: m[1], had: m[2] })),
  rule(/^Passed: (\d+)% right(?:, (\d+) notes a minute)?\./, (l, m) => (m[2]
    ? fill(l === 'pa' ? 'ਪਾਸ: {acc}% ਸਹੀ, ਇੱਕ ਮਿੰਟ ਵਿੱਚ {speed} ਸੁਰ।' : 'पास: {acc}% सही, एक मिनट में {speed} सुर।', { acc: m[1], speed: m[2] })
    : fill(l === 'pa' ? 'ਪਾਸ: {acc}% ਸਹੀ।' : 'पास: {acc}% सही।', { acc: m[1] }))),
];

/** A tutor or coach sentence (one or several) in `lang`. English when the language is English, `enabled` is false
 *  (feat_chrome_i18n off), or any part of it is not known here. */
export function sayTutor(lang: Lang, en: string, enabled = true): string {
  if (!enabled || lang === 'en' || !en) return en;
  const out: string[] = [];
  let rest = en.trim();
  while (rest) {
    const fixed = FIXED_ORDER.find((f) => rest.startsWith(f));
    let say: string | null = null, used = 0;
    if (fixed) { say = ownWord(lang, fixed) ?? FIXED_SAY[fixed][lang]; used = fixed.length; }
    else {
      for (const r of RULES) { const got = r(lang, rest); if (got) { say = got.say; used = got.used; break; } }
    }
    if (say == null) return en;
    out.push(say);
    rest = rest.slice(used).trimStart();
  }
  return out.join(' ');
}
