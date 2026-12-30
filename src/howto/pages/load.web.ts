// The slides, one file for each part of the app: opening the slides of one page reads in the file of its part only (docs/HOW-THIS-WORKS.md).
export const PARTS = {
  samples: () => import('./samples').then((m) => m.default),
  reading: () => import('./reading').then((m) => m.default),
  listening: () => import('./listening').then((m) => m.default),
  daily: () => import('./daily').then((m) => m.default),
  learning: () => import('./learning').then((m) => m.default),
  history: () => import('./history').then((m) => m.default),
  sangat: () => import('./sangat').then((m) => m.default),
};
