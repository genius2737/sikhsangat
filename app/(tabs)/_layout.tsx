import React from 'react';
import type { ColorValue } from 'react-native';
import { Platform, View, useWindowDimensions } from 'react-native';
import { Tabs } from 'expo-router';
import { Icon, IconName } from '@/art/Icon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, GURMUKHI_LINE, usePolish, useTheme, radius, MIN_TOUCH } from '@/ui';
import { useContent } from '@/content';
import { useDisplay } from '@/display/context';
import { SearchButton } from '@/search/SearchButton';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { chromeFace } from '@/chrome/strings';
import { barInset, tabBarHeight } from '@/layout';

export default function TabsLayout() {
  const t = useTheme();
  const polish = usePolish();
  const insets = useSafeAreaInsets();
  const { on } = useContent();
  const ct = useChrome();
  const lang = useChromeLang(); // Hindi labels and titles take a face that draws Devanagari (chromeFace)
  // The header and the bottom bar are as wide as the frame, the screens read in a narrower column: the header's title
  // and search button, and the bar's buttons, move in to line up with the column (src/layout.ts barInset).
  // With the side menu (feat_desktop_menu, 1024 px and wider) the root layout draws the menu and this bar is hidden.
  const win = useWindowDimensions().width;
  const { page, appText, side, content, column: reading, grid } = useDisplay();
  const frame = content ?? (Platform.OS === 'web' ? Math.min(win, page) : win);
  const inset = barInset(frame, reading);
  // Nitnem without design polish is a grid of tiles in the wider tile column (app/(tabs)/nitnem.tsx: <Screen grid={!polish}>).
  const nitnemInset = polish ? inset : barInset(frame, grid ?? reading);
  const bigger = Math.min(appText, 1.25); // the tab bar and header have fixed heights
  // A soft gold wash behind the chosen tab's icon.
  const icon = (name: IconName) => ({ focused }: { focused: boolean; color: ColorValue; size: number }) => (
    <View style={{ width: '100%', height: 32, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? t.sand : 'transparent' }}>
      <Icon name={name} size={23} color={focused ? t.ink : t.sub} />
    </View>
  );
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: t.ink,
        tabBarInactiveTintColor: t.sub,
        tabBarStyle: side
          ? { display: 'none' }
          : { backgroundColor: polish ? t.card : t.bg, borderTopColor: polish ? t.edge : t.line, height: tabBarHeight(insets.bottom), paddingTop: 10, paddingLeft: inset, paddingRight: inset },
        tabBarItemStyle: { minHeight: MIN_TOUCH },
        // The highlight is 56 wide, or as wide as the tab when that is narrower (200% zoom on a phone).
        tabBarIconStyle: { width: '100%', maxWidth: 56 },
        // Label under the icon at every width: beside it (the default from 768 px) the highlight covered the label.
        tabBarLabelPosition: 'below-icon',
        // At about 200 px (200% zoom on a small phone) five tabs leave 29 px for a label: a smaller size lets "Nitnem" and "Simran" show whole.
        tabBarLabelStyle: { fontFamily: chromeFace(lang, polish ? fonts.bold : fonts.medium, fonts.devanagari), fontSize: win < 220 ? 9 : 12 * bigger, marginTop: 4 },
        headerStyle: { backgroundColor: t.bg },
        headerShadowVisible: false,
        headerTintColor: t.ink,
        headerTitleStyle: { fontFamily: chromeFace(lang, fonts.serif, fonts.devanagariSerif), fontSize: 18 * bigger, ...(lang === 'en' ? null : { lineHeight: GURMUKHI_LINE(18 * bigger) }) }, // the serif's own line is only as high as its letters and cut the signs above them
        headerTitleContainerStyle: { marginLeft: inset ? inset + 20 : undefined },
        sceneStyle: { backgroundColor: t.bg },
        // Search (feat_search): renders nothing while it is off.
        headerRight: ({ tintColor }) => <SearchButton color={tintColor} style={{ marginRight: 8 + inset }} />,
      }}
    >
      <Tabs.Screen name="index" options={{ title: ct('Home'), headerShown: false, tabBarIcon: icon('home') }} />
      <Tabs.Screen name="nitnem" options={{ title: ct('Nitnem'), tabBarIcon: icon('book'), href: on('nitnem') ? undefined : null, headerTitleContainerStyle: { marginLeft: nitnemInset ? nitnemInset + 20 : undefined }, headerRight: ({ tintColor }) => <SearchButton color={tintColor} style={{ marginRight: 8 + nitnemInset }} /> }} />
      <Tabs.Screen name="listen" options={{ title: ct('Listen'), tabBarIcon: icon('musical-notes'), href: on('listen') ? undefined : null }} />
      <Tabs.Screen
        name="simran"
        options={{
          title: ct('Simran'),
          tabBarIcon: icon('mala'),
          href: on('simran') ? undefined : null,
        }}
      />
      <Tabs.Screen name="more" options={{ title: ct('More'), tabBarIcon: icon('grid') }} />
    </Tabs>
  );
}
