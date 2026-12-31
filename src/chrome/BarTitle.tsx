// The name of the page in the top bar (app/_layout.tsx, every page): smaller, or on two lines, where the buttons beside it leave a
// phone too little room (./barFit.ts). The bar itself lets a long name run under the buttons.
import React from 'react';
import { Platform, Text, useWindowDimensions, type ColorValue } from 'react-native';
import { fonts, GURMUKHI_LINE, MIN_TOUCH, useTheme } from '@/ui';
import { useDisplay } from '@/display/context';
import { useHowShown } from '@/howto/Button';
import { useContent } from '@/content';
import { chromeFace } from './face';
import { useChromeLang } from './useChrome';
import { barFit, barRoom, isIndic } from './barFit';

/** `search`: the page has Search in its bar. `more`: the width of what else stands there (Save, the language). */
export function BarTitle({ children, tintColor, search, more = 0 }: { children?: string; tintColor?: ColorValue; search?: boolean; more?: number }) {
  const t = useTheme(), lang = useChromeLang(), { width } = useWindowDimensions(), { appText } = useDisplay(), { on } = useContent(), how = useHowShown();
  const name = children ?? '';
  const right = MIN_TOUCH * (1 + (how ? 1 : 0) + (search && on('search') ? 1 : 0)) + more;
  const room = barRoom(width, right) - (Platform.OS === 'web' ? 0 : 16); // Android keeps a small space of its own before the bar's first button
  const fit = barFit(name, room, appText);
  return (
    <Text accessibilityRole="header" aria-level={1} numberOfLines={fit.lines} allowFontScaling={false}
      style={{ maxWidth: room, color: tintColor ?? t.ink, fontFamily: chromeFace(lang, fonts.serif, fonts.devanagariSerif), fontSize: fit.size, lineHeight: fit.line ?? (isIndic(name) ? GURMUKHI_LINE(fit.size) : Math.ceil(fit.size * 1.4)) }}>{name}</Text>
  );
}
