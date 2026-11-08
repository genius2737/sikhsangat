import React, { useMemo, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, Card, H, P, Pill, Screen, SectionTitle, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import NowPlaying from '@/listen/NowPlaying';
import { NITNEM } from '@/data/nitnem';
import { ALL, LANGUAGE_LABEL, TEXT, itemsFor, languages, parseTopic } from '@/vyakhya/logic';
import { VyakhyaPanel, useVyakhyaItems } from '@/vyakhya/Panel';

// The katha of one Nitnem bani or one Ang range: /vyakhya/topic?key=bani:2 or ?key=ang:14-93.
export default function VyakhyaTopic() {
  const t = useTheme();
  const { on } = useContent();
  const params = useLocalSearchParams<{ key?: string; language?: string }>();
  const topic = useMemo(() => parseTopic(String(params.key ?? ''), NITNEM), [params.key]);
  const items = useVyakhyaItems();
  const { item } = useListen();
  const [language, setLanguage] = useState<string>(params.language ? String(params.language) : ALL);
  const langs = useMemo(() => (topic ? languages(itemsFor(items, topic)) : []), [items, topic]);
  if (!on('vyakhya')) return <Screen><Stack.Screen options={{ title: TEXT.screenTitle }} /><Card><P>{TEXT.off}</P></Card></Screen>;
  if (!topic) {
    return (
      <Screen>
        <Stack.Screen options={{ title: TEXT.screenTitle }} />
        <Card><P>Choose a bani or an Ang range from the Vyakhya list.</P></Card>
        <Button title="See all vyakhya" icon="list" onPress={() => router.replace('/vyakhya')} style={{ marginTop: 12 }} />
      </Screen>
    );
  }
  const read = () => (topic.baniId != null ? router.push({ pathname: '/bani/[id]', params: { id: String(topic.baniId), title: topic.title } }) : router.push({ pathname: '/sggs', params: { ang: String(topic.from) } }));

  return (
    <Screen>
      <Stack.Screen options={{ title: topic.title }} />
      {item?.kind === 'vyakhya' ? <NowPlaying /> : null}
      <H>{topic.title}</H>
      {topic.detail ? <Text style={[type.body, { color: t.sub, marginBottom: 12 }]}>{topic.detail}</Text> : null}
      {langs.length > 1 ? (
        <>
          <SectionTitle title={TEXT.language} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
            <Pill label={ALL} active={language === ALL} onPress={() => setLanguage(ALL)} accessibilityLabel="All languages" />
            {langs.map((l) => <Pill key={l} label={LANGUAGE_LABEL[l]} active={language === l} onPress={() => setLanguage(l)} accessibilityLabel={`Language: ${LANGUAGE_LABEL[l]}`} />)}
          </ScrollView>
        </>
      ) : null}
      <VyakhyaPanel topic={topic} baniId={topic.baniId ?? undefined} ang={topic.from ?? undefined} language={language === ALL ? undefined : language} />
      <Button title={topic.baniId != null ? 'Read the path' : `Read from Ang ${topic.from}`} tone="ghost" icon="book-outline" onPress={read} style={{ marginTop: 16 }} />
    </Screen>
  );
}
