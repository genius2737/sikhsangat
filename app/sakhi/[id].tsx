import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, Stack } from 'expo-router';
import { P, Screen, fonts, readingTime, type, useLightStatusBar, useTheme } from '@/ui';
import { useContent } from '@/content';

export default function Sakhi() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useContent().content.sakhis.find((x) => x.id === id);
  useLightStatusBar();
  const header = <Stack.Screen options={{ title: '', headerStyle: { backgroundColor: t.navy }, headerTintColor: t.onNavy, headerShadowVisible: false }} />;
  if (!s) return <Screen>{header}<P>Story not found.</P></Screen>;
  return (
    <Screen padded={false} bg={t.reader}>
      {header}
      <View style={{ backgroundColor: t.navy, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
        <Text style={[type.overline, { color: t.accent }]}>{String(s.guru).toUpperCase()}</Text>
        <Text accessibilityRole="header" style={[type.display, { color: t.onNavy, marginTop: 8 }]}>{s.title}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
          <Ionicons name="time-outline" size={16} color={t.accent} />
          <Text style={[type.small, { color: t.onNavySub }]}>{readingTime(s.body)}</Text>
        </View>
      </View>
      <View style={{ paddingHorizontal: 22, paddingTop: 24, paddingBottom: 56 }}>
        {s.summary ? <Text style={[type.title, { fontFamily: fonts.serifItalic, color: t.sub, fontSize: 19, marginBottom: 16 }]}>{s.summary}</Text> : null}
        <P style={{ fontSize: 17, lineHeight: 28 }}>{s.body}</P>
      </View>
    </Screen>
  );
}
