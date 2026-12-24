import React, { useMemo, useState } from 'react';
import { isDeadHere } from '@/links/useWebDead';
import { useSavedPages } from '@/savedpages/store';
import { Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Card, IconChip, ListGroup, ListItem, P, Pill, Screen, SectionTitle, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import NowPlaying from '@/listen/NowPlaying';
import { NITNEM } from '@/data/nitnem';
import { ALL, LANGUAGE_LABEL, SECTIONS, TEXT, baniTopic, countLabel, filterItems, languages, linkFor, sectionTopic, speakers, topicCounts, type Topic } from '@/vyakhya/logic';
import { useVyakhyaItems } from '@/vyakhya/Panel';
import { ScrollRow } from '@/ScrollRow';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';

// Vyakhya: every Nitnem bani and every Ang range of Guru Granth Sahib, with how much katha is listed for each,
// filtered by language and speaker. A row with nothing says so plainly. Tapping a row opens its katha.
export default function Vyakhya() {
  const t = useTheme();
  const { on } = useContent();
  const items = useVyakhyaItems();
  const { item } = useListen();
  const [language, setLanguage] = useState<string>(ALL);
  const [speaker, setSpeaker] = useState<string>(ALL);
  // On the website, written vyakhya and source pages it cannot show are left out of the counts too (20 Dec 2026).
  // hasSaved: the list of saved pages (a Darpan page with a saved copy is not dead), so this is worked out again when it arrives.
  const { has: hasSaved } = useSavedPages();
  const shownItems = useMemo(() => items.filter((it) => !isDeadHere(it.kind === 'text' ? linkFor(it) : it.url)), [items, hasSaved]); // eslint-disable-line react-hooks/exhaustive-deps
  const langs = useMemo(() => languages(shownItems), [shownItems]);
  // Speakers for the chosen language, so the two filters never combine into nothing.
  const names = useMemo(() => speakers(filterItems(shownItems, { language })), [shownItems, language]);
  if (!on('vyakhya')) return <Screen><Stack.Screen options={{ title: TEXT.screenTitle }} /><Card><P>{TEXT.off}</P></Card></Screen>;
  const f = { language, speaker: names.includes(speaker) ? speaker : ALL };
  const filtered = f.language !== ALL || f.speaker !== ALL;

  const row = (topic: Topic) => {
    const c = topicCounts(shownItems, topic, f);
    const none = !c.audio && !c.text;
    return (
      <ListItem
        key={topic.key}
        icon={c.audio ? 'headset' : c.text ? 'book-outline' : 'ellipse-outline'}
        label={topic.title}
        detail={`${topic.detail} · ${none && filtered ? 'None for these filters' : countLabel(c)}`}
        onPress={() => router.push({ pathname: '/vyakhya/topic', params: { key: topic.key, ...(f.language !== ALL ? { language: f.language } : {}) } })}
      />
    );
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: TEXT.screenTitle }} />
      {item?.kind === 'vyakhya' ? <NowPlaying /> : null}
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconChip icon="headset" />
          <P style={{ flex: 1 }}>{TEXT.intro}</P>
        </View>
      </Card>

      {!items.length ? <Card style={{ marginTop: 12 }}><P>{TEXT.noneHere}</P></Card> : null}

      {langs.length > 1 ? (
        <>
          <SectionTitle title={TEXT.language} />
          <ScrollRow contentContainerStyle={{ gap: 8 }}>
            <Pill label={ALL} active={language === ALL} onPress={() => setLanguage(ALL)} accessibilityLabel="All languages" />
            {langs.map((l) => <Pill key={l} label={LANGUAGE_LABEL[l]} active={language === l} onPress={() => setLanguage(l)} accessibilityLabel={`Language: ${LANGUAGE_LABEL[l]}`} />)}
          </ScrollRow>
        </>
      ) : null}
      {names.length > 1 ? (
        <>
          <SectionTitle title={TEXT.speaker} />
          {needsDropdown(names.length + 1) ? (
            <Dropdown label={TEXT.speaker} value={f.speaker} choices={[{ value: ALL, label: ALL }, ...names.map((n) => ({ value: n, label: n }))]} onChange={setSpeaker} />
          ) : (
            <ScrollRow compact contentContainerStyle={{ gap: 8 }}>
              <Pill label={ALL} active={f.speaker === ALL} onPress={() => setSpeaker(ALL)} accessibilityLabel="All speakers" />
              {names.map((n) => <Pill key={n} label={n} active={f.speaker === n} onPress={() => setSpeaker(n)} accessibilityLabel={`Speaker: ${n}`} />)}
            </ScrollRow>
          )}
        </>
      ) : null}

      <SectionTitle title={TEXT.banis} />
      <ListGroup>{NITNEM.map((b) => row(baniTopic(b)))}</ListGroup>

      <SectionTitle title={TEXT.angs} />
      <ListGroup>{SECTIONS.map((s) => row(sectionTopic(s)))}</ListGroup>

      <Text style={[type.small, { color: t.sub, marginTop: 20 }]}>{TEXT.credit}</Text>
    </Screen>
  );
}
