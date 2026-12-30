// The same parts as ./areas.web.ts, on the phone apps: they are in the app already, and handed over at once, so a screen opens
// exactly as it did (nothing waits, nothing needs the network).
const part = <M,>(load: () => M) => <R,>(pick: (m: M) => R): R | Promise<R> => pick(load());

export const account = part(() => require('./areas/account') as typeof import('./areas/account'));
export const affirmations = part(() => require('./areas/affirmations') as typeof import('./areas/affirmations'));
export const ask = part(() => require('./areas/ask') as typeof import('./areas/ask'));
export const calendar = part(() => require('./areas/calendar') as typeof import('./areas/calendar'));
export const familytree = part(() => require('./areas/familytree') as typeof import('./areas/familytree'));
export const gurdwaras = part(() => require('./areas/gurdwaras') as typeof import('./areas/gurdwaras'));
export const kirat = part(() => require('./areas/kirat') as typeof import('./areas/kirat'));
export const listening = part(() => require('./areas/listening') as typeof import('./areas/listening'));
export const howto = part(() => require('./areas/howto') as typeof import('./areas/howto'));
export const names = part(() => require('./areas/names') as typeof import('./areas/names'));
export const news = part(() => require('./areas/news') as typeof import('./areas/news'));
export const onboarding = part(() => require('./areas/onboarding') as typeof import('./areas/onboarding'));
export const pothi = part(() => require('./areas/pothi') as typeof import('./areas/pothi'));
export const reading = part(() => require('./areas/reading') as typeof import('./areas/reading'));
export const saved = part(() => require('./areas/saved') as typeof import('./areas/saved'));
export const settings = part(() => require('./areas/settings') as typeof import('./areas/settings'));
export const seva = part(() => require('./areas/seva') as typeof import('./areas/seva'));
export const sggs = part(() => require('./areas/sggs') as typeof import('./areas/sggs'));
export const sing = part(() => require('./areas/sing') as typeof import('./areas/sing'));
export const harmonium = part(() => require('@/harmonium/allPages') as typeof import('@/harmonium/allPages'));
export const voiceScripts = part(() => require('@/voice/scripts') as typeof import('@/voice/scripts'));
export const tourTexts = part(() => require('@/onboarding/texts') as typeof import('@/onboarding/texts'));
