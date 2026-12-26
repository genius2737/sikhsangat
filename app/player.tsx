// The player's own page (critique M16): what is playing, its daily controls, and the rest under More options. The small player
// opens it (src/listen/MiniPlayer.tsx, src/listen/home.ts openPlayer). Nothing starts here by itself.
import React from 'react';
import { router, useNavigation } from 'expo-router';
import { Button, Screen } from '@/ui';
import { EmptyListen } from '@/art';
import { StateNote } from '@/page/parts';
import { HomeButton } from '@/page/WayOn';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { useListen } from '@/listen/PlayerProvider';
import NowPlaying from '@/listen/NowPlaying';

export default function PlayerPage() {
  const ct = useChrome();
  const { on } = useContent();
  const { item } = useListen();
  const navigation = useNavigation();
  // Close on the card stops the sound: this page then has nothing left to show, so it goes back to the page before.
  const had = React.useRef(!!item);
  React.useEffect(() => { if (item) had.current = true; else if (had.current && navigation.isFocused() && router.canGoBack()) router.back(); }, [item, navigation]);
  return (
    <Screen>
      {item ? <NowPlaying page /> : (
        <StateNote art={EmptyListen} title={ct('Nothing playing')} body={ct('Choose a recording or a station in Listen and it plays here.')}>
          {on('listen') ? <Button title={ct('Open Listen')} icon="musical-notes" onPress={() => router.navigate('/listen')} /> : <HomeButton />}
        </StateNote>
      )}
    </Screen>
  );
}
