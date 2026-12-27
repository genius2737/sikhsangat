import React, { useMemo } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Stack } from 'expo-router';
import { P, column, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { NothingYet, ReviewGate } from '@/review/components';
import { FLAG } from '@/review/logic';
import { toPictures } from '@/discover/logic';
import { Picture } from '@/discover/Picture';

// Pictures (feat_pictures, waiting for the owner: backend/review.js): old paintings of the Gurus, then photos of Gurdwaras,
// each with who made it and its licence. Part of Sikh History.
export default function Pictures() {
  const t = useTheme();
  const ct = useChrome();
  const { content } = useContent();
  const all = useMemo(() => toPictures(content.pictures), [content.pictures]);
  const [wide, setWide] = React.useState(0);
  const { width: screen } = useWindowDimensions();
  const room = wide || Math.min(screen, 720) - 40;
  const pair = Math.floor((room - 16) / 2);
  const groups = [
    { title: 'Paintings of the Gurus', note: 'Nobody painted the Gurus from life. These are how painters of long ago pictured them.', items: all.filter((p) => p.guru), width: room >= 600 ? Math.floor((room - 32) / 3) : pair },
    { title: 'Gurdwaras', note: '', items: all.filter((p) => !p.guru && p.kind !== 'Topic'), width: room >= 600 ? pair : room },
  ].filter((g) => g.items.length);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]}>
      <Stack.Screen options={{ title: ct('Pictures') }} />
      <View onLayout={(e) => setWide(Math.floor(e.nativeEvent.layout.width))}>
        <ReviewGate flag={FLAG.pictures} name={ct('Pictures')}>
          {groups.length ? groups.map((g) => (
            <View key={g.title} style={{ marginBottom: 28 }}>
              <Text accessibilityRole="header" style={[typo('title', ct(g.title)), { color: t.ink, marginBottom: 6 }]}>{ct(g.title)}</Text>
              {g.note ? <P muted style={{ marginBottom: 14 }}>{ct(g.note)}</P> : null}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 24 }}>
                {g.items.map((p) => <Picture key={p.id} row={p} width={g.width} />)}
              </View>
            </View>
          )) : <NothingYet />}
        </ReviewGate>
      </View>
    </ScrollView>
  );
}
