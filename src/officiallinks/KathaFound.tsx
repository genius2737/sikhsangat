import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, ListGroup, SectionTitle, typo, useTheme } from '@/ui';
import { PlayMark } from '@/listen/page';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { useListen } from '@/listen/PlayerProvider';
import { NITNEM } from '@/data/nitnem';
import { TrackRow } from '@/library/components';
import { useTracks } from '@/library/hooks';
import { filterRows } from '@/search/logic';
import { creditLine, playKey, toListenItem, type VyakhyaItem } from '@/vyakhya/logic';
import { useVyakhyaItems } from '@/vyakhya/Panel';
import { kathaRecordings, kathaText } from '@/vyakhya/found';

const baniName = (id: number) => { const b = NITNEM.find((n) => n.id === id); return b ? `${b.title} ${b.gurmukhi}` : ''; };
const KATHA_HEADING = 'Katha and Vichar'; // backend/library.js HEADINGS
const SHOWN = 20;

// The katha recordings that match the words in the Katha page's search box: those of the Vyakhya list and of the
// Library's Katha and Vichar, each only while its own switch is on. `q` '' (nothing typed, or another page): nothing.
export function useKathaFound(q: string) {
  const { on } = useContent();
  const all = useVyakhyaItems();
  const vyakhya = on('vyakhya'), inLibrary = on('library') && !!q;
  const listed = useMemo(() => (q && vyakhya ? filterRows(kathaRecordings(all), q, (it) => kathaText(it, baniName)) : []), [q, all, vyakhya]);
  const library = useTracks({ q, heading: KATHA_HEADING }, inLibrary);
  // Until the Library has answered these words the count is not known, so the box never says No results too early.
  return { q, listed, library, total: listed.length + library.total, searching: inLibrary && (library.load === 'loading' || (library.load === 'ready' && !library.answered)) };
}

export function KathaFound({ found }: { found: ReturnType<typeof useKathaFound> }) {
  const th = useTheme();
  const ct = useChrome();
  const { item: current, phase, playList, toggle } = useListen();
  const { listed, library } = found;
  const [allOf, setAllOf] = useState(''); // the words whose every row is shown
  const shown = allOf === found.q ? listed : listed.slice(0, SHOWN);
  if (!found.total) return null;
  const play = (it: VyakhyaItem, i: number) => (current?.key === playKey(it) ? toggle() : playList(listed.map(toListenItem), i));
  return (
    <View style={{ marginTop: 20 }}>
      <SectionTitle title={`${ct('Katha recordings')} · ${found.total.toLocaleString()}`} />
      {listed.length ? (
        <ListGroup>
          {shown.map((it, i) => {
            const mine = current?.key === playKey(it), playing = mine && phase !== 'paused' && phase !== 'error';
            return (
              <Pressable key={it.id} onPress={() => play(it, i)} accessibilityRole="button" accessibilityLabel={`${ct(playing ? 'Pause {title}' : 'Play {title}', { title: it.title })}, ${creditLine(it)}`}
                style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 12, backgroundColor: pressed ? th.sand : 'transparent' })}>
                <View style={{ flex: 1 }}>
                  <Text style={[typo('label', it.title), { color: th.ink, fontSize: 16 }]}>{it.title}</Text>
                  <Text style={[typo('small', creditLine(it)), { color: th.sub }]}>{creditLine(it)}</Text>
                </View>
                <PlayMark playing={playing} current={mine} />
              </Pressable>
            );
          })}
        </ListGroup>
      ) : null}
      {shown.length < listed.length ? <Button title={ct('Show all {n}', { n: listed.length })} tone="ghost" onPress={() => setAllOf(found.q)} style={{ marginTop: 6, marginBottom: 6 }} /> : null}
      {library.tracks.map((tr, i) => <TrackRow key={tr.id} track={tr} queue={library.tracks} index={i} first={i === 0} last={i === library.tracks.length - 1} />)}
      {library.canLoadMore ? <Button title={ct('Show more')} tone="ghost" onPress={library.loadMore} disabled={library.more === 'loading'} style={{ marginTop: 12 }} /> : null}
    </View>
  );
}
