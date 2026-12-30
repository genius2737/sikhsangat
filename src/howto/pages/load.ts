// The same parts as ./load.web.ts, on the phone apps: they are in the app already, and handed over at once.
import type { Guide } from '../make';

const part = (load: () => { default: Guide[] }) => (): Guide[] | Promise<Guide[]> => load().default;
export const PARTS = {
  samples: part(() => require('./samples') as typeof import('./samples')),
  reading: part(() => require('./reading') as typeof import('./reading')),
  listening: part(() => require('./listening') as typeof import('./listening')),
  daily: part(() => require('./daily') as typeof import('./daily')),
  learning: part(() => require('./learning') as typeof import('./learning')),
  history: part(() => require('./history') as typeof import('./history')),
  sangat: part(() => require('./sangat') as typeof import('./sangat')),
};
