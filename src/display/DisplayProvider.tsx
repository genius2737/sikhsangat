import React, { useMemo } from 'react';
import { Platform, useColorScheme, useWindowDimensions } from 'react-native';
import { DESKTOP_COLUMN, desktopMenu } from '@/desktopMenu';
import { useContent } from '@/content';
import { DarkContext, useApp } from '@/store';
import { setColumnWidth } from '@/theme';
import { DISPLAY_OFF, DisplayContext, type Display } from './context';
import { cleanDisplay, widths } from './logic';

export function DisplayProvider({ children }: { children: React.ReactNode }) {
  const enabled = useContent().on('display_settings');
  const s = useApp().state.settings;
  const system = useColorScheme();
  const wide = desktopMenu(useContent().on('desktop_menu'), Platform.OS, useWindowDimensions().width);
  const value = useMemo<Display>(() => {
    if (!enabled) return DISPLAY_OFF;
    const prefs = cleanDisplay(s);
    return { ...prefs, ...widths(prefs.layout, prefs.readingWidth), enabled };
  }, [enabled, s.appText, s.translationSize, s.lineSpacing, s.homeOrder, s.homeHidden, s.layout, s.readingWidth, s.themeSystem, s.reduceMotion]);
  setColumnWidth(wide ? Math.max(value.column, DESKTOP_COLUMN) : value.column); // before the screens below draw (feat_desktop_menu: a wider column on a desktop)
  return (
    <DisplayContext.Provider value={value}>
      <DarkContext.Provider value={value.themeSystem ? system === 'dark' : !!s.dark}>{children}</DarkContext.Provider>
    </DisplayContext.Provider>
  );
}
