// One album's tracks, 50 at a time. Playing a track queues the album for next/previous.
// With all=1 (the artist screen's "All tracks" row): every track by the artist, in every album.
import React from 'react';
import { FlatList, Text } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { type, useTheme } from '@/ui';
import { useTracks } from '@/library/hooks';
import { albumLabel, plural } from '@/library/logic';
import { LibraryHeader, LibraryOff, LoadState, PageFooter, TrackRow, useLibraryOn, useListStyle } from '@/library/components';

export default function Album() {
  const t = useTheme();
  const enabled = useLibraryOn();
  const list = useListStyle();
  const { artist = '', name = '', album = '', heading = '', all = '' } = useLocalSearchParams<{ artist: string; name?: string; album: string; heading?: string; all?: string }>();
  const every = String(all) === '1';
  const tracks = useTracks({ artist: String(artist), album: every ? null : String(album), heading: String(heading) }, enabled);
  if (!enabled) return <FlatList {...list} data={[]} renderItem={null} ListHeaderComponent={<LibraryOff />} />;
  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      <FlatList
        {...list}
        data={tracks.tracks}
        keyExtractor={(tr) => tr.id}
        renderItem={({ item: tr, index }) => (
          <TrackRow track={tr} queue={tracks.tracks} index={index} first={index === 0} last={index === tracks.tracks.length - 1} showArtist={false} />
        )}
        ListHeaderComponent={
          <LibraryHeader>
            <Text accessibilityRole="header" style={[type.title, { color: t.ink }]}>{every ? 'All tracks' : albumLabel(String(album))}</Text>
            <Text style={[type.label, { color: t.sub, marginTop: 4, marginBottom: 12 }]}>
              {String(name)}{tracks.load === 'ready' ? ` - ${plural(tracks.total, 'track')}` : ''}
            </Text>
            {tracks.load === 'ready' && !tracks.total ? <Text style={[type.body, { color: t.sub }]}>Nothing here right now.</Text> : null}
            {tracks.load !== 'ready' ? <LoadState load={tracks.load} retry={tracks.reload} what="tracks" /> : null}
          </LibraryHeader>
        }
        ListFooterComponent={<PageFooter more={tracks.more} canLoadMore={tracks.canLoadMore} loadMore={tracks.loadMore} shown={tracks.tracks.length} total={tracks.total} />}
        onEndReached={tracks.loadMore}
        onEndReachedThreshold={0.5}
      />
    </>
  );
}
