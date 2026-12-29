import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { P, column, typo, useTheme } from '@/ui';
import { AppLanguage } from '@/page/AppLanguage';
import { EntryRow } from '@/page/parts';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { NothingYet, ReviewGate } from '@/review/components';
import { FLAG } from '@/review/logic';
import { said, toPictures } from '@/discover/logic';
import { Thumb } from '@/discover/Picture';
import { byKind } from '@/topics/logic';
import { useTopics } from '@/topics/hooks';

// Know Sikhi (feat_topics, waiting for the owner: backend/review.js): people, places and ideas, each a short page with a picture. Part of
// Sikh History; every name in them opens another (src/topics/Linked.tsx).
export default function Topics() {
  const t = useTheme(), ct = useChrome(), lang = useChromeLang();
  const { content, on } = useContent();
  const all = useTopics(), pictures = on('pictures') ? toPictures(content.pictures) : [];
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]}>
      <Stack.Screen options={{ title: ct('Know Sikhi') }} />
      <ReviewGate flag={FLAG.topics} name={ct('Know Sikhi')}>
        {all.length ? <>
          <AppLanguage />
          <P muted>{ct('Short pages about people, places and ideas. Press an underlined word to learn what it is.')}</P>
          {byKind(all).map((g) => (
            <View key={g.kind} style={{ marginTop: 24 }}>
              <Text accessibilityRole="header" style={[typo('title', ct(g.kind)), { color: t.ink, marginBottom: 4 }]}>{ct(g.kind)}</Text>
              {g.items.map((x) => {
                const name = said(x.name, lang), one = said(x.one, lang), picture = pictures.find((p) => p.id === x.picture);
                return (
                  <EntryRow key={x.id} label={`${name}. ${one}`} onPress={() => router.push({ pathname: '/topic/[id]', params: { id: x.id } } as never)}>
                    <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
                      {picture ? <Thumb row={picture} size={72} /> : null}
                      <View style={{ flex: 1 }}>
                        <Text style={[typo('heading', name), { color: t.ink }]}>{name}</Text>
                        <Text style={[typo('small', one), { color: t.sub, marginTop: 2 }]}>{one}</Text>
                      </View>
                    </View>
                  </EntryRow>
                );
              })}
            </View>
          ))}
        </> : <NothingYet />}
      </ReviewGate>
    </ScrollView>
  );
}
