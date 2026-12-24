// Home: one Sakhi per day, picked from the local date so everyone sees the same story that day.
import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { readingTime, type, typo, useTheme } from '@/ui';
import { useLines } from '@/display/lines';
import { Divider } from '@/art/ornament';
import { useContent } from '@/content';
import { storyOfTheDay } from '@/sakhis/logic';
import { useSakhis } from '@/sakhis/hooks';
import { useChrome } from '@/chrome/useChrome';

export default function StoryOfTheDay() {
  const t = useTheme();
  const lines = useLines();
  const ct = useChrome();
  const { on } = useContent();
  const sakhis = useSakhis();
  // Re-read the date when Home comes back into view, so the story turns over after midnight.
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => { setNow(new Date()); }, []));
  const s = storyOfTheDay(sakhis, now);
  if (!on('sakhis') || !s) return null;
  return (
    <View>
      <Divider />
      {/* An opening to read, set like a page of a book rather than a card. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${ct('Story of the day')}: ${s.title}${s.guru ? ', ' + s.guru : ''}, ${readingTime(s.body, ct)}`}
        onPress={() => router.push({ pathname: '/sakhi/[id]', params: { id: s.id } })}
        style={({ pressed }) => ({ paddingVertical: 4, opacity: pressed ? 0.7 : 1 })}
      >
        <Text style={[type.title, { color: t.ink }]}>{s.title}</Text>
        <Text style={[typo('small', ct('Story of the day')), { color: t.sub, marginTop: 4 }]}>{[ct('Story of the day'), s.guru, readingTime(s.body, ct)].filter(Boolean).join(' · ')}</Text>
        {s.summary ? <Text numberOfLines={lines(3)} style={[type.reading, { color: t.ink, marginTop: 12 }]}>{s.summary}</Text> : null}
      </Pressable>
    </View>
  );
}
