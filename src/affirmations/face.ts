// The letters an affirmation is drawn with, by its script: Gurmukhi and Devanagari have their own face and need more room
// above and below (docs/DESIGN-RULES.md). `latin` is the face of an English line on that page.
import type { TextStyle } from 'react-native';
import { fonts, GURMUKHI_LINE } from '@/ui';
import { langOf } from './speak';

export function lineFace(text: string, size: number, latin: { face: string; line: number }): TextStyle {
  const lang = langOf(text);
  if (lang === 'pa') return { fontFamily: fonts.gurmukhi, fontSize: size, lineHeight: GURMUKHI_LINE(size) };
  if (lang === 'hi') return { fontFamily: latin.face === fonts.serif ? fonts.devanagariSerif : fonts.devanagari, fontSize: size, lineHeight: Math.round(size * 1.7) };
  return { fontFamily: latin.face, fontSize: size, lineHeight: Math.round(size * latin.line) };
}
