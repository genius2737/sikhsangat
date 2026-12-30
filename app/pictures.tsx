import React, { useMemo } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { Stack } from 'expo-router';
import { Button, P, column, typo, useTheme } from '@/ui';
import { AppLanguage } from '@/page/AppLanguage';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { NothingYet, ReviewGate } from '@/review/components';
import { FLAG } from '@/review/logic';
import { pictureCredit, said, toPictures } from '@/discover/logic';
import { Picture } from '@/discover/Picture';
import { shareWords } from '@/share';

// Pictures (feat_pictures, waiting for the owner: backend/review.js): old paintings of the Gurus, then photos of Gurdwaras,
// each with who made it and its licence. Part of Sikh History.
export default function Pictures() {
  const t = useTheme();
  const ct = useChrome(), lang = useChromeLang();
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
          <AppLanguage />
          {groups.length ? groups.map((g) => (
            <View key={g.title} style={{ marginBottom: 28 }}>
              <Text accessibilityRole="header" style={[typo('title', ct(g.title)), { color: t.ink, marginBottom: 6 }]}>{ct(g.title)}</Text>
              {g.note ? <P muted style={{ marginBottom: 14 }}>{ct(g.note)}</P> : null}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 24 }}>
                {g.items.map((p) => (
                  <View key={p.id} style={{ width: g.width, maxWidth: '100%' }}>
                    <Picture row={p} width={g.width} />
                    {/* The picture's own page is what is shared, so its maker and licence always go with it, and it can be saved from there. */}
                    {p.page ? <Button title={ct('Share')} accessibilityLabel={`${ct('Share')}: ${said(p.title, lang)}`} tone="ghost" icon="share-outline" style={{ marginTop: 8 }} onPress={() => { shareWords({ title: said(p.title, lang), message: `${said(p.title, lang)}\n${pictureCredit(p, ct)}\n${p.page}` }); }} /> : null}
                  </View>
                ))}
              </View>
            </View>
          )) : <NothingYet />}
        </ReviewGate>
      </View>
    </ScrollView>
  );
}
