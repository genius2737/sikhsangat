// Karaoke for a Library track (its Sing karaoke button): the player card of the track that is playing, with its kirtan
// lines (src/library/KirtanLines.tsx) or paath words (src/library/SyncedText.tsx) lit in time, the practice, record and
// language controls, and the same queue, so Next / Previous and Listen use the same track identity. Never an empty
// screen: with no Library track playing it says how to start one.
import React from 'react';
import { ScrollView, Text } from 'react-native';
import { Stack, router } from 'expo-router';
import { type, useTheme } from '@/ui';
import NowPlaying from '@/listen/NowPlaying';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { LibraryOff, Notice, useLibraryOn, useListStyle } from '@/library/components';

export default function LibraryKaraoke() {
  const t = useTheme();
  const { on } = useContent();
  // With feat_karaoke_library, any timed track opens here, also when only the Kirtan library is on.
  const enabled = useLibraryOn() || (on('karaoke_library') && on('kirtan_library'));
  const list = useListStyle();
  const { item } = useListen();
  const playing = item?.kind === 'library';
  return (
    <ScrollView style={list.style} contentContainerStyle={list.contentContainerStyle} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: 'Karaoke' }} />
      {!enabled ? <LibraryOff /> : playing ? (
        <>
          <NowPlaying />
          <Text style={[type.small, { color: t.sub, marginTop: 8, textAlign: 'center' }]}>
            The lines or words light up only on recordings with timings. The player keeps this track, so going back to
            the Library does not stop it.
          </Text>
        </>
      ) : (
        <Notice title="Nothing playing" body="Open the Library and tap Sing karaoke on a track to sing or read along with it."
          action="Open the Library" onAction={() => router.navigate('/library')} />
      )}
    </ScrollView>
  );
}
