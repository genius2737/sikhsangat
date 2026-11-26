import React from 'react';
import { Stack } from 'expo-router';
import { Card, P, Screen } from '@/ui';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import NowPlaying from '@/listen/NowPlaying';
import { useKirtanLang } from '@/kirtanlibrary/hooks';
import { t as words } from '@/kirtanlibrary/logic';

// Karaoke from the Kirtan library (feat_kirtan_library): the player card of the track that is playing, with its kirtan
// lines lit in time (src/library/KirtanLines.tsx, inside NowPlaying). The audio is the same player bar as Radio; it
// streams from the track's own link and is never downloaded or stored. Works while the Library screen is off.
export default function KirtanKaraoke() {
  const { on } = useContent();
  const { item } = useListen();
  const [lang] = useKirtanLang();
  const L = words(lang);
  return (
    <Screen>
      <Stack.Screen options={{ title: L.karaoke }} />
      {!on('kirtan_library') ? <Card><P>{L.off}</P></Card>
        : item ? <NowPlaying />
        : <Card><P muted>{L.karaokeNote}</P></Card>}
    </Screen>
  );
}
