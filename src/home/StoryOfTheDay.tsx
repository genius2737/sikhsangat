// Home: one Sakhi per day, picked from the local date so everyone sees the same story that day.
import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { readingTime, typo, useTheme } from '@/ui';
import { useLines } from '@/display/lines';
import { Divider } from '@/art/ornament';
import { useContent } from '@/content';
import { storyOfTheDay } from '@/sakhis/logic';
import { useSakhis } from '@/sakhis/hooks';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { FLAG, sakhiIn } from '@/review/logic';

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
  const app = useChromeLang();
  if (!on('sakhis') || !s) return null;
  // Punjabi and Hindi only where the server sends them (feat_sakhis_more), as on the Sakhis pages; else the English story.
  const x = sakhiIn({ ...s, ...s.extra }, on(FLAG.sakhisMore) ? app : 'en');
  return (
    <View>
      <Divider />
      {/* An opening to read, set like a page of a book rather than a card. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${ct('Story of the day')}: ${x.title}${s.guru ? ', ' + ct(s.guru) : ''}, ${readingTime(x.body, ct)}`}
        onPress={() => router.push({ pathname: '/sakhi/[id]', params: { id: s.id } })}
        style={({ pressed }) => ({ paddingVertical: 4, opacity: pressed ? 0.7 : 1 })}
      >
        <Text style={[typo('title', x.title), { color: t.ink }]}>{x.title}</Text>
        <Text style={[typo('small', ct('Story of the day')), { color: t.sub, marginTop: 4 }]}>{[ct('Story of the day'), s.guru && ct(s.guru), readingTime(x.body, ct)].filter(Boolean).join(' · ')}</Text>
        {x.summary ? <Text numberOfLines={lines(3)} style={[typo('reading', x.summary), { color: t.ink, marginTop: 12 }]}>{x.summary}</Text> : null}
      </Pressable>
    </View>
  );
}
