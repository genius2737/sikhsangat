// Tells the lesson sounds (./floor.ts) whether kirtan or radio is playing. A piece that draws nothing, so that the page around it
// is not drawn again at every tick of the player. Leaving the page ends its sound, the microphone too.
import { useCallback, useEffect } from 'react';
import { useFocusEffect } from 'expo-router';
import { useListen } from '@/listen/PlayerProvider';
import { hush, kirtanIs } from './floor';

export function FloorLink() {
  const { phase, pause } = useListen();
  const playing = phase === 'playing' || phase === 'loading' || phase === 'buffering';
  useEffect(() => { kirtanIs(playing, pause); }, [playing, pause]);
  useFocusEffect(useCallback(() => hush, []));
  return null;
}
