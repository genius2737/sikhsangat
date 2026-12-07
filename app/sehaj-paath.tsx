import React from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { Card, ListGroup, P, Screen, SectionTitle } from '@/ui';
import { useContent } from '@/content';
import NowPlaying from '@/listen/NowPlaying';
import { useListen } from '@/listen/PlayerProvider';
import { TRACKS, TrackRow } from '@/sehajpaath/components';
import { LICENCE, TEXT, TITLE } from '@/sehajpaath/logic';

// Sehaj Paath - Giani Mehnga Singh (feat_sehaj), from the Guru Granth Sahib section: one entry per recording,
// under its exact name, with the Angs it reads. Shown in blocks of Angs so the long list is easy to move through.
const BLOCK = 100;

export default function SehajPaath() {
  const { on } = useContent();
  const { item } = useListen();
  if (!on('sehaj')) return <Screen><Stack.Screen options={{ title: 'Sehaj Paath' }} /><Card><P>{TEXT.off}</P></Card></Screen>;
  const blocks = [...new Set(TRACKS.map((x) => Math.floor((x.angFrom - 1) / BLOCK)))];
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Sehaj Paath' }} />
      {item?.kind === 'sehaj' ? <NowPlaying /> : null}
      <Card>
        <P>{TITLE}</P>
        <P muted>{TEXT.intro}</P>
        <P muted>{LICENCE}</P>
      </Card>
      {blocks.map((b) => (
        <View key={b} style={{ marginTop: 8 }}>
          <SectionTitle title={`From Ang ${b * BLOCK + 1}`} />
          <ListGroup>
            {TRACKS.filter((x) => Math.floor((x.angFrom - 1) / BLOCK) === b).map((x) => <TrackRow key={x.no} track={x} />)}
          </ListGroup>
        </View>
      ))}
    </Screen>
  );
}
