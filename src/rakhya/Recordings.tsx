// The recordings of one shabad: a press plays it in the app's player, and the rest of the same list follows it.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ListGroup, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { PlayMark } from '@/listen/page';
import { WithSave } from '@/favourites/FavSheet';
import { saveListen } from '@/favourites/recordings';
import { API_URL } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { toPlayerItem, type LinkRow } from '@/officiallinks/logic';

export function Recordings({ rows }: { rows: LinkRow[] }) {
  const t = useTheme(), ct = useChrome();
  const { item: current, phase, playList, toggle } = useListen();
  const items = rows.filter((r) => r.stream).map((r) => toPlayerItem(r, 'rakhya_links'));
  return (
    <ListGroup>
      {items.map((it, i) => {
        const r = rows.find((x) => x.id === it.id)!, now = current?.key === it.key, playing = now && phase === 'playing';
        const detail = [r.group, r.duration].filter(Boolean).join(' · ');
        return (
          <WithSave key={it.key} item={saveListen(it, API_URL)}>
          <Pressable onPress={() => (now ? toggle() : playList(items, i, { collection: 'other' }))} accessibilityRole="button"
            accessibilityLabel={ct(playing ? 'Pause {title}. {detail}' : 'Play {title}. {detail}', { title: r.title, detail })}
            style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? t.sand : 'transparent' })}>
            <View style={{ flex: 1 }}>
              <Text style={[typo('label', r.title, 16), { color: t.ink }]}>{r.title}</Text>
              {detail ? <Text style={[typo('small', detail), { color: t.sub }]}>{detail}</Text> : null}
            </View>
            <PlayMark playing={playing} current={now} />
          </Pressable>
          </WithSave>
        );
      })}
    </ListGroup>
  );
}
