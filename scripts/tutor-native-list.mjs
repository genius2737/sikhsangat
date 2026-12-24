// Writes the "Harmonium tutor" and "Lessons" sections of docs/HARMONIUM-NATIVE-READER-LIST.md from the code, so the list for
// a native reader matches src/harmonium/tutor/strings.ts, say.ts and src/harmonium/lessonStrings.ts word for word. Run: node scripts/tutor-native-list.mjs
// (Node 22+ with type stripping). say.test.mjs and lessonText.test.mjs fail when the list and the code differ.
import { readFileSync, writeFileSync } from 'node:fs';
import { TUTOR_TEXT } from '../src/harmonium/tutor/strings.ts';
import { FIXED_SAY } from '../src/harmonium/tutor/say.ts';
import { HARM_LESSON_GROUPS, LESSON_TEXT } from '../src/harmonium/lessonStrings.ts';

const docUrl = new URL('../docs/HARMONIUM-NATIVE-READER-LIST.md', import.meta.url);
const START = '<!-- tutor-native-list:start -->';
const END = '<!-- tutor-native-list:end -->';
const cell = (s) => s.replace(/\|/g, '\\|');
const table = (rows) => {
  let i = 0;
  return ['| # | English (the key in the code) | Punjabi draft | Hindi draft |', '|---|---|---|---|',
    ...Object.entries(rows).map(([en, v]) => `| ${++i} | ${cell(en)} | ${cell(v.pa)} | ${cell(v.hi)} |`)].join('\n');
};

const section = [
  START,
  '## Harmonium tutor (`feat_harm_tutor`): Punjabi and Hindi drafts',
  '',
  'Every Punjabi (Gurmukhi) and Hindi line below is a **new draft written by the app\'s developers and not yet read by a',
  'native speaker**. They show only while `feat_harm_tutor` and `feat_chrome_i18n` are `on` and the app language is',
  'Punjabi or Hindi. With either switch off, or in English, the tutor reads exactly as before.',
  '',
  '- Source: `src/harmonium/tutor/strings.ts` (screens and the fifteen levels) and `src/harmonium/tutor/say.ts` (the coach).',
  '  The English sentence is the key; change only the `pa` and `hi` text, and keep every `{name}` placeholder as written.',
  '- Teaching and screen words only. **There is no Gurbani in this list.** The two practice melodies are exercises written',
  '  for this app, not shabads.',
  '- Words that need a harmonium teacher as well as a native reader: the note names, the octave names (low, middle, high,',
  '  top: ਸਪਤਕ / सप्तक), the finger names, "bellows", and the way the coach says where a key is.',
  '- New words to decide: level ਪੱਧਰ / स्तर, slip ਭੁੱਲ / चूक, weak notes ਕਮਜ਼ੋਰ ਸੁਰ / कमज़ोर सुर, click ਕਲਿੱਕ / क्लिक,',
  '  tutor ਸਿਖਾਂਦਰੂ / शिक्षक. Key, note, bellows and beat are the same words as Learn Harmonium home above.',
  '- The coach says numbers and note names inside sentences (for example "Press Ga (middle octave)."). Those sentences are',
  '  built from the pieces in `say.ts` (the note names, octaves, fingers, left and right, counts), so reading the whole',
  '  sentences in the second table also checks the pieces.',
  '',
  `### Tutor screens and levels (${Object.keys(TUTOR_TEXT).length})`,
  '',
  table(TUTOR_TEXT),
  '',
  `### Coach sentences that are always the same (${Object.keys(FIXED_SAY).length})`,
  '',
  table(FIXED_SAY),
  END,
].join('\n');

let doc = readFileSync(docUrl, 'utf8');
const eol = doc.includes('\r\n') ? '\r\n' : '\n';
doc = doc.replace(/\r\n/g, '\n');
const a = doc.indexOf(START), b = doc.indexOf(END);
if (a >= 0 && b > a) doc = doc.slice(0, a) + section + doc.slice(b + END.length);
else doc = doc.replace(/\n*$/, '\n\n') + section + '\n';

