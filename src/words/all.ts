// Every table of Punjabi and Hindi words that has no English of its own (the English sentence is the key), as one file that
// is read in only for a Punjabi or Hindi reader: src/words/words.ts does import('./all.ts'). An English page needs none of it.
// A table listed here must not be imported plainly anywhere else in the app: it would be back in the first script, or in the
// website's shared file, which is also loaded at the start (npm run test:lazy checks both). The tables stay where they are
// written; a new line goes into them as before. A new table of this kind gets a line here and a function in words.ts.
export { chromeText } from '../chrome/strings.ts';
export { headerTitle } from '../chrome/headerTitles.ts';
export { addLesson, askedIn, meaningIn, saidIn, surIn, wordsIn } from '../chrome/said.ts';
export { noteWord, sayTutor } from '../harmonium/tutor/say.ts';
export { guidedText } from '../harmonium/guidedStrings.ts';
export { LISTEN_IN_CONTEXT } from '../listen/words.ts';
export { alarmText } from '../alarm/strings.ts';
export { routineText } from '../amritvela/routineStrings.ts';
export { FAV_HI, FAV_PA, NITNEM_HI, NITNEM_PA } from '../favourites/translations.ts';
export { accountWords, whenIn } from '../accounts/translated.ts';
