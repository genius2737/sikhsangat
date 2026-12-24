// Sehaj Paath - Giani Mehnga Singh (feat_sehaj): one entry's row, and the entries that read one Ang.
// Play uses the app's own player (inside the app); tapping the name reads the Ang text.
import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Icon } from '@/art/Icon';
import { ListGroup, MIN_TOUCH, Pill, radius, type, typo, useTheme } from '@/ui';
import { API_URL } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import type { ListenItem } from '@/listen/logic';
import data from '@/data/seed/sehaj_mehnga.json';
import { LICENCE, SOURCE_FOLDER, RECITER, TITLE_WORDS, angHref, angWords, cleanTracks, listenItem, onServer, sharedAngs, tracksForAng, wordsId, type Track } from './logic';
import { useChrome } from '@/chrome/useChrome';
import { useSehajHave } from './have';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

export const TRACKS = cleanTracks(data);
// The recordings that are there, in order, so Next and Previous move through them and never onto a missing one.
const itemsOf = (have: number[] | null) => onServer(TRACKS, have).map((t) => listenItem(API_URL, t)).filter((x): x is ListenItem => !!x);

export function TrackRow({ track, onAng }: { track: Track; onAng?: () => void }) {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const { item, phase, playList, toggle } = useListen();
  const { have } = useSehajHave(true);
  const ITEMS = useMemo(() => itemsOf(have), [have]);
  const shared = sharedAngs(onServer(TRACKS, have), track);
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

// Under an Ang's heading in the reader: the recording that reads it, or both on a shared boundary Ang. Folded behind
// one button, so the Gurbani stays at the top of the page; `flat` when it already sits inside a fold.
export function SehajForAng({ ang, onGo, flat }: { ang: number; onGo: (ang: number) => void; flat?: boolean }) {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const ct = useChrome();
  const [open, setOpen] = useState(false);
  const { have } = useSehajHave(true);
  const tracks = tracksForAng(onServer(TRACKS, have), ang);
  if (!tracks.length) return null;
  const title = ct(TITLE_WORDS, { name: RECITER });
  const label = tracks.length === 1 ? ct('Sehaj Paath: 1 recording of this Ang') : ct('Sehaj Paath: {n} recordings of this Ang', { n: tracks.length });
  return (
    <View style={{ marginBottom: 18, gap: 8 }}>
      {flat ? null : (
        <View style={{ flexDirection: 'row' }}>
          <Pill label={label} icon={open ? 'chevron-up' : 'chevron-down'} accessibilityLabel={`${label}, ${title}`} onPress={() => setOpen(!open)} />
        </View>
      )}
      {flat || open ? (
        <>
          <Text accessibilityRole="header" style={[typo('label', title), { color: t.sub }]}>{title}</Text>
          <ListGroup>{tracks.map((x) => <TrackRow key={x.no} track={x} onAng={() => onGo(x.angFrom)} />)}</ListGroup>
          <Text style={[typo('small', (DEBUG && !hideDev) ? `${LICENCE}. ${SOURCE_FOLDER}` : LICENCE), { color: t.sub }]}>{(DEBUG && !hideDev) ? `${LICENCE}. ${SOURCE_FOLDER}` : LICENCE}</Text>
        </>
      ) : null}
    </View>
  );
}
