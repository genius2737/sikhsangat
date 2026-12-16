import React, { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useContent } from '@/content';
import { DarkContext, useApp } from '@/store';
import { setColumnWidth } from '@/theme';
import { DISPLAY_OFF, DisplayContext, type Display } from './context';
import { cleanDisplay, widths } from './logic';

export function DisplayProvider({ children }: { children: React.ReactNode }) {
  const enabled = useContent().on('display_settings');
  const s = useApp().state.settings;
  const system = useColorScheme();
  const value = useMemo<Display>(() => {
    if (!enabled) return DISPLAY_OFF;
    const prefs = cleanDisplay(s);
    return { ...prefs, ...widths(prefs.layout, prefs.readingWidth), enabled };
  }, [enabled, s.appText, s.translationSize, s.lineSpacing, s.homeOrder, s.homeHidden, s.layout, s.readingWidth, s.themeSystem, s.reduceMotion]);
  setColumnWidth(value.column); // before the screens below draw
  return (
    <DisplayContext.Provider value={value}>
      <DarkContext.Provider value={value.themeSystem ? system === 'dark' : !!s.dark}>{children}</DarkContext.Provider>
    </DisplayContext.Provider>
  );
}
