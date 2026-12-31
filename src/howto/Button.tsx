// The way to a page's slides. At first a line of its own at the top of the page, "How this works", so that nobody has to look for
// it; once the slides of that page were opened, or the line was closed, the question mark in the top bar beside Search is the same
// button and the page has its room back (docs/HOW-THIS-WORKS.md). Only on pages that have slides (./routes.ts).
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform, Pressable, Text, useWindowDimensions, View, type ColorValue } from 'react-native';
import { useGlobalSearchParams, useSegments } from 'expo-router';
import { Icon } from '@/art/Icon';
import { useContent } from '@/content';
import { useChromeLang } from '@/chrome/useChrome';
import { DarkContext, useApp, useDark } from '@/store';
import { column, MIN_TOUCH, radius, typo, useTheme } from '@/ui';
import { findKey, HOWTO_FLAG, LIST_OF, pageKey, showsRows, showStrip } from './logic';
import { HOWTO_PAGES } from './routes';
import { hideStrips, openHow, useHowto } from './store';

export const HOW = { en: 'How this works', pa: 'ਇਹ ਕਿਵੇਂ ਚੱਲਦਾ ਹੈ', hi: 'यह कैसे काम करता है' };
const HIDE = { en: 'Hide this line. The question mark at the top opens the same', pa: 'ਇਹ ਲਾਈਨ ਲੁਕਾਓ। ਉੱਪਰਲਾ ਸਵਾਲ ਦਾ ਨਿਸ਼ਾਨ ਇਹੀ ਖੋਲ੍ਹਦਾ ਹੈ', hi: 'यह लाइन छिपाएँ। ऊपर का प्रश्न चिह्न यही खोलता है' };

// Easy mode has a Home of its own, with its own slides.
export function useHowKey(page: string, params: Record<string, unknown> = {}): string | null {
  const { content, on } = useContent();
  const { state } = useApp();
  if (!on(HOWTO_FLAG) || (LIST_OF[page] && !showsRows(LIST_OF[page], on, content))) return null;
  return findKey(HOWTO_PAGES, page === 'home' && state.settings.easyMode ? 'home-easy' : page, params);
}
// A phone held sideways is too low for a line of its own (the harmonium's panel was left 12 px high under it): there it is the question mark.
const useLine = () => { const { width, height } = useWindowDimensions(), { kept, ready } = useHowto(); return { ready, line: (key: string) => showStrip(kept, key, width, height) }; };
const useHere = () => useHowKey(pageKey(useSegments().join('/')), useGlobalSearchParams());

/** The question mark stands in the top bar now. */
export function useHowShown() { const key = useHere(), { ready, line } = useLine(); return !!key && ready && !line(key); }

/** The question mark in the top bar; nothing while the line is on the page. */
export function HowButton({ color, style }: { color?: ColorValue; style?: object }) {
  const t = useTheme(), lang = useChromeLang(), key = useHere(), { ready, line } = useLine();
  if (!key || !ready || line(key)) return null;
  return (
    <Pressable onPress={() => openHow(key)} accessibilityRole="button" accessibilityLabel={HOW[lang]} hitSlop={4}
      style={({ pressed }) => [{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 }, style]}>
      <Icon name="help-circle" size={23} color={(color ?? t.ink) as string} />
    </Pressable>
  );
}

/** The line at the top of a page. `inside`: it stands in the page's own column (Home), not above the page. */
export function HowStrip({ page, params, inside, paper }: { page: string; params?: Record<string, unknown>; inside?: boolean; paper?: string }) {
  const t = useTheme(), lang = useChromeLang(), key = useHowKey(page, params), { ready, line } = useLine();
  if (!key || !ready || !line(key)) return null;
  return (
    <View style={inside ? { marginTop: 10 } : { paddingHorizontal: 20, paddingTop: 2, paddingBottom: 6, backgroundColor: paper || t.bg }}>
      <View style={[column, { flexDirection: 'row', alignItems: 'center', backgroundColor: t.sand, borderRadius: radius.chip }]}>
        <Pressable onPress={() => openHow(key)} accessibilityRole="button" accessibilityLabel={HOW[lang]}
          style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 14, opacity: pressed ? 0.6 : 1 })}>
          <Icon name="help-circle" size={22} color={t.icon} />
          <Text style={[typo('label', HOW[lang]), { flexShrink: 1, color: t.ink }]}>{HOW[lang]}</Text>
          <Icon name="play-circle-outline" size={20} color={t.icon} />
        </Pressable>
        <Pressable onPress={hideStrips} accessibilityRole="button" accessibilityLabel={HIDE[lang]}
          style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
          <Icon name="close" size={18} color={t.sub} />
        </Pressable>
      </View>
    </View>
  );
}

const PageNight = createContext<(paper: string) => void>(() => {});
/** For a page with a Night switch of its own (Kirtan Pothi): the line above the page follows it, or it is a cream strip over a dark page. `paper`: the page's own colour at night. */
export function usePageNight(night: boolean, paper: string) {
  const tell = useContext(PageNight);
  useEffect(() => { tell(night ? paper : ''); return () => tell(''); }, [tell, night, paper]);
}

/** Around every screen of the stack and the tabs (screenLayout): the line above a page that has slides. A page without any is handed on as it is. */
export function HowFrame({ route, params, children }: { route: string; params?: object; children: React.ReactNode }) {
  const [night, setNight] = useState(''), appDark = useDark();
  const page = pageKey(route);
  if (page === 'home' || !HOWTO_PAGES.some((k) => k.split('?')[0] === page)) return <>{children}</>;
  return <View style={{ flex: 1, ...(Platform.OS === 'web' ? { minHeight: 0 } : null) }}><DarkContext.Provider value={!!night || appDark}><HowStrip paper={night} page={page} params={params as Record<string, unknown> | undefined} /></DarkContext.Provider><PageNight.Provider value={setNight}>{children}</PageNight.Provider></View>;
}