// The lessons: every line of the steps, the glossary, the lessons, exercises and practice melodies, group by group.
const L_START = '<!-- lesson-native-list:start -->';
const L_END = '<!-- lesson-native-list:end -->';
const lessons = [
  L_START,
  '## Lessons: Punjabi and Hindi drafts',
  '',
  'Every Punjabi (Gurmukhi) and Hindi line below is a **new draft (24 Dec 2026), not yet read by a native speaker or by a',
  'harmonium teacher**. They show while `feat_chrome_i18n` is `on` and the app language is Punjabi or Hindi.',
  '',
  '- Source: `src/harmonium/lessonStrings.ts`. The English sentence is the key; change only the `pa` and `hi` text, then run',
  '  `node scripts/tutor-native-list.mjs`. The owner can also type Punjabi and Hindi for a lesson, an exercise or a melody in',
  '  the dashboard (Harmonium: lessons, exercises, melodies); that always shows before the draft here.',
  '- Teaching words only. **There is no Gurbani in this list.** The letters S R G M P D N, r g d n, M# and S\' are the app\'s',
  '  written sargam and stay as they are.',
  '- **Read these first (the writer was least sure):**',
  '  - *finger names*: 2 is ਅੰਗੂਠੇ ਨਾਲ ਦੀ ਉਂਗਲ, 4 is ਉਸ ਤੋਂ ਅਗਲੀ ਉਂਗਲ here, because the tutor\'s ਪਹਿਲੀ and ਤੀਜੀ ਉਂਗਲ clash with the numbers 2 and 4.',
  '  - *scale*: ਸੁਰਾਂ ਦੀ ਪੌੜੀ (ਸਕੇਲ) / सुरों की सीढ़ी (स्केल); would a teacher say ਥਾਟ, ਸਪਤਕ or just ਸਕੇਲ?',
  '  - *stop (the knob)*: ਸਟਾਪ, ਖਿੱਚਣ ਵਾਲੀ ਕਿੱਲੀ / स्टॉप, खींचने वाली घुंडी.  *stroke of the bellows*: ਧੱਕਾ / धक्का.',
  '  - *wave (khali)*: ਖਾਲੀ is used both for the beat and for the hand movement.  *finger tap*: ਥਪਕੀ / थपकी.',
  '  - *Teentaal*: ਤੀਨ ਤਾਲ / तीनताल; *Keherva*: ਕਹਿਰਵਾ / कहरवा (or ਕਹਰਵਾ?).  *sixteen*: ਸੋਲ਼ਾਂ (or ਸੋਲਾਂ?).',
  '  - *tivra*: ਤੀਵਰ here and on the keys, ਤੀਵ੍ਰ in the tutor. One spelling should win everywhere.',
  '  - *stepping stones* and *echo* (step titles), and the names of the twelve practice melodies, are free renderings.',
  '',
  ...HARM_LESSON_GROUPS.flatMap((g) => [`### ${g.where} (${Object.keys(g.text).length})`, '', table(g.text), '']),
  L_END,
].join('\n');
const la = doc.indexOf(L_START), lb = doc.indexOf(L_END);
if (la >= 0 && lb > la) doc = doc.slice(0, la) + lessons + doc.slice(lb + L_END.length);
else doc = doc.replace(/\n*$/, '\n\n') + lessons + '\n';
writeFileSync(docUrl, doc.replace(/\n/g, eol));
console.log(`HARMONIUM-NATIVE-READER-LIST.md: ${Object.keys(LESSON_TEXT).length} lesson lines`);
console.log(`HARMONIUM-NATIVE-READER-LIST.md: ${Object.keys(TUTOR_TEXT).length} screen strings, ${Object.keys(FIXED_SAY).length} coach sentences`);
