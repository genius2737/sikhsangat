// Artists under one Library heading, or across every heading (opened from the Artists card), as one drop-down box with a name search.
// Tracks with no known artist are grouped last as "Unknown artist"; they are never hidden.
import React from 'react';
import { FlatList, Text } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { trCount } from '@/listen/say';
import { EmptyListen } from '@/art';
import { StateNote } from '@/page/parts';
import { useArtists } from '@/library/hooks';
import { useContent } from '@/content';
import { useTitles } from '@/titles/useTitles';
import { searchAny } from '@/keyboard/logic';
import { artistName, filterArtists, type LibraryArtist } from '@/library/logic';
import { LibraryHeader, LibraryOff, LoadState, useLibraryOn, useListStyle } from '@/library/components';
import { Dropdown } from '@/dropdown/Dropdown';

export default function Artists() {
  const t = useTheme();
  const ct = useChrome();
  const detailOf = (a: LibraryArtist) => `${trCount(ct, a.count, 'recording')}${a.albums > 1 ? ` - ${trCount(ct, a.albums, 'album')}` : ''}`;
  const enabled = useLibraryOn();
  const list = useListStyle();
  const { heading = '' } = useLocalSearchParams<{ heading: string }>();
  const artists = useArtists(String(heading));
  const three = useContent().on('keypads');
  const { tt, flag, match, enabled: titlesOn } = useTitles();
  // Titles in the chosen language (feat_titles_i18n): the name is searched in all three spellings.
  if (!enabled) return <FlatList key={list.numColumns} {...list} data={[]} renderItem={null} ListHeaderComponent={<LibraryOff />} />;
  return (
    <>
      <Stack.Screen options={{ title: ct(String(heading) || 'Artists') }} />
      <FlatList
        key={list.numColumns} {...list}
        keyboardShouldPersistTaps="handled"
        data={[]}
        renderItem={null}
        ListHeaderComponent={
          <LibraryHeader>
            {artists.load === 'ready' ? (
              <>
                <Text style={[typo('label', trCount(ct, artists.data.length, 'artist')), { color: t.sub, marginBottom: 8 }]}>{trCount(ct, artists.data.length, 'artist')}</Text>
                {artists.data.length ? (
                  // One box in place of the long list: it opens the artists (searchable in three scripts) right under it.
                  <Dropdown
                    label={ct('Artist')}
                    placeholder={`${ct('Find an artist')} (${artists.data.length})`}
                    value={null}
                    searchable
                    choices={artists.data.map((a) => ({ value: a.id, label: tt('ragi', a.id, artistName(a.name)), detail: [flag('ragi', a.id, artistName(a.name)), detailOf(a)].filter(Boolean).join(' · '), keywords: `${a.name} ${a.gurmukhi ?? ''}` }))}
                    filter={(all, q) => {
                      const ids = new Set((titlesOn ? artists.data.filter((a) => match('ragi', a.id, artistName(a.name), q)) : searchAny(three, q, (s) => filterArtists(artists.data, s))).map((a) => a.id));
                      return all.filter((c) => ids.has(c.value));
                    }}
                    onChange={(id) => { const a = artists.data.find((x) => x.id === id); if (a) router.push({ pathname: '/library/artist', params: { artist: a.id, name: artistName(a.name), heading: String(heading) } }); }}
                  />
                ) : <StateNote art={EmptyListen} body={ct('Nothing here right now.')} action={ct('Open the Library')} onAction={() => router.replace('/library')} />}
              </>
            ) : <LoadState load={artists.load} retry={artists.reload} what="artists" />}
          </LibraryHeader>
        }
      />
    </>
  );
}
