// Every page's slides, one file for each part of the app. A new file gets a line here; then run node scripts/howto/routes.mjs.
import type { Guide } from '../make.ts';
import samples from './samples.ts';

export const GUIDES: Guide[] = [...samples];
