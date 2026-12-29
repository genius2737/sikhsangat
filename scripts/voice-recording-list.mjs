// Writes docs/VOICE-RECORDING-LIST.md: every recording a Punjabi speaker is asked to make for Hear it, with the
// exact file name the app looks for. Run after changing letters, signs or example words:
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/voice-recording-list.mjs
// src/voice/logic.test.mjs checks that the document lists every file name.
import { writeFileSync } from 'node:fs';
import { clipList } from '../src/voice/logic.ts';
import { LETTERS, NUKTA_LETTERS, SIGNS, VOWELS } from '../src/data/gurmukhi.ts';
import { SWARA_PA } from '../src/harmonium/course.ts';

const clips = clipList({ letters: LETTERS, vowels: VOWELS, signs: SIGNS, nukta: NUKTA_LETTERS, swara: SWARA_PA });
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|');
const table = (kind, title, intro) => {
  const rows = clips.filter((c) => c.kind === kind);
  return [
    `## ${title} (${rows.length})`, '', intro, '',
    '| # | Gurmukhi | Say | Notes | File name |', '|---|---|---|---|---|',
    ...rows.map((c, i) => `| ${i + 1} | ${c.gurmukhi} | ${esc(c.say)} | ${esc(c.note)} | \`${c.file}\` |`), '',
  ].join('\n');
};

const doc = [
  '# Voice recording list (for Hear it)',
  '',
  'Hear your lessons reads the lessons with the phone\'s Hindi or Indian English voice. That voice cannot say Punjabi',
  'correctly, so real Punjabi sounds come only from **recordings made by a Punjabi speaker for this app**. When a file',
  'below exists in `assets/voice/` and is listed in `src/voice/recordings.ts`, a **Hear it** button appears next to that',
  'letter, sign, word or note name. Until then no button shows. **None exist yet.**',
  '',
  '## How to record',
  '',
  '- Own recordings only. Never copy audio from another app, site or video, and never use text-to-speech.',
  '- One clip per file, said once, clearly and at a natural, slightly slow speed, with half a second of quiet before and after.',
  '- A quiet room, the phone 20 to 30 cm from the mouth. Mono, 44.1 kHz, AAC (`.m4a`), about 64 kbps. Keep each file under 50 KB.',
  '- Use the exact file name. Then add a line to `src/voice/recordings.ts`, for example',
  "  `'letter-04-sassa.m4a': require('../../assets/voice/letter-04-sassa.m4a'),`",
  '- Gurbani and the words of the first lines of Gurbani are **not** on this list and are not recorded for the tutor:',
  '  learners hear them from a Giani or a teacher.',
  '- The names, sounds and example words come from `src/data/gurmukhi.ts` (needs review by a Punjabi speaker:',
  '  see docs/CONTENT-REVIEW.md). If the speaker finds a mistake there, fix it first, then re-run this list.',
  '',
  'This file is made by `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/voice-recording-list.mjs`; do not edit it by hand.',
  '',
  table('letter', 'Letters', 'Say the letter\'s name as it is said in Punjabi (for example "sassa"). The 35 letters in order, then the six letters with a dot at the foot.'),
  table('vowel', 'Vowel signs', 'Say the sign\'s name, a short pause, then ਕ with the sign (for example "kanna ... kaa").'),
  table('sign', 'Other signs', 'Say the sign\'s name, a short pause, then the sign on its letter.'),
  table('word', 'Example words', 'The everyday example words used on the letter, vowel-sign and sign pages. Say each word once.'),
  table('sargam', 'Sa Re Ga Ma names', 'The seven note names as said or sung in Punjabi, one per file (spoken, not sung on a pitch).'),
  `Total: ${clips.length} files.`,
  '',
].join('\n');
writeFileSync(new URL('../docs/VOICE-RECORDING-LIST.md', import.meta.url), doc);
console.log(`docs/VOICE-RECORDING-LIST.md: ${clips.length} files`);
