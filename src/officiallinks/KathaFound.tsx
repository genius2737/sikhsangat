import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, ListGroup, SectionTitle, typo, useTheme } from '@/ui';
import { PlayMark } from '@/listen/page';
import { API_URL, useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { useListen } from '@/listen/PlayerProvider';
import { NITNEM } from '@/data/nitnem';
import { WithSave } from '@/favourites/FavSheet';
import { saveListen } from '@/favourites/recordings';
import { TrackRow } from '@/library/components';
import { useTracks } from '@/library/hooks';
import { filterRows } from '@/search/logic';
import { creditLine, playKey, toListenItem, type VyakhyaItem } from '@/vyakhya/logic';
import { useVyakhyaItems } from '@/vyakhya/Panel';
import { kathaRecordings, kathaText } from '@/vyakhya/found';
import { useOwnPeople } from '@/ownrecordings/OwnRecordings';
import { COLLECTION, allItems, ownText } from '@/ownrecordings/logic';

const baniName = (id: number) => { const b = NITNEM.find((n) => n.id === id); return b ? `${b.title} ${b.gurmukhi}` : ''; };
const KATHA_HEADING = 'Katha and Vichar'; // backend/library.js HEADINGS
const SHOWN = 20;

// The katha recordings that match the words in the Katha page's search box: the owner's own, those of the Vyakhya
// list and of the Library's Katha and Vichar, each only while its own switch is on. `q` '' (nothing typed, or another page): nothing.
export function useKathaFound(q: string) {
  const { on } = useContent();
  const all = useVyakhyaItems();
  const vyakhya = on('vyakhya'), inLibrary = on('library') && !!q;
  const listed = useMemo(() => (q && vyakhya ? filterRows(kathaRecordings(all), q, (it) => kathaText(it, baniName)) : []), [q, all, vyakhya]);
  const people = useOwnPeople('katha', !!q);
  const notNamed = useChrome()('Name not known');
  const own = useMemo(() => (q ? filterRows(allItems('katha', people, API_URL, notNamed), q, ownText) : []), [q, people, notNamed]);
  const library = useTracks({ q, heading: KATHA_HEADING }, inLibrary);
  // Until the Library has answered these words the count is not known, so the box never says No results too early.
  return { q, own, listed, library, total: own.length + listed.length + library.total, searching: inLibrary && (library.load === 'loading' || (library.load === 'ready' && !library.answered)) };
}

export function KathaFound({ found }: { found: ReturnType<typeof useKathaFound> }) {
  const th = useTheme();
  const ct = useChrome();
  const { item: current, phase, playList, toggle } = useListen();
  const { own, listed, library } = found;
  const [allOf, setAllOf] = useState(''); // the words whose every row is shown
  if (!found.total) return null;
  // Our own recordings first, then the Vyakhya list; each plays on in its own list.
  const rows = [
    ...own.map((it, i) => ({ key: it.key, title: it.title, credit: it.artist, item: it, start: () => playList(own, i, { collection: COLLECTION.katha }) })),
    ...listed.map((it: VyakhyaItem, i) => ({ key: playKey(it), title: it.title, credit: creditLine(it), item: toListenItem(it), start: () => playList(listed.map(toListenItem), i) })),
  ];
  const shown = allOf === found.q ? rows : rows.slice(0, SHOWN);
  return (
    <View style={{ marginTop: 20 }}>
      <SectionTitle title={`${ct('Katha recordings')} · ${found.total.toLocaleString()}`} />
      {rows.length ? (
        <ListGroup>
          {shown.map((it) => {
            const mine = current?.key === it.key, playing = mine && phase !== 'paused' && phase !== 'error';
            return (
              <WithSave key={it.key} item={saveListen(it.item, API_URL)}>
              <Pressable onPress={() => (mine && phase !== 'error' ? toggle() : it.start())} accessibilityRole="button" accessibilityLabel={`${ct(playing ? 'Pause {title}' : 'Play {title}', { title: it.title })}, ${it.credit}`}
                style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 12, backgroundColor: pressed ? th.sand : 'transparent' })}>
                <View style={{ flex: 1 }}>
                  <Text style={[typo('label', it.title, 16), { color: th.ink }]}>{it.title}</Text>
                  <Text style={[typo('small', it.credit), { color: th.sub }]}>{it.credit}</Text>
                </View>
                <PlayMark playing={playing} current={mine} />
              </Pressable>
              </WithSave>
            );
          })}
        </ListGroup>
      ) : null}
      {shown.length < rows.length ? <Button title={ct('Show all {n}', { n: rows.length })} tone="ghost" onPress={() => setAllOf(found.q)} style={{ marginTop: 6, marginBottom: 6 }} /> : null}
      {library.tracks.map((tr, i) => <TrackRow key={tr.id} track={tr} queue={library.tracks} index={i} first={i === 0} last={i === library.tracks.length - 1} />)}
      {library.canLoadMore ? <Button title={ct('Show more')} tone="ghost" onPress={library.loadMore} disabled={library.more === 'loading'} style={{ marginTop: 12 }} /> : null}
    </View>
  );
}
