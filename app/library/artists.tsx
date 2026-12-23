// Artists under one Library heading, or across every heading (opened from the Artists card), with a name filter.
// Tracks with no known artist are grouped last as "Unknown artist"; they are never hidden.
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { GURMUKHI_LINE, MIN_TOUCH, fonts, type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { trCount } from '@/listen/words';
import { Icon } from '@/art/Icon';
import { EmptyListen, EmptySearch } from '@/art';
import { StateNote } from '@/page/parts';
import { useArtists } from '@/library/hooks';
import { useContent } from '@/content';
import { useTitles } from '@/titles/useTitles';
import { searchAny } from '@/keyboard/logic';
import { artistName, filterArtists, type LibraryArtist } from '@/library/logic';
import { LibraryHeader, LibraryOff, LoadState, SearchBox, frame, useLibraryOn, useListStyle } from '@/library/components';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';

export default function Artists() {
  const t = useTheme();
  const ct = useChrome();
  const detailOf = (a: LibraryArtist) => `${trCount(ct, a.count, 'track')}${a.albums > 1 ? ` - ${trCount(ct, a.albums, 'album')}` : ''}`;
  const enabled = useLibraryOn();
  const list = useListStyle();
  const { heading = '' } = useLocalSearchParams<{ heading: string }>();
  const artists = useArtists(String(heading));
  const [query, setQuery] = useState('');
  const three = useContent().on('keypads');
  const scoped = useScoped(`artists:${heading}`, artists.data, TEXT_OF.artist);
  const old = useMemo(() => searchAny(three, query, (q) => filterArtists(artists.data, q)), [three, artists.data, query]);
  const { tt, flag, match, enabled: titlesOn } = useTitles();
  // Titles in the chosen language (feat_titles_i18n): the name is searched in all three spellings.
  const shown = titlesOn && query.trim() ? artists.data.filter((a) => match('ragi', a.id, artistName(a.name), query)) : scoped.on ? scoped.shown : old;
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
              onPress={() => router.push({ pathname: '/library/artist', params: { artist: a.id, name: artistName(a.name), heading: String(heading) } })}
              accessibilityRole="button"
              accessibilityLabel={`${tt('ragi', a.id, artistName(a.name))}, ${detailOf(a)}`}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? t.sand : undefined })}
            >
              <View style={{ flex: 1 }}>
                <Text numberOfLines={2} style={[typo('bodyStrong', tt('ragi', a.id, artistName(a.name))), { color: a.name ? t.ink : t.sub }]}>{tt('ragi', a.id, artistName(a.name))}</Text>
                {flag('ragi', a.id, artistName(a.name)) ? <Text numberOfLines={1} style={[type.small, { color: t.sub }]}>{flag('ragi', a.id, artistName(a.name))}</Text> : null}
                {a.gurmukhi ? <Text numberOfLines={1} style={{ fontFamily: fonts.gurmukhi, fontSize: 15, lineHeight: GURMUKHI_LINE(15), color: t.sub }}>{a.gurmukhi}</Text> : null}
                <Text style={[typo('small', detailOf(a)), { color: t.sub }]}>{detailOf(a)}</Text>
              </View>
              <Icon name="chevron-forward" size={18} color={t.sub} />
            </Pressable>
          </View>
        )}
        ListHeaderComponent={
          <LibraryHeader>
            {artists.load === 'ready' ? (
              <>
                {scoped.on ? <ScopedBox scope="library" query={scoped.query} setQuery={scoped.setQuery} count={scoped.active ? shown.length : null} />
                  : artists.data.length > 8 ? <SearchBox value={query} onChange={setQuery} placeholder={ct('Find an artist')} /> : null}
                <Text style={[typo('label', ct('{n} of {total}')), { color: t.sub, marginBottom: 8 }]}>
                  {query.trim() ? ct('{n} of {total}', { n: shown.length, total: trCount(ct, artists.data.length, 'artist') }) : trCount(ct, artists.data.length, 'artist')}
                </Text>
                {!shown.length && !scoped.active ? <StateNote art={artists.data.length ? EmptySearch : EmptyListen} body={ct(artists.data.length ? 'No artist matches that name.' : 'Nothing here right now.')} /> : null}
              </>
            ) : <LoadState load={artists.load} retry={artists.reload} what="artists" />}
          </LibraryHeader>
        }
      />
    </>
  );
}
