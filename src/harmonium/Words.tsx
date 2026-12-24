// Words of the Learn Harmonium screens in whichever script they are in: the Gurmukhi or Devanagari face and a line tall
// enough for its vowel signs (docs/DESIGN-RULES.md: Gurmukhi at least 1.9), and the given size and line in English.
import React from 'react';
import { Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';
import { P, typo, type TypeVariant } from '@/ui';

const flat = (c: React.ReactNode): string => React.Children.toArray(c).filter((x) => typeof x === 'string' || typeof x === 'number').join('');
type Kids = { children: React.ReactNode; size: number; line?: number; style?: StyleProp<TextStyle> };
/** A paragraph: `size` and `line` are the English size and line height. */
export function Para({ children, size, line, muted, style }: Kids & { muted?: boolean }) {
  return <P muted={muted} style={[typo('body', flat(children), size, line), style] as unknown as object}>{children}</P>;
}
/** One line or heading in a type style of the app ("bodyStrong", "small"...). */
export function Words({ children, v, size, line, style, ...rest }: Kids & { v: TypeVariant } & Omit<TextProps, 'style' | 'children'>) {
  return <Text {...rest} style={[typo(v, flat(children), size, line), style]}>{children}</Text>;
}
