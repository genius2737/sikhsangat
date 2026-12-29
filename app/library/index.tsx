// Library: SikhLive.com audio. Headings as rows, then artists, albums and tracks; or search every track.
// Tracks are streamed from their https links; a track is stored on the phone only with "Save for offline".
import React, { useState } from 'react';
import { FlatList, Text } from 'react-native';
import { router } from 'expo-router';
import { ListGroup, ListItem, type IconName, type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { trCount } from '@/listen/say';
import { EmptyListen, EmptySearch, SangatKirtan } from '@/art';
import { Opener } from '@/listen/page';
import { StateNote } from '@/page/parts';
import { searchReady, useHeadings, useTracks } from '@/library/hooks';
import { KIRTAN, NITNEM_PATHS, type LibraryHeading } from '@/library/logic';
import { useOffline } from '@/library/offline';
import { useContent } from '@/content';
import { toGurmukhi } from '@/keyboard/logic';
import { LibraryHeader, LibraryOff, ListCell, LoadState, PageFooter, SearchBox, TrackRow, useLibraryOn, useListStyle } from '@/library/components';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';

const ICONS: Record<string, IconName> = {
  'Kirtan and Shabads': 'musical-notes-outline', 'Katha and Vichar': 'chatbubbles-outline', 'Dhadi and Vaaran': 'flag-outline', 'Sikh Songs': 'mic-outline',
};

export default function Library() {
  const t = useTheme();
  const ct = useChrome();
  const enabled = useLibraryOn();
  const list = useListStyle();
  const headings = useHeadings();
  const off = useOffline();
  const [typed, setTyped] = useState('');
  const scopes = useScopesOn();
  const find = useScopeQuery('library', 300);
  const query = scopes ? find.q : typed;
  const searching = searchReady(query);
  const { on } = useContent();
  const three = on('keypads'), inKirtan = on('kirtan_library');
  // With feat_search_scopes the server matches across scripts, so the words go as typed.
  const search = useTracks({ q: three && !scopes ? toGurmukhi(query.trim()) : query.trim() }, enabled && searching);

  if (!enabled) return <FlatList key={list.numColumns} {...list} data={[]} renderItem={null} ListHeaderComponent={<LibraryOff />} />;

  // Kirtan and Shabads, and who sings them, are in the Kirtan library (owner, 29 Dec 2026); with it off they are here again.
  // Nitnem and Paths is a tile of its own in More, beside Paath audio. The search above still finds every recording.
  const cards: { name: string; detail: string; icon: IconName; go: () => void }[] = headings.data.filter((h) => h.name !== NITNEM_PATHS && (!inKirtan || h.name !== KIRTAN)).map((h: LibraryHeading) => ({
    name: ct(h.name), detail: trCount(ct, h.count, 'recording'), icon: ICONS[h.name] ?? 'musical-notes-outline',
    go: () => router.push({ pathname: '/library/artists', params: { heading: h.name } }),
  }));
  // Every artist across all headings, with track counts (Unknown artist last).
  if (headings.data.length && !inKirtan) cards.push({ name: ct('Artists'), detail: ct('Who sings and reads'), icon: 'people-outline', go: () => router.push('/library/artists') });
  if (off.supported && off.saved.length) cards.push({ name: ct('Saved for offline'), detail: trCount(ct, off.saved.length, 'recording'), icon: 'download-outline', go: () => router.push('/library/saved') });

  const header = (
    <LibraryHeader>
      {scopes ? <ScopedBox scope="library" query={find.query} setQuery={find.setQuery} count={searching && search.load === 'ready' ? search.total : null} searching={searching && search.load === 'loading'} />
        : <SearchBox value={typed} onChange={setTyped} placeholder={ct('Search titles, artists and albums')} />}
      {searching ? (
        search.load === 'ready' ? (
          scopes ? null : search.total ? <Text style={[typo('label', ct('{count} found')), { color: t.sub, marginBottom: 8 }]}>{ct('{count} found', { count: trCount(ct, search.total, 'recording') })}</Text>
            : <StateNote art={EmptySearch} body={ct('Nothing matches "{query}".', { query: query.trim() })} />
        ) : <LoadState load={search.load} retry={search.reload} what="search results" />
      ) : (
        <>
          {headings.load === 'ready' && headings.data.length ? <Opener art={SangatKirtan} width={180} /> : null}
          {headings.load === 'ready' && !headings.data.length ? (
            <StateNote art={EmptyListen} body={ct('Nothing in the Library yet. Recordings will appear here as they are added.')} />
          ) : null}
          {/* Only kirtan and paaths so far: they have pages of their own, so this one says where they are. */}
          {headings.load === 'ready' && headings.data.length && !cards.length ? (
            inKirtan ? <StateNote body={ct('Nothing here yet. The kirtan is in the Kirtan library.')} action={ct('Open the Kirtan library')} onAction={() => router.push('/kirtan-library')} />
              : <StateNote body={ct('Nothing here yet. Recordings will appear here as they are added.')} />
          ) : null}
          {headings.load !== 'ready' ? <LoadState load={headings.load} retry={headings.reload} what="the Library" /> : null}
          {cards.length ? (
            <ListGroup>
              {cards.map((c) => <ListItem key={c.name} icon={c.icon} label={c.name} detail={c.detail} onPress={c.go} />)}
            </ListGroup>
          ) : null}
        </>
      )}
    </LibraryHeader>
  );

  return (
    <FlatList
      key={list.numColumns} {...list}
      keyboardDismissMode="on-drag"
      data={searching && search.load === 'ready' ? search.tracks : []}
      keyExtractor={(tr) => tr.id}
      renderItem={({ item: tr, index }) => <ListCell><TrackRow track={tr} index={index} first={index < list.numColumns} last={index === search.tracks.length - 1} /></ListCell>}
      ListHeaderComponent={header}
      ListFooterComponent={searching && search.load === 'ready' ? <PageFooter more={search.more} canLoadMore={search.canLoadMore} loadMore={search.loadMore} shown={search.tracks.length} total={search.total} /> : null}
      onEndReached={searching ? search.loadMore : undefined}
      onEndReachedThreshold={0.5}
    />
  );
}
