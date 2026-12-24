// The coach's table of letters and signs that beginners mix up, each with one plain tip for telling them apart.
// NEEDS REVIEW BY A PUNJABI SPEAKER: every tip, shape description and sound note in this file
// (see docs/PUNJABI-COACH.md, "Reviewer checklist"). All of it is written for this app; nothing is copied.
// Units use the course's names (src/learn/logic.ts, unitsOf): 'L:ਕ' a letter, 'V:sihari' a vowel sign
// ('V:mukta' a letter with no sign), 'S:bindi' a sign.

export type ConfusionKind = 'look' | 'sound' | 'both';
export type Confusion = { a: string; b: string; kind: ConfusionKind; tip: string };

const c = (a: string, b: string, kind: ConfusionKind, tip: string): Confusion => ({ a, b, kind, tip });

export const CONFUSIONS: Confusion[] = [
  // ---------- letters that sound alike: a puff of air ----------
  c('L:ਕ', 'L:ਖ', 'sound', 'ਕ is a plain k. ਖ has a puff of air after it. Hold your hand in front of your mouth: for ਖ you feel the air.'),
  c('L:ਚ', 'L:ਛ', 'sound', 'ਚ is a plain ch. ਛ has a puff of air after it, like a little breath out.'),
  c('L:ਤ', 'L:ਥ', 'sound', 'Both have the tongue on the teeth. ਤ is plain. ਥ has a puff of air after it.'),
  c('L:ਟ', 'L:ਠ', 'sound', 'Both have the tongue curled back. ਟ is plain. ਠ has a puff of air after it.'),
  c('L:ਪ', 'L:ਫ', 'sound', 'ਪ is a plain p. ਫ has a puff of air after it, so the lips pop open with a breath.'),
  // ---------- letters that sound alike: a falling tone ----------
  c('L:ਗ', 'L:ਘ', 'sound', 'ਗ is a plain g. ਘ is said with a falling tone: your voice steps down, as if you were sighing.'),
  c('L:ਜ', 'L:ਝ', 'sound', 'ਜ is a plain j. ਝ is said with a falling tone: your voice steps down.'),
  c('L:ਦ', 'L:ਧ', 'sound', 'Both have the tongue on the teeth. ਦ is plain. ਧ is said with a falling tone.'),
  c('L:ਡ', 'L:ਢ', 'sound', 'Both have the tongue curled back. ਡ is plain. ਢ is said with a falling tone.'),
  c('L:ਬ', 'L:ਭ', 'sound', 'ਬ is a plain b. ਭ is said with a falling tone: your voice steps down.'),
  // ---------- letters that sound alike: where the tongue goes ----------
  c('L:ਟ', 'L:ਤ', 'sound', 'Both are a kind of t. For ਟ curl your tongue back to the roof of your mouth. For ਤ put your tongue on the back of your top teeth.'),
  c('L:ਠ', 'L:ਥ', 'sound', 'Both are a t with a puff of air. For ਠ curl your tongue back. For ਥ put your tongue on your teeth.'),
  c('L:ਡ', 'L:ਦ', 'sound', 'The names are close: ḍaḍḍa and dadda, so listen to the tongue. For ਡ curl your tongue back. For ਦ put your tongue on your teeth.'),
  c('L:ਢ', 'L:ਧ', 'sound', 'The names are close: ḍhaḍḍa and dhadda, and both have a falling tone. For ਢ curl your tongue back. For ਧ put your tongue on your teeth.'),
  c('L:ਣ', 'L:ਨ', 'sound', 'ਨ is the n in "net". For ਣ curl your tongue back. ਣ never starts a word, so a word that starts with n uses ਨ.'),
  c('L:ਰ', 'L:ੜ', 'sound', 'ਰ is a light tap of the tongue. For ੜ curl your tongue back and flick it forward. ੜ never starts a word.'),
  c('L:ਬ', 'L:ਵ', 'sound', 'For ਬ your lips close and open. For ਵ your lips stay apart: it is soft, between a v and a w.'),
  // ---------- letters that look alike ----------
  c('L:ਸ', 'L:ਮ', 'look', 'Look at the top left. ਮ has a small closed loop there. ਸ has an open curl.'),
  c('L:ਟ', 'L:ਠ', 'look', 'ਠ is round, like a ball hanging from the line. ਟ is open, with a tail.'),
  // ---------- the three vowel carriers ----------
  c('L:ੳ', 'L:ੲ', 'look', 'ੳ carries the u, oo and o sounds. ੲ carries the i, ee and e sounds. Look at the vowel sign to know which one it needs.'),
  c('L:ੳ', 'L:ਅ', 'look', 'ੳ carries only u, oo and o. ਅ carries a, aa, ai and au.'),
  c('L:ੲ', 'L:ਅ', 'look', 'ੲ carries only i, ee and e. ਅ carries a, aa, ai and au.'),
  // ---------- vowel signs: short and long ----------
  c('V:sihari', 'V:bihari', 'both', 'Sihari (ਿ) is a short i, as in "sit", and is written before the letter even though you say it after. Bihari (ੀ) is a long ee, as in "see", and comes after the letter.'),
  c('V:aunkar', 'V:dulainkar', 'both', 'Both sit under the letter. Aunkar (ੁ) has one hook: a short u, as in "put". Dulainkar (ੂ) has two: a long oo, as in "moon". One hook short, two hooks long.'),
  c('V:lavan', 'V:dulavan', 'both', 'Both sit on top. Lavan (ੇ) has one stroke: e, as in "they". Dulavan (ੈ) has two strokes: ai, as in "hair".'),
  c('V:hora', 'V:kanaura', 'sound', 'Both sit on top. Hora (ੋ) says o, as in "go". Kanaura (ੌ) says au, as in "saw": your mouth opens wider.'),
  c('V:kanna', 'V:mukta', 'both', 'Kanna (ਾ) is a standing line after the letter and makes a long aa, as in "father". With no sign at all the letter has a short a, as in "about".'),
  c('V:kanna', 'V:bihari', 'look', 'Kanna (ਾ) is a plain standing line. Bihari (ੀ) is the same line with a curl at the top.'),
  c('V:kanna', 'V:sihari', 'look', 'Kanna (ਾ) is a plain line after the letter. Sihari (ਿ) has a curl at the top and stands before the letter.'),
  c('V:bihari', 'V:lavan', 'sound', 'Bihari (ੀ) is a long ee, as in "see", on a line after the letter. Lavan (ੇ) is e, as in "they", and sits on top.'),
  c('V:aunkar', 'V:hora', 'sound', 'Aunkar (ੁ) sits under the letter and says u, as in "put". Hora (ੋ) sits on top and says o, as in "go".'),
  c('V:dulavan', 'V:kanaura', 'sound', 'Both sit on top. Dulavan (ੈ) says ai, as in "hair". Kanaura (ੌ) says au, as in "saw".'),
  // ---------- signs ----------
  c('S:bindi', 'S:tippi', 'both', 'Both send some of the sound through your nose. Bindi is a dot at the top right. Tippi is a small curve on top and adds an n or m sound.'),
  c('S:tippi', 'S:adhak', 'both', 'Both are small marks on top. Tippi adds an n or m sound. Addak makes you hold the next letter twice as long, as in ਬਿੱਲੀ (bil-li).'),
  c('S:bindi', 'S:adhak', 'look', 'Bindi is a round dot and makes the sound go through your nose. Addak is a small curve and doubles the next letter.'),
];
