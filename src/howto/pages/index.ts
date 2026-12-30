// Every page's slides, one file for each part of the app; for the scripts and the tests (the app reads one part at a time: ./load.ts).
// A new file gets a line here, in ./load.ts and in ./load.web.ts; then run node scripts/howto/routes.mjs.
import type { Guide } from '../make.ts';
import daily from './daily.ts';
import history from './history.ts';
import learning from './learning.ts';
import listening from './listening.ts';
import reading from './reading.ts';
import samples from './samples.ts';
import sangat from './sangat.ts';

export const BY_PART = { samples, reading, listening, daily, learning, history, sangat };
export const GUIDES: Guide[] = Object.values(BY_PART).flat();
