import React, { useMemo } from 'react';
import { Platform, useColorScheme, useWindowDimensions } from 'react-native';
import { columns, contentWidth, desktopLayout, sideNav } from '@/layout';
import { useContent } from '@/content';
import { DarkContext, useApp } from '@/store';
import { setColumnWidth } from '@/theme';
import { DISPLAY_OFF, DisplayContext, type Display } from './context';
import { cleanDisplay, widths } from './logic';

export function DisplayProvider({ children }: { children: React.ReactNode }) {
  const { on } = useContent();
  const enabled = on('display_settings');
  const menuOn = on('desktop_menu');
  const s = useApp().state.settings;
  const system = useColorScheme();
  const { width, height } = useWindowDimensions();
  const base = useMemo<Display>(() => {
    if (!enabled) return DISPLAY_OFF;
    const prefs = cleanDisplay(s);
    return { ...prefs, ...widths(prefs.layout, prefs.readingWidth), enabled };
  }, [enabled, s.appText, s.translationSize, s.lineSpacing, s.homeOrder, s.homeHidden, s.layout, s.readingWidth, s.themeSystem, s.reduceMotion]);
  // feat_desktop_menu: from 1024 px on a website or a tablet held sideways, a side menu and wider columns (src/layout.ts).
  // feat_desktop_layout: a website window from 900 px gets the side menu and text lines of about 720 px at most;
  // below 900 px, and on phones and tablets, nothing changes (src/layout.ts desktopLayout, docs/DESKTOP-LAYOUT.md).
  const desktopOn = on('desktop_layout');
  const desktop = desktopLayout({ flagOn: desktopOn, os: Platform.OS, width, layout: base.layout });
  const side = sideNav({ flagOn: menuOn, os: Platform.OS, width, height, layout: base.layout, desktopOn });
  const content = contentWidth({ os: Platform.OS, width, page: base.page, side });
  const { reading, grid } = columns({ chosen: base.column, content, side, desktop });
  // The widths are part of the value, so every screen that reads it draws again when the window crosses 1024 px.
  const value = useMemo<Display>(() => ({ ...base, side, content, column: reading, grid }), [base, side, content, reading, grid]);
  setColumnWidth(reading, grid); // before the screens below draw
  return (
    <DisplayContext.Provider value={value}>
      <DarkContext.Provider value={value.themeSystem ? system === 'dark' : !!s.dark}>{children}</DarkContext.Provider>
    </DisplayContext.Provider>
  );
}
