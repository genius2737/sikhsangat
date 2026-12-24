// Seva as a private diary (feat_seva_private_diary, off by default): no points, no totals, no leaderboard; only the
// days a paath or mala was done, kept for the person alone. The words are English here; diaryIn(lang) gives
// the Punjabi and Hindi drafts of src/chrome/pageStrings.ts, waiting for a native reader like the rest of the app.
import { chromeText } from '../chrome/strings.ts';
import type { Lang } from '../onboarding/logic.ts';
export const DIARY = {
  heart: 'This is your private diary. Only you see it. Devotion is not a contest.',
  today: (paath: number, mala: number) => `Today: ${paath} ${paath === 1 ? 'paath' : 'paaths'}, ${mala} ${mala === 1 ? 'mala' : 'malas'}`,
  days: 'Your days',
};
export const diaryIn = (lang: Lang): typeof DIARY => (lang === 'en' ? DIARY : {
  heart: chromeText(lang, DIARY.heart),
  today: (paath, mala) => chromeText(lang, 'Today: {n} paaths, {m} malas', { n: paath, m: mala }),
  days: chromeText(lang, DIARY.days),
});
