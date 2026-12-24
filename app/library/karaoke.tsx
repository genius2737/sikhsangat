// Karaoke for a Library track (its Sing karaoke button): the player card of the track that is playing, with its kirtan
// lines (src/library/KirtanLines.tsx) or paath words (src/library/SyncedText.tsx) lit in time, the practice, record and
// language controls, and the same queue, so Next / Previous and Listen use the same track identity. Never an empty
// screen: with no Library track playing it says how to start one.
import React from 'react';
import { ScrollView, Text } from 'react-native';
import { Stack, router } from 'expo-router';
import { type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { OPEN_KARAOKE } from '@/library/karaokeLabel';
import NowPlaying from '@/listen/NowPlaying';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { LibraryOff, Notice, useLibraryOn, useListStyle } from '@/library/components';
import { useAwakeWhileFocused } from '@/safeKeepAwake';
import { nothingPlaying } from '@/library/karaokeLabel';

export default function LibraryKaraoke() {
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();
  // With feat_karaoke_library, any timed track opens here, also when only the Kirtan library is on.
  const libraryOn = useLibraryOn();
  const enabled = libraryOn || (on('karaoke_library') && on('kirtan_library'));
  // With nothing playing: the Library, or the Kirtan library when the Library is off (never its "not available").
  const way = nothingPlaying(libraryOn);
  const list = useListStyle();
  const { item, phase } = useListen();
  const playing = item?.kind === 'library';
  useAwakeWhileFocused('karaoke', playing && phase === 'playing');
  return (
    <ScrollView style={list.style} contentContainerStyle={list.contentContainerStyle} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: ct('Karaoke') }} />
      {!enabled ? <LibraryOff /> : playing ? (
        <>
          <NowPlaying words />
          <Text style={[typo('small', ct('The lines or words light up only on recordings with timings. The player keeps this track, so going back to the Library does not stop it.')), { color: t.sub, marginTop: 8, textAlign: 'center' }]}>
            {ct('The lines or words light up only on recordings with timings. The player keeps this track, so going back to the Library does not stop it.')}
          </Text>
        </>
      ) : (
        <Notice title={ct('Nothing playing')} body={libraryOn ? ct(way.body) : ct('Open the Kirtan library and play a recording with karaoke lines, then tap {button} on its player card.', { button: ct(OPEN_KARAOKE) })} action={ct(way.action)} onAction={() => router.navigate(way.to)} />
      )}
    </ScrollView>
  );
}
