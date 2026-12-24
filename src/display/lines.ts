// How many lines a preview may take: `const lines = useLines()` then `numberOfLines={lines(2)}`. At large text (Settings >
// Display, or the phone's own text size) a preview is no longer cut: its lines wrap, so no word is lost (critique M61).
import { PixelRatio } from 'react-native';
import { useDisplay } from './context';
import { linesShown } from './logic';

// The app's text size times the phone's own.
export const useTextScale = () => useDisplay().appText * PixelRatio.getFontScale();

export function useLines() {
  const k = useTextScale();
  return (n: number) => linesShown(n, k);
}
