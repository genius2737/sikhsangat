// Sehaj Paath - Giani Mehnga Singh (feat_sehaj): one entry's row. In a reader they play in its own player (src/library/ReaderAudio.tsx).
// Play uses the app's own player (inside the app); tapping the name reads the Ang text.
import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Icon } from '@/art/Icon';
import { MIN_TOUCH, radius, type, typo, useTheme } from '@/ui';
import { API_URL, useContent } from '@/content';
import { SaveButton } from '@/favourites/FavSheet';
import { saveListen } from '@/favourites/recordings';
import { useListen } from '@/listen/PlayerProvider';
import type { ListenItem } from '@/listen/logic';
import { useSehajTracks } from './lazyTracks';
import { useVyakhyaSaved, goOnIn } from '@/vyakhya/store';
import { SEHAJ_KEY, clock, lastLeft, resumeAt } from '@/vyakhya/logic';
import { GoOn } from '@/sggs/GoOn';
import { angHref, angWords, lengthOf, listenItem, onServer, sharedAngs, wordsId, type Track } from './logic';
import { useChrome } from '@/chrome/useChrome';
import { useSehajHave } from './have';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

// The recordings that are there, in order, so Next and Previous move through them and never onto a missing one.
const itemsOf = (tracks: Track[], have: number[] | null) => onServer(tracks, have).map((t) => listenItem(API_URL, t)).filter((x): x is ListenItem => !!x);

// Play on this page: a recording left half way goes on from there, and the next ones follow in the order of the Angs.
function useSehajPlay() {
  const { item, phase, playList, toggle } = useListen();
  const { have } = useSehajHave(true);
  const tracks = useSehajTracks(true);
  const items = useMemo(() => itemsOf(tracks, have), [tracks, have]);
  const press = (key: string) => {
    if (item?.key === key && phase !== 'error') { toggle(); return; }
    goOnIn(key);
    playList(items, items.findIndex((x) => x.key === key), { collection: 'paath' });
  };
  return { items, press };
}

// "Continue: Ang 211 to 220, from 12:05", above the list, while nothing of the Sehaj Paath is in the player.
export function SehajGoOn() {
  const ct = useChrome();
  const { item } = useListen();
  const { saved } = useVyakhyaSaved();
  const { items, press } = useSehajPlay();
  const tracks = useSehajTracks(true);
  const key = lastLeft(saved, SEHAJ_KEY);
  const track = tracks.find((x) => SEHAJ_KEY + wordsId(x) === key);
  if (!key || !track || item?.kind === 'sehaj' || !items.some((x) => x.key === key)) return null;
  return <GoOn icon="play" title={ct('Continue listening: {title}', { title: ct(...angWords(track)) })} detail={ct('Resume at {time}', { time: clock(resumeAt(saved, key)) })} onPress={() => press(key)} />;
}

export function TrackRow({ track, onAng }: { track: Track; onAng?: () => void }) {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const { item, phase } = useListen();
  const { have } = useSehajHave(true);
  const tracks = useSehajTracks(true);
  const { items: ITEMS, press } = useSehajPlay();
  const { saved } = useVyakhyaSaved();
  const { on } = useContent();
  const shared = sharedAngs(onServer(tracks, have), track);
  const ct = useChrome();
  const name = ct(...angWords(track));
  const left = resumeAt(saved, SEHAJ_KEY + wordsId(track));
  const detail = [lengthOf(track, on('sehaj_speed_fix')), left ? ct('Resume at {time}', { time: clock(left) }) : '', (DEBUG && !hideDev) && track.timing].filter(Boolean).join(' · ');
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
      {index >= 0 ? <SaveButton item={saveListen(ITEMS[index], API_URL)} /> : null}
      {index >= 0 ? (
        <Pressable
          onPress={() => press(ITEMS[index].key)}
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
