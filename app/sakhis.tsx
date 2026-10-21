import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack } from 'expo-router';
import { Card, P, Screen, readingTime, type, useLightStatusBar, useTheme } from '@/ui';
import { useContent } from '@/content';

export default function Sakhis() {
  const t = useTheme();
  const { content } = useContent();
  useLightStatusBar();
  return (
    <Screen padded={false}>
      <Stack.Screen options={{ title: '', headerStyle: { backgroundColor: t.navy }, headerTintColor: t.onNavy, headerShadowVisible: false }} />
      <View style={{ backgroundColor: t.navy, paddingHorizontal: 20, paddingTop: 4, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
        <Text style={[type.overline, { color: t.accent }]}>{content.sakhis.length} STORIES</Text>
        <Text accessibilityRole="header" style={[type.display, { color: t.onNavy, marginTop: 6 }]}>Sakhis</Text>
        <Text style={[type.body, { color: t.onNavySub, marginTop: 4 }]}>Stories from Sikh history, told simply.</Text>
      </View>
      <View style={{ padding: 20, paddingBottom: 48 }}>
        {content.sakhis.map((s) => (
          <Card key={s.id} accessibilityLabel={s.title} onPress={() => router.push({ pathname: '/sakhi/[id]', params: { id: s.id } })}>
            <Text style={[type.heading, { color: t.ink }]}>{s.title}</Text>
            <Text style={[type.small, { color: t.sub, marginTop: 2, marginBottom: 8 }]}>{s.guru}</Text>
            <P>{s.summary}</P>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
              <Ionicons name="time-outline" size={16} color={t.icon} />
              <Text style={[type.small, { color: t.sub, flex: 1 }]}>{readingTime(s.body)}</Text>
              <Ionicons name="chevron-forward" size={18} color={t.sub} />
            </View>
          </Card>
        ))}
      </View>
    </Screen>
  );
}
