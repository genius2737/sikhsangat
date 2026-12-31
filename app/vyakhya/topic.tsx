import React, { useMemo, useState } from 'react';
import { Text } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, Card, H, P, Pill, Screen, SectionTitle, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import NowPlaying from '@/listen/NowPlaying';
import { NITNEM } from '@/data/nitnem';
import { ALL, LANGUAGE_LABEL, TEXT, itemsFor, languages, parseTopic, sectionOf, sectionTopic } from '@/vyakhya/logic';
import { VyakhyaPanel, useVyakhyaItems } from '@/vyakhya/Panel';
import { ScrollRow } from '@/ScrollRow';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { topicTitle } from '@/vyakhya/titleIn';

// The katha of one Nitnem bani or one Ang range: /vyakhya/topic?key=bani:2 or ?key=ang:14-93.
export default function VyakhyaTopic() {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const { on } = useContent();
  const params = useLocalSearchParams<{ key?: string; language?: string; speaker?: string }>();
  const topic = useMemo(() => parseTopic(String(params.key ?? ''), NITNEM, ct), [params.key, ct]);
  const items = useVyakhyaItems();
  const { item } = useListen();
  const [language, setLanguage] = useState<string>(params.language ? String(params.language) : ALL);
  const langs = useMemo(() => (topic ? languages(itemsFor(items, topic)) : []), [items, topic]);
  // The language chosen on the list may have nothing here: then everything there is shows, not "none listed".
  const shown = (langs as string[]).includes(language) ? language : ALL;
  if (!on('vyakhya')) return <Screen><Stack.Screen options={{ title: ct(TEXT.screenTitle) }} /><Card><P>{ct(TEXT.off)}</P></Card></Screen>;
  if (!topic) {
    return (
      <Screen>
        <Stack.Screen options={{ title: ct(TEXT.screenTitle) }} />
        <Card><P>{ct('Choose a bani or an Ang range from the Vyakhya list.')}</P></Card>
        <Button title={ct('See all vyakhya')} icon="list" onPress={() => router.replace('/vyakhya')} style={{ marginTop: 12 }} />
      </Screen>
    );
  }
  const title = topicTitle(topic, lang, ct);
  // One Ang says the part of Guru Granth Sahib it stands in, in the app language too; a range is already words of ct.
  const part = topic.baniId == null && topic.from === topic.to ? sectionOf(topic.from!) : null;
  const detail = part ? topicTitle(sectionTopic(part, ct), lang, ct) : topic.detail;
  const read = () => (topic.baniId != null ? router.push({ pathname: '/bani/[id]', params: { id: String(topic.baniId), title } }) : router.push({ pathname: '/sggs', params: { ang: String(topic.from) } }));

  return (
    <Screen>
      <Stack.Screen options={{ title: ct(TEXT.screenTitle) }} />
      {item?.kind === 'vyakhya' ? <NowPlaying /> : null}
      <H>{title}</H>
      {detail ? <Text style={[typo('body', detail), { color: t.sub, marginBottom: 12 }]}>{detail}</Text> : null}
      {langs.length > 1 ? (
        <>
          <SectionTitle title={ct(TEXT.language)} />
          <ScrollRow contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
            <Pill label={ct(ALL)} active={shown === ALL} onPress={() => setLanguage(ALL)} accessibilityLabel={ct('All languages')} />
            {langs.map((l) => <Pill key={l} label={ct(LANGUAGE_LABEL[l])} active={shown === l} onPress={() => setLanguage(l)} accessibilityLabel={ct('Language: {name}', { name: ct(LANGUAGE_LABEL[l]) })} />)}
          </ScrollRow>
        </>
      ) : null}
      <VyakhyaPanel topic={topic} baniId={topic.baniId ?? undefined} ang={topic.from ?? undefined} language={shown === ALL ? undefined : shown} speaker={params.speaker ? String(params.speaker) : undefined} />
      <Button title={topic.baniId != null ? ct('Read the paath') : ct('Read from Ang {n}', { n: topic.from ?? 1 })} tone="ghost" icon="book-outline" onPress={read} style={{ marginTop: 16 }} />
    </Screen>
  );
}
