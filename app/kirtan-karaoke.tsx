import React from 'react';
import { Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { Button, ListGroup, ListItem, Screen, SectionTitle } from '@/ui';
import { EmptyListen, EmptyOffline, EmptySearch } from '@/art';
import { Opener } from '@/listen/page';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import NowPlaying from '@/listen/NowPlaying';
import { useKirtanLang, useKirtanLibrary } from '@/kirtanlibrary/hooks';
import { t as words, tapAction, toPlayerItem } from '@/kirtanlibrary/logic';
import { SearchBox } from '@/library/components';
import { LIST_SEARCH_FLAG } from '@/search/listFilter';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';

// Karaoke from the Kirtan library (feat_kirtan_library): the player card of the track that is playing, with its kirtan
// lines lit in time (src/library/KirtanLines.tsx, inside NowPlaying). The audio is the same player bar as Radio; it
// streams from the track's own link and is never downloaded or stored. Works while the Library screen is off.
// Below it (or alone, when nothing is playing) the recordings that have karaoke lines, to pick one directly: never an
// empty screen. They play as one list, so the next one follows when a Shabad ends.
const FILTER = { raga: '', ragi: '', source: '', q: '', karaoke: true };

export default function KirtanKaraoke() {
  const { on } = useContent();
  const { item, playList } = useListen();
  const [lang] = useKirtanLang();
  const L = words(lang);
  // Search (feat_list_search): the Kirtan library's own search, over every karaoke recording.
  const scopes = useScopesOn();
  const find = useScopeQuery('kirtan-karaoke', 0); // useKirtanLibrary waits for the pause
  const q = find.query;
  const search = scopes || on(LIST_SEARCH_FLAG);
  const lib = useKirtanLibrary({ ...FILTER, q: search ? q.trim() : '' });
  const tracks = lib.items.filter((e) => tapAction(e) === 'play' && !!e.karaoke);
  const sing = (i: number) => playList(tracks.map(toPlayerItem), i, { collection: 'kirtan' });
  if (!on('kirtan_library')) return <Screen><Stack.Screen options={{ title: L.karaoke }} /><StateNote art={EmptyListen} body={L.off} /></Screen>;
  return (
    <Screen>
      <Stack.Screen options={{ title: L.karaoke }} />
      {item ? <NowPlaying /> : <Opener art={EmptyListen} width={90}>{`Pick a recording below to sing along. ${L.karaokeNote}`}</Opener>}
      <SectionTitle title={`Recordings with karaoke lines${lib.page ? ` (${lib.page.karaoke.toLocaleString()})` : ''}`} />
      {scopes ? <ScopedBox scope="kirtan" query={q} setQuery={find.setQuery} count={q.trim() && lib.fresh && lib.page ? lib.page.total : null} searching={!!q.trim() && lib.state === 'loading'} />
        : search ? <SearchBox value={q} onChange={find.setQuery} placeholder={L.search} /> : null}
      {lib.state === 'loading' && !tracks.length ? <ActivityIndicator accessibilityLabel="Loading" style={{ marginVertical: 16 }} /> : null}
      {lib.state === 'offline' || lib.state === 'error' ? (
        <StateNote art={EmptyOffline} body="The list of karaoke recordings could not be loaded. Check the connection and open this screen again." />
      ) : null}
      {lib.state === 'ready' && !tracks.length && !(scopes && q.trim()) ? <StateNote art={search && q.trim() ? EmptySearch : undefined} body={search && q.trim() ? L.noResults : 'No recording has karaoke lines yet.'} /> : null}
      {tracks.length ? (
        <ListGroup>
          {tracks.map((e, i) => {
            const cur = item?.key === toPlayerItem(e).key;
            return (
              <ListItem key={e.id} icon="mic-outline" label={e.title} detail={[cur ? 'Playing now' : '', e.ragi, `Line timing, grade ${e.karaoke}`].filter(Boolean).join(' · ')}
                onPress={() => sing(i)} />
            );
          })}
        </ListGroup>
      ) : null}
      {lib.hasMore ? (
        <View style={{ marginTop: 12 }}><Button title={lib.loadingMore ? 'Loading…' : 'Show more'} tone="ghost" onPress={lib.loadMore} disabled={lib.loadingMore} /></View>
      ) : null}
    </Screen>
  );
}
