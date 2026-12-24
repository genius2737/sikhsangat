// The player's own page (critique M16): what is playing, eight controls, and the rest under More. The small player opens
// it (src/listen/MiniPlayer.tsx, src/listen/home.ts openPlayer). Nothing starts here by itself.
import React from 'react';
import { Screen } from '@/ui';
import { EmptyListen } from '@/art';
import { StateNote } from '@/page/parts';
import { HomeButton } from '@/page/WayOn';
import { useChrome } from '@/chrome/useChrome';
import { useListen } from '@/listen/PlayerProvider';
import NowPlaying from '@/listen/NowPlaying';

export default function PlayerPage() {
  const ct = useChrome();
  const { item } = useListen();
  return <Screen>{item ? <NowPlaying page /> : <StateNote art={EmptyListen} body={ct('Nothing playing')}><HomeButton /></StateNote>}</Screen>;
}
