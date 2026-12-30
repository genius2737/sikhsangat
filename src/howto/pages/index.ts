// Every page's slides, one file for each part of the app. A new file gets a line here; then run node scripts/howto/routes.mjs.
import type { Guide } from '../make.ts';
import daily from './daily.ts';
import history from './history.ts';
import learning from './learning.ts';
import listening from './listening.ts';
import reading from './reading.ts';
import samples from './samples.ts';
import sangat from './sangat.ts';

export const GUIDES: Guide[] = [...samples, ...reading, ...listening, ...daily, ...learning, ...history, ...sangat];
