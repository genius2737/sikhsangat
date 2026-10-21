import React from 'react';
import type { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/ui';
import { useContent } from '@/content';

export default function TabsLayout() {
  const t = useTheme();
  const { on } = useContent();
  const icon = (name: keyof typeof Ionicons.glyphMap) => ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={name} color={color as string} size={size} />;
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: t.accent, tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line }, headerStyle: { backgroundColor: t.bg }, headerTintColor: t.ink }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home') }} />
      <Tabs.Screen name="nitnem" options={{ title: 'Nitnem', tabBarIcon: icon('book'), href: on('nitnem') ? undefined : null }} />
      <Tabs.Screen name="listen" options={{ title: 'Listen', tabBarIcon: icon('musical-notes'), href: on('listen') ? undefined : null }} />
      <Tabs.Screen name="simran" options={{ title: 'Simran', tabBarIcon: icon('radio-button-on'), href: on('simran') ? undefined : null }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: icon('grid') }} />
    </Tabs>
  );
}
