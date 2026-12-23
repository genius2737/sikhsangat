// Writes the "Harmonium tutor" section of docs/HARMONIUM-NATIVE-READER-LIST.md from the code, so the list for a native
// reader matches src/harmonium/tutor/strings.ts and say.ts word for word. Run: node scripts/tutor-native-list.mjs
// (Node 22+ with type stripping). say.test.mjs fails when the list and the code differ.
import { readFileSync, writeFileSync } from 'node:fs';
import { TUTOR_TEXT } from '../src/harmonium/tutor/strings.ts';
import { FIXED_SAY } from '../src/harmonium/tutor/say.ts';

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
writeFileSync(docUrl, doc.replace(/\n/g, eol));
console.log(`HARMONIUM-NATIVE-READER-LIST.md: ${Object.keys(TUTOR_TEXT).length} screen strings, ${Object.keys(FIXED_SAY).length} coach sentences`);
