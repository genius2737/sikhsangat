// Artists under one Library heading, with a name filter.
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { MIN_TOUCH, type, useTheme } from '@/ui';
import { useArtists } from '@/library/hooks';
import { artistDetail, filterArtists, plural } from '@/library/logic';
import { LibraryHeader, LibraryOff, LoadState, SearchBox, frame, useLibraryOn, useListStyle } from '@/library/components';

export default function Artists() {
  const t = useTheme();
  const enabled = useLibraryOn();
  const list = useListStyle();
  const { heading = '' } = useLocalSearchParams<{ heading: string }>();
  const artists = useArtists(String(heading));
  const [query, setQuery] = useState('');
  const shown = useMemo(() => filterArtists(artists.data, query), [artists.data, query]);
  if (!enabled) return <FlatList {...list} data={[]} renderItem={null} ListHeaderComponent={<LibraryOff />} />;
  return (
    <>
      <Stack.Screen options={{ title: String(heading) || 'Artists' }} />
      <FlatList
        {...list}
        keyboardDismissMode="on-drag"
        data={artists.load === 'ready' ? shown : []}
        keyExtractor={(a) => a.id}
        renderItem={({ item: a, index }) => (
          <View style={frame(t, index === 0, index === shown.length - 1)}>
            <Pressable
              onPress={() => router.push({ pathname: '/library/artist', params: { artist: a.id, name: a.name, heading: String(heading) } })}
              accessibilityRole="button"
              accessibilityLabel={`${a.name}, ${artistDetail(a)}`}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + 12, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: pressed ? t.bg : undefined })}
            >
              <View style={{ flex: 1 }}>
                <Text numberOfLines={2} style={[type.label, { color: t.ink, fontSize: 16 }]}>{a.name}</Text>
                <Text style={[type.small, { color: t.sub }]}>{artistDetail(a)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={t.sub} />
            </Pressable>
          </View>
        )}
        ListHeaderComponent={
          <LibraryHeader>
            {artists.load === 'ready' ? (
              <>
                {artists.data.length > 8 ? <SearchBox value={query} onChange={setQuery} placeholder="Find an artist" /> : null}
                <Text style={[type.label, { color: t.sub, marginBottom: 8 }]}>
                  {query.trim() ? `${shown.length} of ${plural(artists.data.length, 'artist')}` : plural(artists.data.length, 'artist')}
                </Text>
                {!shown.length ? <Text style={[type.body, { color: t.sub }]}>{artists.data.length ? 'No artist matches that name.' : 'Nothing here right now.'}</Text> : null}
              </>
            ) : <LoadState load={artists.load} retry={artists.reload} what="artists" />}
          </LibraryHeader>
        }
      />
    </>
  );
}
