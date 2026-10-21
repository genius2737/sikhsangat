// Home card: one Sakhi per day, picked from the local date so everyone sees the same story that day.
import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { Card, readingTime, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { storyOfTheDay } from '@/sakhis/logic';
import { useSakhis } from '@/sakhis/hooks';

export default function StoryOfTheDay() {
  const t = useTheme();
  const { on } = useContent();
  const sakhis = useSakhis();
  // Re-read the date when Home comes back into view, so the card turns over after midnight.
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => { setNow(new Date()); }, []));
  const s = storyOfTheDay(sakhis, now);
  if (!on('sakhis') || !s) return null;
  return (
    <Card tone="sand" accessibilityLabel={`Story of the day: ${s.title}${s.guru ? ', ' + s.guru : ''}, ${readingTime(s.body)}`} onPress={() => router.push({ pathname: '/sakhi/[id]', params: { id: s.id } })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name="book-outline" size={16} color={t.icon} />
        <Text style={[type.overline, { color: t.ink }]}>STORY OF THE DAY</Text>
      </View>
      <Text style={[type.title, { color: t.ink, marginTop: 10 }]}>{s.title}</Text>
      {s.guru ? <Text style={[type.small, { color: t.sub, marginTop: 2 }]}>{s.guru}</Text> : null}
      {s.summary ? <Text numberOfLines={2} style={[type.body, { color: t.ink, marginTop: 8 }]}>{s.summary}</Text> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
        <Ionicons name="time-outline" size={16} color={t.icon} />
        <Text style={[type.small, { color: t.sub, flex: 1 }]}>{readingTime(s.body)}</Text>
        <Text style={[type.label, { color: t.ink }]}>Read</Text>
        <Ionicons name="chevron-forward" size={16} color={t.icon} />
      </View>
    </Card>
  );
}
