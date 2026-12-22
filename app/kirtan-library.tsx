import React from 'react';
import { Stack } from 'expo-router';
import { Screen } from '@/ui';
import { EmptyListen } from '@/art';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { useKirtanLang } from '@/kirtanlibrary/hooks';
import { t as words } from '@/kirtanlibrary/logic';
import { KirtanLibraryView } from '@/kirtanlibrary/KirtanLibraryView';
import { HomeButton } from '@/page/WayOn';

// More > Kirtan library (feat_kirtan_library): the recorded kirtan collection by raga, ragi and source, with search,
// the Karaoke filter, Play in our own player bar, and the official Portals at the top. The same view, from the same
// data, is the Kirtan tab of Listen (src/kirtanlibrary/KirtanLibraryView.tsx). Nothing is downloaded or stored here.
export default function KirtanLibrary() {
  const { on } = useContent();
  const langState = useKirtanLang();
  const L = words(langState[0]);
  if (!on('kirtan_library')) return <Screen><Stack.Screen options={{ title: L.title }} /><StateNote art={EmptyListen} body={L.off}><HomeButton /></StateNote></Screen>;
  return (
    <Screen>
      <Stack.Screen options={{ title: L.title }} />
      <KirtanLibraryView langState={langState} />
    </Screen>
  );
}
