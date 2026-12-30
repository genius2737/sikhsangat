// The parts of the app that are not opened every day, each a file of its own on the website (docs/WEB-START.md). The routes in
// routes/ name a page of one: lazyPage(() => reading((m) => m.gurus)). The phone apps use ./areas.ts, with the same names.
const part = <M,>(load: () => Promise<M>) => <R,>(pick: (m: M) => R): Promise<R> => load().then(pick);

export const account = part(() => import('./areas/account'));
export const affirmations = part(() => import('./areas/affirmations'));
export const ask = part(() => import('./areas/ask'));
export const calendar = part(() => import('./areas/calendar'));
export const familytree = part(() => import('./areas/familytree'));
export const gurdwaras = part(() => import('./areas/gurdwaras'));
export const kirat = part(() => import('./areas/kirat'));
export const listening = part(() => import('./areas/listening'));
export const howto = part(() => import('./areas/howto'));
export const names = part(() => import('./areas/names'));
export const news = part(() => import('./areas/news'));
export const onboarding = part(() => import('./areas/onboarding'));
export const pothi = part(() => import('./areas/pothi'));
export const reading = part(() => import('./areas/reading'));
export const saved = part(() => import('./areas/saved'));
export const settings = part(() => import('./areas/settings'));
export const seva = part(() => import('./areas/seva'));
export const sggs = part(() => import('./areas/sggs'));
export const sing = part(() => import('./areas/sing'));
// Learn Harmonium's own pages name their file in app/harmonium; this is for the harmonium keys on the karaoke card.
export const harmonium = part(() => import('@/harmonium/allPages'));
// The Voice Tutor's scripts, for src/voice/useScripts.ts.
export const voiceScripts = part(() => import('@/voice/scripts'));
// The words of the welcome tour, for src/onboarding/loadTexts.ts.
export const tourTexts = part(() => import('@/onboarding/texts'));
