import React from 'react';
import type { ColorValue } from 'react-native';
import { View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, useTheme } from '@/ui';
import { useContent } from '@/content';
import { SearchButton } from '@/search/SearchButton';

export default function TabsLayout() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { on } = useContent();
  // Marigold pill behind the active icon; the icon itself stays navy on it for contrast.
  const icon = (name: keyof typeof Ionicons.glyphMap, outline: keyof typeof Ionicons.glyphMap) => ({ focused }: { focused: boolean; color: ColorValue; size: number }) => (
    <View style={{ width: 60, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? t.accent : 'transparent' }}>
      <Ionicons name={focused ? name : outline} size={22} color={focused ? t.onAccent : t.sub} />
    </View>
  );
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: t.ink,
        tabBarInactiveTintColor: t.sub,
        tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line, height: 64 + Math.max(insets.bottom, 20), paddingTop: 10 },
        tabBarItemStyle: { minHeight: 44 },
        // Label under the icon at every width: beside it (the default from 768 px) the highlight covered the label.
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12, marginTop: 4 },
        headerStyle: { backgroundColor: t.bg },
        headerShadowVisible: false,
        headerTintColor: t.ink,
        headerTitleStyle: { fontFamily: fonts.serif, fontSize: 18 },
        sceneStyle: { backgroundColor: t.bg },
        // Search (feat_search): renders nothing while it is off.
        headerRight: ({ tintColor }) => <SearchButton color={tintColor} style={{ marginRight: 8 }} />,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', headerShown: false, tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="nitnem" options={{ title: 'Nitnem', tabBarIcon: icon('book', 'book-outline'), href: on('nitnem') ? undefined : null }} />
      <Tabs.Screen name="listen" options={{ title: 'Listen', tabBarIcon: icon('musical-notes', 'musical-notes-outline'), href: on('listen') ? undefined : null }} />
      <Tabs.Screen
        name="simran"
        options={{
          title: 'Simran',
          tabBarIcon: icon('radio-button-on', 'radio-button-on-outline'),
          href: on('simran') ? undefined : null,
          headerStyle: { backgroundColor: t.navy },
          headerTintColor: t.onNavy,
        }}
      />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: icon('grid', 'grid-outline') }} />
    </Tabs>
  );
}
