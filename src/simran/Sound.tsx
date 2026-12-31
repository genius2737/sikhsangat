// Simran to listen to while counting: SikhNet's own Simran channel, the same station the Radio screen lists, started and
// paused from here. It plays in the app's one player, so it goes on when another screen opens. Shown only while Radio is
// on and the station is in the list and answering; nothing plays until the person presses it.
import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { Button, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { useRadioRows } from '@/listen/hooks';
import { useAnswering } from '@/listen/useUnavailable';
import { PlayingSave } from '@/favourites/PlayingSave';
import { useListen } from '@/listen/PlayerProvider';
import { stationGroups, stationItem } from '@/radio/logic';
import { RADIO_GROUP as AMRITVELA_GROUP, SCREEN_HREF as AMRITVELA_HREF } from '@/amritvela/logic';

export const SIMRAN_STATION = 'sikhnet-simran';

export function SimranSound() {
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();
  const rows = useAnswering(useRadioRows());
  const { item: current, phase, play, toggle } = useListen();
  const item = useMemo(() => {
    const row = stationGroups(rows, { group: AMRITVELA_GROUP, href: AMRITVELA_HREF }, false).flatMap((g) => g.rows).find((r) => r.id === SIMRAN_STATION);
    return row ? stationItem(row) : null;
  }, [rows]);
  if (!on('radio') || !item) return null;
  const mine = current?.key === item.key, playing = mine && (phase === 'playing' || phase === 'loading' || phase === 'buffering');
  return (
    <View style={{ alignSelf: 'stretch', alignItems: 'center', marginTop: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Button title={playing ? ct('Pause the simran') : ct('Listen to simran')} tone="ghost" icon={playing ? 'pause' : 'play'} onPress={() => (mine ? toggle() : play(item))} />
      <PlayingSave item={item} onNavy={false} />
      </View>
      <Text style={[typo('small', ct('Live from SikhNet Radio')), { color: t.sub, textAlign: 'center', marginTop: 4 }]}>{ct('Live from SikhNet Radio')}</Text>
    </View>
  );
}
