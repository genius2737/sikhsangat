// Artists under one Library heading, or across every heading (opened from the Artists card): the names themselves, two or three
// across in a computer window, with a search box above when there are many (owner, 29 Dec 2026: the page was empty but for a closed box).
// Tracks with no known artist are grouped last as "Unknown artist"; they are never hidden.
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { MIN_TOUCH, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { useLines } from '@/display/lines';
import { useChrome } from '@/chrome/useChrome';
import { trCount } from '@/listen/say';
import { EmptyListen, EmptySearch } from '@/art';
import { StateNote } from '@/page/parts';
import { useArtists } from '@/library/hooks';
import { useContent } from '@/content';
import { useTitles } from '@/titles/useTitles';
import { searchAny } from '@/keyboard/logic';
import { artistName, filterArtists, type LibraryArtist } from '@/library/logic';
import { LibraryHeader, LibraryOff, ListCell, LoadState, SearchBox, frame, useLibraryOn, useListStyle } from '@/library/components';
import { needsSearch } from '@/dropdown/logic';

export default function Artists() {
  const t = useTheme();
  const ct = useChrome();
  const lines = useLines();
  const detailOf = (a: LibraryArtist) => `${trCount(ct, a.count, 'recording')}${a.albums > 1 ? ` - ${trCount(ct, a.albums, 'album')}` : ''}`;
  const enabled = useLibraryOn();
  const list = useListStyle();
  const { heading = '' } = useLocalSearchParams<{ heading: string }>();
  const artists = useArtists(String(heading));
  const three = useContent().on('keypads');
  // Titles in the chosen language (feat_titles_i18n): the name is searched in all three spellings.
  const { tt, flag, match, enabled: titlesOn } = useTitles();
  const [query, setQuery] = useState('');
  const q = query.trim();
  const all = artists.data;
  const shown = useMemo(
    () => (!q ? all : titlesOn ? all.filter((a) => match('ragi', a.id, artistName(a.name), q)) : searchAny(three, q, (s) => filterArtists(all, s))),
    [all, q, titlesOn, match, three],
  );
  if (!enabled) return <FlatList key={list.numColumns} {...list} data={[]} renderItem={null} ListHeaderComponent={<LibraryOff />} />;
  const ready = artists.load === 'ready';
  const open = (a: LibraryArtist) => router.push({ pathname: '/library/artist', params: { artist: a.id, name: artistName(a.name), heading: String(heading) } });
  return (
    <>
      <Stack.Screen options={{ title: ct(String(heading) || 'Artists') }} />
      <FlatList
        key={list.numColumns} {...list}
        data={ready ? shown : []}
        keyExtractor={(a) => a.id}
        renderItem={({ item: a, index }) => {
          const name = tt('ragi', a.id, artistName(a.name));
          const note = flag('ragi', a.id, artistName(a.name));
          return (
            <ListCell><View style={[frame(t, index < list.numColumns, index === shown.length - 1), { flexGrow: 1 }]}>
              <Pressable
                onPress={() => open(a)}
                accessibilityRole="button"
                accessibilityLabel={`${name}, ${detailOf(a)}`}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: MIN_TOUCH, paddingHorizontal: 6, paddingVertical: 4, backgroundColor: pressed ? t.sand : undefined })}
              >
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={lines(2)} style={[typo('bodyStrong', name), { color: t.ink }]}>{name}</Text>
                  {note ? <Text numberOfLines={lines(1)} style={[typo('small', note), { color: t.sub }]}>{note}</Text> : null}
                </View>
                <Text style={[typo('small', detailOf(a)), { color: t.sub, maxWidth: '40%', textAlign: 'right' }]}>{detailOf(a)}</Text>
                <Icon name="chevron-forward" size={18} color={t.sub} />
              </Pressable>
            </View></ListCell>
          );
        }}
        ListHeaderComponent={
          <LibraryHeader>
            {!ready ? <LoadState load={artists.load} retry={artists.reload} what="artists" />
              : !all.length ? <StateNote art={EmptyListen} body={ct('Nothing here right now.')} action={ct('Open the Library')} onAction={() => router.replace('/library')} />
              : needsSearch(all.length) ? <SearchBox value={query} onChange={setQuery} placeholder={`${ct('Find an artist')} (${all.length})`} label={ct('Find an artist')} />
              : null}
            {ready && q && !shown.length ? <StateNote art={EmptySearch} body={ct('Nothing matches "{query}".', { query: q })} /> : null}
          </LibraryHeader>
        }
      />
    </>
  );
}
