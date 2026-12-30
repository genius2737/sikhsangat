// What a page may show before the server has said what is switched on (the owner's job 3, 24 Dec 2026): the rules behind
// src/page/FirstWait.tsx, and the first wait of src/content.tsx (src/offline/lazy.ts firstWaitMs). No app imports, so node
// can test them (src/offline/lazy.test.mjs, which also reads every page and fails when its switch is missing here).
//
// Until the answer the app has only the starter settings. A page those settings have on, or a page with no switch, draws at
// once. A page they have off may well be on at the server, so it neither says "not switched on" nor shows its content: it
// waits inside the app, with its name and Back in the top bar, for the answer.

export type Word = 'asking' | 'none' | 'in'; // the first ask is on its way; it brought nothing; the settings are known (the server's, or this phone's saved copy)
export type Rule = {
  needs?: string[]; // the switches (without feat_) that must all be on; the page waits while the starter settings have one off
  lists?: true; // draws rows of the starter lists (src/data/starter.ts), which on the website come a moment later
  row?: 'sakhis' | 'gurus'; // shows one row of that list: one the owner added is not in the starter copy, so it is not "not available" yet
  without?: true; // has something true to show with the switch off, so it draws when no answer came
  title?: string; // its name in the top bar while it waits, for a page the root layout gives no name
};

const FAMILY: [string, Rule][] = [
  ['affirmations/', { needs: ['affirmations'], title: 'Positive affirmations' }],
  ['familytree/', { needs: ['familytree'], title: 'Family tree' }],
  ['harmonium/', { needs: ['harmonium'], title: 'Learn Harmonium' }],
  ['rakhya/', { needs: ['rakhya'], title: 'Sankat Mochan Shabad' }],
  ['pothi/', { needs: ['pothi'], title: 'Kirtan Pothi' }],
  ['seva/', { needs: ['points'] }],
  ['vyakhya/', { needs: ['vyakhya'] }],
];
const LEARN: Rule = { needs: ['games'], title: 'Learn Gurmukhi / Punjabi' };
const PAGE: Record<string, Rule> = {
  'about-sikhism': { needs: ['about_sikhism'] },
  account: { needs: ['accounts'] },
  'affirmations/background': { needs: ['affirm_everywhere'] },
  'affirmations/voice': { needs: ['bg_voice', 'affirm_everywhere'], title: 'Positive affirmations' },
  ask: { needs: ['ask_pages'] },
  calendar: { needs: ['calendar'] },
  dhadi: { needs: ['dhadi'], title: 'Dhadi Vaar and SikhSong' },
  feedback: { needs: ['feedback'] },
  'guru/[id]': { lists: true, row: 'gurus', title: 'The Ten Gurus' },
  gurus: { lists: true },
  'historic-gurdwaras': { needs: ['historic_gurdwaras'] },
  // With only the letters on, Learn is a page with one tile; with the lessons on it is another page.
  journeys: { needs: ['journeys'] },
  'learn/index': { ...LEARN, without: true },
  'learn/course': LEARN, 'learn/level': LEARN, 'learn/missed': LEARN, 'learn/placement': LEARN, 'learn/play': LEARN, 'learn/progress': LEARN, 'learn/step': LEARN, 'learn/speak': LEARN, 'learn/talk': LEARN,
  news: { needs: ['news'] }, 'news-gallery': { needs: ['news'] }, 'news-item': { needs: ['news'] },
  // The tour's own addresses go on to Home while the tour is off, which would lose the address.
  onboarding: { needs: ['onboarding'], without: true }, welcome: { needs: ['onboarding'], without: true },
  'paath/bani': { needs: ['bani_folders'] },
  'paath/mynitnem': { needs: ['my_nitnem'] },
  personalities: { needs: ['personalities'] },
  pictures: { needs: ['pictures'] },
  topics: { needs: ['topics'] },
  'topic/[id]': { needs: ['topics'] },
  questions: { needs: ['questions'] },
  'sakhi/[id]': { lists: true, row: 'sakhis', title: 'Sakhis' },
  sakhis: { lists: true, title: 'Sakhis' },
  sangrand: { needs: ['sangrand'] },
  search: { needs: ['search'] },
  speeches: { needs: ['speeches'], title: 'Speeches' },
  'status-cards': { needs: ['status_cards'], title: 'Status cards' },
  terms: { needs: ['sikh_terms'] },
  voice: { needs: ['voice'] },
};

/** The rule of a page, by its file in app/ ('calendar', 'learn/level'); undefined: it draws at once. */
export const ruleOf = (route: string): Rule | undefined => PAGE[route] ?? FAMILY.find(([start]) => route.startsWith(start))?.[1];

export type View = 'draw' | 'wait' | 'failed';
/** `lists`: the starter lists or the server's are in. `row`: the row asked for is in them. It only ever goes towards 'draw', so a page once drawn is never taken away. */
export function firstView(rule: Rule | undefined, now: { word: Word; lists: Word; row?: boolean; on: (feature: string) => boolean }): View {
  if (!rule || now.word === 'in') return 'draw';
  if (rule.needs?.some((f) => !now.on(f)) && !(rule.without && now.word === 'none')) return now.word === 'asking' ? 'wait' : 'failed';
  if (rule.lists && now.lists !== 'in') return now.lists === 'asking' ? 'wait' : 'failed';
  if (rule.row && !now.row) return now.word === 'asking' ? 'wait' : 'failed';
  return 'draw';
}
