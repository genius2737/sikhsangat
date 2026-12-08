// Library: SikhLive.com audio. Headings as cards, then artists, albums and tracks; or search every track.
// Tracks are streamed from their https links; a track is stored on the phone only with "Save for offline".
import React, { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { IconChip, type IconName, type, useTheme } from '@/ui';
import { searchReady, useHeadings, useTracks } from '@/library/hooks';
import { plural, type LibraryHeading } from '@/library/logic';
import { useOffline } from '@/library/offline';
import { useContent } from '@/content';
import { toGurmukhi } from '@/keyboard/logic';
import { LibraryHeader, LibraryOff, LoadState, PageFooter, SearchBox, TrackRow, useLibraryOn, useListStyle } from '@/library/components';

const ICONS: Record<string, IconName> = {
  'Kirtan and Shabads': 'musical-notes', 'Nitnem and Paths': 'book', 'Katha and Vichar': 'chatbubbles', 'Dhadi and Vaaran': 'flag', 'Sikh Songs': 'mic',
};

function HeadingCard({ h, onPress }: { h: { name: string; detail: string; icon: IconName }; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${h.name}, ${h.detail}`}
      style={({ pressed }) => ({ width: '48%', minHeight: 120, borderRadius: 20, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, padding: 16, opacity: pressed ? 0.85 : 1 })}
    >
      <IconChip icon={h.icon} />
      <Text style={[type.heading, { color: t.ink, marginTop: 12 }]}>{h.name}</Text>
      <Text style={[type.small, { color: t.sub }]}>{h.detail}</Text>
    </Pressable>
  );
}

export default function Library() {
  const t = useTheme();
  const enabled = useLibraryOn();
  const list = useListStyle();
  const headings = useHeadings();
  const off = useOffline();
  const [query, setQuery] = useState('');
  const searching = searchReady(query);
  const three = useContent().on('keypads');
  const search = useTracks({ q: three ? toGurmukhi(query.trim()) : query.trim() }, enabled && searching);

  if (!enabled) return <FlatList {...list} data={[]} renderItem={null} ListHeaderComponent={<LibraryOff />} />;

  const cards: { name: string; detail: string; icon: IconName; go: () => void }[] = headings.data.map((h: LibraryHeading) => ({
    name: h.name, detail: plural(h.count, 'track'), icon: ICONS[h.name] ?? 'musical-notes',
    go: () => router.push({ pathname: '/library/artists', params: { heading: h.name } }),
  }));
  // Every artist across all headings, with track counts (Unknown artist last).
  if (headings.data.length) cards.push({ name: 'Artists', detail: 'Who sings and reads', icon: 'people', go: () => router.push('/library/artists') });
  if (off.supported && off.saved.length) cards.push({ name: 'Saved for offline', detail: plural(off.saved.length, 'track'), icon: 'download', go: () => router.push('/library/saved') });

  const header = (
    <LibraryHeader>
      <SearchBox value={query} onChange={setQuery} placeholder="Search titles, artists and albums" />
      {searching ? (
        search.load === 'ready' ? (
          <Text style={[type.label, { color: t.sub, marginBottom: 8 }]}>{search.total ? `${plural(search.total, 'track')} found` : `Nothing matches "${query.trim()}".`}</Text>
        ) : <LoadState load={search.load} retry={search.reload} what="search results" />
      ) : (
        <>
          {headings.load === 'ready' && !headings.data.length ? (
            <Text style={[type.body, { color: t.sub, marginBottom: 12 }]}>Nothing in the Library yet. Recordings appear here once the app owner imports them.</Text>
          ) : null}
          {headings.load !== 'ready' ? <LoadState load={headings.load} retry={headings.reload} what="the Library" /> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
            {cards.map((c) => <HeadingCard key={c.name} h={c} onPress={c.go} />)}
          </View>
          {headings.data.length ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 }}>
              <Ionicons name="information-circle-outline" size={16} color={t.sub} />
              <Text style={[type.small, { color: t.sub, flex: 1 }]}>Audio streamed from SikhLive.com with permission. Nothing is downloaded unless you tap Save for offline.</Text>
            </View>
          ) : null}
        </>
      )}
    </LibraryHeader>
  );

  return (
    <FlatList
      {...list}
      keyboardDismissMode="on-drag"
      data={searching && search.load === 'ready' ? search.tracks : []}
      keyExtractor={(tr) => tr.id}
      renderItem={({ item: tr, index }) => <TrackRow track={tr} index={index} first={index === 0} last={index === search.tracks.length - 1} />}
      ListHeaderComponent={header}
      ListFooterComponent={searching && search.load === 'ready' ? <PageFooter more={search.more} canLoadMore={search.canLoadMore} loadMore={search.loadMore} shown={search.tracks.length} total={search.total} /> : null}
      onEndReached={searching ? search.loadMore : undefined}
      onEndReachedThreshold={0.5}
    />
  );
}
