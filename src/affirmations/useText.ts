// The Affirmations screens' words (strings.ts) in the app language: English unless feat_chrome_i18n is on. The affirmation
// sentences themselves (words.ts) are not turned here.
import { useWords } from '@/chrome/useChrome';
import { MODE_TEXT, S, SCHEME_TEXT, THEME_TEXT, VOICE_TEXT } from './strings';

export function useAffText() {
  return { S: useWords(S), THEME_TEXT: useWords(THEME_TEXT), MODE_TEXT: useWords(MODE_TEXT), VOICE_TEXT: useWords(VOICE_TEXT), SCHEME_TEXT: useWords(SCHEME_TEXT) };
}
