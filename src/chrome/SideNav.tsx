// The side menu (feat_desktop_menu): on a website window or a tablet held sideways, 1024 px and wider (src/layout.ts),
// it stands at the left edge in place of the bottom tab bar, on every screen. It holds the bottom bar's own places with
// the same icons and names, each only while its switch is on (SIDE_NAV_ENTRIES in src/layout.ts), More last: More opens
// the More screen with every other place in its groups, so the menu and that screen never disagree.
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from '@/art/Icon';
import { MenuRow, fonts, usePolish, useTheme } from '@/ui';
import { useContent } from '@/content';
import { SIDE_NAV_ENTRIES, SIDE_NAV_WIDTH, sideNavEntries } from '@/layout';
import { useChrome } from './useChrome';

export function SideNav() {
  const t = useTheme();
  const polish = usePolish();
  const insets = useSafeAreaInsets();
  const { on, content } = useContent();
  const ct = useChrome();
  const entries = sideNavEntries(SIDE_NAV_ENTRIES, on);
  const name = typeof content.config.appName === 'string' && content.config.appName.trim() ? content.config.appName : 'Sangat Saathi';
  return (
    <View
      role="navigation"
      aria-label={ct('Main menu')}
      style={{ width: SIDE_NAV_WIDTH, borderRightWidth: 1, borderRightColor: polish ? t.edge : t.line, backgroundColor: polish ? t.card : t.bg }}
    >
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24, paddingHorizontal: 12, gap: 4 }}>
        <Text accessibilityRole="header" style={{ fontFamily: fonts.serif, fontSize: 20, lineHeight: 28, color: t.ink, paddingHorizontal: 12, marginBottom: 12 }}>{name}</Text>
        {entries.map((e) => <MenuRow key={e.href} icon={e.icon as IconName} label={ct(e.label)} href={e.href} />)}
      </ScrollView>
    </View>
  );
}
