// Sehaj Paath - Giani Mehnga Singh (feat_sehaj): one entry's row. In a reader they play in its own player (src/library/ReaderAudio.tsx).
// Play uses the app's own player (inside the app); tapping the name reads the Ang text.
import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Icon } from '@/art/Icon';
import { MIN_TOUCH, radius, type, typo, useTheme } from '@/ui';
import { API_URL } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import type { ListenItem } from '@/listen/logic';
import { useSehajTracks } from './lazyTracks';
import { angHref, angWords, listenItem, onServer, sharedAngs, wordsId, type Track } from './logic';
import { useChrome } from '@/chrome/useChrome';
import { useSehajHave } from './have';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

// The recordings that are there, in order, so Next and Previous move through them and never onto a missing one.
const itemsOf = (tracks: Track[], have: number[] | null) => onServer(tracks, have).map((t) => listenItem(API_URL, t)).filter((x): x is ListenItem => !!x);

export function TrackRow({ track, onAng }: { track: Track; onAng?: () => void }) {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const { item, phase, playList, toggle } = useListen();
  const { have } = useSehajHave(true);
  const tracks = useSehajTracks(true);
  const ITEMS = useMemo(() => itemsOf(tracks, have), [tracks, have]);
  const shared = sharedAngs(onServer(tracks, have), track);
  const ct = useChrome();
  const name = ct(...angWords(track));
  const detail = [track.duration, (DEBUG && !hideDev) && track.timing].filter(Boolean).join(' · ');
  const also = shared.length ? ct('Also in another recording: Ang {n}', { n: shared.join(', ') }) : '';
  const index = ITEMS.findIndex((x) => x.id === wordsId(track));
  const mine = index >= 0 && item?.key === ITEMS[index].key;
  const playing = mine && (phase === 'playing' || phase === 'loading' || phase === 'buffering');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 16, paddingRight: 4, paddingVertical: 6 }}>
      <Pressable
        onPress={onAng || (() => router.push(angHref(track) as Href))}
        accessibilityRole="button"
        accessibilityLabel={`${name}. ${detail}. ${ct('Read Ang {n}', { n: track.angFrom })}`}
        style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH, justifyContent: 'center', paddingVertical: 4, opacity: pressed ? 0.7 : 1 })}
      >
        <Text style={[typo('label', name), { color: t.ink }]}>{name}</Text>
        <Text style={[typo('small', detail), { color: t.sub }]}>{detail}</Text>
        {shared.length ? <Text style={[typo('small', also), { color: t.sub }]}>{also}</Text> : null}
      </Pressable>
      {index >= 0 ? (
        <Pressable
          onPress={() => { if (mine && phase !== 'error') toggle(); else playList(ITEMS, index); }}
          accessibilityRole="button"
          accessibilityLabel={ct(playing ? 'Pause {name}' : 'Play {name}', { name })}
          style={({ pressed }) => ({ width: 56, height: 56, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', backgroundColor: playing ? t.sand : 'transparent', opacity: pressed ? 0.6 : 1 })}
        >
          <Icon name={playing ? 'pause-circle-outline' : 'play-circle-outline'} size={32} color={t.icon} />
        </Pressable>
      ) : null}
    </View>
  );
}
