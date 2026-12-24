// The starter lists that /api/content also sends: used only when the server has not answered and this phone has no saved
// copy, or for a list an older answer lacks. src/content.tsx loads this file then, and not before (H1, src/offline/lazy.ts).
import gurus from './seed/gurus.json';
import sakhis from './seed/sakhis.json';
import announcements from './seed/announcements.json';
import learnWords from './seed/learn_words.json';
import learnSentences from './seed/learn_sentences.json';
import learnPassages from './seed/learn_passages.json';
import harmoniumLessons from './seed/harmonium_lessons.json';
import harmoniumExercises from './seed/harmonium_exercises.json';
import harmoniumMelodies from './seed/harmonium_melodies.json';
import vyakhya from './seed/vyakhya.json';
import sources from './seed/sources.json';
import baniAudio from './seed/bani_audio.json';
import { approvedSakhis } from '../review/bundle';

const STARTER: Record<string, any[]> = {
  // Sakhis: the approved English stories only; new stories and the Punjabi and Hindi text wait for review.
  gurus, sakhis: approvedSakhis(sakhis), announcements,
  learn_words: learnWords, learn_sentences: learnSentences, learn_passages: learnPassages,
  harmonium_lessons: harmoniumLessons, harmonium_exercises: harmoniumExercises, harmonium_melodies: harmoniumMelodies,
  // The bundled copy of the sources keeps only what the server would send (name, kind, address, hidden).
  vyakhya, sources: sources.map(({ id, name, kind, url, hidden }) => ({ id, name, kind, url, hidden })),
  // Only approved rows would ever show, and every seed row is pending, so the bundle carries none (no permission notes).
  bani_audio: baniAudio.filter((r) => r.permission === 'approved').map(({ permissionNote: _n, ...r }) => r),
};
export default STARTER;
