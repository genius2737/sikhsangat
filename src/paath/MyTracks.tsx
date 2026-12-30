// My Nitnem recordings that came from the Library: what "Add to my Nitnem recordings" in the reader, in the player and under a
// row of a bani's folder adds. They are kept in the Nitnem folder of Saved (src/favourites/nitnem.ts), one list, two places to
// see it. Until 30 Dec 2026 this page showed only the official links, so it stayed empty whatever a person added.
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon, type IconName } from '@/art/Icon';
import { MIN_TOUCH, Cols, typo, useTheme } from '@/ui';
import { useApp } from '@/store';
import { NitnemAddButton, NitnemPlayAll, useNitnemOn } from '@/favourites/NitnemFolder';
import { moveInNitnem, nitnemEntries } from '@/favourites/nitnem';
import { N } from '@/favourites/nitnemStrings';
import { nitnemWords } from '@/words/words';
import { getJson } from '@/library/api';
import { parseTrack, type LibraryTrack } from '@/library/logic';
import { TrackRow } from '@/library/components';
import { RecordingsState, useLibraryRecordings } from './components';
import { mineFrom, type Lang } from './logic';

export const useMyLibraryNitnem = () => { const on = useNitnemOn(); const { state } = useApp(); return on ? nitnemEntries(state) : []; };

export function MyTracks({ lang }: { lang: Lang }) {
  const t = useTheme();
  const L = nitnemWords(lang) ?? N;
  const entries = useMyLibraryNitnem();
  const { updateFav } = useApp();
  const rec = useLibraryRecordings(entries.length > 0);
  // Not a bani of the list (a shabad added in the player): asked for by itself. null: the server does not give it.
  const [asked, setAsked] = useState<Record<string, LibraryTrack | null>>({});
  const { tracks, ask } = useMemo(() => mineFrom(entries.map((e) => e.trackId), rec.data, asked), [entries, rec.data, asked]);
  const need = rec.load === 'ready' ? ask.join() : '';
  useEffect(() => {
    let live = true;
    for (const id of need ? need.split(',') : []) getJson(`track/${encodeURIComponent(id)}`).then(parseTrack, () => null).then((x) => { if (live) setAsked((a) => ({ ...a, [id]: x })); });
    return () => { live = false; };
  }, [need]);
  if (!entries.length) return null;
  const queue = tracks.filter((x): x is LibraryTrack => !!x);
  const waiting = rec.load === 'loading' || !!need;
  const missing = waiting ? [] : entries.filter((_, i) => !tracks[i]);
  const move = (icon: IconName, label: string, off: boolean, key: string, by: -1 | 1) => (
    <Pressable onPress={() => updateFav((s) => moveInNitnem(s, key, by))} disabled={off} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: off }}
      style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: off ? 0.35 : pressed ? 0.6 : 1 })}>
      <Icon name={icon} size={20} color={t.icon} />
    </Pressable>
  );
  return (
    <View style={{ gap: 12, marginBottom: 16 }}>
      {queue.length > 1 ? <NitnemPlayAll /> : null}
      <RecordingsState rec={rec} lang={lang} />
      <Cols gap={24}>
        {entries.map((e, i) => { const x = tracks[i]; return x ? (
          <View key={e.key}>
            <TrackRow track={x} queue={queue} index={queue.indexOf(x)} first last={false} />
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingBottom: 8 }}>
              <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-start' }}><NitnemAddButton track={x} /></View>
              {entries.length > 1 ? <>{move('arrow-up', L.up(x.title), i === 0, e.key, -1)}{move('arrow-down', L.down(x.title), i === entries.length - 1, e.key, 1)}</> : null}
            </View>
          </View>
        ) : null; })}
      </Cols>
      {/* The server no longer gives it, or there is no internet and it is not saved for offline: named, with the way to take it out. */}
      {missing.length ? <Text style={[typo('small', L.missing(1)), { color: t.sub }]}>{queue.length ? L.missing(missing.length) : L.none}</Text> : null}
      {missing.map((e) => (
        <View key={e.key} style={{ alignItems: 'flex-start', gap: 4 }}>
          <Text style={[typo('body', e.title), { color: t.sub }]}>{[e.title, e.ragi].filter(Boolean).join(', ')}</Text>
          <NitnemAddButton track={{ id: e.trackId, title: e.title, artist: e.ragi }} />
        </View>
      ))}
    </View>
  );
}
