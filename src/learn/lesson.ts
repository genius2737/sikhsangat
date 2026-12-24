// Gives the lessons' Punjabi and Hindi (./lessonText.ts) to src/chrome/said.ts, once, when the Learn pages are loaded
// (src/learn/allPages.ts). useSaid('learn') and useLesson() then know them.
import { addLesson } from '../chrome/said.ts';
import { LESSON_GROUPS, LESSON_LETTERS, LESSON_MEANINGS, LESSON_SIGNS } from './lessonText.ts';

addLesson({ text: Object.assign({}, ...LESSON_GROUPS.map((g) => g.text)), letters: LESSON_LETTERS, signs: LESSON_SIGNS, meanings: LESSON_MEANINGS });
