import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { P, Screen, SectionTitle, ListGroup, type, typo, useTheme } from '@/ui';
import { EmptySearch } from '@/art/objects';
import { useContent } from '@/content';
import NowPlaying from '@/listen/NowPlaying';
import { useListen } from '@/listen/PlayerProvider';
import { TRACKS, TrackRow } from '@/sehajpaath/components';
import { LICENCE, TEXT, TITLE } from '@/sehajpaath/logic';
import { SearchBox } from '@/library/components';
import { LIST_SEARCH_FLAG, angTrackMatches } from '@/search/listFilter';

// Sehaj Paath - Giani Mehnga Singh (feat_sehaj), from the Guru Granth Sahib section: one entry per recording,
// under its exact name, with the Angs it reads. Shown in blocks of Angs so the long list is easy to move through.
const BLOCK = 100;
const COLUMN = { width: '100%', maxWidth: 640, alignSelf: 'center' } as const;

export default function SehajPaath() {
  const t = useTheme();
  const { on } = useContent();
  const { item } = useListen();
  const [q, setQ] = useState('');
  if (!on('sehaj')) return <Screen style={COLUMN}><Stack.Screen options={{ title: 'Sehaj Paath' }} /><P>{TEXT.off}</P></Screen>;
  // Search (feat_list_search): by Ang number or by the recording's name.
  const search = on(LIST_SEARCH_FLAG);
  const shown = search && q.trim() ? TRACKS.filter((x) => angTrackMatches(q, x)) : TRACKS;
  const blocks = [...new Set(shown.map((x) => Math.floor((x.angFrom - 1) / BLOCK)))];
  return (
    <Screen style={COLUMN}>
      <Stack.Screen options={{ title: 'Sehaj Paath' }} />
      {item?.kind === 'sehaj' ? <NowPlaying /> : null}
      <Text accessibilityRole="header" style={[typo('title', TITLE), { color: t.ink }]}>{TITLE}</Text>
      <Text style={[typo('body', TEXT.intro), { color: t.sub, marginTop: 4, marginBottom: 12 }]}>{TEXT.intro}</Text>
      {search ? <SearchBox value={q} onChange={setQ} placeholder="Search by Ang number or name" /> : null}
      {!shown.length ? (
        <View style={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}>
          <EmptySearch style={{ width: '100%', maxWidth: 180 }} />
          <P muted style={{ textAlign: 'center' }}>Nothing matches.</P>
        </View>
      ) : null}
      {blocks.map((b) => (
        <View key={b} style={{ marginTop: 8 }}>
          <SectionTitle title={`From Ang ${b * BLOCK + 1}`} />
          <ListGroup>
            {shown.filter((x) => Math.floor((x.angFrom - 1) / BLOCK) === b).map((x) => <TrackRow key={x.no} track={x} />)}
          </ListGroup>
        </View>
      ))}
      <Text style={[type.small, { color: t.sub, marginTop: 28 }]}>{LICENCE}</Text>
    </Screen>
  );
}
