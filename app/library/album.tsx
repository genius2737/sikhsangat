// One album's tracks, 50 at a time. Playing a track queues the album for next/previous.
// With all=1 (the artist screen's "All tracks" row): every track by the artist, in every album.
// Choosing another ragi on the player card opens that ragi's page (their album of the same name, else all tracks).
import React, { useEffect } from 'react';
import { FlatList, Text } from 'react-native';
import { router, Stack, useLocalSearchParams, useNavigation } from 'expo-router';
import { type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { trCount } from '@/listen/words';
import { EmptyListen } from '@/art';
import { StateNote } from '@/page/parts';
import { searchReady, useTracks } from '@/library/hooks';
import { albumLabel } from '@/library/logic';
import { ragiAddress } from '@/listen/ragi';
import { LibraryHeader, LibraryOff, LoadState, PageFooter, TrackRow, useLibraryOn, useListStyle } from '@/library/components';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';
import { useTitles } from '@/titles/useTitles';

export default function Album() {
  const t = useTheme();
  const ct = useChrome();
  const enabled = useLibraryOn();
  const list = useListStyle();
  const { artist = '', name = '', album = '', heading = '', all = '' } = useLocalSearchParams<{ artist: string; name?: string; album: string; heading?: string; all?: string }>();
  const every = String(all) === '1';
  const scopes = useScopesOn();
  const find = useScopeQuery(`album:${artist}:${every ? '' : album}`, 300);
  const q = scopes && searchReady(find.q) ? find.q : '';
  const tracks = useTracks({ artist: String(artist), album: every ? null : String(album), heading: String(heading), ...(q ? { q } : {}) }, enabled);
  const navigation = useNavigation();
  const ragiPage = {
    artist: String(artist),
    list: { album: every ? null : String(album) },
    follow: (g: Parameters<typeof ragiAddress>[1]) => { if (navigation.isFocused()) router.push(ragiAddress('album', g)); },
  };
  // An album this ragi does not have (an old link, an edited address): their albums instead.
  const missing = enabled && !every && !!artist && !q && tracks.answered && !tracks.total;
  useEffect(() => {
    if (missing) router.replace(ragiAddress('artist', { artistId: String(artist), name: String(name), heading: String(heading), album: null }));
  }, [missing, artist, name, heading]);
  // The name over the list is the one on its tracks, whatever the address says.
  const by = tracks.tracks[0]?.artist || String(name);
  // Titles in the chosen language (feat_titles_i18n): the album's and the ragi's name as the owner typed it.
  const { tt, flag } = useTitles();
  const albumName = every ? 'All tracks' : String(album) ? tt('album', String(album), albumLabel(String(album))) : albumLabel('');
  const albumNote = !every && String(album) ? flag('album', String(album), albumLabel(String(album))) : '';
  const byLine = [String((by && artist ? tt('ragi', String(artist), by) : by) || '').trim(), tracks.load === 'ready' && !q ? trCount(ct, tracks.total, 'track') : ''].filter(Boolean).join(' - ');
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
          <LibraryHeader ragiPage={ragiPage}>
            <Text accessibilityRole="header" style={[typo('title', albumName), { color: t.ink }]}>{albumName}</Text>
            {albumNote ? <Text style={[type.small, { color: t.sub }]}>{albumNote}</Text> : null}
            <Text style={[typo('label', byLine), { color: t.sub, marginTop: 4, marginBottom: 12 }]}>{byLine}</Text>
            {scopes ? <ScopedBox scope="library" query={find.query} setQuery={find.setQuery} count={q && tracks.load === 'ready' ? tracks.total : null} searching={!!q && tracks.load === 'loading'} /> : null}
            {tracks.load === 'ready' && !tracks.total && !q ? <StateNote art={EmptyListen} body={ct('Nothing here right now.')} /> : null}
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
