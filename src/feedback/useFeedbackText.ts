// `const TEXT = useFeedbackText();` in the feedback screens: English unless feat_chrome_i18n is on and the app language is
// Punjabi or Hindi (words in ./strings.ts).
import { useChromeLang } from '@/chrome/useChrome';
import { feedbackWords, type FeedbackWords } from './strings';

export function useFeedbackText(): FeedbackWords {
  return feedbackWords(useChromeLang());
}
