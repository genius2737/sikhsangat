import React, { useState } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { Card, ListGroup, P, Screen, SectionTitle } from '@/ui';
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

export default function SehajPaath() {
  const { on } = useContent();
  const { item } = useListen();
  const [q, setQ] = useState('');
  if (!on('sehaj')) return <Screen><Stack.Screen options={{ title: 'Sehaj Paath' }} /><Card><P>{TEXT.off}</P></Card></Screen>;
  // Search (feat_list_search): by Ang number or by the recording's name.
  const search = on(LIST_SEARCH_FLAG);
  const shown = search && q.trim() ? TRACKS.filter((x) => angTrackMatches(q, x)) : TRACKS;
  const blocks = [...new Set(shown.map((x) => Math.floor((x.angFrom - 1) / BLOCK)))];
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Sehaj Paath' }} />
      {item?.kind === 'sehaj' ? <NowPlaying /> : null}
      <Card>
        <P>{TITLE}</P>
        <P muted>{TEXT.intro}</P>
        <P muted>{LICENCE}</P>
      </Card>
      {search ? <View style={{ marginTop: 12 }}><SearchBox value={q} onChange={setQ} placeholder="Search by Ang number or name" /></View> : null}
      {!shown.length ? <Card><P muted>Nothing matches.</P></Card> : null}
      {blocks.map((b) => (
        <View key={b} style={{ marginTop: 8 }}>
          <SectionTitle title={`From Ang ${b * BLOCK + 1}`} />
          <ListGroup>
            {shown.filter((x) => Math.floor((x.angFrom - 1) / BLOCK) === b).map((x) => <TrackRow key={x.no} track={x} />)}
          </ListGroup>
        </View>
      ))}
    </Screen>
  );
}
