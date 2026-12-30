// The name and the details of a saved take of the Sing screen (Save my recording): the app's name comes first in the file's name
// and stands inside the file (owner, 30 Nov 2026). Pure; src/sing/studio.test.mjs. The title keeps its letters, Gurmukhi too.
import { takeTags, type Tags } from '../library/exportTag.ts';

const day = (at: Date) => `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
export const takeFileName = (title: string, at: Date) =>
  `Sangat Saathi - ${title.replace(/[^\p{L}\p{M}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 60).trim() || 'Kirtan'} - my singing - ${day(at)}`;
export const singTags = (title: string, at: Date): Tags => takeTags(title, at, false);
