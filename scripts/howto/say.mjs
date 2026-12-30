// What a word of the app is in Punjabi and Hindi in the app's own tables, for writing slides:
//   node scripts/howto/say.mjs "Listen live" "More" "Saved"
import * as all from '../../src/words/all.ts';
import { SECTION_TEXT } from '../../src/reader/sectionStrings.ts';
void SECTION_TEXT;
for (const en of process.argv.slice(2)) console.log(`${en} | ${all.chromeText('pa', en)} | ${all.chromeText('hi', en)}`);
